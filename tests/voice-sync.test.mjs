import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { randomUUID } from 'node:crypto';

function setup(hostname = 'voz.tatacare.app') {
  const data = new Map(), calls = [], handlers = {};
  const navigator = { onLine: true };
  const window = {};
  const context = {
    window, navigator, document: { hidden: false }, location: { hostname }, crypto: { randomUUID },
    localStorage: { getItem: k => data.get(k), setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) },
    AbortController, setTimeout, clearTimeout, setInterval() {},
    addEventListener: (name, fn) => { handlers[name] = fn; },
    fetch: async (url, init) => {
      assert.equal(init.credentials, 'omit');
      assert.equal(init.cache, 'no-store');
      calls.push({ url, init });
      if (url.endsWith('/pair')) return Response.json({ token: 'test', alias: 'Voz', pairedAt: new Date().toISOString() });
      return new Response(null, { status: context.status });
    },
    status: 201,
  };
  runInNewContext(readFileSync(new URL('../voice-sync.js', import.meta.url), 'utf8'), context);
  return { sync: window.VoiceSync, context, calls, handlers };
}

test('solo encola Ayuda tras vincular, no expone credenciales y conserva el ID al reintentar', async () => {
  const { sync, context, calls, handlers } = setup();
  sync.help();
  assert.equal(calls.length, 0);
  await sync.pair('ABCDE12345', 'Voz');
  assert.equal(sync.device().token, undefined);
  context.navigator.onLine = false;
  sync.help();
  assert.equal(calls.length, 1);
  context.navigator.onLine = true;
  context.status = 503;
  await handlers.online();
  context.status = 200;
  await handlers.online();
  await handlers.pageshow();
  assert.equal(calls.length, 3);
  assert.equal(calls[1].init.body, calls[2].init.body);
  assert.deepEqual(Object.keys(JSON.parse(calls[1].init.body)).sort(), ['catalogVersion', 'eventId', 'kind', 'occurredAt']);
  assert.equal(JSON.parse(calls[1].init.body).kind, 'help');
});

test('revocación y desvinculación descartan pendientes antes de cambiar de ficha', async () => {
  const { sync, context, calls, handlers } = setup();
  await sync.pair('ABCDE12345', '');
  await assert.rejects(sync.pair('ABCDE12345', ''));
  context.navigator.onLine = false;
  sync.help();
  context.navigator.onLine = true;
  context.status = 401;
  await handlers.online();
  assert.equal(sync.device(), null);
  await sync.pair('BCDEF12345','');
  await handlers.pageshow();
  assert.equal(calls.length, 3);
  context.status = 204;
  await sync.disconnect();
  assert.equal(sync.device(), null);
});

test('separa desarrollo de producción y evita enviar códigos desde dominios desconocidos', async () => {
  const dev = setup('tatacare-voz-dev.vercel.app');
  await dev.sync.pair('ABCDE12345', 'Voz');
  assert.equal(dev.calls[0].url, 'https://tatacare-familia-dev.vercel.app/api/voice/v1/pair');
  const prod = setup();
  await prod.sync.pair('ABCDE12345', 'Voz');
  assert.equal(prod.calls[0].url, 'https://tatacare.app/api/voice/v1/pair');
  const preview = setup('preview.vercel.app');
  await assert.rejects(preview.sync.pair('ABCDE12345', 'Voz'));
  assert.equal(preview.calls.length, 0);
});

