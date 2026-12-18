/* Visor local de sesiones de mirada.
   - Trabaja sobre capturas reales de cada estado de página.
   - Usa heatmap.js (h337) para el calor por intervalo y total.
   - La línea de tiempo recorre estados y acciones; cada heatmap se pinta
     sobre la captura del estado seleccionado. */
(function () {
  'use strict';

  var STORE_KEY = 'tesis-ia-gaze-sessions-v1';
  try {
    if (new URLSearchParams(window.location.search).get('limpiar') === '1') {
      localStorage.removeItem(STORE_KEY);
      var cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('limpiar');
      history.replaceState(null, '', cleanUrl);
    }
  } catch (err) {}
  var API = '/api/gaze/sessions';
  var HEAT_GRADIENT = {
    0.10: '#101850',
    0.30: '#1e50c8',
    0.50: '#00bedc',
    0.70: '#00c878',
    0.85: '#efdc28',
    0.95: '#ff6a14',
    1.00: '#ff2808'
  };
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
  var TASK_COLORS = {
    'IT-0': '#777287',
    'IT-1': '#4A30BD',
    'IT-2': '#D9942C',
    'IT-2.1': '#D9942C',
    'IT-2.2': '#2C8C80',
    'IT-3': '#2C8C80',
    'IT-4': '#D65A86'
  };

  var HTA_TASKS = {
    'IT-0': 'Operar la interfaz',
    'IT-1': 'Encuadrar la investigación',
    'IT-2': 'Explorar papers relacionados',
    'IT-2.1': 'Analizar: consulta individual',
    'IT-2.2': 'Analizar: comparación',
    'IT-3': 'Contrastar y sintetizar papers',
    'IT-4': 'Conservar el proceso'
  };
  var V3_TASKS = {
    'IT-0': 'Operar la interfaz',
    'IT-1': 'Explorar y filtrar papers',
    'IT-2': 'Analizar papers',
    'IT-2.1': 'Analizar: consulta individual',
    'IT-2.2': 'Analizar: comparación',
    'IT-3': 'Guardar y organizar evidencia'
  };
  var LEGACY_TASK_MAP = {
    'IT-0': 'IT-0',
    'IT-1': 'IT-1',
    'IT-2': 'IT-2.1',
    'IT-3': 'IT-2.2',
    'IT-4': 'IT-3'
  };

  function htaTaskName(id, fallback) {
    return HTA_TASKS[id] || fallback || id || 'Sin tarea';
  }

  function taskNameFor(session, id, fallback) {
    if (session && session.taskVersion === '3tareas-v1') return V3_TASKS[id] || fallback || id || 'Sin tarea';
    return htaTaskName(id, fallback);
  }

  function legacyTaskId(id) {
    return LEGACY_TASK_MAP[id] || id;
  }

  var state = {
    sessions: [],
    session: null,
    selectedId: null,
    source: 'server',
    loading: true,
    samplesLimit: 100,
    time: 0,
    baseIndex: -1,
    interval: { start: 0, end: 0, label: 'Automático ±5 s', taskId: '', mode: 'auto' },
    selectedTaskId: '',
    autoAnchor: -1,
    playing: false,
    raf: null,
    lastTs: 0,
    images: {},
    imageToken: 0,
    htmlCache: new Map(),
    heatCache: new Map(),
    preloadToken: 0,
    stageFrames: new Map(),
    lastStageFrame: null,
    stageWindowStart: -1,
    stageWindowEnd: -1,
    timeline: null,
    persistTimer: null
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
    refresh: document.getElementById('refresh-btn'),
    stage: document.getElementById('stage-frame'),
    stageImg: document.getElementById('stage-img'),
    stageDom: document.getElementById('stage-dom'),
    stagePool: document.getElementById('stage-pool'),
    stageHeat: document.getElementById('stage-heat'),
    stageGaze: document.getElementById('stage-gaze'),
    stageEmpty: document.getElementById('stage-empty'),
    stageState: document.getElementById('stage-state'),
    stageZone: document.getElementById('stage-zone'),
    stageCaption: document.getElementById('stage-caption'),
    stageUI: document.getElementById('stage-ui'),
    sliderStates: document.getElementById('slider-states'),
    playBtn: document.getElementById('play-btn'),
    timeSlider: document.getElementById('time-slider'),
    playbackTime: document.getElementById('playback-time'),
    prevAction: document.getElementById('prev-action'),
    nextAction: document.getElementById('next-action'),
    taskSelect: document.getElementById('task-select'),
    intervalStart: document.getElementById('interval-start'),
    intervalEnd: document.getElementById('interval-end'),
    intervalDuration: document.getElementById('interval-duration'),
    intervalReadout: document.getElementById('interval-readout'),
    btnCurrentTask: document.getElementById('btn-current-task'),
    btnWindow: document.getElementById('btn-window'),
    btnSessionInterval: document.getElementById('btn-session-interval'),
    intervalHeat: document.getElementById('interval-heat-canvas'),
    intervalHeatDom: document.getElementById('interval-heat-dom'),
    intervalHeatFrame: document.getElementById('interval-heat-frame'),
    intervalHeatMeta: document.getElementById('interval-heat-meta'),
    intervalHeatCopy: document.getElementById('interval-heat-copy'),
    intervalStateOnly: document.getElementById('interval-state-only'),
    taskKind: document.getElementById('task-kind'),
    markStart: document.getElementById('mark-start'),
    markEnd: document.getElementById('mark-end'),
    assignTask: document.getElementById('assign-task'),
    deleteTask: document.getElementById('delete-task'),
    autoTasks: document.getElementById('auto-tasks'),
    totalHeat: document.getElementById('total-heat-canvas'),
    totalHeatDom: document.getElementById('total-heat-dom'),
    totalHeatFrame: document.getElementById('total-heat-frame'),
    totalHeatMeta: document.getElementById('total-heat-meta'),
    totalStateOnly: document.getElementById('total-state-only'),
    taskCount: document.getElementById('task-count'),
    taskBody: document.getElementById('task-table-body'),
    timelineCanvas: document.getElementById('timeline-canvas'),
    timelineFrame: document.getElementById('timeline-frame'),
    timelinePlayhead: document.getElementById('timeline-playhead'),
    timelineState: document.getElementById('timeline-state'),
    actionList: document.getElementById('action-list'),
    actionCount: document.getElementById('action-count'),
    regionBars: document.getElementById('region-bars'),
    elementList: document.getElementById('element-list'),
    pathCanvas: document.getElementById('path-canvas'),
    pathFrame: document.querySelector('.path-frame'),
    temporalBody: document.getElementById('temporal-body'),
    temporalMeta: document.getElementById('temporal-meta'),
    temporalSummary: document.getElementById('temporal-summary'),
    temporalCopy: document.getElementById('temporal-copy'),
    temporalDuration: document.getElementById('temporal-duration'),
    samplesBody: document.getElementById('samples-body'),
    samplesCount: document.getElementById('samples-count'),
    samplesMore: document.getElementById('samples-more'),
    samplesNote: document.getElementById('samples-note'),
    mDuration: document.getElementById('m-duration'),
    mPoints: document.getElementById('m-points'),
    mRate: document.getElementById('m-rate'),
    mZone: document.getElementById('m-zone'),
    mStates: document.getElementById('m-states'),
    mModel: document.getElementById('m-model'),
    mScreen: document.getElementById('m-screen'),
    mZoom: document.getElementById('m-zoom'),
    fileJson: document.getElementById('file-json'),
    filePng: document.getElementById('file-png'),
    fileId: document.getElementById('file-id'),
    toast: document.getElementById('toast')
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

  function sessionLabel(session, index) {
    if (!session) return 'Sesión';
    if (session.label) return session.label;
    if (session.order) return 'Sesión ' + String(session.order).padStart(2, '0');
    if (index != null) return 'Sesión ' + String(index + 1).padStart(2, '0');
    return 'Sesión ' + String(session.id || '').slice(-4);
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

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function pct(n) {
    return Math.round(n * 100) + ' %';
  }

  function modelLabel(session) {
    if (!session.model) return 'WebGazer';
    if (session.model === 'webgazer-ridge-v1') return 'WebGazer + ridge';
    if (session.model === 'mediapipe-facemesh-ridge-v1') return 'MediaPipe + ridge';
    return session.model;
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
    // Si el servidor está disponible, sus sesiones son la fuente completa
    // (incluyen las capturas HTML). Las copias locales sin capturas no se mezclan.
    if (Array.isArray(server)) {
      server.forEach(function (s) { if (s && s.id) byId.set(s.id, s); });
    } else {
      (local || []).forEach(function (s) { if (s && s.id) byId.set(s.id, s); });
    }
    return Array.from(byId.values()).sort(function (a, b) {
      return (Number(a.order) || 0) - (Number(b.order) || 0) ||
        String(a.id).localeCompare(String(b.id));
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

    state.sessions.forEach(function (s, index) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'session-card' + (s.id === state.selectedId ? ' is-selected' : '');
      b.dataset.id = s.id;
      b.setAttribute('aria-pressed', s.id === state.selectedId ? 'true' : 'false');

      var date = document.createElement('span');
      date.className = 'sc-date';
      date.textContent = sessionLabel(s, index);

      var meta = document.createElement('span');
      meta.className = 'sc-meta';
      meta.textContent = formatDuration(s.duration) + ' · ' + formatNumber((s.points || []).length) + ' puntos · ' +
        ((s.snapshots || []).length) + ' estados';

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
    stopPlayback();
    state.selectedId = id;
    state.session = normalizeSession(session);
    state.images = {};
    state.htmlCache = new Map();
    state.heatCache = new Map();
    state.stageFrames = new Map();
    state.lastStageFrame = null;
    state.stageWindowStart = -1;
    state.stageWindowEnd = -1;
    if (el.stagePool) el.stagePool.innerHTML = '';
    state.samplesLimit = 100;
    if (el.intervalStateOnly) el.intervalStateOnly.checked = true;
    if (el.totalStateOnly) el.totalStateOnly.checked = false;
    state.time = state.session.snapshots.length ? state.session.snapshots[0].t : 0;
    state.selectedTaskId = '';
    state.autoAnchor = -1;
    state.interval = { start: 0, end: state.session.duration || 1, label: 'Automático ±5 s', taskId: '', mode: 'auto' };
    syncAutoInterval(state.time, true);
    state.baseIndex = snapshotIndexAt(state.time);
    renderList();
    if (el.detail) el.detail.hidden = false;
    if (el.emptyState) el.emptyState.hidden = true;
    renderSession();
    if (updateUrl) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('id', id);
        history.replaceState(null, '', url);
      } catch (err) {}
    }
    if (el.detail) el.detail.scrollTop = 0;
  }

  function normalizeSession(raw) {
    var s = raw || {};
    var wasLegacy = !s.taskVersion;
    s.points = (s.points || []).slice().sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
    s.duration = s.duration || ((s.points.length ? s.points[s.points.length - 1].t : 0) + 100);
    s.snapshots = (s.snapshots || []).filter(function (snap) {
      return snap && (snap.file || snap.image || snap.html);
    }).sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
    s.events = (s.events || []).slice().sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
    s.tasks = (s.tasks || []).slice().sort(function (a, b) { return (a.start || 0) - (b.start || 0); });
    if (!s.tasks.length) s.tasks = deriveTasks(s, wasLegacy);
    if (wasLegacy) {
      s.tasks.forEach(function (task, i) {
        var oldId = task.id;
        task.id = legacyTaskId(oldId);
        task.name = htaTaskName(task.id, task.name);
        task.uid = task.id + '-legacy-' + (i + 1);
      });
      s.events.forEach(function (ev) {
        if (ev.taskId) { ev.taskId = legacyTaskId(ev.taskId); ev.taskName = htaTaskName(ev.taskId, ev.taskName); }
      });
      s.points.forEach(function (p) { if (p.taskId) p.taskId = legacyTaskId(p.taskId); });
      s.snapshots.forEach(function (snap) {
        if (snap.taskId) { snap.taskId = legacyTaskId(snap.taskId); snap.taskName = htaTaskName(snap.taskId, snap.taskName); }
      });
      s.taskVersion = '3tareas-v1';
    }
    s.tasks = s.tasks.filter(function (t) { return t && t.start != null && t.end != null; });
    var onlyAuto = !s.tasks.length || s.tasks.every(function (t) { return t.auto || t.source === 'auto'; }) ||
      (s.tasks.length === 1 && s.tasks[0].id === 'ALL');
    if (onlyAuto && s.events.length) {
      var detected = deriveTasks(s, false);
      if (detected.length && detected[0].id !== 'ALL') s.tasks = detected;
    }
    s.tasks.forEach(function (task, i) {
      task.uid = task.uid || (task.id + '-' + (i + 1));
      task.source = task.source || (task.auto ? 'auto' : 'manual');
      task.auto = task.source === 'auto';
      task.start = Number(task.start) || 0;
      task.end = Number(task.end) || task.start + 1;
      if (task.end <= task.start) task.end = task.start + 1;
    });
    s.snapshots.forEach(function (snap, i) { snap._index = i; });
    s.points.forEach(function (p) { p._state = snapshotIndexAt(p.t, s); });
    s.events.forEach(function (ev) {
      ev._state = ev.snapshotT != null
        ? snapshotIndexAt(ev.snapshotT, s)
        : snapshotIndexAt(ev.t, s);
    });
    if (!s.events.length) {
      s.events = s.snapshots.map(function (snap, i) {
        return {
          id: 'snap-' + i,
          t: snap.t,
          snapshotT: snap.t,
          type: 'state',
          action: snap.action || 'state',
          act: snap.act || null,
          label: snap.label || ('Estado ' + (i + 1)),
          taskId: snap.taskId || null,
          taskName: snap.taskName || null,
          region: '—',
          _state: i
        };
      });
    }
    return s;
  }

  function inferEventTask(ev) {
    var act = ev && ev.act;
    if (!act) return '';
    if (act === 'root-prompt' || act === 'root-ask') return 'IT-1';
    if (act === 'explore-prompt' || act === 'explore-ask' || act === 'explore-more' ||
        act === 'include-paper' || act === 'explore-from-paper' || act === 'explore-question') return 'IT-2';
    if (act === 'paper-prompt' || act === 'paper-ask' || act === 'prepare-compare' ||
        act === 'criteria-add' || act === 'run-compare' || act === 'crit-toggle' ||
        act === 'compare-prompt' || act === 'compare-ask' || act === 'paper-section') return 'IT-3';
    if (act === 'note-add' || act === 'note-open-add' || act === 'note-toggle' ||
        act === 'note-delete' || act === 'save-node' || act === 'next-question') return 'IT-4';
    if (act === 'run' || act === 'ask' || act.indexOf('compare-') === 0) return 'IT-3';
    if (act === 'save' || act === 'save-gap' || act === 'tray-toggle' || act === 'focus-paper') return 'IT-4';
    if (act === 'cat-toggle' || act === 'tile' || act === 'add-confirm' || act === 'add-sugg' ||
        act === 'add-open' || act === 'show-all' || act === 'info') return 'IT-2';
    if (act === 'attach' || act === 'detach' || act === 'detach-all') return 'IT-0';
    return '';
  }

  function deriveTasks(session, mapLegacy) {
    var events = session.events || [];
    var groups = [];
    var current = null;
    events.forEach(function (ev) {
      var id = ev.taskId ? (mapLegacy ? legacyTaskId(ev.taskId) : ev.taskId) : inferEventTask(ev);
      if (!id) return;
      if (!current || current.id !== id) {
        current = { id: id, name: taskNameFor(session, id, ev.taskName), start: ev.t || 0, end: ev.t || 0, auto: true, source: 'auto' };
        groups.push(current);
      }
      current.end = Math.max(current.end, ev.t || 0);
    });
    for (var i = 0; i < groups.length; i++) {
      groups[i].end = Math.max(groups[i].start + 1, (groups[i + 1] ? groups[i + 1].start : session.duration) || groups[i].end);
    }
    if (!groups.length) {
      groups.push({ id: 'ALL', name: 'Sesión completa', start: 0, end: session.duration || 1, auto: true, source: 'auto' });
    }
    return groups;
  }

  function snapshotIndexAt(t, session) {
    var s = session || state.session;
    if (!s || !s.snapshots.length) return -1;
    var idx = 0;
    for (var i = 0; i < s.snapshots.length; i++) {
      if ((s.snapshots[i].t || 0) <= t) idx = i;
      else break;
    }
    return idx;
  }

  function snapshotForIndex(index) {
    if (!state.session || index < 0 || index >= state.session.snapshots.length) return null;
    return state.session.snapshots[index];
  }

  function currentSnapshot() {
    return snapshotForIndex(state.baseIndex) || (state.session && state.session.snapshots[0]) || null;
  }

  function snapshotAt(t) {
    return snapshotForIndex(snapshotIndexAt(t));
  }

  function bestSnapshotTime(start, end) {
    if (!state.session || !state.session.snapshots.length) return start;
    var counts = {};
    pointsIn(start, end).forEach(function (p) {
      if (p._state >= 0) counts[p._state] = (counts[p._state] || 0) + 1;
    });
    var bestIndex = -1, bestCount = -1;
    Object.keys(counts).forEach(function (key) {
      var index = Number(key);
      if (counts[key] > bestCount) { bestCount = counts[key]; bestIndex = index; }
    });
    if (bestIndex < 0) {
      for (var i = 0; i < state.session.snapshots.length; i++) {
        if (state.session.snapshots[i].t >= start) return state.session.snapshots[i].t;
      }
      return start;
    }
    return state.session.snapshots[bestIndex].t;
  }

  function pointNorm(p, session) {
    var W = Math.max(1, (session && session.width) || 1440);
    var H = Math.max(1, (session && session.height) || 800);
    return {
      x: p.nx != null ? p.nx : (p.x || 0) / W,
      y: p.ny != null ? p.ny : (p.y || 0) / H
    };
  }

  function layoutFor(snapshot, session) {
    if (snapshot && snapshot.layout && Object.keys(snapshot.layout).length) return snapshot.layout;
    if (session && session.layout && Object.keys(session.layout).length) return session.layout;
    if (session && session.layoutEnd && Object.keys(session.layoutEnd).length) return session.layoutEnd;
    return {};
  }

  function regionForPoint(p, session, snapshot) {
    if (p.region) return p.region;
    var n = pointNorm(p, session);
    var layout = layoutFor(snapshot, session);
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

  function pointDurations(points, total) {
    return points.map(function (p, i) {
      var next = points[i + 1];
      var dt = next ? (next.t - p.t) : Math.max(80, (total || (p.t + 100)) - p.t);
      return clamp(dt || 100, 20, 1200);
    });
  }

  function pointsIn(start, end) {
    if (!state.session) return [];
    var total = state.session.duration || 0;
    return state.session.points.filter(function (p) {
      var t = p.t || 0;
      if (t < start) return false;
      if (t < end) return true;
      return end >= total && t <= end;
    });
  }

  function filterState(points, enabled) {
    if (!enabled || state.baseIndex < 0) return points.slice();
    return points.filter(function (p) { return p._state === state.baseIndex; });
  }

  function pointGazeMs(points) {
    var dts = pointDurations(points, state.session ? state.session.duration : 0);
    var total = 0;
    dts.forEach(function (dt) { total += dt; });
    return total;
  }

  function topZoneFor(points) {
    if (!points.length) return '—';
    var snapshot = currentSnapshot();
    var dts = pointDurations(points, state.session ? state.session.duration : 0);
    var totals = {};
    var total = 0;
    points.forEach(function (p, i) {
      var region = regionForPoint(p, state.session, snapshot);
      totals[region] = (totals[region] || 0) + dts[i];
      total += dts[i];
    });
    var best = null;
    Object.keys(totals).forEach(function (name) {
      if (!best || totals[name] > best.ms) best = { name: name, ms: totals[name] };
    });
    return best && total ? best.name + ' · ' + Math.round((best.ms / total) * 100) + '%' : '—';
  }

  function statesIn(points) {
    var seen = {};
    points.forEach(function (p) { if (p._state >= 0) seen[p._state] = true; });
    return Object.keys(seen).length;
  }

  function taskForInterval() {
    if (!state.session || !state.interval.taskId) return null;
    return state.session.tasks.filter(function (t) { return t.uid === state.interval.taskId; })[0] || null;
  }

  function currentTaskAt(t) {
    if (!state.session) return null;
    var tasks = state.session.tasks;
    for (var i = 0; i < tasks.length; i++) {
      if (t >= tasks[i].start && t <= tasks[i].end) return tasks[i];
    }
    var best = null;
    tasks.forEach(function (task) {
      var d = t < task.start ? task.start - t : t > task.end ? t - task.end : 0;
      if (!best || d < best.d) best = { task: task, d: d };
    });
    return best ? best.task : null;
  }

  function setIntervalFromTask(taskId, silent) {
    if (!state.session) return;
    var duration = state.session.duration || 1;
    if (!taskId || taskId === 'ALL') {
      state.selectedTaskId = '';
      state.autoAnchor = -1;
      state.interval = { start: 0, end: duration, label: 'Sesión completa', taskId: '', mode: 'session' };
    } else {
      var task = state.session.tasks.filter(function (t) { return t.uid === taskId; })[0];
      if (!task) {
        state.interval = { start: 0, end: duration, label: 'Sesión completa', taskId: '', mode: 'session' };
      } else {
        state.selectedTaskId = task.uid;
        state.autoAnchor = -1;
        state.interval = {
          start: clamp(task.start, 0, duration),
          end: clamp(task.end, 0, duration),
          label: task.id + ' · ' + task.name,
          taskId: task.uid,
          mode: 'task'
        };
        if (state.interval.end <= state.interval.start) state.interval.end = Math.min(duration, state.interval.start + 1);
      }
    }
    if (!silent) {
      state.time = clamp(state.time, state.interval.start, state.interval.end);
      state.baseIndex = snapshotIndexAt(state.time);
      refreshAnalysis();
    }
  }

  function renderSession() {
    var session = state.session;
    if (!session) return;
    if (el.title) el.title.textContent = sessionLabel(session);
    if (el.subtitle) el.subtitle.textContent = session.id + ' · ' + modelLabel(session);
    if (el.chips) {
      el.chips.innerHTML = '';
      addChip(modelLabel(session));
      addChip(formatDuration(session.duration));
      addChip(formatNumber(session.points.length) + ' puntos');
      addChip(session.snapshots.length + ' estados');
      addChip(session.tasks.length + ' tareas');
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
    if (el.mRate) {
      el.mRate.textContent = session.duration
        ? (session.points.length / (session.duration / 1000)).toFixed(1).replace('.', ',') + ' Hz'
        : '—';
    }
    if (el.mStates) el.mStates.textContent = String(session.snapshots.length);
    if (el.mModel) el.mModel.textContent = modelLabel(session);
    if (el.mScreen) el.mScreen.textContent = (session.width || '—') + ' × ' + (session.height || '—');
    if (el.mZoom) {
      el.mZoom.textContent = session.view && session.view.s ? Math.round(session.view.s * 100) + ' %' : '—';
    }

    renderTaskSelect();
    renderTaskTable();
    renderActionList();
    setupTimeline();
    drawStateStrip();
    buildStagePool(state.session, state.baseIndex);
    refreshAnalysis();
    preloadViews();
  }

  function addChip(text) {
    if (!el.chips) return;
    var span = document.createElement('span');
    span.className = 'chip';
    span.textContent = text;
    el.chips.appendChild(span);
  }

  function renderTaskSelect() {
    if (!el.taskSelect || !state.session) return;
    el.taskSelect.innerHTML = '';
    var auto = document.createElement('option');
    auto.value = '__auto';
    auto.textContent = 'Automático · ventana de 10 s';
    el.taskSelect.appendChild(auto);
    var all = document.createElement('option');
    all.value = '';
    all.textContent = 'Sesión completa';
    el.taskSelect.appendChild(all);
    var manual = document.createElement('option');
    manual.value = '__manual';
    manual.textContent = 'Intervalo manual';
    el.taskSelect.appendChild(manual);
    state.session.tasks.forEach(function (task) {
      var opt = document.createElement('option');
      opt.value = task.uid;
      opt.textContent = task.id + ' · ' + task.name + ' · ' + formatDuration(task.end - task.start) + (task.auto ? ' · auto' : '');
      el.taskSelect.appendChild(opt);
    });
    el.taskSelect.value = state.interval.mode === 'auto' ? '__auto' : state.interval.mode === 'manual' || state.interval.mode === 'window' ? '__manual' : (state.selectedTaskId || '');
  }

  function renderTaskTable() {
    if (!el.taskBody || !state.session) return;
    var tasks = state.session.tasks;
    if (el.taskCount) el.taskCount.textContent = tasks.length + (tasks.length === 1 ? ' tarea' : ' tareas');
    el.taskBody.innerHTML = '';
    if (!tasks.length) {
      var tr = document.createElement('tr');
      var td = document.createElement('td');
      td.colSpan = 8;
      td.textContent = 'Esta sesión no tiene intervalos de tarea.';
      tr.appendChild(td);
      el.taskBody.appendChild(tr);
      return;
    }
    tasks.forEach(function (task) {
      var points = pointsIn(task.start, task.end);
      var gazeMs = pointGazeMs(points);
      var states = {};
      points.forEach(function (p) { if (p._state >= 0) states[p._state] = true; });
      var tr = document.createElement('tr');
      if (state.selectedTaskId === task.uid) tr.className = 'is-selected';

      var nameTd = document.createElement('td');
      nameTd.className = 'task-name';
      nameTd.appendChild(document.createTextNode(task.id + ' · ' + task.name));
      var origin = document.createElement('span');
      origin.className = 'task-origin' + (task.auto ? ' auto' : '');
      origin.textContent = task.auto ? 'auto' : 'manual';
      nameTd.appendChild(origin);
      tr.appendChild(nameTd);
      tr.appendChild(cell(formatTime(task.start)));
      tr.appendChild(cell(formatTime(task.end)));
      tr.appendChild(cell(formatDuration(task.end - task.start)));
      tr.appendChild(cell(formatDuration(gazeMs)));
      tr.appendChild(cell(topZoneFor(points), 'task-zone'));
      tr.appendChild(cell(String(Object.keys(states).length)));

      var td = document.createElement('td');
      td.className = 'task-actions';
      var edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'btn btn-mini';
      edit.textContent = 'Ver';
      edit.addEventListener('click', function () {
        selectTaskForEditing(task);
      });
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn-mini';
      remove.textContent = 'Quitar';
      remove.title = 'Quitar esta tarea';
      remove.addEventListener('click', function () {
        deleteTask(task.uid);
      });
      td.appendChild(edit);
      td.appendChild(remove);
      tr.appendChild(td);
      el.taskBody.appendChild(tr);
    });
  }

  function selectTaskForEditing(task) {
    if (!task) return;
    state.selectedTaskId = task.uid;
    setIntervalFromTask(task.uid, true);
    if (el.taskKind) el.taskKind.value = task.id;
    state.time = bestSnapshotTime(task.start, task.end);
    state.baseIndex = snapshotIndexAt(state.time);
    refreshAnalysis();
    scrollToStage();
  }

  function deleteTask(uid) {
    if (!state.session || !uid) return;
    var task = state.session.tasks.filter(function (t) { return t.uid === uid; })[0];
    if (!task) return;
    if (!window.confirm('¿Quitar la tarea ' + task.id + ' · ' + task.name + '?')) return;
    state.session.tasks = state.session.tasks.filter(function (t) { return t.uid !== uid; });
    if (state.selectedTaskId === uid) state.selectedTaskId = '';
    setIntervalFromTask('', false);
    renderTaskSelect();
    renderTaskTable();
    drawTimeline();
    drawStateStrip();
    persistTasks();
    toast('Tarea eliminada.', 'ok');
  }

  function cell(text, className) {
    var td = document.createElement('td');
    if (className) td.className = className;
    td.textContent = text;
    return td;
  }

  function renderActionList() {
    if (!el.actionList || !state.session) return;
    var events = state.session.events;
    if (el.actionCount) el.actionCount.textContent = events.length + (events.length === 1 ? ' acción' : ' acciones');
    el.actionList.innerHTML = '';
    if (!events.length) {
      var li = document.createElement('li');
      li.className = 'action-empty';
      li.textContent = 'Sin acciones registradas. La sesión solo contiene estados periódicos.';
      el.actionList.appendChild(li);
      return;
    }
    events.forEach(function (ev) {
      var li = document.createElement('li');
      li.className = 'action-item';
      li.tabIndex = 0;
      li.dataset.eventId = ev.id || '';

      var time = document.createElement('span');
      time.className = 'ai-time';
      time.textContent = formatTime(ev.snapshotT != null ? ev.snapshotT : ev.t);

      var badge = document.createElement('span');
      badge.className = 'ai-task';
      badge.textContent = ev.taskId || '—';
      badge.style.background = (TASK_COLORS[ev.taskId] || '#777287') + '1f';
      badge.style.color = TASK_COLORS[ev.taskId] || '#5C586C';

      var label = document.createElement('span');
      label.className = 'ai-label';
      label.textContent = ev.label || ev.act || ev.action || 'Acción';
      label.title = label.textContent;

      var state = document.createElement('span');
      state.className = 'ai-state';
      state.textContent = ev._state >= 0 ? 'Estado ' + (ev._state + 1) : 'Sin captura';

      li.appendChild(time);
      li.appendChild(badge);
      li.appendChild(label);
      li.appendChild(state);
      li.addEventListener('click', function () { goToEvent(ev); });
      li.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          goToEvent(ev);
        }
      });
      el.actionList.appendChild(li);
    });
  }

  function goToEvent(ev) {
    var t = ev.snapshotT != null ? ev.snapshotT : ev.t;
    if (ev.taskId) {
      var task = state.session.tasks.filter(function (x) {
        return x.id === ev.taskId && (ev.t >= x.start && ev.t <= x.end);
      })[0] || state.session.tasks.filter(function (x) { return x.id === ev.taskId; })[0];
      if (task) {
        state.selectedTaskId = task.uid;
        state.interval = {
          start: task.start,
          end: task.end,
          label: task.id + ' · ' + task.name,
          taskId: task.uid
        };
        if (el.taskSelect) el.taskSelect.value = task.uid;
      }
    }
    stopPlayback();
    setTime(t);
    refreshAnalysis();
    scrollToStage();
  }

  function scrollToStage() {
    var card = document.querySelector('.stage-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- Tiempo y reproducción ---------------- */

  function syncAutoInterval(t, force) {
    if (!state.session || state.interval.mode !== 'auto') return false;
    var duration = state.session.duration || 1;
    var anchor = Math.floor((t || 0) / 1000);
    if (!force && state.autoAnchor === anchor) return false;
    state.autoAnchor = anchor;
    var span = Math.min(10000, duration);
    var start = clamp(anchor * 1000 - span / 2, 0, Math.max(0, duration - span));
    var end = Math.min(duration, start + span);
    if (Math.abs(start - state.interval.start) < 1 && Math.abs(end - state.interval.end) < 1) return false;
    state.interval = {
      start: start,
      end: end,
      label: 'Automático · ventana ' + formatDuration(span),
      taskId: '',
      mode: 'auto'
    };
    return true;
  }

  function setTime(t, opts) {
    if (!state.session) return;
    var duration = state.session.duration || 1;
    t = clamp(t || 0, 0, duration);
    state.time = t;
    var autoChanged = syncAutoInterval(t);
    if (autoChanged) updateIntervalUI();
    var idx = snapshotIndexAt(t);
    var changed = idx !== state.baseIndex;
    state.baseIndex = idx;

    if (el.timeSlider) el.timeSlider.value = String(Math.round(t));
    if (el.playbackTime) el.playbackTime.textContent = formatTime(t);

    var snap = currentSnapshot();
    updateStageSnapshot(snap);
    updateGazePoint(t);
    updateStageLabels(snap);
    if (changed || autoChanged) {
      drawStageHeat();
      drawHeatCards();
      drawStateStrip();
      drawRegions();
      drawPath();
      renderSamples();
    }
    if (!opts || !opts.keepTimeline) drawTimelinePlayheadOnly();
  }

  function updateStageSnapshot(snap) {
    if (!el.stageImg) return;
    if (!snap) {
      el.stageImg.removeAttribute('src');
      if (el.stagePool) el.stagePool.hidden = true;
      if (el.stageDom) { el.stageDom.hidden = true; el.stageDom.removeAttribute('src'); }
      if (el.stageEmpty) el.stageEmpty.hidden = false;
      return;
    }
    var sw = Math.max(1, snap.width || state.session.width || 1440);
    var sh = Math.max(1, snap.height || state.session.height || 800);
    if (el.stage) el.stage.style.aspectRatio = sw + ' / ' + sh;
    var htmlSrc = snapHTML(snap);
    if (htmlSrc) {
      showStageFrame(snap);
      drawStageHeat();
      drawHeatCards();
      return;
    }
    if (el.stagePool) el.stagePool.hidden = true;
    if (el.stageDom) { el.stageDom.hidden = true; el.stageDom.removeAttribute('src'); }
    if (el.stageImg) el.stageImg.hidden = false;
    var src = snapURL(snap);
    if (el.stageImg.getAttribute('src') !== src) {
      el.stageImg.src = src;
      if (el.stageEmpty) el.stageEmpty.hidden = false;
      el.stageImg.onload = function () {
        if (el.stageEmpty) el.stageEmpty.hidden = true;
        drawStageHeat();
        drawHeatCards();
      };
      el.stageImg.onerror = function () {
        if (el.stageEmpty) el.stageEmpty.hidden = false;
      };
    }
  }

  function updateGazePoint(t) {
    if (!state.session || !el.stageGaze) return;
    var points = state.session.points;
    if (!points.length) {
      el.stageGaze.hidden = true;
      return;
    }
    var at = pointAt(t);
    if (!at) {
      el.stageGaze.hidden = true;
      return;
    }
    el.stageGaze.hidden = false;
    el.stageGaze.style.left = (at.nx * 100) + '%';
    el.stageGaze.style.top = (at.ny * 100) + '%';
  }

  function pointAt(t) {
    var points = state.session.points;
    if (!points.length) return null;
    var lo = 0, hi = points.length - 1, idx = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if ((points[mid].t || 0) <= t) { idx = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    if (idx < 0) idx = 0;
    var p = points[idx];
    var next = points[idx + 1];
    var n = pointNorm(p, state.session);
    var nx = n.x, ny = n.y;
    if (next && (next.t || 0) > (p.t || 0) && t > p.t) {
      var k = clamp((t - p.t) / ((next.t || 0) - (p.t || 0)), 0, 1);
      var n2 = pointNorm(next, state.session);
      nx += (n2.x - nx) * k;
      ny += (n2.y - ny) * k;
    }
    return { point: p, nx: nx, ny: ny };
  }

  function updateStageLabels(snap) {
    var at = pointAt(state.time);
    if (el.stageZone) {
      if (at) {
        var region = regionForPoint(at.point, state.session, snap);
        var extra = at.point.element || at.point.nodeTitle || '';
        el.stageZone.textContent = region + (extra ? ' · ' + extra : '');
        el.stageZone.title = el.stageZone.textContent;
      } else {
        el.stageZone.textContent = '—';
      }
    }
    if (el.stageState) {
      el.stageState.textContent = snap ? ('Estado ' + (snap._index + 1) + ' de ' + state.session.snapshots.length) : 'Sin captura';
    }
    if (el.stageCaption) {
      var bits = [];
      if (snap) {
        bits.push(formatTime(snap.t));
        if (snap.label) bits.push(snap.label);
        if (snap.taskId) bits.push(snap.taskId);
      }
      var task = currentTaskAt(state.time);
      if (task) bits.push('Tarea: ' + task.id);
      el.stageCaption.textContent = bits.join(' · ') || '—';
      el.stageCaption.title = el.stageCaption.textContent;
    }
    if (el.stageUI) {
      el.stageUI.textContent = uiBits(snap) || '—';
      el.stageUI.title = uiBits(snap);
    }
  }

  function startPlayback() {
    if (!state.session) return;
    if (state.time >= state.session.duration) state.time = 0;
    state.playing = true;
    state.lastTs = performance.now();
    if (el.playBtn) el.playBtn.textContent = 'Pausar';
    function tick(now) {
      if (!state.playing) return;
      var dt = now - state.lastTs;
      state.lastTs = now;
      var next = state.time + dt * 4;
      if (next >= state.session.duration) {
        setTime(state.session.duration);
        stopPlayback();
        return;
      }
      setTime(next);
      state.raf = requestAnimationFrame(tick);
    }
    state.raf = requestAnimationFrame(tick);
  }

  function stopPlayback() {
    state.playing = false;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = null;
    if (el.playBtn) el.playBtn.textContent = 'Reproducir';
  }

  function togglePlayback() {
    if (state.playing) stopPlayback();
    else startPlayback();
  }

  function goToAction(direction) {
    if (!state.session) return;
    var events = state.session.events.slice().sort(function (a, b) {
      return (a.snapshotT != null ? a.snapshotT : a.t) - (b.snapshotT != null ? b.snapshotT : b.t);
    });
    if (!events.length) return;
    var t = state.time;
    var target = null;
    if (direction > 0) {
      for (var i = 0; i < events.length; i++) {
        var et = events[i].snapshotT != null ? events[i].snapshotT : events[i].t;
        if (et > t + 20) { target = events[i]; break; }
      }
      if (!target) target = events[events.length - 1];
    } else {
      for (var j = events.length - 1; j >= 0; j--) {
        var bt = events[j].snapshotT != null ? events[j].snapshotT : events[j].t;
        if (bt < t - 20) { target = events[j]; break; }
      }
      if (!target) target = events[0];
    }
    goToEvent(target);
  }

  /* ---------------- Heatmaps con heatmap.js ---------------- */

  function snapURL(snap) {
    if (!snap) return '';
    if (snap.file) return snap.file.charAt(0) === '/' ? snap.file : '/' + snap.file;
    return snap.image || '';
  }

  function snapHTML(snap) {
    if (!snap || !snap.html) return '';
    var url = snap.html.charAt(0) === '/' ? snap.html : '/' + snap.html;
    return url + (url.indexOf('?') < 0 ? '?v=2' : '');
  }

  function missingCaptureDoc() {
    return '<!doctype html><html lang="es"><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#F6F5F9;color:#565267;font:14px Inter,system-ui,sans-serif;display:grid;place-items:center;text-align:center}div{padding:24px;max-width:360px;line-height:1.5}</style></head><body><div><strong>Captura no disponible</strong><br>No se encontró el estado HTML de este momento.</div></body></html>';
  }

  function loadFrameDoc(iframe, url) {
    if (!iframe || !url) return;
    var cached = state.htmlCache.get(url);
    if (cached) {
      iframe.removeAttribute('src');
      iframe.srcdoc = cached;
      return;
    }
    iframe.removeAttribute('srcdoc');
    iframe.removeAttribute('src');
    fetch(url, { cache: 'no-store' })
      .then(function (res) { if (!res.ok) throw new Error('No encontrado'); return res.text(); })
      .then(function (text) {
        state.htmlCache.set(url, text);
        if (iframe.dataset.docUrl === url) { iframe.removeAttribute('src'); iframe.srcdoc = text; }
      })
      .catch(function () {
        if (iframe.dataset.docUrl === url) { iframe.removeAttribute('src'); iframe.srcdoc = missingCaptureDoc(); }
      });
  }

  function setIframeDoc(iframe, snap) {
    if (!iframe) return;
    var url = snapHTML(snap);
    if (!url) return;
    if (iframe.dataset.docUrl === url) return;
    iframe.dataset.docUrl = url;
    loadFrameDoc(iframe, url);
  }

  function createStageFrame(url, snap) {
    var frame = document.createElement('iframe');
    frame.className = 'snapshot-dom stage-pool-frame';
    frame.setAttribute('sandbox', '');
    frame.setAttribute('tabindex', '-1');
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('loading', 'eager');
    frame.dataset.docUrl = url;
    frame.classList.add('is-pool-hidden');
    loadFrameDoc(frame, url);
    if (el.stagePool) el.stagePool.appendChild(frame);
    state.stageFrames.set(url, frame);
    if (snap) fitSnapshotFrame(frame, snap);
    return frame;
  }

  function buildStagePool(session, centerIndex) {
    if (!el.stagePool || !session) return;
    var total = session.snapshots.length;
    if (!total) return;
    var center = Math.max(0, Math.min(total - 1, centerIndex || 0));
    // Sesiones de hasta 100 estados se precargan completas; las mayores usan una ventana de ±32 estados.
    var radius = total <= 100 ? total : 32;
    var start = Math.max(0, center - radius);
    var end = Math.min(total - 1, center + radius);
    if (state.stageWindowStart === start && state.stageWindowEnd === end && state.stageFrames.size) return;
    state.stageWindowStart = start;
    state.stageWindowEnd = end;
    el.stagePool.innerHTML = '';
    state.stageFrames = new Map();
    state.lastStageFrame = null;
    var centerSnap = session.snapshots[center];
    var centerUrl = centerSnap && snapHTML(centerSnap);
    if (centerUrl) createStageFrame(centerUrl, centerSnap);
    for (var i = start; i <= end; i++) {
      if (i === center) continue;
      var snap = session.snapshots[i];
      var url = snapHTML(snap);
      if (url) createStageFrame(url, snap);
    }
    el.stagePool.hidden = false;
  }

  function showStageFrame(snap) {
    var url = snapHTML(snap);
    if (!url) return false;
    var index = snap._index != null ? snap._index : snapshotIndexAt(snap.t);
    if (!state.stageFrames.has(url) ||
        index < state.stageWindowStart || index > state.stageWindowEnd) {
      buildStagePool(state.session, index);
    }
    var frame = state.stageFrames.get(url);
    if (!frame) return false;
    if (state.lastStageFrame && state.lastStageFrame !== frame) {
      state.lastStageFrame.classList.add('is-pool-hidden');
    }
    frame.classList.remove('is-pool-hidden');
    state.lastStageFrame = frame;
    if (el.stagePool) el.stagePool.hidden = false;
    if (el.stageImg) el.stageImg.hidden = true;
    if (el.stageDom) el.stageDom.hidden = true;
    if (el.stageEmpty) el.stageEmpty.hidden = true;
    fitSnapshotFrame(frame, snap);
    return true;
  }

  function preloadViews() {
    if (!state.session) return;
    var token = ++state.preloadToken;
    var session = state.session;
    var urls = [];
    session.snapshots.forEach(function (snap) {
      var url = snapHTML(snap);
      if (url && urls.indexOf(url) < 0) urls.push(url);
    });
    var index = 0;
    function next() {
      if (token !== state.preloadToken || index >= urls.length) return;
      var url = urls[index++];
      if (state.htmlCache.has(url)) { next(); return; }
      fetch(url, { cache: 'no-store' })
        .then(function (res) { return res.ok ? res.text() : null; })
        .then(function (text) {
          if (text && token === state.preloadToken) state.htmlCache.set(url, text);
          next();
        })
        .catch(function () { next(); });
    }
    for (var i = 0; i < 3; i++) next();
    if (session.uiCss) {
      fetch('/' + session.uiCss + '?v=2', { cache: 'no-store' }).catch(function () {});
    }
    preloadHeatCaches(token);
  }

  function preloadHeatCaches(token) {
    if (!state.session) return;
    var session = state.session;
    var stateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var totalStateOnly = el.totalStateOnly ? el.totalStateOnly.checked : false;
    var jobs = [];
    session.snapshots.forEach(function (snap, index) {
      jobs.push(function () {
        var w = 1000;
        var h = Math.max(1, Math.round(w * (snap.height || session.height || 800) / (snap.width || session.width || 1440)));
        var interval = pointsIn(state.interval.start, state.interval.end).filter(function (p) {
          return !stateOnly || p._state === index;
        });
        if (interval.length) {
          cachedHeat(interval, 'iv|' + state.interval.start + '|' + state.interval.end + '|' + (stateOnly ? index : 'all'), w, h);
        }
        var total = session.points.filter(function (p) {
          return !totalStateOnly || p._state === index;
        });
        if (total.length) cachedHeat(total, 'tot|' + (totalStateOnly ? index : 'all'), w, h);
      });
    });
    (function run() {
      if (token !== state.preloadToken) return;
      var job = jobs.shift();
      if (!job) return;
      try { job(); } catch (err) {}
      setTimeout(run, 16);
    })();
  }

  function fitSnapshotFrame(iframe, snap) {
    if (!iframe || iframe.hidden || !snap) return;
    var host = iframe.parentElement;
    if (!host) return;
    var width = Math.max(1, snap.width || state.session.width || 1440);
    var height = Math.max(1, snap.height || state.session.height || 800);
    var scale = host.clientWidth / width;
    iframe.style.width = width + 'px';
    iframe.style.height = height + 'px';
    iframe.style.transform = 'scale(' + scale + ')';
  }

  function fitAllIframes() {
    var snap = currentSnapshot();
    if (!snap) return;
    if (state.lastStageFrame) fitSnapshotFrame(state.lastStageFrame, snap);
    else fitSnapshotFrame(el.stageDom, snap);
    fitSnapshotFrame(el.intervalHeatDom, snap);
    fitSnapshotFrame(el.totalHeatDom, snap);
  }

  function ensureImage(snap, cb) {
    var src = snapURL(snap);
    if (!src) { cb(null); return; }
    var cached = state.images[src];
    if (cached && cached.complete && cached.naturalWidth) { cb(cached); return; }
    if (!cached) {
      cached = new Image();
      state.images[src] = cached;
      cached.onload = function () { cb(cached); };
      cached.onerror = function () { cb(null); };
      cached.src = src;
      return;
    }
    cached.addEventListener('load', function () { cb(cached); }, { once: true });
    cached.addEventListener('error', function () { cb(null); }, { once: true });
  }

  function heatMax(points, cols, rows) {
    cols = cols || 20;
    rows = rows || 12;
    var counts = new Array(cols * rows).fill(0);
    points.forEach(function (p) {
      var n = pointNorm(p, state.session);
      var c = clamp(Math.floor(n.x * cols), 0, cols - 1);
      var r = clamp(Math.floor(n.y * rows), 0, rows - 1);
      counts[r * cols + c] += 1;
    });
    var sorted = counts.slice().sort(function (a, b) { return a - b; });
    var p90 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))] || 1;
    return Math.max(2, Math.round(p90 * 0.85));
  }

  function h337Canvas(points, W, H) {
    if (!window.h337 || !points.length) return null;
    var container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:-10000px;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none;';
    document.body.appendChild(container);
    var heat = window.h337.create({
      container: container,
      radius: Math.max(22, Math.round(W * 0.035)),
      blur: 0.82,
      maxOpacity: 0.78,
      minOpacity: 0.04,
      gradient: HEAT_GRADIENT
    });
    var data = points.map(function (p) {
      var n = pointNorm(p, state.session);
      return {
        x: clamp(Math.round(n.x * W), 0, W - 1),
        y: clamp(Math.round(n.y * H), 0, H - 1),
        value: 1
      };
    });
    heat.setData({ max: heatMax(points), data: data });
    var canvas = heat._renderer && heat._renderer.canvas;
    var clone = null;
    if (canvas) {
      clone = document.createElement('canvas');
      clone.width = canvas.width;
      clone.height = canvas.height;
      clone.getContext('2d').drawImage(canvas, 0, 0);
    }
    container.remove();
    return clone;
  }

  function cachedHeat(points, key, W, H) {
    if (!points.length) return null;
    var cacheKey = (key || 'heat') + '|' + W + 'x' + H;
    if (state.heatCache.has(cacheKey)) return state.heatCache.get(cacheKey);
    var heat = h337Canvas(points, W, H);
    if (heat) {
      state.heatCache.set(cacheKey, heat);
      if (state.heatCache.size > 160) {
        var first = state.heatCache.keys().next().value;
        state.heatCache.delete(first);
      }
    }
    return heat;
  }

  function paintComposite(canvas, points, snap, emptyText, key) {
    if (!canvas) return;
    var SW = Math.max(1, (snap && snap.width) || state.session.width || 1440);
    var SH = Math.max(1, (snap && snap.height) || state.session.height || 800);
    var W = 1200;
    var H = Math.max(1, Math.round(W * SH / SW));
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0A0812';
    ctx.fillRect(0, 0, W, H);
    if (!snap) {
      drawCanvasMessage(ctx, emptyText || 'Sin captura de página', W, H);
      return;
    }
    ensureImage(snap, function (img) {
      if (canvas.width !== W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0A0812';
      ctx.fillRect(0, 0, W, H);
      if (img) ctx.drawImage(img, 0, 0, W, H);
      if (!points.length) {
        drawCanvasMessage(ctx, emptyText || 'Sin puntos en este intervalo', W, H);
        return;
      }
      var heat = cachedHeat(points, key, W, H);
      if (!heat) {
        drawCanvasMessage(ctx, 'heatmap.js no disponible', W, H);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(heat, 0, 0, W, H);
    });
  }

  function paintOverlay(canvas, points, key) {
    if (!canvas) return;
    var snap = currentSnapshot();
    var SW = Math.max(1, (snap && snap.width) || state.session.width || 1440);
    var SH = Math.max(1, (snap && snap.height) || state.session.height || 800);
    var W = 1000;
    var H = Math.max(1, Math.round(W * SH / SW));
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    if (!points.length) return;
    var heat = cachedHeat(points, key, W, H);
    if (!heat) return;
    ctx.drawImage(heat, 0, 0, W, H);
  }

  function drawCanvasMessage(ctx, text, W, H) {
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.font = '600 15px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, W / 2, H / 2);
  }

  function intervalPoints(stateOnly) {
    if (!state.session) return [];
    var pts = pointsIn(state.interval.start, state.interval.end);
    return filterState(pts, stateOnly);
  }

  function totalPoints(stateOnly) {
    if (!state.session) return [];
    return filterState(state.session.points, stateOnly);
  }

  function drawStageHeat() {
    if (!el.stageHeat || !state.session) return;
    var stateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var points = intervalPoints(stateOnly);
    var key = 'iv|' + state.interval.start + '|' + state.interval.end + '|' + (stateOnly ? state.baseIndex : 'all');
    paintOverlay(el.stageHeat, points, key);
    drawTemporalOverlay(el.stageHeat, points);
  }

  function drawHeatCards() {
    if (!state.session) return;
    var snap = currentSnapshot();
    var SW = Math.max(1, (snap && snap.width) || state.session.width || 1440);
    var SH = Math.max(1, (snap && snap.height) || state.session.height || 800);
    if (el.intervalHeatFrame) el.intervalHeatFrame.style.aspectRatio = SW + ' / ' + SH;
    if (el.totalHeatFrame) el.totalHeatFrame.style.aspectRatio = SW + ' / ' + SH;
    var intervalAll = pointsIn(state.interval.start, state.interval.end);
    var intervalStateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var intervalPts = filterState(intervalAll, intervalStateOnly);
    paintCardHeat(el.intervalHeat, el.intervalHeatDom, intervalPts, snap, 'Sin puntos del intervalo en este estado', 'iv|' + state.interval.start + '|' + state.interval.end + '|' + (intervalStateOnly ? state.baseIndex : 'all'));

    var totalAll = state.session.points;
    var totalStateOnly = el.totalStateOnly ? el.totalStateOnly.checked : false;
    var totalPts = filterState(totalAll, totalStateOnly);
    paintCardHeat(el.totalHeat, el.totalHeatDom, totalPts, snap, 'Sin puntos en este estado', 'tot|' + (totalStateOnly ? state.baseIndex : 'all'));

    if (el.intervalHeatMeta) {
      el.intervalHeatMeta.textContent = heatMetaText(intervalPts, intervalAll, snap, intervalStateOnly);
    }
    if (el.totalHeatMeta) {
      el.totalHeatMeta.textContent = heatMetaText(totalPts, totalAll, snap, totalStateOnly);
    }
    if (el.intervalHeatCopy) {
      el.intervalHeatCopy.textContent = state.interval.taskId
        ? 'Tarea ' + state.interval.label + ' sobre el estado seleccionado.'
        : 'Puntos del intervalo sobre el estado seleccionado.';
    }
  }

  function paintCardHeat(canvas, iframe, points, snap, emptyText, key) {
    if (!canvas) return;
    if (snap && snapHTML(snap)) {
      if (iframe) {
        iframe.hidden = false;
        setIframeDoc(iframe, snap);
        fitSnapshotFrame(iframe, snap);
      }
      paintOverlay(canvas, points, key);
      if (!points.length) {
        var ctx = canvas.getContext('2d');
        var W = canvas.width, H = canvas.height;
        ctx.save();
        ctx.fillStyle = 'rgba(10,8,18,.72)';
        var boxW = Math.min(W - 40, 360);
        ctx.fillRect((W - boxW) / 2, H - 52, boxW, 34);
        ctx.fillStyle = 'rgba(255,255,255,.86)';
        ctx.font = '600 13px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(emptyText || 'Sin puntos', W / 2, H - 30);
        ctx.restore();
      }
      return;
    }
    if (iframe) { iframe.hidden = true; iframe.removeAttribute('src'); }
    paintComposite(canvas, points, snap, emptyText, key);
  }

  function heatMetaText(points, allPoints, snap, stateOnly) {
    if (!points.length) return '0 puntos sobre este estado.';
    var states = statesIn(points);
    var gaze = pointGazeMs(points);
    var excluded = allPoints.length - points.length;
    var bits = [
      formatNumber(points.length) + ' puntos',
      states + (states === 1 ? ' estado' : ' estados'),
      formatDuration(gaze) + ' de mirada'
    ];
    if (stateOnly && excluded > 0) bits.push(formatNumber(excluded) + ' excluidos por estado');
    if (!snap) bits.push('sin captura base');
    return bits.join(' · ');
  }

  function refreshAnalysis(updateIntervalControls) {
    if (!state.session) return;
    if (updateIntervalControls !== false) updateIntervalUI();
    if (state.time < state.interval.start || state.time > state.interval.end) {
      state.time = bestSnapshotTime(state.interval.start, state.interval.end);
      state.baseIndex = snapshotIndexAt(state.time);
    }
    setTime(state.time, { keepTimeline: true });
    drawStageHeat();
    drawHeatCards();
    drawTimeline();
    drawStateStrip();
    drawRegions();
    drawPath();
    renderSamples();
    updateStageLabels(currentSnapshot());
    if (el.mZone) el.mZone.textContent = topZoneFor(intervalPoints(el.intervalStateOnly ? el.intervalStateOnly.checked : true));
  }

  function updateIntervalUI() {
    if (!state.session) return;
    var duration = state.session.duration || 1;
    var start = clamp(state.interval.start, 0, duration);
    var end = clamp(state.interval.end, 0, duration);
    if (end <= start) end = Math.min(duration, start + 1);
    state.interval.start = start;
    state.interval.end = end;
    if (el.taskSelect) el.taskSelect.value = state.interval.mode === 'auto' ? '__auto' : state.interval.mode === 'manual' || state.interval.mode === 'window' ? '__manual' : (state.selectedTaskId || '');
    [el.intervalStart, el.timeSlider].forEach(function (slider) {
      if (slider) slider.max = String(Math.round(duration));
    });
    if (el.intervalStart) el.intervalStart.value = String(Math.round(start));
    if (el.intervalEnd) {
      el.intervalEnd.max = String(Math.round(duration));
      el.intervalEnd.value = String(Math.round(end));
    }
    if (el.intervalDuration) el.intervalDuration.textContent = formatDuration(end - start);
    if (el.intervalReadout) {
      el.intervalReadout.textContent = state.interval.label + ' · ' +
        formatTime(start) + ' → ' + formatTime(end) + ' · ' +
        formatDuration(end - start) + ' · ' +
        formatNumber(pointsIn(start, end).length) + ' muestras';
    }
  }

  /* ---------------- Zonas, recorrido y muestras ---------------- */

  function drawRegions() {
    if (!el.regionBars || !state.session) return;
    var stateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var pts = intervalPoints(stateOnly);
    var snap = currentSnapshot();
    if (!pts.length) {
      el.regionBars.innerHTML = '<p class="muted-note">Sin puntos del intervalo en este estado.</p>';
      if (el.elementList) el.elementList.innerHTML = '<li><span class="ename">Sin datos</span></li>';
      return;
    }
    var dts = pointDurations(pts, state.session.duration);
    var totals = {};
    var elements = {};
    var total = 0;
    pts.forEach(function (p, i) {
      var region = regionForPoint(p, state.session, snap);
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
      var p = total ? (row.ms / total) * 100 : 0;
      var wrap = document.createElement('div');
      wrap.className = 'region-row';
      var name = document.createElement('span');
      name.className = 'region-name';
      name.textContent = row.name;
      var track = document.createElement('span');
      track.className = 'region-track';
      var fill = document.createElement('i');
      fill.className = 'region-fill';
      fill.style.width = Math.max(1, p) + '%';
      fill.style.background = REGION_COLORS[row.name] || '#4A30BD';
      track.appendChild(fill);
      var value = document.createElement('span');
      value.className = 'region-value';
      value.textContent = formatDuration(row.ms) + ' · ' + Math.round(p) + '%';
      wrap.appendChild(name);
      wrap.appendChild(track);
      wrap.appendChild(value);
      el.regionBars.appendChild(wrap);
    });

    if (el.elementList) {
      el.elementList.innerHTML = '';
      var entries = Object.keys(elements).map(function (k) {
        return { name: k, ms: elements[k].ms, region: elements[k].region };
      }).sort(function (a, b) { return b.ms - a.ms; }).slice(0, 7);
      if (!entries.length) {
        el.elementList.innerHTML = '<li><span class="ename">Sin datos semánticos en este estado.</span></li>';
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

  function temporalColor(ratio) {
    var t = clamp(ratio, 0, 1);
    var a = [11, 93, 84], b = [74, 48, 189];
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  function temporalAnalysis(points) {
    var binMs = 1000;
    var stateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var snap = currentSnapshot();
    var start = (stateOnly && snap && snap.t != null) ? snap.t : (state.interval.start || 0);
    var end = state.interval.end || (state.session ? state.session.duration : start + binMs);
    var W = Math.max(1, state.session.width || 1440);
    var H = Math.max(1, state.session.height || 800);
    var buckets = {};
    points.forEach(function (p) {
      var idx = Math.floor(Math.max(0, (p.t || 0) - start) / binMs);
      if (!buckets[idx]) buckets[idx] = [];
      buckets[idx].push(p);
    });
    var keys = Object.keys(buckets).map(Number).sort(function (a, b) { return a - b; });
    function topKey(obj) {
      var best = null;
      Object.keys(obj).forEach(function (k) { if (!best || obj[k] > best.v) best = { k: k, v: obj[k] }; });
      return best ? best.k : '—';
    }
    var bins = keys.map(function (idx, pos) {
      var pts = buckets[idx];
      var dts = pointDurations(pts, state.session.duration || 0);
      var sx = 0, sy = 0, regionMs = {}, elementMs = {};
      pts.forEach(function (p, i) {
        var n = pointNorm(p, state.session);
        sx += n.x; sy += n.y;
        var reg = regionForPoint(p, state.session, snap);
        regionMs[reg] = (regionMs[reg] || 0) + dts[i];
        var ekey = p.nodeTitle || p.element || '—';
        elementMs[ekey] = (elementMs[ekey] || 0) + dts[i];
      });
      var cx = sx / pts.length, cy = sy / pts.length;
      return {
        idx: idx,
        rel: pos + 1,
        t0: start + idx * binMs,
        t1: Math.min(end, start + (idx + 1) * binMs),
        count: pts.length,
        cx: cx, cy: cy,
        px: Math.round(cx * W), py: Math.round(cy * H),
        region: topKey(regionMs),
        element: topKey(elementMs),
        step: 0
      };
    });
    var totalPath = 0;
    bins.forEach(function (b, i) {
      if (!i) return;
      var prev = bins[i - 1];
      var dx = (b.cx - prev.cx) * W, dy = (b.cy - prev.cy) * H;
      b.step = Math.sqrt(dx * dx + dy * dy);
      totalPath += b.step;
    });
    var first = bins[0], last = bins[bins.length - 1];
    var net = first && last ? Math.sqrt(Math.pow((last.cx - first.cx) * W, 2) + Math.pow((last.cy - first.cy) * H, 2)) : 0;
    return {
      bins: bins, binMs: binMs, start: start, end: end,
      points: points.length, totalPath: totalPath,
      avgStep: bins.length > 1 ? totalPath / (bins.length - 1) : 0, net: net
    };
  }

  function drawTemporalOverlay(canvas, input) {
    if (!canvas || !state.session) return;
    var analysis = input && input.bins ? input : temporalAnalysis(input || []);
    var bins = analysis.bins;
    if (!bins.length) return;
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var pts = bins.map(function (b) { return { x: b.cx * W, y: b.cy * H, b: b, i: bins.indexOf(b) }; });
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // halo
    ctx.beginPath();
    pts.forEach(function (q, i) { if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
    ctx.strokeStyle = 'rgba(255,255,255,.86)';
    ctx.lineWidth = bins.length > 1 ? 8 : 0;
    if (bins.length > 1) ctx.stroke();
    // colored segments
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var color = temporalColor(i / Math.max(1, bins.length - 1));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.6;
      ctx.stroke();
      var ang = Math.atan2(b.y - a.y, b.x - a.x);
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(7, 0); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    }
    // nodes + time labels
    var labelEvery = Math.max(1, Math.ceil(pts.length / 16));
    pts.forEach(function (q, idx) {
      var color = temporalColor(idx / Math.max(1, pts.length - 1));
      ctx.beginPath();
      ctx.arc(q.x, q.y, idx === 0 || idx === pts.length - 1 ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();
      if (idx === 0 || idx === pts.length - 1 || idx % labelEvery === 0) {
        var label = String(q.b.rel);
        ctx.font = '700 11px Inter, system-ui, sans-serif';
        var tw = ctx.measureText(label).width + 10;
        var lx = Math.min(W - tw - 4, Math.max(4, q.x + 9));
        var ly = Math.min(H - 18, Math.max(4, q.y - 22));
        ctx.fillStyle = 'rgba(23,22,31,.78)';
        ctx.fillRect(lx, ly, tw, 17);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + 5, ly + 9);
      }
    });
    ctx.restore();
  }

  function drawPath() {
    var canvas = el.pathCanvas;
    if (!canvas || !state.session) return;
    var stateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var points = intervalPoints(stateOnly);
    var analysis = temporalAnalysis(points);
    var span = Math.max(0, state.interval.end - state.interval.start);
    if (el.temporalDuration) el.temporalDuration.textContent = formatDuration(span) + ' · ' + analysis.bins.length + (analysis.bins.length === 1 ? ' ventana' : ' ventanas');
    if (el.temporalCopy) {
      el.temporalCopy.textContent = 'Mismo intervalo y filtro que el heatmap del intervalo · ' +
        (stateOnly ? 'Solo estado ' + (state.baseIndex + 1) + ' · ventanas de 1 s desde el inicio del estado.' : 'Todos los estados · ventanas de 1 s desde el inicio del intervalo.');
    }
    if (el.temporalMeta) {
      el.temporalMeta.textContent = points.length
        ? formatNumber(points.length) + ' puntos · ' + analysis.bins.length + ' ventanas de 1 s con datos · recorrido ' +
          Math.round(analysis.totalPath) + ' px · desplazamiento medio ' + Math.round(analysis.avgStep) +
          ' px/ventana · desplazamiento neto ' + Math.round(analysis.net) + ' px'
        : '0 puntos en el intervalo y filtro seleccionados.';
    }
    if (el.temporalSummary) {
      el.temporalSummary.innerHTML = '';
      var chips = [
        ['Filtro', stateOnly ? 'Estado ' + (state.baseIndex + 1) : 'Todos los estados'],
        ['Ventanas 1 s', analysis.bins.length ? '1 → ' + analysis.bins.length : '0'],
        ['Puntos', formatNumber(points.length)],
        ['Recorrido', Math.round(analysis.totalPath) + ' px'],
        ['Paso medio', Math.round(analysis.avgStep) + ' px'],
        ['Zona dominante', topZoneFor(points)]
      ];
      chips.forEach(function (c) {
        var spanEl = document.createElement('span');
        spanEl.className = 'temporal-chip';
        var label = document.createElement('span'); label.textContent = c[0];
        var val = document.createElement('strong'); val.textContent = c[1];
        spanEl.appendChild(label); spanEl.appendChild(val);
        el.temporalSummary.appendChild(spanEl);
      });
    }
    if (el.temporalBody) {
      el.temporalBody.innerHTML = '';
      if (!analysis.bins.length) {
        var empty = document.createElement('tr');
        var td = document.createElement('td'); td.colSpan = 6;
        td.textContent = 'Sin ventanas con puntos en este intervalo y filtro.';
        empty.appendChild(td);
        el.temporalBody.appendChild(empty);
      } else {
        analysis.bins.forEach(function (b) {
          var tr = document.createElement('tr');
          var cells = [
            String(b.rel),
            String(b.count),
            b.region,
            b.element,
            b.px + ', ' + b.py,
            b.step ? Math.round(b.step) + ' px' : '—'
          ];
          cells.forEach(function (text, idx) {
            var td = document.createElement('td');
            td.textContent = text;
            if (idx === 3) td.title = text;
            tr.appendChild(td);
          });
          el.temporalBody.appendChild(tr);
        });
      }
    }
    var W = Math.max(1, state.session.width || 1440);
    var H = Math.max(1, state.session.height || 800);
    var outW = 1200;
    var outH = Math.max(1, Math.round(outW * H / W));
    canvas.width = outW;
    canvas.height = outH;
    if (el.pathFrame) el.pathFrame.style.aspectRatio = W + ' / ' + H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FCFBFF';
    ctx.fillRect(0, 0, outW, outH);
    if (!analysis.bins.length) {
      ctx.fillStyle = '#777287';
      ctx.font = '15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Sin puntos suficientes en este intervalo y filtro', outW / 2, outH / 2);
      return;
    }
    drawTemporalOverlay(canvas, analysis);
  }

  function renderSamples() {
    if (!el.samplesBody || !state.session) return;
    var stateOnly = el.intervalStateOnly ? el.intervalStateOnly.checked : true;
    var points = intervalPoints(stateOnly);
    var n = points.length;
    if (el.samplesCount) el.samplesCount.textContent = n + (n === 1 ? ' muestra' : ' muestras');
    el.samplesBody.innerHTML = '';
    if (!n) {
      var empty = document.createElement('tr');
      var td = document.createElement('td');
      td.colSpan = 7;
      td.textContent = 'Sin puntos del intervalo en este estado.';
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
      var tdTask = document.createElement('td'); tdTask.textContent = p.taskId || '—';
      var tdR = document.createElement('td'); tdR.textContent = regionForPoint(p, state.session, currentSnapshot());
      var tdE = document.createElement('td'); tdE.textContent = p.nodeTitle || p.element || '—'; tdE.title = tdE.textContent;
      var tdS = document.createElement('td'); tdS.textContent = p._state >= 0 ? 'Estado ' + (p._state + 1) : '—';
      var tdX = document.createElement('td'); tdX.textContent = Math.round(p.x);
      var tdY = document.createElement('td'); tdY.textContent = Math.round(p.y);
      tr.appendChild(tdT); tr.appendChild(tdTask); tr.appendChild(tdR); tr.appendChild(tdE); tr.appendChild(tdS); tr.appendChild(tdX); tr.appendChild(tdY);
      frag.appendChild(tr);
    });
    el.samplesBody.appendChild(frag);
    if (el.samplesMore) el.samplesMore.hidden = limit >= n;
    if (el.samplesNote) el.samplesNote.textContent = 'Mostrando ' + limit + ' de ' + n + ' muestras del intervalo.';
  }

  /* ---------------- Línea de tiempo ---------------- */

  var TL = { pad: 18, height: 228, taskY: 38, stateY: 68, stateH: 28, actionY: 118, labelY: 154 };

  function setupTimeline() {
    if (!el.timelineCanvas) return;
    if (el.timelineFrame && !el.timelineFrame.dataset.bound) {
      el.timelineFrame.dataset.bound = '1';
      var dragging = false;
      function pick(event) {
        var rect = el.timelineCanvas.getBoundingClientRect();
        var x = event.clientX - rect.left;
        var W = el.timelineCanvas.width || 1200;
        var ratio = clamp((x / rect.width * W - TL.pad) / (W - TL.pad * 2), 0, 1);
        stopPlayback();
        setTime(ratio * (state.session.duration || 1));
      }
      el.timelineFrame.addEventListener('pointerdown', function (event) {
        if (!state.session) return;
        dragging = true;
        el.timelineFrame.setPointerCapture(event.pointerId);
        pick(event);
      });
      el.timelineFrame.addEventListener('pointermove', function (event) {
        if (dragging) pick(event);
      });
      el.timelineFrame.addEventListener('pointerup', function () { dragging = false; });
      el.timelineFrame.addEventListener('pointercancel', function () { dragging = false; });
    }
  }

  function drawTimeline() {
    var canvas = el.timelineCanvas;
    if (!canvas || !state.session) return;
    var W = 1200;
    var H = TL.height;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FCFBFF';
    ctx.fillRect(0, 0, W, H);

    var duration = state.session.duration || 1;
    function tx(t) {
      return TL.pad + (clamp(t, 0, duration) / duration) * (W - TL.pad * 2);
    }

    // Rejilla temporal.
    ctx.strokeStyle = 'rgba(74, 48, 189, .10)';
    ctx.fillStyle = '#777287';
    ctx.font = '9px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (var k = 0; k <= 6; k++) {
      var x = TL.pad + (W - TL.pad * 2) * k / 6;
      ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 18); ctx.stroke();
      ctx.fillText((duration * k / 6000).toFixed(1).replace('.', ',') + ' s', x, H - 6);
    }

    // Tareas.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#777287';
    ctx.font = '700 9px Inter, system-ui, sans-serif';
    ctx.fillText('TAREA', TL.pad, 18);
    state.session.tasks.forEach(function (task) {
      var x1 = tx(task.start);
      var x2 = Math.max(x1 + 2, tx(task.end));
      var color = TASK_COLORS[task.id] || '#4A30BD';
      ctx.fillStyle = color;
      ctx.globalAlpha = state.selectedTaskId && state.selectedTaskId !== task.uid ? .26 : .82;
      ctx.fillRect(x1, TL.taskY, x2 - x1, 20);
      ctx.globalAlpha = 1;
      if (x2 - x1 > 48) {
        ctx.fillStyle = 'rgba(255,255,255,.94)';
        ctx.font = '700 8.5px Inter, system-ui, sans-serif';
        ctx.fillText(task.id, x1 + 5, TL.taskY + 14);
      }
    });

    // Estados de página.
    ctx.fillStyle = '#777287';
    ctx.font = '700 9px Inter, system-ui, sans-serif';
    ctx.fillText('ESTADO DE PÁGINA', TL.pad, TL.stateY - 6);
    var snapshots = state.session.snapshots;
    for (var i = 0; i < snapshots.length; i++) {
      var start = snapshots[i].t || 0;
      var end = i + 1 < snapshots.length ? (snapshots[i + 1].t || 0) : duration;
      var sx1 = tx(start);
      var sx2 = Math.max(sx1 + 1, tx(end));
      ctx.fillStyle = i === state.baseIndex ? 'rgba(74, 48, 189, .20)' : (i % 2 ? 'rgba(53, 50, 63, .07)' : 'rgba(53, 50, 63, .12)');
      ctx.fillRect(sx1, TL.stateY, sx2 - sx1, TL.stateH);
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.strokeRect(sx1, TL.stateY, sx2 - sx1, TL.stateH);
      if (sx2 - sx1 > 64) {
        ctx.fillStyle = '#35323F';
        ctx.font = '600 8.5px Inter, system-ui, sans-serif';
        var label = snapshots[i].label || ('Estado ' + (i + 1));
        ctx.fillText(trimTo(label, Math.floor((sx2 - sx1) / 4.7)), sx1 + 4, TL.stateY + 16);
      }
    }

    // Acciones.
    ctx.fillStyle = '#777287';
    ctx.font = '700 9px Inter, system-ui, sans-serif';
    ctx.fillText('ACCIONES', TL.pad, TL.actionY - 5);
    var events = state.session.events;
    var minGap = 7;
    var lastLabelX = -999;
    events.forEach(function (ev) {
      var t = ev.snapshotT != null ? ev.snapshotT : ev.t;
      var x = tx(t);
      ctx.strokeStyle = 'rgba(74, 48, 189, .34)';
      ctx.beginPath(); ctx.moveTo(x, TL.actionY); ctx.lineTo(x, TL.actionY + 18); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, TL.actionY + 18);
      ctx.lineTo(x + 4, TL.actionY + 24);
      ctx.lineTo(x - 4, TL.actionY + 24);
      ctx.closePath();
      ctx.fillStyle = TASK_COLORS[ev.taskId] || '#4A30BD';
      ctx.fill();
      if (x - lastLabelX > 92 && ev.label) {
        ctx.save();
        ctx.translate(x + 3, TL.labelY);
        ctx.rotate(-0.42);
        ctx.fillStyle = 'rgba(53, 50, 63, .82)';
        ctx.font = '8.5px Inter, system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(trimTo(ev.label, 26), 0, 0);
        ctx.restore();
        lastLabelX = x;
      }
    });

    drawTimelinePlayheadOnly();
  }

  function trimTo(text, max) {
    text = String(text || '');
    return text.length > max ? text.slice(0, Math.max(1, max - 1)) + '…' : text;
  }

  function uiBits(snap) {
    if (!snap) return '';
    var bits = [];
    var view = snap.view || (state.session && state.session.view);
    var ui = snap.ui || {};
    var zoomValue = (view && view.s) || ui.zoom;
    if (zoomValue) bits.push('Zoom ' + Math.round(zoomValue * 100) + ' %');
    if (ui.popover) bits.push('Popup: ' + trimTo(ui.popover, 42));
    if (ui.dialog) bits.push('Diálogo: ' + trimTo(ui.dialog, 36));
    if (ui.tray) bits.push('Bandeja abierta');
    if (ui.palette === false) bits.push('Categorías cerradas');
    if (ui.assistant === false) bits.push('Asistente cerrado');
    return bits.join(' · ');
  }

  function drawStateStrip() {
    if (!el.sliderStates || !state.session) return;
    el.sliderStates.innerHTML = '';
    var duration = state.session.duration || 1;
    var snaps = state.session.snapshots;
    if (!snaps.length) {
      el.sliderStates.textContent = 'Sin estados de página capturados.';
      return;
    }
    snaps.forEach(function (snap, i) {
      var start = snap.t || 0;
      var end = i + 1 < snaps.length ? (snaps[i + 1].t || 0) : duration;
      var width = Math.max(0.35, ((end - start) / duration) * 100);
      var task = currentTaskAt(start);
      var ui = snap.ui || {};
      var zoom = (snap.view && snap.view.s) || ui.zoom || null;
      if (zoom) zoom = Math.round(zoom * 100);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'state-seg' +
        (i === state.baseIndex ? ' is-current' : '') +
        (ui.popover ? ' has-popup' : '') +
        (ui.dialog ? ' has-dialog' : '') +
        (zoom && zoom !== 100 ? ' is-zoomed' : '') +
        (task ? ' is-task' : '');
      btn.style.left = (start / duration * 100) + '%';
      btn.style.width = width + '%';
      if (ui.popover) {
        btn.style.background = '#E8B44A';
      } else if (ui.dialog) {
        btn.style.background = '#D98B84';
      } else if (task) {
        btn.style.background = (TASK_COLORS[task.id] || '#4A30BD');
        btn.style.opacity = '0.82';
      } else if (zoom && zoom !== 100) {
        btn.style.background = '#8FC9C1';
      }
      var label = [];
      if (width > 2.2) {
        if (ui.popover) label.push('popup');
        else if (ui.dialog) label.push('diálogo');
        else if (task) label.push(task.id);
        else if (zoom && zoom !== 100) label.push('zoom ' + zoom + '%');
        else label.push('estado ' + (i + 1));
        if (task && !ui.popover && !ui.dialog && width > 5.2) label.push(zoom && zoom !== 100 ? zoom + '%' : '');
      }
      btn.textContent = label.join(' ');
      btn.title = 'Estado ' + (i + 1) + ' · ' + formatTime(start) + ' → ' + formatTime(end) +
        (task ? ' · ' + task.id + ' ' + task.name : ' · sin tarea') +
        (zoom ? ' · zoom ' + zoom + '%' : '') +
        (ui.popover ? ' · popup: ' + trimTo(ui.popover, 70) : '') +
        (ui.dialog ? ' · diálogo: ' + trimTo(ui.dialog, 50) : '');
      btn.addEventListener('click', function () {
        stopPlayback();
        setTime(start);
      });
      el.sliderStates.appendChild(btn);
    });
  }

  function drawTimelinePlayheadOnly() {
    if (!el.timelinePlayhead || !state.session) return;
    var duration = state.session.duration || 1;
    var ratio = clamp(state.time / duration, 0, 1);
    var W = 1200;
    var leftPx = TL.pad + (W - TL.pad * 2) * ratio;
    el.timelinePlayhead.hidden = false;
    el.timelinePlayhead.style.left = (leftPx / W * 100) + '%';
    if (el.timelineState) {
      var snap = currentSnapshot();
      el.timelineState.textContent = snap ? ('Estado ' + (snap._index + 1) + ' · ' + formatTime(snap.t)) : formatTime(state.time);
    }
  }

  /* ---------------- Anotación manual de tareas ---------------- */

  function taskInfo(id) {
    var map = {
      'IT-1': 'Encuadrar la investigación',
      'IT-2': 'Explorar papers relacionados',
      'IT-3': 'Contrastar y sintetizar papers',
      'IT-4': 'Conservar el proceso'
    };
    return { id: id, name: map[id] || id };
  }

  function replaceTaskRange(task) {
    var result = [];
    state.session.tasks.forEach(function (t) {
      if (t.end <= task.start || t.start >= task.end) {
        result.push(t);
        return;
      }
      if (t.start < task.start) {
        result.push(Object.assign({}, t, {
          end: task.start,
          uid: t.uid + '-a' + Math.random().toString(36).slice(2, 5)
        }));
      }
      if (t.end > task.end) {
        result.push(Object.assign({}, t, {
          start: task.end,
          uid: t.uid + '-b' + Math.random().toString(36).slice(2, 5)
        }));
      }
    });
    result.push(task);
    result.sort(function (a, b) { return a.start - b.start; });
    state.session.tasks = result;
  }

  function assignTaskFromInterval() {
    if (!state.session) return;
    var start = clamp(state.interval.start, 0, state.session.duration);
    var end = clamp(state.interval.end, 0, state.session.duration);
    if (end - start < 300) {
      toast('El intervalo es demasiado corto. Ajusta el inicio y el fin.', 'error');
      return;
    }
    var kind = (el.taskKind && el.taskKind.value) || 'IT-1';
    var info = taskInfo(kind);
    var task = {
      uid: kind + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
      id: kind,
      name: info.name,
      start: start,
      end: end,
      source: 'manual',
      auto: false
    };
    replaceTaskRange(task);
    state.selectedTaskId = task.uid;
    setIntervalFromTask(task.uid, true);
    renderTaskSelect();
    renderTaskTable();
    drawTimeline();
    drawStateStrip();
    persistTasks();
    toast('Tarea ' + kind + ' asignada de ' + formatTime(start) + ' a ' + formatTime(end) + '.', 'ok');
  }

  function buildAutoTasks() {
    if (!state.session) return;
    if (!state.session.events.length) {
      toast('No hay acciones para aproximar tareas.', 'info');
      return;
    }
    if (state.session.tasks.length && !window.confirm('¿Reemplazar las tareas actuales por la aproximación automática?')) return;
    var derived = deriveTasks(state.session);
    derived.forEach(function (task, i) {
      task.uid = task.id + '-auto-' + (i + 1);
      task.source = 'auto';
      task.auto = true;
    });
    state.session.tasks = derived;
    state.selectedTaskId = derived.length ? derived[0].uid : '';
    setIntervalFromTask(state.selectedTaskId, false);
    renderTaskSelect();
    renderTaskTable();
    drawTimeline();
    drawStateStrip();
    persistTasks();
    toast('HTA detectado automáticamente. Revísalo y corrígelo.', 'ok');
  }

  function persistTasks() {
    if (!state.session) return;
    var session = state.session;
    var tasks = session.tasks;
    clearTimeout(state.persistTimer);
    state.persistTimer = setTimeout(async function () {
      try {
        var res = await fetch(API + '/' + encodeURIComponent(session.id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tasks: tasks })
        });
        if (!res.ok) throw new Error('No se pudo guardar');
        var row = state.sessions.filter(function (s) { return s.id === session.id; })[0];
        if (row) row.tasks = tasks;
        toast('Tareas guardadas en la sesión.', 'ok');
      } catch (err) {
        try {
          var list = readLocal().map(function (s) {
            if (s.id === session.id) s.tasks = tasks;
            return s;
          });
          localStorage.setItem(STORE_KEY, JSON.stringify(list));
        } catch (e) {}
        toast('Las tareas quedaron en el visor, pero no se pudieron guardar en gaze-sessions/.', 'error');
      }
    }, 650);
  }

  /* ---------------- Vacío y borrado ---------------- */

  function showEmpty() {
    stopPlayback();
    state.selectedId = null;
    state.session = null;
    if (el.playbackCard) el.playbackCard.hidden = true;
    var title = document.getElementById('empty-title');
    var copy = document.getElementById('empty-copy');
    if (title) title.textContent = state.sessions.length ? 'Selecciona una sesión' : 'Aún no hay sesiones';
    if (copy) {
      copy.textContent = state.sessions.length
        ? 'Elige una sesión de la izquierda para recorrer sus estados, acciones y heatmaps por tarea.'
        : 'Activa el seguimiento en el prototipo, calibra y usa la interfaz. Al desactivar el ojo se guardará la sesión aquí.';
    }
    if (el.detail) el.detail.hidden = true;
    if (el.emptyState) el.emptyState.hidden = false;
    renderList();
  }

  async function deleteSelected() {
    var session = state.sessions.filter(function (s) { return s.id === state.selectedId; })[0];
    if (!session) return;
    if (!window.confirm('¿Borrar la sesión ' + session.id + '? Se eliminarán el JSON, el PNG y las capturas.')) return;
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

  /* ---------------- Eventos de interfaz ---------------- */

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
  if (el.prevAction) el.prevAction.addEventListener('click', function () { goToAction(-1); });
  if (el.nextAction) el.nextAction.addEventListener('click', function () { goToAction(1); });
  if (el.timeSlider) {
    el.timeSlider.addEventListener('input', function () {
      stopPlayback();
      setTime(Number(el.timeSlider.value));
    });
  }
  if (el.taskSelect) {
    el.taskSelect.addEventListener('change', function () {
      stopPlayback();
      if (el.taskSelect.value === '__auto') {
        state.interval.mode = 'auto';
        state.autoAnchor = -1;
        syncAutoInterval(state.time, true);
        refreshAnalysis();
        return;
      }
      if (el.taskSelect.value === '__manual') {
        state.interval.mode = 'manual';
        state.interval.label = 'Intervalo manual';
        state.autoAnchor = -1;
        refreshAnalysis();
        return;
      }
      setIntervalFromTask(el.taskSelect.value, false);
      var task = taskForInterval();
      state.time = task ? bestSnapshotTime(task.start, task.end) : state.interval.start;
      state.baseIndex = snapshotIndexAt(state.time);
      refreshAnalysis();
    });
  }
  if (el.intervalStart) {
    el.intervalStart.addEventListener('input', function () {
      var v = Number(el.intervalStart.value);
      state.interval.start = Math.min(v, state.interval.end - 100);
      state.interval.label = 'Intervalo manual';
      state.interval.mode = 'manual';
      state.autoAnchor = -1;
      state.selectedTaskId = '';
      if (el.taskSelect) el.taskSelect.value = '';
      refreshAnalysis();
    });
  }
  if (el.intervalEnd) {
    el.intervalEnd.addEventListener('input', function () {
      var v = Number(el.intervalEnd.value);
      state.interval.end = Math.max(v, state.interval.start + 100);
      state.interval.label = 'Intervalo manual';
      state.interval.mode = 'manual';
      state.autoAnchor = -1;
      state.selectedTaskId = '';
      if (el.taskSelect) el.taskSelect.value = '';
      refreshAnalysis();
    });
  }
  if (el.btnCurrentTask) {
    el.btnCurrentTask.addEventListener('click', function () {
      var task = currentTaskAt(state.time);
      if (!task) { toast('No hay una tarea registrada en este instante.', 'info'); return; }
      state.selectedTaskId = task.uid;
      setIntervalFromTask(task.uid, true);
      state.time = bestSnapshotTime(task.start, task.end);
      state.baseIndex = snapshotIndexAt(state.time);
      refreshAnalysis();
    });
  }
  if (el.btnWindow) {
    el.btnWindow.addEventListener('click', function () {
      var duration = state.session.duration || 1;
      state.selectedTaskId = '';
      state.interval = {
        start: clamp(state.time - 5000, 0, duration),
        end: clamp(state.time + 5000, 0, duration),
        label: 'Ventana ±5 s',
        taskId: '',
        mode: 'window'
      };
      refreshAnalysis();
    });
  }
  if (el.btnSessionInterval) {
    el.btnSessionInterval.addEventListener('click', function () {
      setIntervalFromTask('', false);
    });
  }
  if (el.markStart) {
    el.markStart.addEventListener('click', function () {
      state.interval.start = clamp(state.time, 0, state.interval.end - 300);
      state.interval.label = 'Intervalo manual';
      state.interval.mode = 'manual';
      state.autoAnchor = -1;
      state.selectedTaskId = '';
      refreshAnalysis();
    });
  }
  if (el.markEnd) {
    el.markEnd.addEventListener('click', function () {
      state.interval.end = clamp(state.time, state.interval.start + 300, state.session.duration);
      state.interval.label = 'Intervalo manual';
      state.interval.mode = 'manual';
      state.autoAnchor = -1;
      state.selectedTaskId = '';
      refreshAnalysis();
    });
  }
  if (el.assignTask) el.assignTask.addEventListener('click', assignTaskFromInterval);
  if (el.autoTasks) el.autoTasks.addEventListener('click', buildAutoTasks);
  if (el.deleteTask) {
    el.deleteTask.addEventListener('click', function () {
      if (state.selectedTaskId) deleteTask(state.selectedTaskId);
      else toast('Selecciona una tarea en la tabla o en el selector.', 'info');
    });
  }
  [el.intervalStateOnly, el.totalStateOnly].forEach(function (check) {
    if (check) check.addEventListener('change', function () {
      drawStageHeat();
      drawHeatCards();
      drawRegions();
      drawPath();
      renderSamples();
    });
  });
  if (el.samplesMore) {
    el.samplesMore.addEventListener('click', function () {
      state.samplesLimit = (state.samplesLimit || 100) + 100;
      renderSamples();
    });
  }

  window.addEventListener('popstate', function () {
    var id = new URLSearchParams(window.location.search).get('id');
    if (id) selectSession(id, false);
  });

  window.addEventListener('resize', function () {
    if (state.session) {
      drawTimeline();
      fitAllIframes();
    }
  });

  load();
})();
