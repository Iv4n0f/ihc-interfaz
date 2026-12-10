/* Seguimiento ocular opcional con WebGazer.
   - Se activa desde el icono discreto de la barra superior.
   - Al activarse pide cámara, calibra con 35 puntos y muestra la zona de mirada.
   - Guarda los puntos de cada sesión y genera un mapa de calor por sesión. */
(function () {
  'use strict';

  var $ = function (sel) { return document.querySelector(sel); };
  var toggle = $('#gaze-toggle');
  var wrap = $('#gaze-wrap');
  var layer = $('#gaze-layer');
  var zone = $('#gaze-zone');
  var calib = $('#gaze-calib');
  var pointsWrap = $('#gaze-points');
  var progress = $('#gaze-calib-progress');
  var cancel = $('#gaze-calib-cancel');
  var toastEl = $('#gaze-toast');

  var heatToggle = $('#gaze-heat-toggle');
  var heatWrap = $('#gaze-heat-wrap');
  var heatCount = $('#gaze-heat-count');
  var heat = $('#gaze-heat');
  var heatCanvas = $('#gaze-heat-canvas');
  var heatBar = $('#gaze-heat .gaze-heat-bar');
  var heatMeta = $('#gaze-heat-meta');
  var heatSelect = $('#gaze-heat-select');
  var heatEmpty = $('#gaze-heat-empty');
  var heatClose = $('#gaze-heat-close');
  var heatDownload = $('#gaze-heat-download');
  var heatDelete = $('#gaze-heat-delete');

  if (!toggle || !wrap || !layer || !zone || !calib || !pointsWrap) return;

  var POINTS = 35;
  var STORE_KEY = 'tesis-ia-gaze-sessions-v1';
  var SERVER_API = '/api/gaze/sessions';
  var MAX_SESSIONS = 10;
  var MAX_POINTS = 6000;
  var MIN_SESSION_POINTS = 12;
  var SAMPLE_MS = 100;

  var state = {
    on: false,
    starting: false,
    calibrating: false,
    locked: false,
    point: 0,
    points: [],
    gazeSeen: false,
    gazeHide: null,
    toastTimer: null,
    session: null
  };

  var sessions = loadSessions();

  function toast(message, tone, ms) {
    if (!toastEl) return;
    toastEl.textContent = message || '';
    toastEl.setAttribute('data-tone', tone || 'info');
    toastEl.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, ms || 4200);
  }

  function loadSessions() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.filter(function (s) {
        return s && Array.isArray(s.points) && s.points.length;
      }).slice(-MAX_SESSIONS);
    } catch (err) {
      return [];
    }
  }

  function saveSessions() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(sessions.slice(-MAX_SESSIONS)));
    } catch (err) {
      // Si se llena el almacenamiento, conserva solo las sesiones más recientes.
      sessions = sessions.slice(-4);
      try { localStorage.setItem(STORE_KEY, JSON.stringify(sessions)); } catch (e2) {}
    }
  }

  function updateHeatButton() {
    if (!heatToggle || !heatCount) return;
    var n = sessions.length;
    heatCount.textContent = String(n);
    heatCount.hidden = n === 0;
    var label = n
      ? 'Mapa de calor (' + n + (n === 1 ? ' sesión' : ' sesiones') + ')'
      : 'Mapa de calor (sin sesiones)';
    heatToggle.title = label;
    heatToggle.setAttribute('aria-label', label);
  }

  async function refreshServerSessions() {
    try {
      var res = await fetch(SERVER_API, { cache: 'no-store' });
      if (!res.ok) return;
      var data = await res.json();
      if (!data || !data.ok || !Array.isArray(data.sessions)) return;
      var byId = new Map();
      sessions.forEach(function (s) { if (s && s.id) byId.set(s.id, s); });
      data.sessions.forEach(function (s) {
        if (s && s.id && Array.isArray(s.points)) byId.set(s.id, s);
      });
      sessions = Array.from(byId.values())
        .sort(function (a, b) { return (a.startedAt || 0) - (b.startedAt || 0); })
        .slice(-MAX_SESSIONS);
      saveSessions();
      updateHeatButton();
    } catch (err) {
      // La API no está disponible (por ejemplo, con python -m http.server).
    }
  }

  async function saveSessionToServer(session) {
    if (!session) return;
    try {
      var heatmap = sessionHeatmapPng(session);
      var res = await fetch(SERVER_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: session, heatmap: heatmap })
      });
      var data = await res.json().catch(function () { return null; });
      if (!res.ok || !data || !data.ok) {
        throw new Error((data && data.error) || 'No se pudo guardar la sesión');
      }
      session._files = data.files;
      toast('Sesión guardada en gaze-sessions/ (JSON + PNG).', 'ok', 5000);
    } catch (err) {
      console.warn('[gaze] No se pudo guardar la sesión en el servidor', err);
      toast('Sesión guardada en el navegador; no se pudo escribir en gaze-sessions/.', 'error', 6000);
    }
  }

  function setToggle(on, busy) {
    toggle.classList.toggle('is-on', !!on);
    toggle.classList.toggle('is-busy', !!busy);
    wrap.classList.toggle('is-on', !!on);
    toggle.setAttribute('aria-pressed', String(!!on));
    toggle.setAttribute('aria-busy', String(!!busy));
    toggle.disabled = !!busy;
    var label = busy
      ? 'Iniciando seguimiento ocular…'
      : on
        ? 'Desactivar seguimiento ocular'
        : 'Activar seguimiento ocular';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
  }

  function updateProgress() {
    if (!progress) return;
    progress.textContent = 'Punto ' + Math.min(state.point + 1, POINTS) + ' de ' + POINTS;
  }

  function buildPoints() {
    pointsWrap.innerHTML = '';
    state.points = [];
    state.point = 0;
    for (var i = 0; i < POINTS; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gaze-point';
      b.setAttribute('aria-label', 'Punto de calibración ' + (i + 1) + '. Mira el centro y haz clic.');
      b.addEventListener('click', onPointClick);
      pointsWrap.appendChild(b);
      state.points.push(b);
    }
    if (state.points[0]) state.points[0].classList.add('current');
    updateProgress();
  }

  function showCalibration() {
    state.calibrating = true;
    layer.hidden = true;
    buildPoints();
    calib.hidden = false;
    setTimeout(function () {
      if (state.points[0]) state.points[0].focus({ preventScroll: true });
    }, 60);
  }

  function recordSamples(x, y) {
    if (!window.webgazer) return;
    var samples = 0;
    function tick() {
      if (!state.calibrating) return;
      try {
        window.webgazer.recordScreenPosition(x, y, 'click');
      } catch (err) {
        console.warn('[gaze] No se pudo registrar una muestra de calibración', err);
      }
      samples += 1;
      if (samples < 3) setTimeout(tick, 100);
    }
    tick();
  }

  function onPointClick(event) {
    event.preventDefault();
    if (!state.calibrating || state.locked || !window.webgazer) return;
    var btn = event.currentTarget;
    if (!btn || btn.classList.contains('done')) return;

    state.locked = true;
    var rect = btn.getBoundingClientRect();
    var x = Math.round(rect.left + rect.width / 2);
    var y = Math.round(rect.top + rect.height / 2);
    recordSamples(x, y);

    btn.classList.add('done');
    btn.classList.remove('current');
    btn.disabled = true;

    // Se mantiene la mirada en el punto mientras se recogen 3 muestras.
    setTimeout(function () {
      if (!state.calibrating) { state.locked = false; return; }
      state.locked = false;
      state.point += 1;
      updateProgress();
      if (state.point >= state.points.length) {
        setTimeout(finishCalibration, 350);
        return;
      }
      var next = state.points[state.point];
      if (next) {
        next.classList.add('current');
        next.focus({ preventScroll: true });
      }
    }, 440);
  }

  function beginSession() {
    state.session = {
      id: 'g' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      model: 'webgazer-ridge-v1',
      startedAt: Date.now(),
      endedAt: null,
      duration: 0,
      width: window.innerWidth,
      height: window.innerHeight,
      lastAt: 0,
      points: []
    };
  }

  function recordGazePoint(x, y) {
    var s = state.session;
    if (!s) return;
    var now = Date.now();
    if (now - s.lastAt < SAMPLE_MS) return;
    s.lastAt = now;
    if (s.points.length >= MAX_POINTS) return;
    s.points.push({
      x: Math.round(x),
      y: Math.round(y),
      t: now - s.startedAt
    });
  }

  function endSession(silent) {
    var s = state.session;
    state.session = null;
    if (!s) return false;
    if (s.points.length < MIN_SESSION_POINTS) {
      if (!silent) toast('La sesión fue demasiado corta; no se guardó.', 'info', 3800);
      return false;
    }
    s.endedAt = Date.now();
    s.duration = s.endedAt - s.startedAt;
    sessions.push(s);
    if (sessions.length > MAX_SESSIONS) sessions = sessions.slice(-MAX_SESSIONS);
    saveSessions();
    updateHeatButton();
    if (!silent) {
      toast('Sesión guardada: ' + s.points.length + ' puntos de mirada.', 'ok', 4500);
    }
    saveSessionToServer(s);
    return true;
  }

  function finishCalibration() {
    if (!state.calibrating) return;
    state.calibrating = false;
    state.gazeSeen = false;
    calib.hidden = true;
    layer.hidden = true;
    beginSession();
    try {
      window.webgazer.addMouseEventListeners();
    } catch (err) {
      console.warn('[gaze] No se pudieron reactivar los eventos de ratón', err);
    }
    toast('Calibración completa. Sesión de mirada iniciada; el círculo sigue tu mirada.', 'ok', 5000);
    setTimeout(function () {
      if (state.on && !state.gazeSeen) {
        toast('No se detecta la mirada. Revisa la cámara, la luz y vuelve a calibrar.', 'error', 6500);
      }
    }, 3200);
  }

  function onGaze(data) {
    if (!state.on || state.calibrating) return;
    if (!data || !isFinite(data.x) || !isFinite(data.y)) {
      if (state.gazeHide) clearTimeout(state.gazeHide);
      state.gazeHide = setTimeout(function () { layer.hidden = true; }, 1500);
      return;
    }
    if (state.gazeHide) { clearTimeout(state.gazeHide); state.gazeHide = null; }
    var x = Math.max(0, Math.min(window.innerWidth - 1, data.x));
    var y = Math.max(0, Math.min(window.innerHeight - 1, data.y));
    state.gazeSeen = true;
    zone.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (layer.hidden) layer.hidden = false;
    recordGazePoint(x, y);
  }

  function stopTracking(message) {
    var wasOn = state.on || state.starting || state.calibrating;
    endSession();
    state.on = false;
    state.starting = false;
    state.calibrating = false;
    state.locked = false;
    if (state.gazeHide) { clearTimeout(state.gazeHide); state.gazeHide = null; }
    calib.hidden = true;
    layer.hidden = true;
    setToggle(false, false);
    if (!wasOn) return;

    var wg = window.webgazer;
    if (wg) {
      try { wg.removeMouseEventListeners(); } catch (err) {}
      try { wg.clearGazeListener(); } catch (err) {}
      try { wg.pause(); } catch (err) {}
      try { if (wg.stopVideo) wg.stopVideo(); } catch (err) {}
      try { wg.end(); } catch (err) {}
    }
    toast(message || 'Seguimiento ocular desactivado.', 'info', 3200);
  }

  async function startTracking() {
    if (state.on || state.starting) return;
    if (!window.webgazer) {
      toast('No se pudo cargar WebGazer. Revisa que el archivo js/vendor/webgazer.js exista.', 'error', 6500);
      return;
    }

    state.starting = true;
    setToggle(false, true);
    layer.hidden = true;
    toast('Permite el acceso a la cámara para iniciar el seguimiento ocular.', 'info', 5200);

    var wg = window.webgazer;
    try {
      // Recursos locales de MediaPipe para no depender de CDN.
      wg.params.faceMeshSolutionPath = new URL('mediapipe/face_mesh', document.baseURI).href;
      wg.setRegression('ridge');
      wg.setTracker('TFFacemesh');
      wg.applyKalmanFilter(true);
      wg.saveDataAcrossSessions(false);
      wg.showVideoPreview(false);
      wg.showPredictionPoints(false);
      wg.params.showFaceOverlay = false;
      wg.params.showFaceFeedbackBox = false;
      wg.params.showVideo = false;
      wg.params.showGazeDot = false;
      wg.setGazeListener(onGaze);

      await wg.begin();
      wg.showVideoPreview(false);
      wg.showPredictionPoints(false);
      try { wg.removeMouseEventListeners(); } catch (err) {}

      // Cada activación empieza con una calibración limpia.
      try { await wg.clearData(); } catch (err) {}

      state.starting = false;
      state.on = true;
      setToggle(true, false);
      showCalibration();
      toast('Cámara activa. Calibra la mirada con los 35 puntos.', 'info', 5000);
    } catch (err) {
      console.error('[gaze] Error al iniciar WebGazer', err);
      state.starting = false;
      state.on = false;
      setToggle(false, false);
      try { wg.end(); } catch (e) {}
      toast('No se pudo activar la cámara. Revisa el permiso del navegador y que la cámara no esté en uso.', 'error', 7000);
    }
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
    } catch (err) {
      return new Date(ts).toLocaleString();
    }
  }

  function heatColor(t) {
    var stops = [
      [0.00, 14, 22, 72, 0.0],
      [0.12, 30, 80, 220, 0.45],
      [0.30, 0, 190, 220, 0.62],
      [0.50, 0, 200, 120, 0.78],
      [0.70, 235, 220, 40, 0.88],
      [0.88, 255, 110, 20, 0.95],
      [1.00, 255, 40, 10, 1.0]
    ];
    var a = stops[0], b = stops[stops.length - 1];
    for (var i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) { a = stops[i - 1]; b = stops[i]; break; }
    }
    var span = b[0] - a[0] || 1;
    var k = Math.max(0, Math.min(1, (t - a[0]) / span));
    return [
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
      Math.round(a[3] + (b[3] - a[3]) * k),
      a[4] + (b[4] - a[4]) * k
    ];
  }

  function paintHeatmap(session, canvas, W, H, dpr, darkBg) {
    if (!canvas) return false;
    W = Math.max(1, Math.round(W));
    H = Math.max(1, Math.round(H));
    dpr = dpr || 1;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (darkBg) {
      ctx.fillStyle = '#0A0812';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (!session || !session.points || session.points.length < 2) return false;

    // Densidad en baja resolución para que el mapa sea fluido.
    var scale = 0.25;
    var w = Math.max(1, Math.ceil(W * scale));
    var h = Math.max(1, Math.ceil(H * scale));
    var density = document.createElement('canvas');
    density.width = w;
    density.height = h;
    var dctx = density.getContext('2d', { willReadFrequently: true });
    dctx.fillStyle = '#000';
    dctx.fillRect(0, 0, w, h);
    dctx.globalCompositeOperation = 'lighter';

    var sx = W / (session.width || W);
    var sy = H / (session.height || H);
    var radius = Math.max(12, 62 * scale);
    session.points.forEach(function (p) {
      var px = Math.max(0, Math.min(W - 1, p.x * sx)) * scale;
      var py = Math.max(0, Math.min(H - 1, p.y * sy)) * scale;
      var g = dctx.createRadialGradient(px, py, 0, px, py, radius);
      g.addColorStop(0, 'rgba(255,255,255,0.16)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.08)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      dctx.fillStyle = g;
      dctx.beginPath();
      dctx.arc(px, py, radius, 0, Math.PI * 2);
      dctx.fill();
    });

    var src = dctx.getImageData(0, 0, w, h).data;
    var max = 1;
    for (var i = 0; i < src.length; i += 4) {
      if (src[i] > max) max = src[i];
    }

    var heatImage = dctx.createImageData(w, h);
    for (var j = 0; j < src.length; j += 4) {
      var v = src[j] / max;
      if (v < 0.025) continue;
      var c = heatColor(Math.pow(v, 0.62));
      heatImage.data[j] = c[0];
      heatImage.data[j + 1] = c[1];
      heatImage.data[j + 2] = c[2];
      heatImage.data[j + 3] = Math.round(c[3] * 255);
    }

    var colorized = document.createElement('canvas');
    colorized.width = w;
    colorized.height = h;
    colorized.getContext('2d').putImageData(heatImage, 0, 0);

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(colorized, 0, 0, canvas.width, canvas.height);
    return true;
  }

  function renderHeatmap(session) {
    if (!heatCanvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = Math.max(1, window.innerWidth);
    var H = Math.max(1, window.innerHeight);
    heatCanvas.style.width = '100%';
    heatCanvas.style.height = '100%';
    var ok = paintHeatmap(session, heatCanvas, W, H, dpr, false);
    if (!ok) {
      if (heatEmpty) heatEmpty.hidden = false;
      return;
    }
    if (heatEmpty) heatEmpty.hidden = true;

    if (heatMeta) {
      var dur = session.duration || ((session.endedAt || Date.now()) - session.startedAt) || 0;
      heatMeta.textContent = formatDate(session.startedAt) + ' · ' +
        Math.max(1, Math.round(dur / 1000)) + ' s · ' +
        session.points.length + ' puntos';
    }
  }

  function sessionHeatmapPng(session) {
    if (!session || !session.points || session.points.length < 2) return null;
    var canvas = document.createElement('canvas');
    var W = session.width || window.innerWidth;
    var H = session.height || window.innerHeight;
    paintHeatmap(session, canvas, W, H, 1, true);
    try {
      return canvas.toDataURL('image/png');
    } catch (err) {
      console.warn('[gaze] No se pudo generar el PNG del mapa de calor', err);
      return null;
    }
  }

  function populateHeatSelect(index) {
    if (!heatSelect) return;
    heatSelect.innerHTML = '';
    sessions.forEach(function (s, i) {
      var opt = document.createElement('option');
      opt.value = String(i);
      var dur = s.duration || ((s.endedAt || s.startedAt) - s.startedAt) || 0;
      opt.textContent = formatDate(s.startedAt) + ' · ' +
        Math.max(1, Math.round(dur / 1000)) + ' s · ' + s.points.length + ' pts';
      heatSelect.appendChild(opt);
    });
    var idx = Math.max(0, Math.min(index, sessions.length - 1));
    heatSelect.value = String(idx);
    renderHeatmap(sessions[idx]);
  }

  async function openHeatmap() {
    if (!heat || !heatSelect) return;
    await refreshServerSessions();
    if (!sessions.length) {
      toast('Aún no hay sesiones. Activa el seguimiento ocular y completa una sesión.', 'info', 4800);
      return;
    }
    if (state.on || state.starting || state.calibrating) {
      stopTracking('Sesión guardada. Abriendo mapa de calor.');
    }
    if (!sessions.length) return;
    if (heatToggle) heatToggle.setAttribute('aria-expanded', 'true');
    if (heatWrap) heatWrap.classList.add('is-on');
    heat.hidden = false;
    populateHeatSelect(sessions.length - 1);
    setTimeout(function () {
      if (heatClose) heatClose.focus({ preventScroll: true });
    }, 40);
  }

  function closeHeatmap() {
    if (!heat) return;
    heat.hidden = true;
    if (heatToggle) {
      heatToggle.setAttribute('aria-expanded', 'false');
      heatToggle.focus({ preventScroll: true });
    }
    if (heatWrap) heatWrap.classList.remove('is-on');
  }

  if (heatToggle) {
    heatToggle.addEventListener('click', function () {
      if (heat && !heat.hidden) closeHeatmap();
      else openHeatmap();
    });
  }
  if (heatClose) heatClose.addEventListener('click', closeHeatmap);
  if (heat) {
    heat.addEventListener('click', function (event) {
      if (event.target === heat) closeHeatmap();
    });
  }
  if (heatSelect) {
    heatSelect.addEventListener('change', function () {
      renderHeatmap(sessions[Number(heatSelect.value)]);
    });
  }
  if (heatDownload) {
    heatDownload.addEventListener('click', function () {
      var s = sessions[Number(heatSelect.value)];
      if (!s) return;
      var blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'wayfinder-mirada-' + s.id + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    });
  }
  if (heatDelete) {
    heatDelete.addEventListener('click', async function () {
      var idx = Number(heatSelect.value);
      var session = sessions[idx];
      if (!session) return;
      if (!window.confirm('¿Borrar esta sesión de mirada?')) return;
      sessions.splice(idx, 1);
      saveSessions();
      updateHeatButton();
      try {
        await fetch(SERVER_API + '/' + encodeURIComponent(session.id), { method: 'DELETE' });
      } catch (err) {
        console.warn('[gaze] No se pudo borrar la sesión del servidor', err);
      }
      if (!sessions.length) {
        closeHeatmap();
        toast('Sesión borrada. No quedan sesiones.', 'info', 3600);
        return;
      }
      populateHeatSelect(Math.min(idx, sessions.length - 1));
    });
  }

  toggle.addEventListener('click', function () {
    if (state.on || state.starting) stopTracking();
    else startTracking();
  });

  if (cancel) {
    cancel.addEventListener('click', function () {
      stopTracking('Calibración cancelada.');
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (heat && !heat.hidden) {
      event.preventDefault();
      closeHeatmap();
      return;
    }
    if (!calib.hidden) {
      event.preventDefault();
      stopTracking('Calibración cancelada.');
    }
  });

  window.addEventListener('beforeunload', function () {
    endSession(true);
  });

  setToggle(false, false);
  updateHeatButton();
  refreshServerSessions();
})();
