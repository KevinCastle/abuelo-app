// Configuración remota versionada. Mantiene el tablero anterior hasta poder cambiar en reposo.
(() => {
  'use strict';
  const ranges = {
    msPorCategoria: [1000,5000], msPorOpcion: [1000,5000], vueltasMaximas: [1,3],
    msAntirrebote: [100,800], msMantenerAyuda: [1500,5000], repeticionesAlElegir: [1,3],
    msEsperaPulsos: [700,3000], msConfirmar: [2000,10000], msInactivoPulsos: [5000,30000],
    msAntirrebotePulsos: [80,400], msInactivoCuadricula: [5000,60000],
  };
  const catalog = {
    need: ['water','food','bathroom','silence'], feel: ['cramps','pain','cold','hot','uncomfortable','tired'],
    people: ['nurse','p1','p2','p3'], want: ['lie','sit','legs','tv','music','out'],
    other: ['other'], say: ['love','thanks','well','sad','company'],
  };
  const languages = ['auto','es-VE','es-US','es-419','es-MX','es-CO','es-ES'];
  const modes = ['barrido','pulsaciones','cuadricula'];
  const object = v => v && typeof v === 'object' && !Array.isArray(v);
  const exact = (v, keys) => object(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v,k));
  const text = (v,max) => typeof v === 'string' && v === v.trim() && v.length > 0 && v.length <= max && !/[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(v) && !/(?:[a-z][a-z\d+.-]*:\/\/|www\.|(?:mailto|tel|javascript|data):)/i.test(v);
  function validate(config) {
    if (!exact(config,['catalogVersion','settings','categories']) || config.catalogVersion !== 1) return false;
    const s = config.settings;
    if (!exact(s,[...Object.keys(ranges),'modoPorDefecto','repetirAyuda','velocidadVoz','voiceLanguage']) ||
      !modes.includes(s.modoPorDefecto) || !languages.includes(s.voiceLanguage) || typeof s.repetirAyuda !== 'boolean' ||
      typeof s.velocidadVoz !== 'number' || !Number.isFinite(s.velocidadVoz) || s.velocidadVoz < .6 || s.velocidadVoz > 1.3 ||
      Object.entries(ranges).some(([k,[min,max]]) => !Number.isInteger(s[k]) || s[k] < min || s[k] > max)) return false;
    if (!Array.isArray(config.categories) || !config.categories.length || config.categories.length > 6) return false;
    const seen = new Set();
    return config.categories.every(c => {
      if (!exact(c,['id','options']) || typeof c.id !== 'string' || !Object.hasOwn(catalog,c.id) || seen.has(c.id) || !Array.isArray(c.options) || !c.options.length || c.options.length > catalog[c.id].length) return false;
      seen.add(c.id);
      const options = new Set();
      return c.options.every(o => {
        if (!exact(o,['kind','label','phrase']) || !catalog[c.id].some(suffix => o.kind === c.id+'.'+suffix) || options.has(o.kind) || !text(o.label,24) || !text(o.phrase,120)) return false;
        options.add(o.kind); return true;
      });
    });
  }
  let board, transport, identity = null, appliedIdentity = null, applied = 0, pending = null, busy = false, next = 0;
  function state() { return transport?.read() || null; }
  function apply() {
    if (!pending || !board || document.hidden || !board.isIdle()) return false;
    const current = state();
    if ((current?.identity || null) !== identity) return false;
    const snapshot = pending;
    board.apply(snapshot.config);
    applied = snapshot.version; appliedIdentity = identity; pending = null;
    if (current) transport.save(snapshot, identity);
    next = 0; // Confirmar la versión aplicada en la siguiente consulta.
    return true;
  }
  function checkBinding() {
    const current = state();
    const id = current?.identity || null;
    if (id !== identity) {
      identity = id; applied = 0; next = 0;
      const saved = current?.saved;
      pending = saved && Number.isSafeInteger(saved.version) && saved.version > 0 && saved.version <= 2147483647 && validate(saved.config)
        ? { version: saved.version, config: saved.config } : { version: 0, config: null };
    }
    return current;
  }
  async function refresh(force = false) {
    const current = checkBinding();
    apply();
    if (!current || busy || !navigator.onLine || document.hidden || (!force && Date.now() < next)) return;
    busy = true;
    const requestedIdentity = identity;
    next = Date.now()+30000;
    try {
      const response = await transport.fetch(applied);
      if (!response || requestedIdentity !== state()?.identity) return;
      if (!Number.isSafeInteger(response.version) || response.version < 0 || response.version > 2147483647 ||
          (response.config !== null && !validate(response.config)) || (response.version === 0 && response.config !== null)) return;
      if (response.version === 0 && applied !== 0) pending = { version: 0, config: null };
      else if (response.config !== null && response.version !== applied) pending = { version: response.version, config: response.config };
      // Una respuesta null con versión distinta requiere una nueva descarga, nunca se da por aplicada.
      apply();
    } catch { /* Mantener la última copia válida también sin conexión. */ }
    finally { busy = false; }
  }
  window.VoiceConfig = {
    validate,
    attach(adapter) { board = adapter; },
    connect(adapter) { transport = adapter; void refresh(true); },
    refresh,
    version: () => applied,
    canSend: () => appliedIdentity === (state()?.identity || null),
  };
  for (const event of ['online','pageshow','storage','visibilitychange']) addEventListener(event, () => { if (!document.hidden) void refresh(true); });
  setInterval(() => { if (!document.hidden) void refresh(); },1000);
})();
