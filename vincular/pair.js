'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const form = $('pair-form');
  const code = $('code');
  const alias = $('alias');
  const pairButton = $('pair-button');
  const scanButton = $('start-scan');
  const scanner = $('scanner');
  const video = $('camera');
  const status = $('status');
  let busy = false, stream = null, scanSession = 0, scanTimer = null;

  function announce(message, error = false) {
    status.textContent = message;
    status.dataset.tone = error ? 'error' : 'success';
  }

  function client() {
    const sync = window.VoiceSync;
    if (!sync || !['pair', 'device', 'disconnect'].every(name => typeof sync[name] === 'function')) {
      throw new Error('No se pudo preparar la conexión. Abre esta página con internet y vuelve a intentarlo.');
    }
    return sync;
  }

  function render() {
    const device = client().device();
    $('unpaired').hidden = Boolean(device);
    $('paired').hidden = !device;
    if (device) {
      stopScan();
      code.value = '';
      alias.value = '';
      $('paired-label').textContent = device.alias || 'Este teléfono';
      const date = new Date(device.pairedAt);
      $('paired-date').textContent = Number.isNaN(date.getTime()) ? '' : 'Vinculado el ' + new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
    }
    return device;
  }

  function setBusy(value) {
    busy = value;
    for (const control of [code, alias, pairButton, scanButton, $('disconnect'), $('confirm-disconnect'), $('cancel-disconnect')]) control.disabled = value;
    pairButton.textContent = value ? 'Conectando…' : 'Vincular teléfono';
    form.setAttribute('aria-busy', String(value));
  }

  function showError(error) {
    announce(error instanceof Error && error.message ? error.message : 'No se pudo completar la conexión. Vuelve a intentarlo.', true);
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    try {
      if (render()) { announce('Este teléfono ya está vinculado.'); return; }
      const normalized = code.value.replace(/[\s-]/g, '').toUpperCase();
      if (!/^[A-Z0-9]{10}$/.test(normalized)) {
        code.setAttribute('aria-invalid', 'true');
        announce('Escribe los 10 caracteres del código. Puedes incluir espacios o guiones.', true);
        code.focus();
        return;
      }
      code.removeAttribute('aria-invalid');
      stopScan();
      setBusy(true);
      announce('Conectando este teléfono con TataCare…');
      await client().pair(normalized, alias.value.trim());
      if (!render()) throw new Error('No se pudo guardar la vinculación en esta instalación. Vuelve a intentarlo.');
      announce('Teléfono vinculado. Ya puedes volver a Mi Voz - TataCare.');
      $('paired-title').focus();
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  });

  code.addEventListener('input', () => code.removeAttribute('aria-invalid'));
  $('disconnect').addEventListener('click', () => {
    if (busy) return;
    $('disconnect-confirm').hidden = false;
    $('disconnect').hidden = true;
    $('cancel-disconnect').focus();
  });
  $('cancel-disconnect').addEventListener('click', () => {
    $('disconnect-confirm').hidden = true;
    $('disconnect').hidden = false;
    $('disconnect').focus();
  });
  $('confirm-disconnect').addEventListener('click', async () => {
    if (busy) return;
    setBusy(true);
    try {
      await client().disconnect();
      if (render()) throw new Error('El teléfono sigue vinculado. Puedes revocarlo desde TataCare y volver a intentarlo.');
      $('disconnect-confirm').hidden = true;
      $('disconnect').hidden = false;
      announce('Teléfono desconectado. La voz y la alarma local siguen disponibles.');
      setBusy(false);
      code.focus();
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  });

  function stopScan() {
    scanSession++;
    clearTimeout(scanTimer);
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    scanner.hidden = true;
    scanButton.hidden = !canScan;
  }

  let canScan = false;
  async function prepareScan() {
    if (!window.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const formats = await BarcodeDetector.getSupportedFormats();
      canScan = formats.includes('qr_code');
      scanButton.hidden = !canScan;
    } catch (_) { /* La alternativa manual siempre está disponible. */ }
  }

  scanButton.addEventListener('click', async () => {
    if (busy || !canScan) return;
    try { if (client().device()) { render(); return; } }
    catch (error) { showError(error); return; }
    stopScan();
    const session = scanSession;
    scanButton.hidden = true;
    scanner.hidden = false;
    $('scan-status').textContent = 'Permite usar la cámara y apunta al QR de TataCare.';
    try {
      const camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      if (session !== scanSession) { camera.getTracks().forEach(track => track.stop()); return; }
      stream = camera;
      video.srcObject = stream;
      await video.play();
      if (session !== scanSession) return;
      const detector = new BarcodeDetector({ formats: ['qr_code'] });
      $('scan-status').textContent = 'Apunta al QR generado en TataCare.';
      const scan = async () => {
        if (session !== scanSession) return;
        try {
          const results = await detector.detect(video);
          if (session !== scanSession) return;
          const match = results.map(result => /^TCV1:([A-Z0-9]{10})$/.exec(result.rawValue)).find(Boolean);
          if (match) {
            stopScan();
            code.value = match[1];
            code.removeAttribute('aria-invalid');
            announce('Código leído. Revisa el nombre del teléfono y pulsa Vincular teléfono.');
            alias.focus();
            return;
          }
          if (results.length) $('scan-status').textContent = 'Ese QR no es un código de Mi Voz - TataCare. Genera uno en Más → TataCare Voz.';
        } catch (_) { /* Puede faltar un fotograma al iniciar la cámara. */ }
        if (session === scanSession) scanTimer = setTimeout(scan, 350);
      };
      scan();
    } catch (_) {
      if (session !== scanSession) return;
      stopScan();
      announce('No se pudo abrir la cámara. Puedes escribir el código de TataCare o revisar el permiso de cámara del navegador.', true);
    }
  });
  $('stop-scan').addEventListener('click', () => { stopScan(); scanButton.focus(); });
  addEventListener('pagehide', stopScan);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') stopScan(); });
  addEventListener('storage', event => {
    // Otra ventana pudo vincular o desconectar la misma instalación.
    if (!busy) { try { render(); } catch (error) { showError(error); } }
  });

  const installed = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  $('browser-notice').hidden = installed();
  try { render(); prepareScan(); }
  catch (error) { setBusy(true); pairButton.textContent = 'Conexión no disponible'; showError(error); }
})();
