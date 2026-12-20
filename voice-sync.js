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
  let sending = false;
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
      localStorage.setItem(key, JSON.stringify({ token: data.token, alias: data.alias, pairedAt: data.pairedAt, pending: [] }));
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

  async function flush() {
    if (sending || !navigator.onLine) return;
    sending = true;
    try {
      for (;;) {
        const link = read();
        const event = link?.pending[0];
        if (!event) return;
        const response = await post('events', event, link.token);
        // Una respuesta tardía nunca modifica un vínculo nuevo.
        const current = read();
        if (current?.token !== link.token) return;
        if (response.status === 401) { localStorage.removeItem(key); return; }
        if (!response.ok && ![400, 409, 422].includes(response.status)) return;
        current.pending = current.pending.filter(item => item.eventId !== event.eventId);
        localStorage.setItem(key, JSON.stringify(current));
      }
    } catch { /* El evento conserva su ID para el siguiente intento. */ }
    finally { sending = false; }
  }

  // Las frases requieren permiso vigente. No se guardan ni se reintentan como Ayuda.
  async function phrase(kind) {
    const link = read();
    if (!link || !navigator.onLine || !/^[a-z]+\.[a-z0-9]+$/.test(kind)) return;
    try {
      const occurredAt = new Date().toISOString();
      const response = await post('categories', {}, link.token);
      if (!response.ok) {
        if (response.status === 401 && read()?.token === link.token) localStorage.removeItem(key);
        return;
      }
      const { categories } = await response.json();
      if (!Array.isArray(categories) || !categories.includes(kind.split('.')[0])) return;
      if (read()?.token !== link.token || !navigator.onLine) return;
      const result = await post('events', { kind, eventId: crypto.randomUUID(), occurredAt }, link.token);
      if (result.status === 401 && read()?.token === link.token) localStorage.removeItem(key);
    } catch { /* Sin autorización confirmada no se vuelve a enviar la selección. */ }
  }

  function help() {
    try {
      const link = read();
      if (!link) return;
      const event = { kind: 'help', eventId: crypto.randomUUID(), occurredAt: new Date().toISOString() };
      link.pending = [event, ...link.pending].slice(0, 100);
      localStorage.setItem(key, JSON.stringify(link));
      void flush();
    } catch { /* La alarma local y Telegram no dependen de este canal. */ }
  }

  window.VoiceSync = { device, pair, disconnect, help, phrase };
  addEventListener('online', flush);
  addEventListener('pageshow', flush);
  setInterval(flush, 30000);
  void flush();
})();
