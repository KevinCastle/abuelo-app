// Canal opcional de TataCare Voz. Comparte códigos de opción, nunca texto libre ni la sesión de la familia.
(() => {
  'use strict';
  const servers = {
    localhost: 'http://127.0.0.1:55743',
    '127.0.0.1': 'http://127.0.0.1:55743',
    'tatacare-voz-dev.vercel.app': 'https://tatacare-familia-dev.vercel.app',
    'voz.tatacare.app': 'https://tatacare.app',
  };
  const server = servers[location.hostname];
  const key = 'tc-voice-v1';
  const read = () => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };

  async function post(route, body, token) {
    if (!server) throw new Error('La vinculación no está disponible en este dominio.');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      return await fetch(server + '/api/voice/v1/' + route, {
        method: 'POST', headers, body: JSON.stringify(body), credentials: 'omit',
        cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer', signal: controller.signal,
      });
    } catch {
      throw new Error('No hay conexión con TataCare. Revisa internet e inténtalo de nuevo.');
    } finally { clearTimeout(timer); }
  }

  function device() {
    const link = read();
    return link ? { alias: link.alias, pairedAt: link.pairedAt } : null;
  }

  async function pair(code, alias) {
    if (read()) throw new Error('Desvincula primero el dispositivo actual.');
    const response = await post('pair', { code, alias });
    if (response.status === 429) throw new Error('Demasiados intentos. Espera unos minutos antes de volver a probar.');
    if (!response.ok) throw new Error(response.status >= 500 ? 'TataCare no está disponible. Inténtalo más tarde.' : 'Código incorrecto, vencido o ya utilizado. Genera uno nuevo.');
    const data = await response.json();
    if (!data.token || read()) throw new Error('No se pudo guardar este vínculo. Revisa los dispositivos en TataCare.');
    try {
      localStorage.setItem(key, JSON.stringify({ token: data.token, alias: data.alias, pairedAt: data.pairedAt, pending: [], configIdentity: crypto.randomUUID() }));
    } catch {
      await post('disconnect', {}, data.token).catch(() => {});
      throw new Error('No se pudo guardar la conexión. Comprueba el almacenamiento del navegador.');
    }
  }

  async function disconnect() {
    const link = read();
    if (!link) return;
    const response = await post('disconnect', {}, link.token);
    if (!response.ok && response.status !== 401) throw new Error('No se pudo desvincular. Inténtalo desde TataCare.');
    if (read()?.token === link.token) localStorage.removeItem(key);
  }

  const day = 86400000, fresh = 120000;
  const save = link => localStorage.setItem(key, JSON.stringify(link));
  const urgent = event => event.kind === 'help' || event.kind === 'local_ack';
  const queue = () => ({ busy: false, wait: 0, retryAt: 0 });
  const normal = queue(), priority = queue();
  let previous = null, lastHelp = null;
  let polling = false, pollAt = 0, pollDelay = 3000;

  function prune(link) {
    const before = link.pending.length + (link.watch?.length || 0);
    const now = Date.now();
    link.pending = link.pending.filter(e => now - Date.parse(e.occurredAt) < day);
    link.watch = (link.watch || []).filter(e => now - Date.parse(e.occurredAt) < fresh);
    if (before !== link.pending.length + link.watch.length) save(link);
  }

  function enqueue(kind, target) {
    try {
      const link = read();
      if (!link || (target && target.token !== link.token) ||
          (kind !== 'help' && window.VoiceConfig?.canSend && !window.VoiceConfig.canSend())) return;
      prune(link);
      const event = { kind, eventId: crypto.randomUUID(), occurredAt: new Date().toISOString() };
      if (target) {
        if (Date.now() - Date.parse(target.occurredAt) >= day) return;
        event.targetEventId = target.eventId;
        link.watch = link.watch.filter(e => e.eventId !== target.eventId);
        const original = link.pending.find(e => e.eventId === target.eventId);
        if (original) original.skipWatch = true;
        // Al reconectar, el servidor conoce la corrección antes de notificar el original.
        link.pending.unshift(event);
      } else {
        event.catalogVersion = 1;
        const version = window.VoiceConfig?.version?.() || 0;
        if (version > 0) event.configVersion = version;
        const ref = { token: link.token, eventId: event.eventId, occurredAt: event.occurredAt };
        if (kind === 'help') { lastHelp = ref; previous = null; }
        else previous = ref;
        link.pending.push(event);
      }
      save(link);
      return flush(urgent(event) ? priority : normal, link.token, urgent(event));
    } catch { /* La alarma y el habla locales funcionan sin almacenamiento. */ }
  }

  function currentLink(token, response) {
    const current = read();
    if (current?.token !== token) return null;
    if (response.status !== 401) return current;
    localStorage.removeItem(key);
    return null;
  }

  async function flush(lane, token, force = false) {
    if (lane.busy || !navigator.onLine || (!force && lane.retryAt > Date.now())) return;
    lane.busy = true;
    try {
      for (;;) {
        const link = read();
        if (!link || link.token !== token || !navigator.onLine) return;
        prune(link);
        const next = state => state.pending.find(item => urgent(item) === (lane === priority));
        const event = next(link);
        if (!event) return;
        let allowed = true;
        if (!urgent(event) && !event.targetEventId) {
          const check = await post('categories', {}, token);
          if (!currentLink(token, check)) return;
          if (!check.ok) throw new Error();
          const { categories } = await check.json();
          const current = read();
          if (current?.token !== token) return;
          if (next(current)?.eventId !== event.eventId) continue;
          if (!Array.isArray(categories)) throw new Error();
          allowed = categories.includes(event.kind.split('.')[0]);
        }
        const { skipWatch, ...payload } = event;
        const response = allowed ? await post('events', payload, token) : { status: 204, ok: true };
        const current = currentLink(token, response);
        if (!current) return;
        if (!response.ok && ![400, 409, 422].includes(response.status)) throw new Error();
        if ((!response.ok || response.status === 204) && previous?.eventId === event.eventId) previous = null;
        current.pending = current.pending.filter(item => item.eventId !== event.eventId &&
          (response.ok || item.eventId !== event.targetEventId));
        if (response.ok && response.status !== 204 && !event.targetEventId && !skipWatch &&
            !current.pending.some(item => item.targetEventId === event.eventId) &&
            Date.now() - Date.parse(event.occurredAt) < fresh) {
          const ref = { eventId: event.eventId, occurredAt: event.occurredAt };
          current.watch = [ref, ...(current.watch || []).filter(item => item.eventId !== ref.eventId)].slice(0, 20);
          pollDelay = 3000;
          pollAt = Date.now() + pollDelay;
        }
        save(current);
        lane.wait = lane.retryAt = 0;
      }
    } catch {
      lane.wait = Math.min(60000, (lane.wait || 1500) * 2);
      lane.retryAt = Date.now() + lane.wait;
    } finally { lane.busy = false; }
  }

  async function checkResponses() {
    const link = read();
    if (polling || !link?.watch?.length || !navigator.onLine || Date.now() < pollAt ||
        !window.announceVoiceResponse || document.hidden) return;
    polling = true;
    try {
      const eventIds = link.watch.map(item => item.eventId);
      const response = await post('status', { eventIds }, link.token);
      if (!currentLink(link.token, response) || !response.ok) return;
      const { speak, events } = await response.json();
      const current = read();
      if (current?.token !== link.token || document.hidden || !Array.isArray(events)) return;
      let busy = false;
      current.watch = current.watch.filter(item => {
        if (Date.now() - Date.parse(item.occurredAt) >= fresh) return false;
        const answer = events.find(e => e.eventId === item.eventId);
        if (!answer || answer.status === 'pending') return true;
        if (answer.status !== 'claimed' || speak !== true || !(Math.abs(Date.now() - Date.parse(answer.claimedAt)) < fresh)) return false;
        const name = typeof answer.name === 'string' && answer.name.trim().split(/\s+/)[0];
        if (!name) return false;
        if (busy || !window.announceVoiceResponse(name)) { busy = true; return true; }
        busy = true;
        return false;
      });
      save(current);
      if (busy) pollDelay = 3000;
    } catch { /* Nunca anunciar una respuesta sin comprobar su vigencia. */ }
    finally {
      polling = false;
      pollAt = Date.now() + pollDelay;
      pollDelay = Math.min(20000, pollDelay * 2);
    }
  }

  function resume(force = false) {
    const link = read();
    if (!link) return;
    try { prune(link); } catch { return; }
    if (!navigator.onLine || (!link.pending.length && !link.watch.length)) return;
    return Promise.all([flush(priority, link.token, force), flush(normal, link.token, force), checkResponses()]);
  }

  window.VoiceSync = {
    device, pair, disconnect,
    help: () => enqueue('help'),
    phrase: kind => /^[a-z]+\.[a-z0-9]+$/.test(kind) ? enqueue(kind) : undefined,
    correct() {
      const target = previous;
      previous = null;
      if (target) return enqueue('correction', target);
    },
    ack() {
      const target = lastHelp;
      lastHelp = null;
      if (target) return enqueue('local_ack', target);
    },
  };
  window.VoiceConfig?.connect({
    read() {
      const link = read();
      return link ? { identity: link.configIdentity || link.pairedAt, saved: link.configuration } : null;
    },
    async fetch(appliedVersion) {
      const link = read();
      if (!link) return null;
      const response = await post('config', { catalogVersion: 1, appliedVersion }, link.token);
      if (!currentLink(link.token, response) || !response.ok) return null;
      const body = await response.json();
      return read()?.token === link.token ? body : null;
    },
    save(snapshot, identity) {
      const link = read();
      if (link && (link.configIdentity || link.pairedAt) === identity) {
        link.configuration = snapshot;
        try { save(link); } catch { /* Conservar la copia actual en memoria. */ }
      }
    },
  });
  addEventListener('online', () => resume(true));
  addEventListener('pageshow', () => resume(true));
  addEventListener('visibilitychange', () => { if (!document.hidden) void resume(); });
  setInterval(() => { if (!document.hidden) void resume(); }, 2000);
  void resume();
})();
