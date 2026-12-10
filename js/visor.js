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
    loading: true,
    samplesLimit: 100,
    playback: null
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
    heatCanvas: document.getElementById('heatmap-canvas'),
    heatFrame: document.getElementById('heatmap-frame'),
    heatSource: document.getElementById('heatmap-source'),
    heatmapCard: document.getElementById('heatmap-card'),
    playbackCard: document.getElementById('playback-card'),
    playbackFrame: document.getElementById('playback-frame'),
    snapshotImg: document.getElementById('snapshot-img'),
    snapshotHeat: document.getElementById('snapshot-heat'),
    snapshotGaze: document.getElementById('snapshot-gaze'),
    snapshotEmpty: document.getElementById('snapshot-empty'),
    playBtn: document.getElementById('play-btn'),
    timeSlider: document.getElementById('time-slider'),
    playbackTime: document.getElementById('playback-time'),
    playbackZone: document.getElementById('playback-zone'),
    playbackState: document.getElementById('playback-state'),
    timelineFrame: document.getElementById('timeline-frame'),
    timelinePlayhead: document.getElementById('timeline-playhead'),
    pathCanvas: document.getElementById('path-canvas'),
    pathFrame: document.querySelector('.path-frame'),
    timelineCanvas: document.getElementById('timeline-canvas'),
    regionBars: document.getElementById('region-bars'),
    elementList: document.getElementById('element-list'),
    samplesBody: document.getElementById('samples-body'),
    samplesCount: document.getElementById('samples-count'),
    samplesMore: document.getElementById('samples-more'),
    samplesNote: document.getElementById('samples-note'),
    mDuration: document.getElementById('m-duration'),
    mPoints: document.getElementById('m-points'),
    mRate: document.getElementById('m-rate'),
    mZone: document.getElementById('m-zone'),
    mScreen: document.getElementById('m-screen'),
    mModel: document.getElementById('m-model'),
    mZoom: document.getElementById('m-zoom'),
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

  function formatTime(ms) {
    var s = Math.max(0, ms || 0) / 1000;
    return s.toFixed(1).replace('.', ',') + ' s';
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
    var points = sortedPoints(session);
    if (!points.length) return '—';
    var durations = pointDurations(session);
    var totals = {};
    var total = 0;
    points.forEach(function (p, i) {
      var region = regionForPoint(p, session);
      var dt = durations[i];
      totals[region] = (totals[region] || 0) + dt;
      total += dt;
    });
    var best = null;
    Object.keys(totals).forEach(function (name) {
      if (!best || totals[name] > best.ms) best = { name: name, ms: totals[name] };
    });
    return best && total
      ? best.name + ' · ' + Math.round((best.ms / total) * 100) + '%'
      : '—';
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

  function stopPlayback() {
    var pb = state.playback;
    if (pb && pb.raf) cancelAnimationFrame(pb.raf);
    if (pb) {
      pb.playing = false;
      pb.raf = null;
    }
    if (el.playBtn) el.playBtn.textContent = 'Reproducir';
    if (el.playbackState) {
      el.playbackState.textContent = 'Pausa';
      el.playbackState.dataset.playing = 'false';
    }
  }

  function pointAt(session, t) {
    var pts = sortedPoints(session);
    if (!pts.length) return null;
    var lo = 0, hi = pts.length - 1, idx = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if ((pts[mid].t || 0) <= t) { idx = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    if (idx < 0) idx = 0;
    var p = pts[idx];
    var next = pts[idx + 1];
    var n = pointNorm(p, session);
    var nx = n.x, ny = n.y;
    if (next && (next.t || 0) > (p.t || 0) && t > p.t) {
      var k = Math.max(0, Math.min(1, (t - p.t) / ((next.t || 0) - (p.t || 0))));
      var n2 = pointNorm(next, session);
      nx += (n2.x - nx) * k;
      ny += (n2.y - ny) * k;
    }
    return { point: p, nx: nx, ny: ny };
  }

  function setupPlayback(session, hasSnapshots) {
    state.playback = {
      session: session,
      duration: Math.max(1, session.duration || 1),
      snapshots: (session.snapshots || []).filter(function (s) { return s && s.file; }).sort(function (a, b) { return (a.t || 0) - (b.t || 0); }),
      time: 0,
      playing: false,
      raf: null,
      lastTs: 0,
      currentSnap: null
    };
    if (!el.playbackCard) return;
    if (!hasSnapshots) {
      el.playbackCard.hidden = true;
      if (el.timelinePlayhead) el.timelinePlayhead.hidden = true;
      return;
    }
    el.playbackCard.hidden = false;
    if (el.playbackFrame) {
      el.playbackFrame.style.aspectRatio = (session.width || 1440) + ' / ' + (session.height || 800);
    }
    if (el.timeSlider) {
      el.timeSlider.max = String(Math.round(state.playback.duration));
      el.timeSlider.value = '0';
    }
    if (el.snapshotImg) {
      el.snapshotImg.removeAttribute('src');
      el.snapshotImg.onload = function () {
        var pb = state.playback;
        if (!pb || !pb.currentSnap) return;
        if (el.snapshotImg.getAttribute('src') !== '/' + pb.currentSnap.file) return;
        if (el.snapshotEmpty) el.snapshotEmpty.hidden = true;
        drawSnapshotHeat(pb.session, pb.currentSnap);
      };
      el.snapshotImg.onerror = function () {
        if (el.snapshotEmpty) el.snapshotEmpty.hidden = false;
        if (el.snapshotGaze) el.snapshotGaze.hidden = true;
      };
    }
    if (el.snapshotHeat) {
      var hc = el.snapshotHeat.getContext('2d');
      hc.clearRect(0, 0, el.snapshotHeat.width, el.snapshotHeat.height);
    }
    if (el.snapshotGaze) el.snapshotGaze.hidden = true;
    if (el.snapshotEmpty) el.snapshotEmpty.hidden = true;
    if (el.playbackState) {
      el.playbackState.textContent = 'Pausa';
      el.playbackState.dataset.playing = 'false';
    }
    if (el.playBtn) el.playBtn.textContent = 'Reproducir';
    updatePlayback(0);
  }

  function updatePlayhead() {
    var pb = state.playback;
    if (!el.timelinePlayhead) return;
    if (!pb || !pb.snapshots.length) {
      el.timelinePlayhead.hidden = true;
      return;
    }
    var chartStart = 132 / 1100;
    var chartEnd = (1100 - 18) / 1100;
    var ratio = Math.max(0, Math.min(1, pb.time / pb.duration));
    el.timelinePlayhead.hidden = false;
    el.timelinePlayhead.style.left = ((chartStart + (chartEnd - chartStart) * ratio) * 100) + '%';
  }

  function drawSnapshotHeat(session, snap) {
    var canvas = el.snapshotHeat;
    var img = el.snapshotImg;
    if (!canvas || !img || !snap || !img.naturalWidth || typeof window.simpleheat !== 'function') return;
    var W = Math.max(1, session.width || img.naturalWidth);
    var H = Math.max(1, session.height || img.naturalHeight);
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    var pb = state.playback;
    var snaps = pb ? pb.snapshots : [];
    var idx = snaps.indexOf(snap);
    var start = snap.t || 0;
    var end = idx >= 0 && snaps[idx + 1] ? snaps[idx + 1].t : (session.duration || start + 1);
    var pts = sortedPoints(session).filter(function (p) { return p.t >= start && p.t < end; });
    if (pts.length < 3) {
      pts = sortedPoints(session).filter(function (p) {
        return Math.abs((p.t || 0) - start) <= 2000;
      });
    }
    if (pts.length < 2) return;

    var heatCanvas = document.createElement('canvas');
    heatCanvas.width = canvas.width;
    heatCanvas.height = canvas.height;
    var heat = window.simpleheat(heatCanvas);
    var radius = Math.max(18, Math.round(50 * (canvas.width / W)));
    var blur = Math.max(8, Math.round(15 * (canvas.width / W)));
    var data = pts.map(function (p) {
      var n = pointNorm(p, session);
      return [n.x * canvas.width, n.y * canvas.height, 1];
    });
    heat.data(data).max(heatMax(pts, session)).radius(radius, blur).gradient({
      0.10: '#101850',
      0.30: '#1e50c8',
      0.50: '#00bedc',
      0.70: '#00c878',
      0.85: '#efdc28',
      0.95: '#ff6a14',
      1.00: '#ff2808'
    }).draw(0.04);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(heatCanvas, 0, 0);
  }

  function updatePlayback(t) {
    var pb = state.playback;
    if (!pb) return;
    var duration = pb.duration;
    t = Math.max(0, Math.min(duration, t || 0));
    pb.time = t;
    if (el.timeSlider) el.timeSlider.value = String(Math.round(t));
    if (el.playbackTime) el.playbackTime.textContent = formatTime(t);

    var at = pointAt(pb.session, t);
    if (at && el.snapshotGaze) {
      el.snapshotGaze.hidden = false;
      el.snapshotGaze.style.left = (at.nx * 100) + '%';
      el.snapshotGaze.style.top = (at.ny * 100) + '%';
      if (el.playbackZone) {
        var p = at.point;
        var label = regionForPoint(p, pb.session);
        if (p.element || p.nodeTitle) label += ' · ' + (p.element || p.nodeTitle);
        el.playbackZone.textContent = label;
        el.playbackZone.title = label;
      }
    } else {
      if (el.snapshotGaze) el.snapshotGaze.hidden = true;
      if (el.playbackZone) el.playbackZone.textContent = '—';
    }

    if (!pb.snapshots.length) return;
    var snap = pb.snapshots[0];
    for (var i = 0; i < pb.snapshots.length; i++) {
      if ((pb.snapshots[i].t || 0) <= t) snap = pb.snapshots[i];
      else break;
    }
    if (pb.currentSnap !== snap) {
      pb.currentSnap = snap;
      if (el.snapshotImg) {
        el.snapshotImg.src = '/' + snap.file;
      }
      if (el.snapshotEmpty) el.snapshotEmpty.hidden = true;
    }
    updatePlayhead();
  }

  function startPlayback() {
    var pb = state.playback;
    if (!pb) return;
    if (pb.time >= pb.duration) {
      pb.time = 0;
      updatePlayback(0);
    }
    pb.playing = true;
    pb.lastTs = performance.now();
    if (el.playBtn) el.playBtn.textContent = 'Pausar';
    if (el.playbackState) {
      el.playbackState.textContent = 'Reproduciendo';
      el.playbackState.dataset.playing = 'true';
    }
    function tick(now) {
      var cur = state.playback;
      if (!cur || !cur.playing) return;
      var dt = now - cur.lastTs;
      cur.lastTs = now;
      cur.time += dt * 4;
      if (cur.time >= cur.duration) {
        cur.time = cur.duration;
        updatePlayback(cur.time);
        stopPlayback();
        return;
      }
      updatePlayback(cur.time);
      cur.raf = requestAnimationFrame(tick);
    }
    pb.raf = requestAnimationFrame(tick);
  }

  function togglePlayback() {
    var pb = state.playback;
    if (!pb) return;
    if (pb.playing) stopPlayback();
    else startPlayback();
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
      if (session.question) {
        var q = String(session.question).trim();
        addChip('Pregunta: ' + (q.length > 72 ? q.slice(0, 72) + '…' : q));
      }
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
      el.png.hidden = false;
      fetch('/gaze-sessions/' + encodeURIComponent(session.id) + '.png', { method: 'HEAD' })
        .then(function (res) {
          if (state.selectedId !== session.id) return;
          if (!res.ok) {
            el.png.hidden = true;
            if (el.filePng) el.filePng.textContent = 'No disponible';
          }
        })
        .catch(function () {
          if (state.selectedId !== session.id) return;
          el.png.hidden = true;
          if (el.filePng) el.filePng.textContent = 'No disponible';
        });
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
    if (el.mZoom) {
      el.mZoom.textContent = session.view && session.view.s
        ? Math.round(session.view.s * 100) + ' %'
        : '—';
    }

    stopPlayback();
    var hasSnapshots = !!(session.snapshots && session.snapshots.length && session.snapshots[0].file);
    setupPlayback(session, hasSnapshots);
    if (hasSnapshots) {
      if (el.heatmapCard) el.heatmapCard.hidden = true;
    } else {
      if (el.heatmapCard) el.heatmapCard.hidden = false;
      drawInterfaceHeatmap(session);
    }
    drawRegions(session);
    drawTimeline(session);
    drawPath(session);
    state.samplesLimit = 100;
    renderSamples(session);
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

  var REGION_ORDER = ['Barra superior', 'Categorías', 'Lienzo', 'Asistente', 'Minimapa', 'Herramientas', 'Otro'];
  var REGION_COLORS = {
    'Barra superior': '#8B7CF6',
    'Categorías': '#4A30BD',
    'Lienzo': '#2C8C80',
    'Asistente': '#D9942C',
    'Minimapa': '#4AA3E0',
    'Herramientas': '#D65A86',
    'Otro': '#9894A6'
  };

  function defaultLayout() {
    return {
      topbar: { label: 'Barra superior', x: 0, y: 0, w: 1, h: .078 },
      palette: { label: 'Categorías', x: 0, y: .078, w: .199, h: .922 },
      canvas: { label: 'Lienzo', x: .199, y: .078, w: .54, h: .922 },
      assistant: { label: 'Asistente', x: .739, y: .078, w: .261, h: .922 },
      minimap: { label: 'Minimapa', x: .675, y: .835, w: .055, h: .14 },
      tools: { label: 'Herramientas', x: .21, y: .89, w: .28, h: .08 }
    };
  }

  function layoutFor(session) {
    if (session && session.layout && Object.keys(session.layout).length) {
      return session.layout;
    }
    var end = session && session.layoutEnd;
    if (end && Object.keys(end).length) return end;
    return defaultLayout();
  }

  function pointNorm(p, session) {
    var W = Math.max(1, session.width || 1440);
    var H = Math.max(1, session.height || 800);
    return {
      x: p.nx != null ? p.nx : (p.x || 0) / W,
      y: p.ny != null ? p.ny : (p.y || 0) / H
    };
  }

  function regionForPoint(p, session) {
    if (p.region) return p.region;
    var n = pointNorm(p, session);
    var layout = layoutFor(session);
    var order = ['topbar', 'palette', 'assistant', 'minimap', 'tools', 'canvas'];
    for (var i = 0; i < order.length; i++) {
      var b = layout[order[i]];
      if (!b) continue;
      if (n.x >= b.x && n.x <= b.x + b.w && n.y >= b.y && n.y <= b.y + b.h) {
        return b.label || order[i];
      }
    }
    return 'Otro';
  }

  function sortedPoints(session) {
    return (session.points || []).slice().sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
  }

  function pointDurations(session) {
    var pts = sortedPoints(session);
    var total = session.duration || (pts.length ? pts[pts.length - 1].t + 100 : 1);
    return pts.map(function (p, i) {
      var next = pts[i + 1];
      var dt = next ? (next.t - p.t) : Math.max(80, total - p.t);
      return Math.min(1000, Math.max(20, dt || 100));
    });
  }

  function heatMax(points, session, cols, rows) {
    cols = cols || 16;
    rows = rows || 10;
    var counts = new Array(cols * rows).fill(0);
    points.forEach(function (p) {
      var n = pointNorm(p, session);
      var c = Math.max(0, Math.min(cols - 1, Math.floor(n.x * cols)));
      var r = Math.max(0, Math.min(rows - 1, Math.floor(n.y * rows)));
      counts[r * cols + c] += 1;
    });
    var sorted = counts.slice().sort(function (a, b) { return a - b; });
    var p90 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))] || 1;
    return Math.max(2, Math.round(p90 * 0.8));
  }

  function drawInterfaceHeatmap(session) {
    var canvas = el.heatCanvas;
    if (!canvas) return;
    var W = Math.max(1, session.width || 1440);
    var H = Math.max(1, session.height || 800);
    var outW = 1000;
    var outH = Math.max(1, Math.round(outW * H / W));
    canvas.width = outW;
    canvas.height = outH;
    if (el.heatFrame) el.heatFrame.style.aspectRatio = W + ' / ' + H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0A0812';
    ctx.fillRect(0, 0, outW, outH);

    var points = sortedPoints(session);
    if (points.length >= 2 && typeof window.simpleheat === 'function') {
      var heatCanvas = document.createElement('canvas');
      heatCanvas.width = outW;
      heatCanvas.height = outH;
      var heat = window.simpleheat(heatCanvas);
      var radius = Math.max(18, Math.round(50 * (outW / W)));
      var blur = Math.max(8, Math.round(15 * (outW / W)));
      var maxHeat = heatMax(points, session);
      var data = points.map(function (p) {
        var n = pointNorm(p, session);
        return [n.x * outW, n.y * outH, 1];
      });
      heat.data(data).max(maxHeat).radius(radius, blur).gradient({
        0.10: '#101850',
        0.30: '#1e50c8',
        0.50: '#00bedc',
        0.70: '#00c878',
        0.85: '#efdc28',
        0.95: '#ff6a14',
        1.00: '#ff2808'
      }).draw(0.04);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(heatCanvas, 0, 0);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.font = '16px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(points.length < 2 ? 'Sin puntos suficientes' : 'Heatmap no disponible', outW / 2, outH / 2);
    }

    var layout = layoutFor(session);
    var keys = ['topbar', 'palette', 'canvas', 'assistant', 'minimap', 'tools'];
    keys.forEach(function (key) {
      var b = layout[key];
      if (!b) return;
      var x = b.x * outW;
      var y = b.y * outH;
      var bw = b.w * outW;
      var bh = b.h * outH;
      ctx.fillStyle = 'rgba(255,255,255,.035)';
      ctx.fillRect(x, y, bw, bh);
      ctx.strokeStyle = 'rgba(255,255,255,.24)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y, bw, bh);
      var label = b.label || key;
      ctx.font = (bw < 180 || bh < 80 ? '600 9px' : '600 11px') + ' Inter, system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,.86)';
      ctx.shadowColor = 'rgba(0,0,0,.8)';
      ctx.shadowBlur = 4;
      ctx.fillText(label, x + 8, y + 17);
      ctx.shadowBlur = 0;
    });

    if (el.heatSource) {
      el.heatSource.textContent = session.layout ? 'Mapa de interfaz' : 'Mapa aproximado';
    }
    if (el.filePng) el.filePng.textContent = 'gaze-sessions/' + session.id + '.png';
  }

  function drawRegions(session) {
    if (!el.regionBars) return;
    var pts = sortedPoints(session);
    var dts = pointDurations(session);
    if (!pts.length) {
      el.regionBars.innerHTML = '<p class="muted-note">Sin puntos para esta sesión.</p>';
      if (el.elementList) el.elementList.innerHTML = '<li><span class="ename">Sin datos</span></li>';
      return;
    }
    var totals = {};
    var elements = {};
    var total = 0;
    pts.forEach(function (p, i) {
      var region = regionForPoint(p, session);
      var dt = dts[i];
      totals[region] = (totals[region] || 0) + dt;
      total += dt;
      var key = p.nodeTitle || p.element || null;
      if (key) {
        if (!elements[key]) elements[key] = { ms: 0, region: region };
        elements[key].ms += dt;
      }
    });

    var rows = REGION_ORDER.map(function (name) {
      return { name: name, ms: totals[name] || 0 };
    }).filter(function (r) { return r.ms > 0; });
    rows.sort(function (a, b) { return b.ms - a.ms; });
    el.regionBars.innerHTML = '';
    rows.forEach(function (row) {
      var pct = total ? (row.ms / total) * 100 : 0;
      var wrap = document.createElement('div');
      wrap.className = 'region-row';
      var name = document.createElement('span');
      name.className = 'region-name';
      name.textContent = row.name;
      var track = document.createElement('span');
      track.className = 'region-track';
      var fill = document.createElement('i');
      fill.className = 'region-fill';
      fill.style.width = Math.max(1, pct) + '%';
      fill.style.background = REGION_COLORS[row.name] || '#4A30BD';
      track.appendChild(fill);
      var value = document.createElement('span');
      value.className = 'region-value';
      value.textContent = formatDuration(row.ms) + ' · ' + Math.round(pct) + '%';
      wrap.appendChild(name);
      wrap.appendChild(track);
      wrap.appendChild(value);
      el.regionBars.appendChild(wrap);
    });

    if (el.elementList) {
      el.elementList.innerHTML = '';
      var entries = Object.keys(elements).map(function (k) {
        return { name: k, ms: elements[k].ms, region: elements[k].region };
      }).sort(function (a, b) { return b.ms - a.ms; }).slice(0, 6);
      if (!entries.length) {
        el.elementList.innerHTML = '<li><span class="ename">Sin datos semánticos; usa una sesión nueva para registrar elementos.</span></li>';
      } else {
        entries.forEach(function (item, i) {
          var li = document.createElement('li');
          var rank = document.createElement('span'); rank.className = 'rank'; rank.textContent = String(i + 1);
          var nameEl = document.createElement('span'); nameEl.className = 'ename'; nameEl.title = item.name; nameEl.textContent = item.name;
          var time = document.createElement('span'); time.className = 'etime'; time.textContent = formatDuration(item.ms);
          li.appendChild(rank); li.appendChild(nameEl); li.appendChild(time);
          el.elementList.appendChild(li);
        });
      }
    }
  }

  function drawTimeline(session) {
    var canvas = el.timelineCanvas;
    if (!canvas) return;
    var pts = sortedPoints(session);
    var dts = pointDurations(session);
    var duration = session.duration || (pts.length ? pts[pts.length - 1].t + 100 : 1);
    var regions = REGION_ORDER.filter(function (name) {
      return pts.some(function (p) { return regionForPoint(p, session) === name; });
    });
    if (!regions.length) {
      canvas.width = 1000;
      canvas.height = 120;
      var empty = canvas.getContext('2d');
      empty.fillStyle = '#FCFBFF'; empty.fillRect(0, 0, 1000, 120);
      empty.fillStyle = '#777287';
      empty.font = '15px Inter, system-ui, sans-serif';
      empty.textAlign = 'center';
      empty.fillText('Sin datos de zonas', 500, 64);
      return;
    }

    var labelW = 132;
    var top = 26;
    var bottom = 26;
    var rowH = 30;
    var W = 1100;
    var H = top + regions.length * rowH + bottom;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FCFBFF';
    ctx.fillRect(0, 0, W, H);

    var chartW = W - labelW - 18;
    function tx(t) { return labelW + (Math.max(0, Math.min(duration, t)) / duration) * chartW; }

    ctx.strokeStyle = 'rgba(74, 48, 189, .09)';
    ctx.fillStyle = '#777287';
    ctx.font = '9px Inter, system-ui, sans-serif';
    for (var k = 0; k <= 4; k++) {
      var x = labelW + chartW * k / 4;
      ctx.beginPath(); ctx.moveTo(x, top - 4); ctx.lineTo(x, H - bottom + 4); ctx.stroke();
      ctx.textAlign = k === 0 ? 'left' : k === 4 ? 'right' : 'center';
      ctx.fillText((duration * k / 4000).toFixed(1).replace('.', ',') + ' s', x, H - 8);
    }

    var intervals = [];
    var current = null;
    pts.forEach(function (p, i) {
      var region = regionForPoint(p, session);
      var end = p.t + dts[i];
      if (!current || current.region !== region || p.t - current.end > 800) {
        if (current) intervals.push(current);
        current = { region: region, start: p.t, end: end };
      } else {
        current.end = end;
      }
    });
    if (current) intervals.push(current);

    regions.forEach(function (region, row) {
      var y = top + row * rowH;
      ctx.fillStyle = '#35323F';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(region, 4, y + rowH / 2 + 3);
      ctx.fillStyle = 'rgba(74, 48, 189, .05)';
      ctx.fillRect(labelW, y + 7, chartW, rowH - 14);
      intervals.filter(function (it) { return it.region === region; }).forEach(function (it) {
        var x1 = tx(it.start);
        var x2 = tx(Math.min(duration, it.end));
        ctx.fillStyle = REGION_COLORS[region] || '#4A30BD';
        ctx.globalAlpha = .82;
        ctx.fillRect(x1, y + 7, Math.max(2, x2 - x1), rowH - 14);
        ctx.globalAlpha = 1;
      });
    });
  }

  function renderSamples(session) {
    if (!el.samplesBody) return;
    var points = sortedPoints(session);
    var n = points.length;
    if (el.samplesCount) el.samplesCount.textContent = n + (n === 1 ? ' muestra' : ' muestras');
    el.samplesBody.innerHTML = '';
    if (!n) {
      var empty = document.createElement('tr');
      var td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'Sin puntos registrados.';
      empty.appendChild(td);
      el.samplesBody.appendChild(empty);
      if (el.samplesMore) el.samplesMore.hidden = true;
      if (el.samplesNote) el.samplesNote.textContent = '';
      return;
    }

    var limit = Math.min(n, state.samplesLimit || 100);
    var frag = document.createDocumentFragment();
    points.slice(0, limit).forEach(function (p) {
      var tr = document.createElement('tr');
      var tdT = document.createElement('td'); tdT.textContent = formatTime(p.t);
      var tdR = document.createElement('td'); tdR.textContent = regionForPoint(p, session);
      var tdE = document.createElement('td'); tdE.textContent = p.nodeTitle || p.element || '—'; tdE.title = tdE.textContent;
      var tdX = document.createElement('td'); tdX.textContent = Math.round(p.x);
      var tdY = document.createElement('td'); tdY.textContent = Math.round(p.y);
      tr.appendChild(tdT); tr.appendChild(tdR); tr.appendChild(tdE); tr.appendChild(tdX); tr.appendChild(tdY);
      frag.appendChild(tr);
    });
    el.samplesBody.appendChild(frag);
    if (el.samplesMore) el.samplesMore.hidden = limit >= n;
    if (el.samplesNote) el.samplesNote.textContent = 'Mostrando ' + limit + ' de ' + n + ' muestras.';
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

    var points = sortedPoints(session);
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
    stopPlayback();
    state.selectedId = null;
    if (el.playbackCard) el.playbackCard.hidden = true;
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
  if (el.playBtn) el.playBtn.addEventListener('click', togglePlayback);
  if (el.timeSlider) {
    el.timeSlider.addEventListener('input', function () {
      stopPlayback();
      updatePlayback(Number(el.timeSlider.value));
    });
  }
  if (el.timelineFrame) {
    el.timelineFrame.addEventListener('pointerdown', function (event) {
      var pb = state.playback;
      if (!pb || !pb.snapshots.length) return;
      var rect = el.timelineFrame.getBoundingClientRect();
      var pct = (event.clientX - rect.left) / rect.width;
      var chartStart = 132 / 1100;
      var chartEnd = (1100 - 18) / 1100;
      var k = (pct - chartStart) / (chartEnd - chartStart);
      if (k < 0 || k > 1) return;
      stopPlayback();
      var t = k * pb.duration;
      if (el.timeSlider) el.timeSlider.value = String(Math.round(t));
      updatePlayback(t);
    });
  }
  if (el.samplesMore) {
    el.samplesMore.addEventListener('click', function () {
      var session = state.sessions.filter(function (s) { return s.id === state.selectedId; })[0];
      if (!session) return;
      state.samplesLimit = (state.samplesLimit || 100) + 100;
      renderSamples(session);
    });
  }

  window.addEventListener('popstate', function () {
    var id = new URLSearchParams(window.location.search).get('id');
    if (id) selectSession(id, false);
  });

  load();
})();