test('consulta permisos antes de reenviar una frase y conserva el ID al reintentar', async () => {
  const { sync, context, calls, handlers } = setup();
  await sync.phrase('need.water');
  assert.equal(calls.length, 0);
  await sync.pair('ABCDE12345', 'Voz');
  const pending = () => JSON.parse(context.localStorage.getItem('tc-voice-v1')).pending;
  context.navigator.onLine = false;
  await sync.phrase('need.water');
  assert.equal(calls.length, 1);
  context.navigator.onLine = true;
  const original = context.fetch;
  let categories = ['feel'];
  context.fetch = async (url, init) => {
    const response = await original(url, init);
    if (!url.endsWith('/categories')) return response;
    assert.equal(init.body, '{}');
    assert.equal(init.headers.Authorization, 'Bearer test');
    return Response.json({ categories });
  };
  assert.equal(pending().length, 1);
  await handlers.online();
  assert.equal(calls.length, 2);
  assert.equal(pending().length, 0);
  assert.ok(calls.at(-1).url.endsWith('/categories'));
  await sync.correct();
  assert.equal(calls.length, 2);
  categories = ['need'];
  context.status = 503;
  await sync.phrase('need.water');
  assert.equal(calls.length, 4);
  const event = calls.at(-1);
  assert.ok(event.url.endsWith('/events'));
  assert.equal(event.init.headers.Authorization, 'Bearer test');
  assert.deepEqual(Object.keys(JSON.parse(event.init.body)).sort(), ['catalogVersion', 'eventId', 'kind', 'occurredAt']);
  assert.equal(JSON.parse(event.init.body).kind, 'need.water');
  assert.equal(pending().length, 1);
  context.status = 201;
  await handlers.online();
  await handlers.online();
  assert.equal(calls.length, 6);
  assert.equal(calls[5].init.body, event.init.body);
  assert.equal(pending().length, 0);
});

test('Ayuda sale durante una consulta pendiente y desvincular impide transmitir la frase', async () => {
  const { sync, context, calls } = setup();
  await sync.pair('ABCDE12345', 'Voz');
  const original = context.fetch;
  let resolve;
  context.fetch = (url, init) => url.endsWith('/categories')
    ? new Promise(done => { resolve = done; }) : original(url, init);
  const pending = sync.phrase('need.water');
  sync.help();
  assert.equal(JSON.parse(calls[1].init.body).kind, 'help');
  await sync.disconnect();
  resolve(Response.json({ categories: ['need'] }));
  await pending;
  assert.equal(calls.length, 3);
  assert.equal(sync.device(), null);
});

test('las 26 opciones tienen identificadores distintos y corregir no comunica una frase', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const kinds = [], sandbox = {
    window: { VoiceSync: { phrase: kind => kinds.push(kind) } },
    CONFIG: { avisosSilenciosos: true }, encolar() {},
  };
  const menu = html.slice(html.indexOf('const ATAJOS ='), html.indexOf('const $p ='));
  const notify = html.slice(html.indexOf('let ultimaAyudaAviso ='), html.indexOf('function encolar('));
  runInNewContext(menu + notify + `
    for (const root of NIVEL_RAIZ) {
      for (const op of root.opciones || [root]) avisar(op, root.palabra);
    }
  `, sandbox);
  assert.deepEqual(kinds, [
    'need.water','need.food','need.bathroom','need.silence',
    'feel.cramps','feel.pain','feel.cold','feel.hot','feel.uncomfortable','feel.tired',
    'people.nurse','people.p1','people.p2','people.p3',
    'want.lie','want.sit','want.legs','want.tv','want.music','want.out',
    'other.other','say.love','say.thanks','say.well','say.sad','say.company',
  ]);
});

async function linked() {
  const fixture = setup();
  const { context, sync } = fixture;
  let now = Date.now();
  context.Date = class extends Date {
    static now() { return now; }
    constructor(value = now) { super(value); }
  };
  fixture.advance = ms => { now += ms; };
  await sync.pair('ABCDE12345', 'Voz');
  fixture.events = [];
  fixture.spoken = [];
  fixture.speak = true;
  fixture.state = 'claimed';
  fixture.store = () => JSON.parse(context.localStorage.getItem('tc-voice-v1'));
  context.window.announceVoiceResponse = name => {
    if (fixture.busy) return false;
    fixture.spoken.push(name);
    return true;
  };
  context.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    if (url.endsWith('/categories')) return Response.json({ categories: ['need'] });
    if (url.endsWith('/status')) return Response.json({
      speak: fixture.speak,
      events: body.eventIds.map(eventId => ({
        eventId, name: 'Ana María', status: fixture.state, claimedAt: new context.Date().toISOString(),
      })),
    });
    fixture.events.push(body);
    return new Response(null, { status: context.status });
  };
  return fixture;
}

