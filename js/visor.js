/* Visor local de sesiones de mirada.
   Lee /api/gaze/sessions y, si la API no está disponible, cae a localStorage. */
(function () {
  'use strict';

  var STORE_KEY = 'tesis-ia-gaze-sessions-v1';
  var API = '/api/gaze/sessions';
  var state = {
    sessions: [],
    selectedId: null,
    source: 'server',
    loading: true
  };

  var el = {
    count: document.getElementById('session-count'),
    listCount: document.getElementById('list-count'),
    list: document.getElementById('session-list'),
    emptyList: document.getElementById('empty-list'),
    listNote: document.getElementById('list-note'),
    detail: document.getElementById('detail'),
    emptyState: document.getElementById('empty-state'),
    title: document.getElementById('detail-title'),
    subtitle: document.getElementById('detail-subtitle'),
    chips: document.getElementById('detail-chips'),
    json: document.getElementById('json-link'),
    png: document.getElementById('png-link'),
    del: document.getElementById('delete-btn'),
    heatImg: document.getElementById('heatmap-img'),
    heatCanvas: document.getElementById('heatmap-canvas'),
    heatSource: document.getElementById('heatmap-source'),
    pathCanvas: document.getElementById('path-canvas'),
    pathFrame: document.querySelector('.path-frame'),
    mDuration: document.getElementById('m-duration'),
    mPoints: document.getElementById('m-points'),
    mRate: document.getElementById('m-rate'),
    mZone: document.getElementById('m-zone'),
    mScreen: document.getElementById('m-screen'),
    mModel: document.getElementById('m-model'),
    fileJson: document.getElementById('file-json'),
    filePng: document.getElementById('file-png'),
    fileId: document.getElementById('file-id'),
    toast: document.getElementById('toast'),
    refresh: document.getElementById('refresh-btn')
  };

  var toastTimer = null;

  function toast(message, tone) {
    if (!el.toast) return;
    el.toast.textContent = message || '';
    el.toast.setAttribute('data-tone', tone || 'info');
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, 4200);
  }

  function formatDate(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
    } catch (err) {
      return new Date(ts).toLocaleString();
    }
  }

  function formatDuration(ms) {
    if (!ms || ms < 0) return '—';
    var s = ms / 1000;
    if (s >= 60) {
      var m = Math.floor(s / 60);
      var rem = Math.round(s % 60);
      return m + ' min ' + rem + ' s';
    }
    return s.toFixed(1).replace('.', ',') + ' s';
  }

  function formatNumber(n) {
    return String(n == null ? '' : n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function formatRate(session) {
    var dur = session.duration || 0;
    if (!dur || !session.points || !session.points.length) return '—';
    return (session.points.length / (dur / 1000)).toFixed(1).replace('.', ',') + ' Hz';
  }

  function modelLabel(session) {
    if (!session.model) return 'WebGazer (anterior)';
    if (session.model === 'mediapipe-facemesh-ridge-v1') return 'MediaPipe + ridge';
    if (session.model === 'webgazer-ridge-v1') return 'WebGazer + ridge';
    return session.model;
  }

  function topZone(session) {
    var points = session.points || [];
    if (!points.length) return '—';
    var W = session.width || 1;
    var H = session.height || 1;
    var cells = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    points.forEach(function (p) {
      var c = Math.max(0, Math.min(2, Math.floor((p.x / W) * 3)));
      var r = Math.max(0, Math.min(2, Math.floor((p.y / H) * 3)));
      cells[r][c] += 1;
    });
    var best = { n: -1, r: 1, c: 1 };
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        if (cells[r][c] > best.n) best = { n: cells[r][c], r: r, c: c };
      }
    }
    var rows = ['arriba', 'centro', 'abajo'];
    var cols = ['izquierda', 'centro', 'derecha'];
    var label = rows[best.r] === 'centro' && cols[best.c] === 'centro'
      ? 'centro'
      : rows[best.r] + ' ' + cols[best.c];
    return label + ' · ' + Math.round((best.n / points.length) * 100) + '%';
  }

  function readLocal() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter(function (s) {
        return s && s.id && Array.isArray(s.points);
      }) : [];
    } catch (err) {
      return [];
    }
  }

  function removeLocalSession(id) {
    try {
      var list = readLocal().filter(function (s) { return s.id !== id; });
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch (err) {}
  }

  function mergeSessions(server, local) {
    var byId = new Map();
    (local || []).forEach(function (s) { if (s && s.id) byId.set(s.id, s); });
    (server || []).forEach(function (s) { if (s && s.id) byId.set(s.id, s); });
    return Array.from(byId.values()).sort(function (a, b) {
      return (b.startedAt || 0) - (a.startedAt || 0);
    });
  }

  async function load() {
    state.loading = true;
    if (el.listNote) el.listNote.hidden = true;
    var server = null;
    try {
      var res = await fetch(API, { cache: 'no-store' });
      if (res.ok) {
        var data = await res.json();
        if (data && data.ok && Array.isArray(data.sessions)) server = data.sessions;
      }
    } catch (err) {
      server = null;
    }
    state.source = server ? 'server' : 'local';
    var local = readLocal();
    state.sessions = mergeSessions(server, local);
    state.loading = false;
    if (el.listNote) {
      if (!server) {
        el.listNote.textContent = 'La API no está disponible. Se muestran solo las sesiones guardadas en este navegador; usa node server.js para leer gaze-sessions/.';
        el.listNote.hidden = false;
      } else if (server && local.length && server.length === 0) {
        el.listNote.textContent = 'Hay sesiones en este navegador que aún no están en el servidor. Se muestran igualmente.';
        el.listNote.hidden = false;
      }
    }
    renderList();
    var fromUrl = new URLSearchParams(window.location.search).get('id');
    var id = fromUrl && state.sessions.some(function (s) { return s.id === fromUrl; })
      ? fromUrl
      : (state.sessions[0] ? state.sessions[0].id : null);
    if (id) selectSession(id, false);
    else showEmpty();
  }

  function renderList() {
    if (!el.list) return;
    el.list.innerHTML = '';
    var n = state.sessions.length;
    if (el.count) el.count.textContent = n + (n === 1 ? ' sesión' : ' sesiones');
    if (el.listCount) el.listCount.textContent = String(n);
    if (el.emptyList) el.emptyList.hidden = n > 0;
    if (!n) return;

    state.sessions.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'session-card' + (s.id === state.selectedId ? ' is-selected' : '');
      b.dataset.id = s.id;
      b.setAttribute('aria-pressed', s.id === state.selectedId ? 'true' : 'false');

      var date = document.createElement('span');
      date.className = 'sc-date';
      date.textContent = formatDate(s.startedAt);

      var meta = document.createElement('span');
      meta.className = 'sc-meta';
      meta.textContent = formatDuration(s.duration) + ' · ' + formatNumber(s.points.length) + ' puntos · ' + modelLabel(s);

      var id = document.createElement('span');
      id.className = 'sc-id';
      id.textContent = s.id;

      b.appendChild(date);
      b.appendChild(meta);
      b.appendChild(id);
      b.addEventListener('click', function () { selectSession(s.id, true); });
      el.list.appendChild(b);
    });
  }

  function selectSession(id, updateUrl) {
    var session = state.sessions.filter(function (s) { return s.id === id; })[0];
    if (!session) return;
    state.selectedId = id;
    renderList();
    if (el.detail) el.detail.hidden = false;
    if (el.emptyState) el.emptyState.hidden = true;
    renderDetail(session);
    if (updateUrl) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('id', id);
        history.replaceState(null, '', url);
      } catch (err) {}
    }
    if (el.detail) el.detail.scrollTop = 0;
  }

  function addChip(text) {
    if (!el.chips) return;
    var span = document.createElement('span');
    span.className = 'chip';
    span.textContent = text;
    el.chips.appendChild(span);
  }

  function renderDetail(session) {
    var date = formatDate(session.startedAt);
    if (el.title) el.title.textContent = date;
    if (el.subtitle) el.subtitle.textContent = 'Sesión ' + session.id + ' · ' + modelLabel(session);
    if (el.chips) {
      el.chips.innerHTML = '';
      addChip(modelLabel(session));
      addChip(formatDuration(session.duration));
      addChip(formatNumber(session.points.length) + ' puntos');
      addChip((session.width || '—') + ' × ' + (session.height || '—'));
    }

    var jsonPath = 'gaze-sessions/' + session.id + '.json';
    var pngPath = 'gaze-sessions/' + session.id + '.png';
    if (el.json) {
      el.json.href = '/' + jsonPath;
      el.json.setAttribute('download', 'wayfinder-mirada-' + session.id + '.json');
    }
    if (el.png) {
      el.png.href = '/' + pngPath;
      el.png.setAttribute('download', 'wayfinder-mirada-' + session.id + '.png');
    }
    if (el.fileJson) el.fileJson.textContent = jsonPath;
    if (el.filePng) el.filePng.textContent = pngPath;
    if (el.fileId) el.fileId.textContent = session.id;

    if (el.mDuration) el.mDuration.textContent = formatDuration(session.duration);
    if (el.mPoints) el.mPoints.textContent = formatNumber(session.points.length);
    if (el.mRate) el.mRate.textContent = formatRate(session);
    if (el.mZone) el.mZone.textContent = topZone(session);
    if (el.mScreen) el.mScreen.textContent = (session.width || '—') + ' × ' + (session.height || '—');
    if (el.mModel) el.mModel.textContent = modelLabel(session);

    renderHeatmap(session);
    drawPath(session);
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

  function drawGeneratedHeatmap(canvas, session) {
    if (!canvas) return;
    var W = Math.max(1, session.width || 1440);
    var H = Math.max(1, session.height || 800);
    var outW = 1000;
    var outH = Math.max(1, Math.round(outW * H / W));
    canvas.width = outW;
    canvas.height = outH;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0A0812';
    ctx.fillRect(0, 0, outW, outH);

    if (!session.points || session.points.length < 2) return;

    var scale = 0.25;
    var w = Math.ceil(outW * scale);
    var h = Math.ceil(outH * scale);
    var density = document.createElement('canvas');
    density.width = w;
    density.height = h;
    var dctx = density.getContext('2d', { willReadFrequently: true });
    dctx.fillStyle = '#000';
    dctx.fillRect(0, 0, w, h);
    dctx.globalCompositeOperation = 'lighter';
    var sx = outW / W;
    var sy = outH / H;
    var radius = Math.max(12, 62 * scale);
    session.points.forEach(function (p) {
      var x = Math.max(0, Math.min(outW - 1, p.x * sx)) * scale;
      var y = Math.max(0, Math.min(outH - 1, p.y * sy)) * scale;
      var g = dctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, 'rgba(255,255,255,0.16)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.08)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      dctx.fillStyle = g;
      dctx.beginPath();
      dctx.arc(x, y, radius, 0, Math.PI * 2);
      dctx.fill();
    });

    var src = dctx.getImageData(0, 0, w, h).data;
    var max = 1;
    for (var i = 0; i < src.length; i += 4) if (src[i] > max) max = src[i];
    var heat = dctx.createImageData(w, h);
    for (var j = 0; j < src.length; j += 4) {
      var v = src[j] / max;
      if (v < 0.025) continue;
      var c = heatColor(Math.pow(v, 0.62));
      heat.data[j] = c[0];
      heat.data[j + 1] = c[1];
      heat.data[j + 2] = c[2];
      heat.data[j + 3] = Math.round(c[3] * 255);
    }
    var colorized = document.createElement('canvas');
    colorized.width = w;
    colorized.height = h;
    colorized.getContext('2d').putImageData(heat, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(colorized, 0, 0, outW, outH);
  }

  function renderHeatmap(session) {
    if (!el.heatImg || !el.heatCanvas) return;
    var pngPath = 'gaze-sessions/' + session.id + '.png';
    el.heatImg.hidden = false;
    el.heatCanvas.hidden = true;
    if (el.heatSource) el.heatSource.textContent = 'PNG guardado';
    el.heatImg.onload = function () {
      if (state.selectedId !== session.id) return;
      el.heatImg.hidden = false;
      el.heatCanvas.hidden = true;
      if (el.heatSource) el.heatSource.textContent = 'PNG guardado';
      if (el.png) el.png.hidden = false;
      if (el.filePng) el.filePng.textContent = pngPath;
    };
    el.heatImg.onerror = function () {
      if (state.selectedId !== session.id) return;
      el.heatImg.hidden = true;
      el.heatCanvas.hidden = false;
      if (el.heatSource) el.heatSource.textContent = 'Generado desde puntos';
      if (el.png) el.png.hidden = true;
      if (el.filePng) el.filePng.textContent = 'No disponible (se genera desde puntos)';
      drawGeneratedHeatmap(el.heatCanvas, session);
    };
    el.heatImg.src = '/gaze-sessions/' + encodeURIComponent(session.id) + '.png?v=' + (session.endedAt || session.startedAt || 1);
  }

  function drawPath(session) {
    var canvas = el.pathCanvas;
    if (!canvas) return;
    var W = Math.max(1, session.width || 1440);
    var H = Math.max(1, session.height || 800);
    var outW = 1200;
    var outH = Math.max(1, Math.round(outW * H / W));
    canvas.width = outW;
    canvas.height = outH;
    if (el.pathFrame) el.pathFrame.style.aspectRatio = W + ' / ' + H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FCFBFF';
    ctx.fillRect(0, 0, outW, outH);

    var pad = 24;
    ctx.strokeStyle = 'rgba(74, 48, 189, .08)';
    ctx.lineWidth = 1;
    for (var gx = 0; gx <= 4; gx++) {
      var x = pad + (outW - pad * 2) * gx / 4;
      ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, outH - pad); ctx.stroke();
    }
    for (var gy = 0; gy <= 3; gy++) {
      var y = pad + (outH - pad * 2) * gy / 3;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(outW - pad, y); ctx.stroke();
    }

    var points = session.points || [];
    if (points.length < 2) {
      ctx.fillStyle = '#777287';
      ctx.font = '16px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Sin puntos suficientes', outW / 2, outH / 2);
      return;
    }

    function map(p) {
      return {
        x: pad + (Math.max(0, Math.min(W, p.x)) / W) * (outW - pad * 2),
        y: pad + (Math.max(0, Math.min(H, p.y)) / H) * (outH - pad * 2)
      };
    }

    ctx.beginPath();
    points.forEach(function (p, i) {
      var q = map(p);
      if (i === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    });
    ctx.strokeStyle = 'rgba(74, 48, 189, .13)';
    ctx.lineWidth = 1;
    ctx.stroke();

    points.forEach(function (p) {
      var q = map(p);
      ctx.beginPath();
      ctx.arc(q.x, q.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(74, 48, 189, .38)';
      ctx.fill();
    });

    var first = map(points[0]);
    var last = map(points[points.length - 1]);
    ctx.beginPath(); ctx.arc(first.x, first.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#0B5D54'; ctx.fill();
    ctx.beginPath(); ctx.arc(last.x, last.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#A8221A'; ctx.fill();
  }

  function showEmpty() {
    state.selectedId = null;
    var title = document.getElementById('empty-title');
    var copy = document.getElementById('empty-copy');
    if (title) {
      title.textContent = state.sessions.length ? 'Selecciona una sesión' : 'Aún no hay sesiones';
    }
    if (copy) {
      copy.textContent = state.sessions.length
        ? 'Elige una sesión de la izquierda para ver su heatmap, sus métricas y el recorrido de mirada.'
        : 'Activa el seguimiento en el prototipo, calibra y usa la interfaz. Al desactivar el ojo se guardará la sesión aquí.';
    }
    if (el.detail) el.detail.hidden = true;
    if (el.emptyState) el.emptyState.hidden = false;
    renderList();
  }

  async function deleteSelected() {
    var session = state.sessions.filter(function (s) { return s.id === state.selectedId; })[0];
    if (!session) return;
    if (!window.confirm('¿Borrar la sesión ' + session.id + '? Se eliminarán el JSON y el PNG.')) return;
    var ok = true;
    try {
      var res = await fetch(API + '/' + encodeURIComponent(session.id), { method: 'DELETE' });
      ok = res.ok;
    } catch (err) {
      ok = false;
    }
    removeLocalSession(session.id);
    state.sessions = state.sessions.filter(function (s) { return s.id !== session.id; });
    toast(ok ? 'Sesión eliminada del servidor y del navegador.' : 'Sesión eliminada del navegador; revisa el servidor.', ok ? 'ok' : 'error');
    if (!state.sessions.length) {
      showEmpty();
      return;
    }
    selectSession(state.sessions[0].id, true);
  }

  if (el.json) {
    el.json.addEventListener('click', function (event) {
      var session = state.sessions.filter(function (s) { return s.id === state.selectedId; })[0];
      if (!session) return;
      event.preventDefault();
      var blob = new Blob([JSON.stringify(session, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'wayfinder-mirada-' + session.id + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    });
  }

  if (el.refresh) {
    el.refresh.addEventListener('click', function () {
      load().then(function () { toast('Lista actualizada.', 'ok'); });

    });
  }
  if (el.del) el.del.addEventListener('click', deleteSelected);

  window.addEventListener('popstate', function () {
    var id = new URLSearchParams(window.location.search).get('id');
    if (id) selectSession(id, false);
  });

  load();
})();
