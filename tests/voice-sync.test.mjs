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
    window, navigator, location: { hostname }, crypto: { randomUUID },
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
  assert.deepEqual(Object.keys(JSON.parse(calls[1].init.body)).sort(), ['eventId', 'kind', 'occurredAt']);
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

test('consulta permisos sin compartir la opción y no persiste ni reintenta frases', async () => {
  const { sync, context, calls, handlers } = setup();
  await sync.phrase('need.water');
  assert.equal(calls.length, 0);
  await sync.pair('ABCDE12345', 'Voz');
  const saved = context.localStorage.getItem('tc-voice-v1');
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
  await sync.phrase('need.water');
  assert.equal(calls.length, 2);
  assert.ok(calls.at(-1).url.endsWith('/categories'));
  categories = ['need'];
  context.status = 503;
  await sync.phrase('need.water');
  assert.equal(calls.length, 4);
  const event = calls.at(-1);
  assert.ok(event.url.endsWith('/events'));
  assert.equal(event.init.headers.Authorization, 'Bearer test');
  assert.deepEqual(Object.keys(JSON.parse(event.init.body)).sort(), ['eventId', 'kind', 'occurredAt']);
  assert.equal(JSON.parse(event.init.body).kind, 'need.water');
  assert.equal(context.localStorage.getItem('tc-voice-v1'), saved);
  await handlers.online();
  assert.equal(calls.length, 4);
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