test('la corrección y la atención local llegan antes del original pendiente, sin corregir Ayuda', async () => {
  const { sync, context, handlers, events, store } = await linked();
  context.navigator.onLine = false;
  await sync.correct();
  await sync.phrase('need.water');
  await sync.correct();
  await sync.correct();
  await sync.help();
  await sync.correct();
  await sync.ack();
  assert.equal(store().pending.length, 4);
  context.navigator.onLine = true;
  await handlers.online();
  await handlers.online();
  assert.equal(events.length, 4);
  for (const [control, original] of [['correction', 'need.water'], ['local_ack', 'help']]) {
    const a = events.findIndex(e => e.kind === control);
    const b = events.findIndex(e => e.kind === original);
    assert.ok(a >= 0 && a < b);
    assert.equal(events[a].targetEventId, events[b].eventId);
  }
  assert.equal(store().pending.length, 0);
  assert.equal(store().watch.length, 0);
});

test('no interrumpe el tablero y anuncia una única respuesta reciente al volver a reposo', async () => {
  const fixture = await linked();
  const { sync, advance, handlers, spoken, context } = fixture;
  await sync.phrase('need.water');
  advance(4000);
  context.document.hidden = true;
  await handlers.pageshow();
  assert.deepEqual(spoken, []);
  context.document.hidden = false;
  fixture.busy = true;
  await handlers.pageshow();
  assert.deepEqual(spoken, []);
  advance(4000);
  fixture.busy = false;
  await handlers.pageshow();
  advance(10000);
  await handlers.pageshow();
  assert.deepEqual(spoken, ['Ana']);
});

test('silencio, atención, corrección y respuestas tardías descartan el anuncio', async () => {
  for (const mode of ['silent', 'resolved', 'corrected', 'history', 'expired', 'local']) {
    const f = await linked();
    await f.sync.phrase('need.water');
    if (mode === 'silent') f.speak = false;
    else if (mode === 'expired') f.advance(120001);
    else if (mode === 'local') await f.sync.correct();
    else f.state = mode;
    f.advance(4000);
    await f.handlers.online();
    assert.deepEqual(f.spoken, [], mode);
    assert.equal(f.store().watch.length, 0, mode);
  }
});

test('el teléfono descarta las selecciones caducadas antes de reconectar', async () => {
  const f = await linked();
  f.context.navigator.onLine = false;
  await f.sync.phrase('need.water');
  await f.sync.help();
  f.advance(86400001);
  f.context.navigator.onLine = true;
  await f.handlers.online();
  assert.deepEqual(f.events, []);
  assert.deepEqual(f.store().pending, []);
});

test('la frase sin conexión conserva la versión elegida aunque el tablero cambie después', async () => {
  const { sync, context, calls, handlers } = setup();
  await sync.pair('ABCDE12345','Voz');
  context.window.VoiceConfig = { version: () => 7 };
  context.navigator.onLine = false;
  sync.phrase('need.water');
  context.window.VoiceConfig.version = () => 8;
  context.navigator.onLine = true;
  context.fetch = async (url,init) => {
    calls.push({url,init});
    return url.endsWith('/categories') ? Response.json({categories:['need']}) : new Response(null,{status:201});
  };
  await handlers.online();
  const event = JSON.parse(calls.find(c => c.url.endsWith('/events')).init.body);
  assert.equal(event.configVersion,7);
  assert.equal(event.kind,'need.water');
  assert.equal(event.phrase,undefined);
});
