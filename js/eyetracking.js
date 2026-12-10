/* Seguimiento ocular opcional con MediaPipe Face Mesh + regresión ridge propia.
   - Usa iris y landmarks faciales locales (mediapipe/face_mesh).
   - Calibra con 35 puntos, guarda sesiones y genera un heatmap por sesión.
   - No usa WebGazer. */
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
  var MODEL_NAME = 'mediapipe-facemesh-ridge-v1';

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
    session: null,
    video: null,
    stream: null,
    faceMesh: null,
    looping: false,
    lastFeatures: null,
    calibSamples: [],
    calibW: 0,
    calibH: 0,
    model: null,
    smooth: null,
    lastRestartToast: 0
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
      toast(data.files && data.files.png
        ? 'Sesión guardada en gaze-sessions/ (JSON + PNG).'
        : 'Sesión guardada en gaze-sessions/ (JSON).', 'ok', 5000);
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
      ? 'Iniciando MediaPipe Face Mesh…'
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
    state.calibSamples = [];
    state.calibW = Math.max(1, window.innerWidth);
    state.calibH = Math.max(1, window.innerHeight);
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
    var samples = 0;
    function tick() {
      if (!state.calibrating) return;
      if (state.lastFeatures) {
        state.calibSamples.push({
          features: state.lastFeatures.slice(),
          x: x / state.calibW,
          y: y / state.calibH
        });
      }
      samples += 1;
      if (samples < 3) setTimeout(tick, 100);
    }
    tick();
  }

  function onPointClick(event) {
    event.preventDefault();
    if (!state.calibrating || state.locked) return;
    if (!state.lastFeatures) {
      toast('No se detecta el rostro. Acomódate frente a la cámara y vuelve a intentarlo.', 'error', 3800);
      return;
    }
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

  function finishCalibration() {
    if (!state.calibrating) return;
    state.calibrating = false;

    if (state.calibSamples.length < 30) {
      calib.hidden = true;
      stopTracking('No se pudo calibrar: se detectó el rostro en muy pocos puntos.');
      return;
    }

    try {
      state.model = fitRidge(state.calibSamples, 1);
    } catch (err) {
      console.error('[gaze] No se pudo entrenar el modelo', err);
      calib.hidden = true;
      stopTracking('No se pudo entrenar el modelo de mirada. Vuelve a calibrar.');
      return;
    }

    state.gazeSeen = false;
    state.smooth = null;
    calib.hidden = true;
    layer.hidden = true;
    beginSession();
    toast('Calibración completa. Modelo MediaPipe activo; el círculo sigue tu mirada.', 'ok', 5200);
    setTimeout(function () {
      if (state.on && !state.gazeSeen) {
        toast('No se detecta la mirada. Revisa la cámara, la luz y vuelve a calibrar.', 'error', 6500);
      }
    }, 3200);
  }

  function beginSession() {
    state.session = {
      id: 'g' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      model: MODEL_NAME,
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
    s.points.push({ x: Math.round(x), y: Math.round(y), t: now - s.startedAt });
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
    if (!silent) toast('Sesión guardada: ' + s.points.length + ' puntos de mirada.', 'ok', 4500);
    saveSessionToServer(s);
    return true;
  }

  function updateGaze(x, y) {
    x = Math.max(0, Math.min(window.innerWidth - 1, x));
    y = Math.max(0, Math.min(window.innerHeight - 1, y));
    state.gazeSeen = true;
    zone.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (layer.hidden) layer.hidden = false;
    recordGazePoint(x, y);
  }

  function scheduleGazeHide() {
    if (state.gazeHide) clearTimeout(state.gazeHide);
    state.gazeHide = setTimeout(function () { layer.hidden = true; }, 1400);
  }

  function onFaceResults(results) {
    if (!state.on) return;
    var landmarks = results && results.multiFaceLandmarks && results.multiFaceLandmarks[0];
    if (!landmarks) {
      state.lastFeatures = null;
      scheduleGazeHide();
      return;
    }
    var features = extractFeatures(landmarks);
    if (!features) {
      state.lastFeatures = null;
      scheduleGazeHide();
      return;
    }
    state.lastFeatures = features;
    if (!state.calibrating && state.model) {
      var p = predict(features);
      if (p) updateGaze(p.x, p.y);
    }
  }

  function createFaceMesh() {
    var faceMesh = new window.FaceMesh({
      locateFile: function (file) {
        return new URL('mediapipe/face_mesh/' + file, document.baseURI).href;
      }
    });
    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
    faceMesh.onResults(onFaceResults);
    return faceMesh;
  }

  async function restartFaceMesh() {
    if (!state.looping || !state.on) return;
    try {
      if (state.faceMesh) await state.faceMesh.close();
    } catch (err) {}
    state.faceMesh = null;
    await new Promise(function (resolve) { setTimeout(resolve, 700); });
    if (!state.looping || !state.on) return;
    try {
      state.faceMesh = createFaceMesh();
      await state.faceMesh.initialize();
      var now = Date.now();
      if (now - state.lastRestartToast > 5000) {
        state.lastRestartToast = now;
        toast('Rastreador facial reiniciado. Mantén el rostro dentro de la cámara.', 'info', 3600);
      }
    } catch (err) {
      console.warn('[gaze] No se pudo reiniciar Face Mesh', err);
    }
  }

  async function faceLoop() {
    if (!state.looping) return;
    if (!state.faceMesh || !state.video) {
      setTimeout(faceLoop, 100);
      return;
    }
    var started = Date.now();
    try {
      await state.faceMesh.send({ image: state.video });
    } catch (err) {
      console.warn('[gaze] Error al procesar el fotograma', err);
      await restartFaceMesh();
    }
    if (!state.looping) return;
    var elapsed = Date.now() - started;
    setTimeout(faceLoop, Math.max(8, 33 - elapsed));
  }

  function cleanupCamera() {
    state.looping = false;
    if (state.faceMesh) {
      try { state.faceMesh.close(); } catch (err) {}
      state.faceMesh = null;
    }
    if (state.stream) {
      try { state.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (err) {}
      state.stream = null;
    }
    if (state.video) {
      try { state.video.pause(); state.video.srcObject = null; } catch (err) {}
      try { state.video.remove(); } catch (err) {}
      state.video = null;
    }
    state.lastFeatures = null;
    state.model = null;
    state.smooth = null;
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
    cleanupCamera();
    if (!wasOn) return;
    toast(message || 'Seguimiento ocular desactivado.', 'info', 3200);
  }

  async function startTracking() {
    if (state.on || state.starting) return;
    if (typeof window.FaceMesh !== 'function') {
      toast('No se pudo cargar MediaPipe Face Mesh. Revisa mediapipe/face_mesh/face_mesh.js.', 'error', 6500);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('Este navegador no permite acceder a la cámara.', 'error', 6500);
      return;
    }

    state.starting = true;
    setToggle(false, true);
    layer.hidden = true;
    toast('Iniciando MediaPipe Face Mesh y cámara…', 'info', 5200);

    try {
      var stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      state.stream = stream;

      var video = document.createElement('video');
      video.autoplay = true;
      video.muted = true;
      video.playsInline = true;
      video.style.cssText = 'position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none;';
      video.srcObject = stream;
      document.body.appendChild(video);
      state.video = video;
      video.play().catch(function () {});
      await new Promise(function (resolve) {
        if (video.readyState >= 2) return resolve();
        var done = false;
        function finish() {
          if (done) return;
          done = true;
          resolve();
        }
        video.addEventListener('loadeddata', finish, { once: true });
        setTimeout(finish, 1200);
      });

      state.faceMesh = createFaceMesh();
      await state.faceMesh.initialize();

      state.starting = false;
      state.on = true;
      state.model = null;
      state.smooth = null;
      state.lastFeatures = null;
      setToggle(true, false);
      showCalibration();
      state.looping = true;
      faceLoop();
      toast('Cámara activa. Calibra la mirada con los 35 puntos.', 'info', 5000);
    } catch (err) {
      console.error('[gaze] Error al iniciar MediaPipe', err);
      state.starting = false;
      state.on = false;
      setToggle(false, false);
      cleanupCamera();
      toast('No se pudo iniciar MediaPipe. Revisa el permiso de cámara y que los archivos de mediapipe/face_mesh estén completos.', 'error', 7000);
    }
  }

  /* ---------- Modelo: landmarks -> mirada ---------- */

  function dist(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function avgPoint(lm, ids) {
    var x = 0, y = 0, n = 0;
    for (var i = 0; i < ids.length; i++) {
      var p = lm[ids[i]];
      if (!p) return null;
      x += p.x; y += p.y; n++;
    }
    return n ? { x: x / n, y: y / n } : null;
  }

  function eyeData(lm, outer, inner, upper, lower, irisIds) {
    var o = lm[outer], i = lm[inner], u = lm[upper], l = lm[lower];
    if (!o || !i || !u || !l) return null;
    var minX = Math.min(o.x, i.x), maxX = Math.max(o.x, i.x);
    var minY = Math.min(o.y, i.y, u.y, l.y), maxY = Math.max(o.y, i.y, u.y, l.y);
    var w = Math.max(1e-6, maxX - minX);
    var h = Math.max(1e-6, maxY - minY);
    var iris = avgPoint(lm, irisIds);
    if (!iris) return null;
    return {
      x: (iris.x - minX) / w,
      y: (iris.y - minY) / h,
      open: Math.abs(u.y - l.y) / w
    };
  }

  function extractFeatures(lm) {
    if (!lm || lm.length < 478) return null;
    var left = eyeData(lm, 33, 133, 159, 145, [468, 469, 470, 471, 472]);
    var right = eyeData(lm, 362, 263, 386, 374, [473, 474, 475, 476, 477]);
    if (!left || !right) return null;

    var nose = lm[1], chin = lm[152], forehead = lm[10];
    if (!nose || !chin || !forehead) return null;

    var inter = dist(lm[33], lm[263]);
    if (!(inter > 1e-6)) return null;

    var eyeMidX = (lm[33].x + lm[263].x) / 2;
    var eyeMidY = (lm[33].y + lm[263].y) / 2;
    var yaw = (nose.x - eyeMidX) / inter;
    var pitch = (nose.y - eyeMidY) / inter;
    var roll = Math.atan2(lm[263].y - lm[33].y, lm[263].x - lm[33].x);
    var faceCenterX = (lm[234].x + lm[454].x) / 2;
    var faceCenterY = (forehead.y + chin.y) / 2;
    var avgX = (left.x + right.x) / 2;
    var avgY = (left.y + right.y) / 2;
    var convX = left.x - right.x;
    var convY = left.y - right.y;

    var f = [
      left.x, left.y, right.x, right.y, left.open, right.open,
      avgX, avgY, convX, convY, yaw, pitch, roll,
      faceCenterX, faceCenterY, inter
    ];
    for (var i = 0; i < f.length; i++) {
      if (!isFinite(f[i])) return null;
    }
    return f;
  }

  function expandFeatures(f) {
    var out = f.slice();
    for (var i = 0; i < f.length; i++) out.push(f[i] * f[i]);
    out.push(
      f[6] * f[7],
      f[0] * f[2],
      f[1] * f[3],
      f[10] * f[11],
      f[6] * f[10],
      f[7] * f[11]
    );
    return out;
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function solveLinear(A, b) {
    var n = A.length;
    var M = new Array(n);
    for (var i = 0; i < n; i++) M[i] = A[i].slice().concat([b[i]]);
    for (var col = 0; col < n; col++) {
      var pivot = col;
      for (var r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
      }
      if (Math.abs(M[pivot][col]) < 1e-12) throw new Error('Matriz singular');
      if (pivot !== col) {
        var tmp = M[col]; M[col] = M[pivot]; M[pivot] = tmp;
      }
      var div = M[col][col];
      for (var k = col; k <= n; k++) M[col][k] /= div;
      for (var row = 0; row < n; row++) {
        if (row === col) continue;
        var factor = M[row][col];
        if (!factor) continue;
        for (var k2 = col; k2 <= n; k2++) M[row][k2] -= factor * M[col][k2];
      }
    }
    var x = new Array(n);
    for (var i2 = 0; i2 < n; i2++) x[i2] = M[i2][n];
    return x;
  }

  function fitRidge(samples, lambda) {
    if (!samples.length) throw new Error('Sin muestras');
    var expanded = samples.map(function (s) { return expandFeatures(s.features); });
    var dim = expanded[0].length;
    var n = samples.length;
    var means = new Array(dim).fill(0);
    var stds = new Array(dim).fill(1);

    for (var j = 0; j < dim; j++) {
      var sum = 0;
      for (var i = 0; i < n; i++) sum += expanded[i][j];
      means[j] = sum / n;
      var ss = 0;
      for (var i2 = 0; i2 < n; i2++) {
        var d = expanded[i2][j] - means[j];
        ss += d * d;
      }
      stds[j] = Math.sqrt(ss / Math.max(1, n - 1)) || 1;
    }

    var zRows = expanded.map(function (row) {
      var z = [1];
      for (var k = 0; k < dim; k++) z.push((row[k] - means[k]) / stds[k]);
      return z;
    });

    var p = dim + 1;
    var A = new Array(p);
    var bx = new Array(p).fill(0);
    var by = new Array(p).fill(0);
    for (var a = 0; a < p; a++) {
      A[a] = new Array(p).fill(0);
    }
    for (var s = 0; s < n; s++) {
      var z = zRows[s];
      var tx = samples[s].x;
      var ty = samples[s].y;
      for (var r1 = 0; r1 < p; r1++) {
        bx[r1] += z[r1] * tx;
        by[r1] += z[r1] * ty;
        for (var c1 = 0; c1 < p; c1++) A[r1][c1] += z[r1] * z[c1];
      }
    }
    for (var d2 = 1; d2 < p; d2++) A[d2][d2] += lambda;

    return {
      dim: dim,
      means: means,
      stds: stds,
      wx: solveLinear(A.map(function (row) { return row.slice(); }), bx),
      wy: solveLinear(A.map(function (row) { return row.slice(); }), by)
    };
  }

  function predict(features) {
    var model = state.model;
    if (!model) return null;
    var expanded = expandFeatures(features);
    if (expanded.length !== model.dim) return null;
    var z = [1];
    for (var i = 0; i < model.dim; i++) {
      z.push((expanded[i] - model.means[i]) / model.stds[i]);
    }
    var nx = dot(z, model.wx);
    var ny = dot(z, model.wy);
    if (!isFinite(nx) || !isFinite(ny)) return null;

    var x = nx * window.innerWidth;
    var y = ny * window.innerHeight;
    if (!state.smooth) {
      state.smooth = { x: x, y: y };
    } else {
      var alpha = 0.32;
      state.smooth.x += (x - state.smooth.x) * alpha;
      state.smooth.y += (y - state.smooth.y) * alpha;
    }
    return { x: state.smooth.x, y: state.smooth.y };
  }

  /* ---------- Mapa de calor y sesiones ---------- */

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
