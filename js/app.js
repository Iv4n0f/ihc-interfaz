/* Tesis IA · Exploración por ramas — prototipo navegable.
   Estado → render (paleta, lienzo, asistente). Sin dependencias. */
(function () {
  'use strict';
  var esc = TI.esc, icon = TI.icon;
  var STORE_KEY = 'tesis-ia-exploracion-v1';
  var GAP_X = 170, GAP_Y = 18, ANCHOR_Y = 26;

  /* ---------- Estado ---------- */
  function initialState() {
    return { nodes: [{ id: 'root', type: 'root', parentId: null, filters: [] }], attachments: [], saved: [], savedGaps: [], customCats: [], seq: 1 };
  }
  var state = load() || initialState();
  var view = { tx: 48, ty: 48, s: 1 };
  var undoStack = [], redoStack = [];
  var ui = {
    addOpen: false, addError: null, addDraft: '', status: null, toast: null, drag: null, pulse: null,
    created: null, catLoading: {}, popover: null, pendingAdd: null, dialogConfirm: null,
    popTrigger: null, shakeCompare: null, hintTimer: null, trayOpen: false, openCat: null,
    misalignNode: null, focusAfterRender: null
  };
  var pos = {}; // posiciones calculadas por el layout: id → {x,y,w,h,depth}

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      return normalize(JSON.parse(raw));
    } catch (e) { return null; }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ } }
  function normalize(s) {
    s.nodes.forEach(function (n) { if (n.type === 'cat') n.tick = 999; n.loading = false; });
    return s;
  }
  function snapshot() { return JSON.stringify(normalize(JSON.parse(JSON.stringify(state)))); }
  function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 60) undoStack.shift(); redoStack = []; }
  function restore(json) {
    var keepAttach = state.attachments;
    state = normalize(JSON.parse(json));
    state.attachments = keepAttach.filter(function (a) { return !!node(a.nodeId); });
  }
  function undo() { if (!undoStack.length) return; redoStack.push(snapshot()); restore(undoStack.pop()); save(); renderAll(); }
  function redo() { if (!redoStack.length) return; undoStack.push(snapshot()); restore(redoStack.pop()); save(); renderAll(); }
  function nextId(prefix) { state.seq += 1; return prefix + state.seq; }

  /* ---------- Categorías y papers ---------- */
  function allCats() { return TI.BASE_CATEGORIES.concat(state.customCats); }
  function cat(id) { return allCats().filter(function (c) { return c.id === id; })[0]; }
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }
  function catValue(catId, p) {
    var c = cat(catId);
    if (c && c.free) return hash(p.id + c.name) % 3 === 0 ? 'Lo menciona' : 'No lo menciona';
    return p.attrs[catId] || null;
  }
  function papersFor(filters, list) {
    return (list || TI.papers).filter(function (p) { return filters.every(function (f) { return catValue(f.catId, p) === f.value; }); });
  }
  function node(id) { return state.nodes.filter(function (n) { return n.id === id; })[0]; }
  function children(id) { return state.nodes.filter(function (n) { return layoutParent(n) === id; }); }
  function layoutParent(n) {
    if (n.type === 'root') return null;
    if (n.type === 'cat') return n.parentId;
    var best = null, bestDepth = -1;
    (n.links || []).forEach(function (l) { var d = depthOf(l.nodeId); if (d > bestDepth) { bestDepth = d; best = l.nodeId; } });
    return best || 'root';
  }
  function depthOf(id) { var d = 0, n = node(id); while (n && n.type !== 'root') { n = node(n.parentId); d++; } return n ? d : -1; }
  function catUsed(catId) { return state.nodes.some(function (n) { return n.type === 'cat' && n.catId === catId; }); }
  function isAttached(pid) { return state.attachments.some(function (a) { return a.paperId === pid; }); }
  function isSaved(pid) { return state.saved.indexOf(pid) >= 0; }
  function seedPaper() { return TI.paperById[TI.SEED_ID]; }
  function findNodeForPaper(pid) {
    if (pid === TI.SEED_ID) return 'root';
    for (var i = 0; i < state.nodes.length; i++) {
      var n = state.nodes[i];
      if (n.type === 'cat') {
        var pf = papersFor(n.filters);
        if (pf.some(function (p) { return p.id === pid; })) return n.id;
      }
    }
    return null;
  }

  /* ---------- Ayudas de presentación ---------- */
  function fmt(n) { return TI.fmtNum(n); }
  function normalizeText(s) {
    s = s || '';
    try { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    catch (err) { return s.toLowerCase(); }
  }
  function dirBadge(p, compact) {
    var d = TI.dirInfo(p);
    if (!d) return '';
    return '<span class="dir-badge dir-' + d.key + '" title="' + esc(d.title) + '">' +
      icon(d.icon, 11) + '<span>' + esc(compact ? d.short : d.label) + '</span></span>';
  }
  function analyzedSet() {
    var set = {};
    state.nodes.forEach(function (n) {
      if (n.type === 'answer' || n.type === 'question' || n.type === 'compare') {
        (n.paperIds || []).forEach(function (id) { set[id] = true; });
      }
    });
    return set;
  }
  function sampleLabel(p) {
    if (p.attrs.diseno === 'Revisión sistemática') return fmt(p.n) + ' estudios';
    return fmt(p.n) + ' participantes';
  }
  /* Ruta de ancestros: el valor actual vive en el título del nodo. */
  function crumbHTML(n) {
    if (!n || !n.parentId || n.parentId === 'root') return '';
    var parts = [];
    var cur = node(n.parentId);
    while (cur && cur.type === 'cat') {
      parts.unshift('<span>' + esc(cur.value) + '</span>');
      cur = node(cur.parentId);
    }
    if (!parts.length) return '';
    return '<div class="n-crumb" aria-label="Ruta en el diagrama">' + icon('layers', 11) + '<span>Inicio</span>' +
      parts.map(function (p) { return icon('chevronRight', 10) + p; }).join('') + '</div>';
  }
  function pathLabel(n) {
    if (!n || !n.filters || !n.filters.length) return 'Inicio (tu pregunta)';
    return n.filters.map(function (f) {
      var c = cat(f.catId);
      return (c ? c.name : f.catId) + ': ' + f.value;
    }).join(' › ');
  }
  function announce(text) {
    if (!el.announcer) return;
    el.announcer.textContent = '';
    setTimeout(function () { el.announcer.textContent = text; }, 30);
  }

  /* ---------- DOM ---------- */
  var $ = function (s) { return document.querySelector(s); };
  var el = {
    stage: $('#world-wrap'), stats: $('#stats'), palette: $('#palette'), canvas: $('#canvas'), world: $('#world'), edges: $('#edges'), labels: $('#edge-labels'),
    attach: $('#as-attach'), actions: $('#as-actions'), status: $('#as-status'), pills: $('#as-pills'), form: $('#as-form'), input: $('#as-input'),
    send: $('#as-send'), mm: $('#minimap-map'), mmView: $('#minimap-view'), tooltip: $('#drop-tip'), toast: $('#toast'), pop: $('#popover'),
    undo: $('#btn-undo'), redo: $('#btn-redo'), asCount: $('#as-count'), asScope: $('#as-scope'), asSugg: $('#as-sugg-wrap'),
    dialog: $('#dialog'), scrim: $('#scrim'), announcer: $('#announcer'), zoomPct: $('#zoom-pct'), coach: $('#empty-coach'),
    misalign: $('#misalign-popup'), misalignScrim: $('#misalign-scrim')
  };

  /* ---------- Render: barra superior ---------- */
  function renderStats() {
    var gaps = state.nodes.filter(function (n) { return n.type === 'cat' && papersFor(n.filters).length === 0; }).length;
    el.stats.innerHTML =
      '<button type="button" class="stat stat-btn stat-source" data-act="search-info" title="Ver la búsqueda simulada en Semantic Scholar">' +
        icon('search', 13) + '<span>Semantic Scholar</span></button>' +
      '<span class="stat stat-papers" title="Papers recuperados en la búsqueda">' + icon('file', 13) + '<strong>' + fmt(TI.papers.length) + '</strong> papers</span>' +
      (gaps ? '<span class="stat gap-stat" title="Ramas sin papers: posibles vacíos de conocimiento">' + icon('alert', 13) + '<strong>' + fmt(gaps) + '</strong> ' + (gaps === 1 ? 'vacío' : 'vacíos') + '</span>' : '');
  }

  /* ---------- Render: paleta ---------- */
  function renderPalette() {
    var cats = allCats();
    var scroller = el.palette.querySelector('.pal-scroll');
    var scrollTop = scroller ? scroller.scrollTop : 0;
    /* El ticker repinta la paleta mientras carga: conserva el foco en el control de plegado. */
    var prevFocus = document.activeElement;
    var keepToggle = prevFocus && el.palette.contains(prevFocus) && prevFocus.getAttribute &&
      prevFocus.getAttribute('data-act') === 'cat-toggle' ? prevFocus.getAttribute('data-cat') : null;
    var html = '<div class="pal-head"><h2 id="pal-title">Categorías</h2><span class="limit" title="Máximo ' + TI.LIMITS.maxCategories + ' categorías">' + cats.length + '/' + TI.LIMITS.maxCategories + '</span>' +
      '<button type="button" class="icon-btn" data-act="pal-info" aria-label="Cómo se generaron las categorías" title="Cómo se generaron">' + icon('info', 15) + '</button>' +
      '<button type="button" class="icon-btn panel-close" data-act="close-panels" aria-label="Cerrar categorías">' + icon('x', 16) + '</button></div>' +
      '<div class="pal-scroll">';
    cats.forEach(function (c) {
      var loading = ui.catLoading[c.id];
      var pool = loading ? TI.papers.slice(0, loading.done) : TI.papers;
      var inUse = catUsed(c.id);
      var isOpen = ui.openCat === c.id;
      var counts = c.options.map(function (o) {
        return pool.filter(function (p) { return catValue(c.id, p) === o; }).length;
      });
      var total = counts.reduce(function (a, b) { return a + b; }, 0);
      html += '<div class="cat' + (inUse ? ' in-use' : '') + (isOpen ? ' is-open' : '') + '">';
      html += '<div class="cat-head">';
      html += '<button type="button" class="tile" draggable="' + (loading ? 'false' : 'true') + '" data-act="tile" data-drag=\'' + JSON.stringify({ kind: 'cat', catId: c.id }) + '\' aria-label="' + esc(c.name) + ': arrastra al lienzo o pulsa para añadir" title="Arrastra al lienzo o pulsa para añadir">' +
        '<span class="grip">' + icon('grip', 16) + '</span><span class="tile-ic">' + icon(c.icon || 'tag', 14) + '</span><span class="tile-name">' + esc(c.name) + '</span>' + (inUse ? '<span class="in-use-tag" title="En uso">' + icon('check', 11) + '<span class="sr-only">En uso</span></span>' : '') + '</button>';
      html += '<button type="button" class="cat-toggle" data-act="cat-toggle" data-cat="' + c.id + '" aria-expanded="' + isOpen + '" aria-controls="cat-opts-' + c.id + '" aria-label="' + (isOpen ? 'Ocultar' : 'Ver') + ' las opciones de ' + esc(c.name) + ': ' + fmt(total) + ' papers" title="' + (isOpen ? 'Ocultar opciones' : 'Ver opciones') + '">' +
        '<span class="cat-total">' + fmt(total) + '</span><span class="cat-chev">' + icon('chevDown', 13) + '</span></button>';
      html += '</div>';
      if (loading) {
        html += '<div class="cat-loading"><div class="pl-row"><span>Leyendo papers</span><span>' + loading.done + ' de ' + loading.total + '</span></div><div class="progress"><i style="width:' + Math.round(loading.done / loading.total * 100) + '%"></i></div></div>';
      }
      var opts = '';
      var missing = pool.filter(function (p) { return !catValue(c.id, p); }).length;
      c.options.forEach(function (o, i) {
        var n = counts[i];
        if (loading && n === 0) return;
        opts += '<button type="button" class="opt" draggable="true" data-act="tile" data-drag=\'' + JSON.stringify({ kind: 'opt', catId: c.id, value: o }) + '\' aria-label="Añadir la rama ' + esc(o) + ': ' + n + ' papers" title="Añadir la rama «' + esc(o) + '»: ' + n + ' papers">' + esc(o) + ' <span class="n">' + fmt(n) + '</span></button>';
      });
      if (loading) opts += '<span class="opt-skel" aria-hidden="true"></span>';
      html += '<div class="opts" id="cat-opts-' + c.id + '" role="group" aria-label="Opciones de ' + esc(c.name) + '"' + (isOpen ? '' : ' hidden') + '>' + opts + (!loading && missing ? '<span class="missing" title="Papers donde la IA no encontró este dato">' + fmt(missing) + ' sin dato</span>' : '') + '</div></div>';
    });
    var customCount = state.customCats.length;
    var full = cats.length >= TI.LIMITS.maxCategories || customCount >= TI.LIMITS.maxCustom;
    if (ui.addOpen) {
      var sugg = TI.SUGGESTED_CATEGORIES.filter(function (s) { return !cat(s.id); });
      html += '<form class="add-form" id="add-form" novalidate><label for="add-input">Nueva categoría</label>' +
        '<input id="add-input" type="text" autocomplete="off" maxlength="40" placeholder="Ej.: Duración del uso" ' +
          'value="' + esc(ui.addDraft || '') + '" aria-invalid="' + (ui.addError ? 'true' : 'false') + '" aria-describedby="add-msg" class="' + (ui.addError ? 'is-invalid' : '') + '">' +
        '<p class="field-msg" id="add-msg" role="alert"' + (ui.addError ? '' : ' hidden') + '>' + icon('alert', 13) + '<span>' + esc(ui.addError || '') + '</span></p>' +
        (sugg.length ? '<div class="sugg">' + sugg.map(function (s) { return '<button type="button" class="pill" data-act="add-sugg" data-name="' + esc(s.name) + '">' + esc(s.name) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="form-actions"><button type="button" class="btn-text" data-act="add-cancel">Cancelar</button><button type="submit" class="btn-primary sm">Añadir</button></div></form>';
    } else {
      html += '<button type="button" class="btn-text add-cat" data-act="add-open"' + (full ? ' disabled title="Límite de ' + TI.LIMITS.maxCategories + ' categorías (' + TI.LIMITS.maxCustom + ' propias)"' : '') + '>' + icon('plus', 15) + (full ? 'Límite alcanzado' : 'Añadir categoría') + '</button>';
    }
    html += '</div>';
    html += trayHTML();
    el.palette.innerHTML = html;
    var newScroller = el.palette.querySelector('.pal-scroll');
    if (newScroller) newScroller.scrollTop = scrollTop;
    if (keepToggle) {
      var tb = el.palette.querySelector('[data-act="cat-toggle"][data-cat="' + keepToggle + '"]');
      if (tb) tb.focus({ preventScroll: true });
    }
    if (ui.addOpen) {
      var inp = document.getElementById('add-input');
      if (inp && document.activeElement !== inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  }

  function trayHTML() {
    var saved = state.saved.map(function (id) { return TI.paperById[id]; }).filter(Boolean);
    var open = !!ui.trayOpen;
    var h = '<section class="tray">' +
      '<button type="button" class="tray-toggle" data-act="tray-toggle" aria-expanded="' + open + '" aria-controls="tray-body">' +
        icon('bookmark', 13, 'filled') +
        '<span class="tray-title">Guardados</span>' +
        '<span class="tray-count">' + fmt(saved.length) + '</span>' +
        '<span class="tray-chev" aria-hidden="true">' + icon('chevDown', 14) + '</span>' +
      '</button>' +
      '<div class="tray-body" id="tray-body"' + (open ? '' : ' hidden') + '>';
    if (!saved.length) return h + '<p class="tray-empty">Usa el marcador de un paper para conservarlo aquí.</p></div></section>';
    h += '<div class="tray-card"><div class="tray-list">';
    saved.forEach(function (p) {
      h += '<div class="tray-item">' +
        '<button type="button" class="tray-open" data-act="focus-paper" data-paper="' + p.id + '" title="' + esc(p.title) + '">' + icon('bookmark', 12, 'filled') + '<span>' + esc(p.short) + '</span></button>' +
        '<button type="button" class="tray-x" data-act="save" data-paper="' + p.id + '" aria-label="Quitar ' + esc(p.short) + ' de guardados" title="Quitar de guardados">' + icon('x', 11) + '</button></div>';
    });
    return h + '</div></div></div></section>';
  }

  /* Actualiza solo la bandeja de guardados sin rehacer la paleta ni perder el foco. */
  function renderTray() {
    var tray = el.palette.querySelector('.tray');
    if (!tray) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = trayHTML();
    if (wrap.firstChild) tray.parentNode.replaceChild(wrap.firstChild, tray);
  }

  /* ---------- Render: nodos ---------- */
  function rowHTML(p, nodeId, analyzed) {
    var att = isAttached(p.id), sv = isSaved(p.id);
    var done = analyzed && analyzed[p.id];
    return '<li class="row' + (att ? ' sel' : '') + '" data-row="' + p.id + '">' +
      '<button type="button" class="cb" data-act="attach" data-paper="' + p.id + '" data-node="' + nodeId + '" aria-pressed="' + att + '" aria-label="' + (att ? 'Quitar ' : 'Adjuntar ') + esc(p.short) + (att ? ' del' : ' al') + ' asistente">' + (att ? icon('check', 13) : '') + '</button>' +
      '<div class="r-main" data-act="attach" data-paper="' + p.id + '" data-node="' + nodeId + '"><div class="r-title" title="' + esc(p.title) + '">' + esc(p.title) + '</div><div class="r-meta"><span>' + esc(p.etal) + ' · ' + p.year + '</span>' + dirBadge(p, true) + (done ? '<span class="r-done" title="Ya tiene un análisis en el lienzo">' + icon('checkCircle', 11) + 'Analizado</span>' : '') + '</div></div>' +
      '<button type="button" class="bm' + (sv ? ' on' : '') + '" data-act="save" data-paper="' + p.id + '" aria-pressed="' + sv + '" aria-label="' + (sv ? 'Guardado: ' : 'Guardar ') + esc(p.short) + '" title="' + (sv ? 'Guardado' : 'Guardar') + '">' + icon('bookmark', 16, sv ? 'filled' : '') + '</button></li>';
  }

  function rootHTML() {
    var p = seedPaper(), att = isAttached(p.id), sv = isSaved(p.id);
    var done = analyzedSet()[p.id];
    var attrs = TI.BASE_CATEGORIES.map(function (c) { return '<dt>' + esc(c.name.replace(' del estudio', '').replace('Herramienta de IA', 'Herramienta').replace('Cómo lo miden', 'Medida')) + '</dt><dd>' + esc(p.attrs[c.id]) + '</dd>'; }).join('');
    return '<article class="node node-root" data-node="root" data-target="1">' +
      '<span class="n-tag">' + icon('cap', 11) + 'Paper de partida</span>' +
      '<div class="root-row" data-row="' + p.id + '">' +
      '<button type="button" class="cb" data-act="attach" data-paper="' + p.id + '" data-node="root" aria-pressed="' + att + '" aria-label="' + (att ? 'Quitar ' : 'Adjuntar ') + esc(p.short) + (att ? ' del' : ' al') + ' asistente">' + (att ? icon('check', 13) : '') + '</button>' +
      '<h3 data-act="attach" data-paper="' + p.id + '" data-node="root" title="' + esc(p.title) + '">' + esc(p.title) + '</h3>' +
      '<button type="button" class="bm' + (sv ? ' on' : '') + '" data-act="save" data-paper="' + p.id + '" aria-pressed="' + sv + '" aria-label="' + (sv ? 'Guardado: ' : 'Guardar ') + esc(p.short) + '" title="' + (sv ? 'Guardado' : 'Guardar') + '">' + icon('bookmark', 16, sv ? 'filled' : '') + '</button></div>' +
      '<div class="root-meta"><span>' + esc(p.etal) + ' · ' + p.year + ' · ' + sampleLabel(p) + (p.pais ? ' · ' + esc(p.pais) : '') + ' · ' + fmt(p.citas) + ' citas</span>' + dirBadge(p, true) + (done ? '<span class="r-done" title="Ya tiene un análisis en el lienzo">' + icon('checkCircle', 11) + 'Analizado</span>' : '') + '</div>' +
      '<dl class="attrs">' + attrs + '</dl></article>';
  }

  function catHTML(n, analyzed) {
    var papers = papersFor(n.filters), total = papers.length;
    var tick = n.tick == null ? 999 : n.tick;
    var loading = tick < total + 3;
    var shown = papers.slice(0, Math.min(tick, total));
    var isGap = !loading && total === 0;
    var head = crumbHTML(n) + '<header class="n-head"><h4 title="' + esc(n.value) + '">' + esc(n.value) + '</h4><span class="count"><span>' + (loading ? Math.min(tick, total) + ' de ' + (total || '…') : fmt(total)) + '</span>' + icon('file', 11) + '</span>' +
      '<button type="button" class="icon-btn" data-act="info" data-node="' + n.id + '" aria-label="¿Cómo se obtuvo esta rama?" aria-haspopup="dialog" title="¿Cómo se obtuvo?">' + icon('info', 15) + '</button>' +
      '<button type="button" class="icon-btn" data-act="delete" data-node="' + n.id + '" aria-label="Eliminar rama ' + esc(n.value) + '" title="Eliminar">' + icon('x', 15) + '</button></header>';
    var body = '';
    if (loading) body += '<div class="progress n-progress"><i style="width:' + Math.round(Math.min(tick, total + 3) / (total + 3) * 100) + '%"></i></div>';
    if (isGap) {
      var sg = state.savedGaps.indexOf(n.id) >= 0;
      body += '<div class="gap-body"><p class="gap-label">' + icon('gap', 16) + 'Posible vacío de conocimiento</p>' +
        '<p class="gap-desc">Ningún artículo cumple los filtros</p>' +
        '<button type="button" class="btn-gap' + (sg ? ' on' : '') + '" data-act="save-gap" data-node="' + n.id + '" aria-pressed="' + sg + '">' + icon('bookmark', 14, sg ? 'filled' : '') + (sg ? 'Vacío guardado' : 'Guardar vacío') + '</button></div>';
    } else {
      var pinned = function (p) { return isAttached(p.id) || state.nodes.some(function (m) { return (m.links || []).some(function (l) { return l.nodeId === n.id && l.paperId === p.id; }); }); };
      var visible = n.showAll ? shown : shown.filter(function (p, i) { return i < 2 || pinned(p); });
      body += '<ul class="rows">' + visible.map(function (p) { return rowHTML(p, n.id, analyzed); }).join('') + '</ul>';
      if (!loading && total > 2) body += '<footer class="n-foot"><button type="button" class="link" data-act="show-all" data-node="' + n.id + '">' + (n.showAll ? 'Ver menos' : 'Ver ' + fmt(total)) + '</button></footer>';
    }
    return '<article class="node node-cat' + (isGap ? ' gap' : '') + '" data-node="' + n.id + '" data-target="1">' + head + body + '</article>';
  }

  function answerData(n) {
    if (n.type === 'question') return TI.answers.question(n.question, n.paperIds.map(function (id) { return TI.paperById[id]; }));
    return TI.answers.make(n.action, n.paperIds);
  }
  function loadingSteps() {
    return '<ol class="load-steps" aria-label="Progreso de la respuesta"><li class="done">Leer</li><li class="active" aria-current="step">Analizar</li><li>Redactar</li></ol>';
  }
  function compareHTML(n) {
    var r = answerData(n);
    var cls = 'node node-ans node-compare expanded wide' + (n.misaligned ? ' is-misaligned' : '') + (n.loading ? ' loading' : '');


    // Cabecera del nodo comparativo
    var head = '<header class="a-head"><span class="a-ic">' + icon(r.icon, 16) + '</span>' +
      '<div class="a-title"><h3>Comparativa y síntesis conjunta</h3><span>' + esc(n.paperIds.length + ' fuentes vinculadas') + '</span></div>' +
      '<button type="button" class="icon-btn" data-act="expand" data-node="' + n.id + '" aria-expanded="' + !!n.expanded + '" aria-label="' + (n.expanded ? 'Contraer' : 'Expandir') + '" title="' + (n.expanded ? 'Contraer' : 'Expandir') + '">' + icon(n.expanded ? 'chevUp' : 'chevDown', 16) + '</button>' +
      '<button type="button" class="icon-btn" data-act="delete" data-node="' + n.id + '" aria-label="Eliminar comparativa" title="Eliminar">' + icon('x', 15) + '</button></header>';

    // Barra de fuentes dependientes: chips de fuentes y botón punteado
    var canRemove = n.paperIds.length > 2;
    var chipsHTML = '<div class="compare-sources-bar" aria-label="Fuentes vinculadas">';
    n.paperIds.forEach(function (pid) {
      var p = TI.paperById[pid];
      var isRemoving = n.misaligned && n.pendingChange && n.pendingChange.type === 'remove' && n.pendingChange.paperId === pid;
      if (isRemoving) {
        chipsHTML += '<span class="c-chip is-removing" title="Se retirará al confirmar">' + esc(p.short) + ' <span class="chip-tag">' + icon('alert', 12) + ' Por quitar</span><button type="button" class="chip-x" data-act="compare-cancel" data-node="' + n.id + '" aria-label="Deshacer descarte" title="Deshacer">' + icon('undo', 12) + '</button></span>';
      } else {
        chipsHTML += '<span class="c-chip" title="' + esc(p.title) + '">' + esc(p.short) + '<button type="button" class="chip-x" data-act="compare-remove-chip" data-node="' + n.id + '" data-paper="' + p.id + '" aria-label="Quitar ' + esc(p.short) + '" title="' + (canRemove ? 'Quitar de la comparativa' : 'La comparativa necesita al menos 2 papers') + '"' + (canRemove ? '' : ' disabled') + '>' + icon('x', 11) + '</button></span>';
      }
    });
    if (n.misaligned && n.pendingChange && n.pendingChange.type === 'add') {
      var addedP = TI.paperById[n.pendingChange.paperId];
      chipsHTML += '<span class="c-chip is-adding" title="Por incorporar a la síntesis">' + esc(addedP.short) + ' <span class="chip-tag">+ Por integrar</span><button type="button" class="chip-x" data-act="compare-cancel" data-node="' + n.id + '" aria-label="Cancelar adición" title="Cancelar">' + icon('x', 11) + '</button></span>';
    }
    chipsHTML += '<button type="button" class="btn-link-paper" data-act="compare-add-paper-btn" data-node="' + n.id + '" title="Vincular un paper a esta síntesis">' + icon('plus', 13) + '<span>Vincular paper</span></button>';
    chipsHTML += '</div>';

    // Punto de conexión '+' en el borde izquierdo de la tarjeta
    var portHTML = '<button type="button" class="compare-port" data-act="compare-add-paper-btn" data-node="' + n.id + '" aria-label="Punto de conexión: vincular otro paper" title="Punto de conexión: vincular otro paper">' + icon('plus', 14) + '</button>';

    var body;
    if (n.loading) {
      body = '<div class="a-loading"><div class="load-head"><span class="spin" aria-hidden="true"></span><span>Generando la síntesis conjunta…</span></div><div class="progress indet"><i></i></div>' + loadingSteps() + '</div>';
    } else if (n.expanded) {
      body = '<div class="rich">' + TI.renderBlocks(r.blocks) + '</div>';
    } else {
      body = '<p class="preview">' + esc(r.preview) + '</p>';
    }
    var foot = n.loading ? '' : '<footer class="a-src">' + icon('info', 13) + '<span>Fuente: ' + esc(r.source) + '</span></footer>';

    var compareCols = (n.paperIds ? n.paperIds.length : 1) + 1;
    var compareWidth = Math.max(380, Math.min(1360, 120 + compareCols * 110));
    return '<article class="' + cls + '" data-node="' + n.id + '" style="--compare-width:' + compareWidth + 'px">' + portHTML + head + chipsHTML + body + foot + '</article>';
  }

  function ansHTML(n) {
    if (n.type === 'compare') return compareHTML(n);
    var r = answerData(n);
    var shorts = n.paperIds.map(function (id) { return TI.paperById[id].short; }).join(' · ');
    var cls = 'node node-ans' + (n.expanded ? ' expanded' : '') + (n.loading ? ' loading' : '');
    var head = '<header class="a-head"><span class="a-ic">' + icon(r.icon, 16) + '</span><div class="a-title"><h3>' + esc(r.title) + '</h3><span title="' + esc(shorts) + '">' + esc(shorts) + '</span></div>' +
      (n.loading ? '' : '<button type="button" class="icon-btn" data-act="expand" data-node="' + n.id + '" aria-expanded="' + !!n.expanded + '" aria-label="' + (n.expanded ? 'Contraer' : 'Expandir') + '" title="' + (n.expanded ? 'Contraer' : 'Expandir') + '">' + icon(n.expanded ? 'chevUp' : 'chevDown', 16) + '</button>') +
      '<button type="button" class="icon-btn" data-act="delete" data-node="' + n.id + '" aria-label="Eliminar respuesta" title="Eliminar">' + icon('x', 15) + '</button></header>';
    var body;
    if (n.loading) {
      body = '<div class="a-loading"><div class="load-head"><span class="spin" aria-hidden="true"></span><span>Leyendo ' + esc(shorts) + '…</span></div><div class="progress indet"><i></i></div>' + loadingSteps() + '</div>';
    } else if (n.expanded) {
      body = '<div class="rich">' + TI.renderBlocks(r.blocks) + '</div>';
    } else {
      body = '<p class="preview">' + esc(r.preview) + '</p>';
    }
    var foot = n.loading ? '' : '<footer class="a-src">' + icon('info', 13) + '<span>Fuente: ' + esc(r.source) + '</span></footer>';
    return '<article class="' + cls + '" data-node="' + n.id + '">' + head + body + foot + '</article>';
  }

  function ghostHTML() {
    return '<div class="ghost" data-node="ghost" data-target="1"><div class="ghost-art" aria-hidden="true">' +
      '<div class="ghost-tile">' + icon('grip', 16) + 'Diseño del estudio</div><span class="ghost-arrow">' + icon('arrowRight', 22) + '</span>' +
      '<div class="ghost-branches"><span>Experimento</span><span>Longitudinal</span><span>Encuesta</span></div></div>' +
      '<p class="ghost-title">Abre tu primera rama</p>' +
      '<p class="ghost-sub">Arrastra una categoría aquí o púlsala para elegir dónde añadirla. Se abre una rama por cada opción.</p>' +
      '<ol class="ghost-steps" aria-label="Pasos para explorar">' +
        '<li class="ghost-step"><b>1</b><span>Añade una categoría y observa cuántos papers tiene cada rama.</span></li>' +
        '<li class="ghost-step"><b>2</b><span>Marca papers con la casilla para llevarlos al asistente.</span></li>' +
        '<li class="ghost-step"><b>3</b><span>Pide un resumen o compara dos fuentes sin perder el contexto.</span></li>' +
      '</ol></div>';
  }

  function misalignInfo(n) {
    if (!n || !n.misaligned || !n.pendingChange) return null;
    var isAdd = n.pendingChange.type === 'add';
    var pTarget = TI.paperById[n.pendingChange.paperId];
    var pName = pTarget ? pTarget.short : 'este paper';
    var descText = isAdd
      ? 'Añadiste ' + esc(pName) + ' a esta comparativa. La síntesis actual está desactualizada.'
      : 'Retiraste ' + esc(pName) + ' de esta comparativa. La síntesis actual está desactualizada.';
    var keepList = isAdd
      ? n.paperIds.map(function (id) { return TI.paperById[id].short; })
      : n.paperIds.filter(function (id) { return id !== n.pendingChange.paperId; }).map(function (id) { return TI.paperById[id].short; });
    return { descText: descText, keepText: 'Se conservan criterios y citas de: ' + esc(keepList.join(', ')), nodeId: n.id };
  }

  function syncMisalignDialog() {
    var n = state.nodes.filter(function (x) { return x.type === 'compare' && x.misaligned && x.pendingChange; })[0];
    if (!el.misalign || !el.misalignScrim) return;
    if (!n) {
      el.misalign.hidden = true;
      el.misalignScrim.hidden = true;
      ui.misalignNode = null;
      return;
    }
    if (ui.misalignNode === n.id && !el.misalign.hidden) return;
    var info = misalignInfo(n);
    if (!info) return;
    ui.misalignNode = n.id;
    el.misalign.innerHTML = '<div class="mp-head"><span class="mp-ic">' + icon('alert', 16) + '</span><strong>Desalineación en fuentes vinculadas</strong></div>' +
      '<p class="mp-desc">' + info.descText + '</p>' +
      '<p class="mp-keep">' + info.keepText + '</p>' +
      '<div class="mp-actions">' +
        '<button type="button" class="btn-text sm" data-act="compare-cancel" data-node="' + n.id + '">Deshacer</button>' +
        '<button type="button" class="btn-primary sm" data-act="compare-confirm" data-node="' + n.id + '">Actualizar síntesis</button>' +
      '</div>';
    el.misalign.hidden = false;
    el.misalignScrim.hidden = false;
    el.misalign.onkeydown = function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelCompareUpdate(ui.misalignNode);
        return;
      }
      if (event.key !== 'Tab') return;
      var buttons = el.misalign.querySelectorAll('button:not(:disabled)');
      if (!buttons.length) return;
      var first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === el.misalign)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    setTimeout(function () {
      if (!el.misalign || el.misalign.hidden) return;
      el.misalign.focus({ preventScroll: true });
    }, 0);
  }

  function restoreFocusAfterRender() {
    var target = ui.focusAfterRender;
    if (!target) return;
    ui.focusAfterRender = null;
    var article = el.world.querySelector('[data-node="' + target.nodeId + '"]');
    if (!article) return;
    var control = article.querySelector(target.selector);
    if (control) control.focus({ preventScroll: true });
  }


  /* ---------- Layout ---------- */
  function renderCanvas() {
    var showGhost = state.nodes.length === 1;
    var analyzed = analyzedSet();
    var html = state.nodes.map(function (n) {
      if (n.type === 'root') return rootHTML();
      if (n.type === 'cat') return catHTML(n, analyzed);
      return ansHTML(n);
    }).join('');
    if (showGhost) html += ghostHTML();
    el.world.innerHTML = html;
    if (el.coach) el.coach.hidden = !showGhost;
    layout(showGhost);
    drawEdges(showGhost);
    renderMinimap();
    requestAnimationFrame(function () {
      syncMisalignDialog();
      restoreFocusAfterRender();
    });
    if (ui.pulse && Date.now() < ui.pulse.until) {
      var pe = el.world.querySelector('[data-node="' + ui.pulse.id + '"]');
      if (pe) pe.classList.add('pulse');
    }
    if (ui.created && Date.now() < ui.created.until) {
      ui.created.ids.forEach(function (id, i) {
        var ce = el.world.querySelector('[data-node="' + id + '"]');
        if (ce) { ce.classList.add('just-created'); ce.style.setProperty('--i', i); }
      });
    }
  }

  function anchorOffset(child, parentEl) {
    if (child.type === 'cat') return ANCHOR_Y;
    var link = (child.links || []).filter(function (l) { return l.nodeId === layoutParent(child); })[0];
    if (!link || !parentEl) return ANCHOR_Y;
    var row = parentEl.querySelector('[data-row="' + link.paperId + '"]');
    return row ? row.offsetTop + row.offsetHeight / 2 : ANCHOR_Y;
  }

  function layout(showGhost) {
    pos = {};
    var els = {};
    var isTree = function (n) { return n.type === 'root' || n.type === 'cat'; };
    state.nodes.forEach(function (n) {
      var e = el.world.querySelector('[data-node="' + n.id + '"]');
      els[n.id] = e;
      pos[n.id] = { w: e.offsetWidth, h: e.offsetHeight, depth: isTree(n) ? depthOf(n.id) : depthOf(layoutParent(n)) + 1 };
    });
    // 1) árbol de categorías: columnas por profundidad, hermanos apilados
    var colW = [], maxDepth = 0;
    state.nodes.forEach(function (n) { var p = pos[n.id]; maxDepth = Math.max(maxDepth, p.depth); if (isTree(n)) colW[p.depth] = Math.max(colW[p.depth] || 0, p.w); });
    var colX = [0];
    for (var d = 1; d <= maxDepth + 2; d++) colX[d] = colX[d - 1] + (colW[d - 1] || 300) + GAP_X;
    function place(id, top) {
      var p = pos[id];
      p.x = colX[p.depth]; p.y = top;
      var cursor = top, bottom = top + p.h;
      state.nodes.forEach(function (k) {
        if (k.type !== 'cat' || k.parentId !== id) return;
        var h = place(k.id, cursor);
        cursor += h + GAP_Y;
        bottom = Math.max(bottom, cursor - GAP_Y);
      });
      return bottom - top;
    }
    place('root', 0);
    var boxes = state.nodes.filter(isTree).map(function (n) { return pos[n.id]; });
    if (showGhost) {
      var g = el.world.querySelector('.ghost');
      if (g && g.offsetWidth) {
        pos.ghost = { x: pos.root.w + 110, y: 0, w: g.offsetWidth, h: g.offsetHeight };
        g.style.transform = 'translate(' + pos.ghost.x + 'px,0px)';
        boxes.push(pos.ghost);
      }
    }
    // 2) respuestas: junto a la fila del paper, sin mover las ramas
    function hit(x, y, w, h) {
      var best = null;
      boxes.forEach(function (b) {
        if (x < b.x + b.w + 24 && x + w + 24 > b.x && y < b.y + b.h + 16 && y + h + 16 > b.y) { if (!best || b.y + b.h > best.y + best.h) best = b; }
      });
      return best;
    }
    function fitAt(x, y, w, h, maxShift) {
      var y0 = y, b;
      while ((b = hit(x, y, w, h))) { y = b.y + b.h + 16; if (y - y0 > maxShift) return null; }
      return y;
    }
    function ensureCol(c) {
      while (colX.length <= c + 1) colX.push(colX[colX.length - 1] + 320 + GAP_X);
    }
    state.nodes.forEach(function (n) {
      if (isTree(n)) return;
      var p = pos[n.id], pid = layoutParent(n), pp = pos[pid], d = depthOf(pid) + 1;
      if (n.manual && isFinite(n.manual.x) && isFinite(n.manual.y)) {
        p.x = n.manual.x;
        p.y = n.manual.y;
        p.mode = 'manual';
        p.parent = pid;
        boxes.push(p);
        return;
      }
      var desired = pp.y + anchorOffset(n, els[pid]) - ANCHOR_Y, x, y, mode = 'side';
      if (n.type === 'compare') {
        var maxD = 0;
        (n.links || []).forEach(function (l) {
          var ld = depthOf(l.nodeId);
          if (ld > maxD) maxD = ld;
        });
        if (n.pendingLink) {
          var pld = depthOf(n.pendingLink.nodeId);
          if (pld > maxD) maxD = pld;
        }
        d = Math.max(d, maxD + 1);
        var ys = [];
        (n.links || []).forEach(function (l) {
          var ap = pos[l.nodeId] || pos[findNodeForPaper(l.paperId)] || pos['root'];
          if (ap) {
            var row = els[l.nodeId] && els[l.nodeId].querySelector('[data-row="' + l.paperId + '"]');
            ys.push(ap.y + (row ? row.offsetTop + row.offsetHeight / 2 : ANCHOR_Y));
          }
        });
        if (ys.length) {
          desired = Math.max(0, ys.reduce(function (a, b) { return a + b; }, 0) / ys.length - 80);
        }
        var comparePlaced = null;
        for (var ci = 0; ci < 4; ci++) {
          var cd = d + ci;
          ensureCol(cd);
          var cy = fitAt(colX[cd], desired, p.w, p.h, Infinity);
          if (cy != null) { comparePlaced = { x: colX[cd], y: cy }; break; }
        }
        x = comparePlaced ? comparePlaced.x : colX[d];
        y = comparePlaced ? comparePlaced.y : fitAt(x, desired, p.w, p.h, Infinity);
        mode = 'side';
      } else {
        // Preferir columnas horizontales antes que apilar debajo del padre.
        var placed = null;
        for (var ai = 0; ai < 3; ai++) {
          var ad = d + ai;
          ensureCol(ad);
          var ay = fitAt(colX[ad], desired, p.w, p.h, 260);
          if (ay != null) { placed = { x: colX[ad], y: ay }; break; }
        }
        if (placed) {
          x = placed.x;
          y = placed.y;
        } else {
          // debajo del nodo, sin pisar el tronco de sus ramas
          var allowed = pp.w + GAP_X - 84, e = els[n.id];
          if (p.w > allowed) { e.style.width = allowed + 'px'; p.w = allowed; p.h = e.offsetHeight; }
          if ((y = fitAt(pp.x + 36, pp.y + pp.h + 20, p.w, p.h, 600)) != null) { x = pp.x + 36; mode = 'below'; }
          else {
            e.style.width = ''; p.w = e.offsetWidth; p.h = e.offsetHeight;
            if ((y = fitAt(colX[d + 2], desired, p.w, p.h, 260)) != null) x = colX[d + 2];
            else { x = colX[d]; y = fitAt(x, desired, p.w, p.h, Infinity); }
          }
        }
      }
      p.x = x; p.y = y; p.mode = mode; p.parent = pid;
      boxes.push(p);
    });
    state.nodes.forEach(function (n) { var p = pos[n.id]; els[n.id].style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; });
  }

  function isMovableNode(n) {
    return !!n && (n.type === 'answer' || n.type === 'question' || n.type === 'compare');
  }

  function beginNodeDrag(event, header, n) {
    var article = header.closest('.node');
    var p = pos[n.id];
    if (!article || !p) return;
    if (event.button != null && event.button !== 0) return;
    event.preventDefault();
    var startX = event.clientX, startY = event.clientY, px = p.x, py = p.y;
    var started = false, raf = null;
    article.classList.add('is-dragging');
    document.body.classList.add('node-dragging');

    function ensureUndo() {
      if (started) return;
      started = true;
      pushUndo();
    }
    function onMove(ev) {
      var dx = (ev.clientX - startX) / view.s;
      var dy = (ev.clientY - startY) / view.s;
      if (!started && Math.abs(dx) + Math.abs(dy) < 3) return;
      ensureUndo();
      n.manual = { x: Math.round(px + dx), y: Math.round(py + dy) };
      p.x = n.manual.x;
      p.y = n.manual.y;
      article.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        raf = null;
        drawEdges(false);
        renderMinimap();
      });
    }
    function cleanup() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      article.classList.remove('is-dragging');
      document.body.classList.remove('node-dragging');
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (started) {
        save();
        renderCanvas();
      }
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  }

  function resetNodeLayout() {
    var changed = false;
    state.nodes.forEach(function (n) {
      if (n.manual) { delete n.manual; changed = true; }
    });
    if (!changed) {
      showToast('La distribución ya es automática', false);
      return;
    }
    pushUndo();
    save();
    renderAll();
    fit(true);
    announce('Distribución automática restablecida.');
    showToast('Distribución automática restablecida', false);
  }

  function drawEdges(showGhost) {
    var paths = '', labels = '';
    var arrow = function (x, y, cls) { return '<path class="' + (cls || 'arrow') + '" d="M' + (x - 8) + ' ' + (y - 5) + 'L' + x + ' ' + y + 'L' + (x - 8) + ' ' + (y + 5) + 'z"/>'; };
    // grupos de ramas (una por categoría arrastrada)
    var groups = {};
    state.nodes.forEach(function (n) { if (n.type === 'cat') { (groups[n.parentId + '|' + n.groupId] = groups[n.parentId + '|' + n.groupId] || []).push(n); } });
    Object.keys(groups).forEach(function (k) {
      var list = groups[k], parent = pos[list[0].parentId];
      if (!parent) return;
      var px = parent.x + parent.w, py = parent.y + ANCHOR_Y, tx = px + GAP_X - 28;
      var ys = list.map(function (n) { return pos[n.id].y + ANCHOR_Y; });
      paths += '<path class="edge" d="M' + px + ' ' + py + 'H' + tx + '"/>';
      var minY = Math.min.apply(null, ys.concat([py])), maxY = Math.max.apply(null, ys.concat([py]));
      if (maxY > minY) paths += '<path class="edge" d="M' + tx + ' ' + minY + 'V' + maxY + '"/>';
      list.forEach(function (n, i) { var c = pos[n.id]; paths += '<path class="edge" d="M' + tx + ' ' + ys[i] + 'H' + (c.x - 2) + '"/>' + arrow(c.x, ys[i]); });
      var c0 = cat(list[0].catId);
      labels += '<span class="edge-label" style="transform:translate(' + (px + 10) + 'px,' + (py - 11) + 'px)">' + esc(c0 ? c0.name : '') + '</span>';
    });
    // respuestas y comparativas
    state.nodes.forEach(function (n) {
      if (n.type === 'root' || n.type === 'cat') return;
      var c = pos[n.id];
      if (n.type === 'compare') {
        var y2 = c.y + 54; // Puerto conector '+' en el borde izquierdo
        var x2 = c.x;
        // Enlaces confirmados
        (n.links || []).forEach(function (l) {
          var srcNodeId = l.nodeId || findNodeForPaper(l.paperId) || 'root';
          var a = pos[srcNodeId];
          if (!a) return;
          var ae = el.world.querySelector('[data-node="' + srcNodeId + '"]');
          var row = ae && ae.querySelector('[data-row="' + l.paperId + '"]');
          var y1 = a.y + (row ? row.offsetTop + row.offsetHeight / 2 : ANCHOR_Y);
          var x1 = a.x + a.w;
          var mx = Math.max(50, Math.abs(x2 - x1) * 0.45);
          var isRem = n.misaligned && n.pendingChange && n.pendingChange.type === 'remove' && n.pendingChange.paperId === l.paperId;
          var edgeCls = isRem ? 'edge ans removing-edge' : 'edge ans';
          var arrCls = isRem ? 'arrow ans removing-arrow' : 'arrow ans';
          paths += '<circle class="dot" cx="' + x1 + '" cy="' + y1 + '" r="4"/><path class="' + edgeCls + '" d="M' + x1 + ' ' + y1 + 'C' + (x1 + mx) + ' ' + y1 + ' ' + (x2 - mx) + ' ' + y2 + ' ' + (x2 - 2) + ' ' + y2 + '"/>' + arrow(x2, y2, arrCls);
        });
        // Enlace pendiente de adición (color ámbar)
        if (n.misaligned && n.pendingChange && n.pendingChange.type === 'add') {
          var addPid = n.pendingChange.paperId;
          var addNodeId = (n.pendingLink && n.pendingLink.nodeId) || findNodeForPaper(addPid) || 'root';
          var aa = pos[addNodeId];
          if (aa) {
            var aae = el.world.querySelector('[data-node="' + addNodeId + '"]');
            var arow = aae && aae.querySelector('[data-row="' + addPid + '"]');
            var ay1 = aa.y + (arow ? arow.offsetTop + arow.offsetHeight / 2 : ANCHOR_Y);
            var ax1 = aa.x + aa.w;
            var amx = Math.max(50, Math.abs(x2 - ax1) * 0.45);
            paths += '<circle class="dot dot-amber" cx="' + ax1 + '" cy="' + ay1 + '" r="4"/><path class="edge ans misaligned-edge" d="M' + ax1 + ' ' + ay1 + 'C' + (ax1 + amx) + ' ' + ay1 + ' ' + (x2 - amx) + ' ' + y2 + ' ' + (x2 - 2) + ' ' + y2 + '"/>' + arrow(x2, y2, 'arrow ans misaligned-arrow');
          }
        }
        return;
      }
      (n.links || []).forEach(function (l) {
        var a = pos[l.nodeId]; if (!a) return;
        var y2 = c.y + ANCHOR_Y;
        if (c.mode === 'below' && l.nodeId === c.parent) {
          var bx = a.x + 18;
          paths += '<path class="edge ans" d="M' + bx + ' ' + (a.y + a.h) + 'V' + y2 + 'H' + (c.x - 2) + '"/>' + arrow(c.x, y2, 'arrow ans');
          return;
        }
        var ae = el.world.querySelector('[data-node="' + l.nodeId + '"]');
        var row = ae && ae.querySelector('[data-row="' + l.paperId + '"]');
        var y1 = a.y + (row ? row.offsetTop + row.offsetHeight / 2 : ANCHOR_Y), x1 = a.x + a.w, x2 = c.x;
        var mx = Math.max(60, Math.abs(x2 - x1) / 2);
        paths += '<circle class="dot" cx="' + x1 + '" cy="' + y1 + '" r="4"/><path class="edge ans" d="M' + x1 + ' ' + y1 + 'C' + (x1 + mx) + ' ' + y1 + ' ' + (x2 - mx) + ' ' + y2 + ' ' + (x2 - 2) + ' ' + y2 + '"/>' + arrow(x2, y2, 'arrow ans');
      });
    });
    if (showGhost && pos.ghost) {
      var r = pos.root;
      paths += '<path class="edge ghost-edge" d="M' + (r.x + r.w) + ' ' + (r.y + ANCHOR_Y) + 'H' + (pos.ghost.x - 4) + '"/>' + arrow(pos.ghost.x, r.y + ANCHOR_Y, 'arrow ghost-arrow-head');
    }
    el.edges.innerHTML = paths;
    el.labels.innerHTML = labels;
  }

  /* ---------- Vista: pan, zoom, ajustar, minimapa ---------- */
  function applyView() {
    el.stage.style.transform = 'translate(' + view.tx + 'px,' + view.ty + 'px) scale(' + view.s + ')';
    if (el.zoomPct) el.zoomPct.textContent = Math.round(view.s * 100) + ' %';
    updateMinimapView();
  }
  function bbox() {
    var ids = Object.keys(pos);
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    ids.forEach(function (id) { var p = pos[id]; minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x + p.w); maxY = Math.max(maxY, p.y + p.h); });
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }
  function fit(animate) {
    var b = bbox(), W = el.canvas.clientWidth, H = el.canvas.clientHeight;
    var s = Math.max(0.35, Math.min(1, (W - 96) / b.w, (H - 150) / b.h));
    var target = { s: s, tx: (W - b.w * s) / 2 - b.x * s, ty: Math.max(40, (H - 90 - b.h * s) / 2) - b.y * s };
    if (b.w * s < W - 96) target.tx = Math.min(target.tx, 48 - b.x * s + 0);
    animateTo(target, animate);
  }
  function zoomAt(ns, mx, my) {
    ns = Math.max(0.3, Math.min(1.6, ns));
    view.tx = mx - (mx - view.tx) * ns / view.s;
    view.ty = my - (my - view.ty) * ns / view.s;
    view.s = ns;
    applyView();
  }
  function zoomBy(factor) {
    zoomAt(view.s * factor, el.canvas.clientWidth / 2, el.canvas.clientHeight / 2);
  }
  function zoomReset() {
    zoomAt(1, el.canvas.clientWidth / 2, el.canvas.clientHeight / 2);
  }
  var anim = null;
  function animateTo(t, animate) {
    if (anim) cancelAnimationFrame(anim);
    if (!animate) { view.tx = t.tx; view.ty = t.ty; view.s = t.s; applyView(); return; }
    var from = { tx: view.tx, ty: view.ty, s: view.s }, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / 320), e = 1 - Math.pow(1 - k, 3);
      view.tx = from.tx + (t.tx - from.tx) * e; view.ty = from.ty + (t.ty - from.ty) * e; view.s = from.s + (t.s - from.s) * e;
      applyView();
      if (k < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  function ensureVisible(id) {
    var p = pos[id]; if (!p) return;
    var W = el.canvas.clientWidth, H = el.canvas.clientHeight, s = view.s;
    var sx = p.x * s + view.tx, sy = p.y * s + view.ty, sw = p.w * s, sh = p.h * s;
    var tx = view.tx, ty = view.ty;
    if (sx + sw > W - 40) tx -= (sx + sw) - (W - 40);
    if (sx < 40) tx += 40 - sx;
    if (sy + Math.min(sh, H - 140) > H - 100) ty -= (sy + Math.min(sh, H - 140)) - (H - 100);
    if (sy < 40) ty += 40 - sy;
    if (tx !== view.tx || ty !== view.ty) animateTo({ tx: tx, ty: ty, s: s }, true);
  }

  var MM = { w: 160, h: 96 };
  function mmScale() {
    var b = bbox(); var pad = 20;
    var s = Math.min(MM.w / (b.w + pad * 2), MM.h / (b.h + pad * 2));
    return { s: s, ox: -b.x + pad + (MM.w / s - (b.w + pad * 2)) / 2, oy: -b.y + pad + (MM.h / s - (b.h + pad * 2)) / 2 };
  }
  function renderMinimap() {
    var m = mmScale(), out = '';
    Object.keys(pos).forEach(function (id) {
      var p = pos[id], n = node(id);
      var cls = id === 'ghost' ? 'mm-ghost' : n.type === 'root' ? 'mm-root' : n.type === 'cat' ? (papersFor(n.filters).length === 0 && (n.tick == null || n.tick >= 3) ? 'mm-gap' : 'mm-cat') : 'mm-ans';
      out += '<i class="' + cls + '" style="left:' + ((p.x + m.ox) * m.s) + 'px;top:' + ((p.y + m.oy) * m.s) + 'px;width:' + Math.max(3, p.w * m.s) + 'px;height:' + Math.max(3, p.h * m.s) + 'px"></i>';
    });
    el.mm.innerHTML = out;
    updateMinimapView();
  }
  function updateMinimapView() {
    if (!Object.keys(pos).length) return;
    var m = mmScale(), W = el.canvas.clientWidth, H = el.canvas.clientHeight;
    var x = (-view.tx / view.s + m.ox) * m.s, y = (-view.ty / view.s + m.oy) * m.s;
    var w = W / view.s * m.s, h = H / view.s * m.s;
    var cx = Math.max(0, x), cy = Math.max(0, y);
    el.mmView.style.left = cx + 'px'; el.mmView.style.top = cy + 'px';
    el.mmView.style.width = Math.max(8, Math.min(MM.w, x + w) - cx) + 'px';
    el.mmView.style.height = Math.max(8, Math.min(MM.h, y + h) - cy) + 'px';
  }
  function minimapMoveTo(clientX, clientY) {
    var r = el.mm.getBoundingClientRect(), m = mmScale();
    var wx = (clientX - r.left) / m.s - m.ox, wy = (clientY - r.top) / m.s - m.oy;
    view.tx = el.canvas.clientWidth / 2 - wx * view.s;
    view.ty = el.canvas.clientHeight / 2 - wy * view.s;
    applyView();
  }

  /* ---------- Render: asistente ---------- */
  function actionBtn(id, disabledWhy) {
    var a = TI.ACTIONS.filter(function (x) { return x.id === id; })[0];
    if (!a) return '';
    var title = disabledWhy || a.desc;
    return '<button type="button" class="act" data-act="run" data-action="' + a.id + '" title="' + esc(title) + '"' + (disabledWhy ? ' disabled' : '') + '>' +
      icon(a.icon, 15) + '<span>' + esc(a.label) + '</span></button>';
  }

  function renderAssistant() {
    var att = state.attachments;
    var n = att.length;
    if (el.asCount) {
      el.asCount.textContent = String(n);
      el.asCount.setAttribute('aria-label', n + (n === 1 ? ' paper adjunto' : ' papers adjuntos'));
    }
    if (false) el.asScope.textContent = n ? 'Se aplica a ' + n + (n === 1 ? ' paper' : ' papers') : '';

    if (!n) {
      el.attach.innerHTML = '<p class="as-empty">' + icon('info', 15) + '<span>Marca la casilla de cualquier paper en el lienzo para adjuntarlo aquí.</span></p>';
    } else {
      el.attach.innerHTML = '<div class="chips">' + att.map(function (a) {
        var p = TI.paperById[a.paperId];
        return '<span class="chip-file" title="' + esc(p.title) + '">' + icon('file', 14) + esc(p.short) + '<button type="button" data-act="detach" data-paper="' + p.id + '" aria-label="Quitar ' + esc(p.short) + ' del asistente">' + icon('x', 12) + '</button></span>';
      }).join('') + '</div>' + (n > 1 ? '<div class="attach-actions"><button type="button" class="link" data-act="detach-all">Quitar todos</button></div>' : '');
    }

    var html = '';
    if (!n) {
      html = '<div class="as-empty-cta"><p>Elige uno o varios papers para habilitar las acciones. El lienzo conserva tu ruta y tus filtros.</p>' +
        '<button type="button" class="btn-primary" data-act="hint-attach">' + icon('checkCircle', 14) + 'Seleccionar papers</button></div>';
    } else {
      // Una sola acción principal por vista (CTA dominante).
      var primaryId = n >= 2 ? 'comparar' : 'resumen';
      var p = TI.ACTIONS.filter(function (x) { return x.id === primaryId; })[0];
      var pLabel = n >= 2 ? 'Comparar y sintetizar ' + n + ' papers' : 'Resumir el paper';
      var pDesc = n >= 2 ? 'Tabla comparativa, hallazgos y síntesis conjunta' : 'Idea principal, datos del estudio y cita';
      html += '<button type="button" class="cta-primary" data-act="run" data-action="' + p.id + '">' +
        '<span class="cta-ic">' + icon(p.icon, 17) + '</span>' +
        '<span class="cta-txt"><strong>' + esc(pLabel) + '</strong><small>' + esc(pDesc) + '</small></span>' +
        icon('arrowRight', 16, 'cta-arrow') + '</button>';

      // 4 acciones visibles: en total 5 decisiones (1 CTA + 4), dentro de 5 ± 1.
      var gridIds = n >= 2
        ? ['resumen', 'metodo', 'resultados', 'limitaciones']
        : ['metodo', 'resultados', 'limitaciones', 'conceptos'];
      html += '<div class="act-grid">' + gridIds.map(function (id) { return actionBtn(id); }).join('') + '</div>';

      var moreIds = n >= 2 ? ['conceptos', 'terminos', 'citar'] : ['terminos', 'citar'];
      var more = moreIds.map(function (id) { return actionBtn(id); }).join('');
      if (n === 1) more += actionBtn('comparar', 'Adjunta 2 o más papers para comparar');
      html += '<details class="more-actions"><summary>Más acciones (' + (moreIds.length + (n === 1 ? 1 : 0)) + ')</summary><div class="act-grid">' + more + '</div></details>';
    }
    el.actions.innerHTML = html;

    var pills = TI.answers.suggestions(n);
    if (pills.length) {
      el.asSugg.hidden = false;
      el.pills.innerHTML = pills.map(function (q) { return '<button type="button" class="pill" data-act="ask" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('');
    } else {
      el.asSugg.hidden = true;
      el.pills.innerHTML = '';
    }

    el.input.disabled = !n;
    el.input.placeholder = n ? (n === 1 ? 'Escribe tu pregunta sobre este paper…' : 'Pregunta sobre los ' + n + ' papers…') : 'Adjunta papers para preguntar';
    el.send.disabled = !n;
    el.send.setAttribute('aria-disabled', String(!n));
    el.form.classList.toggle('is-disabled', !n);
    var lbl = el.form.querySelector('.composer-label');
    if (lbl) lbl.textContent = n ? 'Pregunta sobre ' + (n === 1 ? 'el paper adjunto' : 'los ' + n + ' papers adjuntos') : 'Pregunta sobre los papers adjuntos';
    renderStatus();
  }
  function renderStatus() {
    var s = ui.status;
    if (!s) { el.status.innerHTML = ''; el.status.removeAttribute('data-tone'); return; }
    el.status.setAttribute('data-tone', s.busy ? 'busy' : (s.tone || 'ok'));
    el.status.innerHTML = s.busy ? '<span class="spin" aria-hidden="true"></span>' + esc(s.text) :
      icon(s.tone === 'error' ? 'alert' : 'check', 14) + '<span>' + esc(s.text) + '</span>' + (s.nodeId ? '<button type="button" class="link" data-act="goto" data-node="' + s.nodeId + '">Ver</button>' : '');
  }

  function renderAll() {
    renderStats(); renderPalette(); renderCanvas(); renderAssistant(); applyView();
    el.undo.disabled = !undoStack.length; el.redo.disabled = !redoStack.length;
  }
  function renderLight() { renderStats(); renderCanvas(); renderAssistant(); renderTray(); el.undo.disabled = !undoStack.length; el.redo.disabled = !redoStack.length; }

  /* ---------- Acciones del lienzo ---------- */
  var ticker = null;
  function startTicker() {
    if (ticker) return;
    ticker = setInterval(function () {
      var busy = false;
      state.nodes.forEach(function (n) {
        if (n.type !== 'cat' || n.tick == null) return;
        var total = papersFor(n.filters).length;
        if (n.tick < total + 3) { n.tick += 1; busy = true; }
      });
      Object.keys(ui.catLoading).forEach(function (id) {
        var l = ui.catLoading[id];
        l.done = Math.min(l.total, l.done + 2); busy = true;
        if (l.done >= l.total) { delete ui.catLoading[id]; }
      });
      if (!busy) { clearInterval(ticker); ticker = null; save(); renderPalette(); renderLight(); return; }
      var typing = document.activeElement && document.activeElement.id === 'add-input';
      if (!typing && (Object.keys(ui.catLoading).length || document.querySelector('.cat-loading'))) renderPalette();
      renderCanvas(); renderStats();
    }, 130);
  }

  function dropPreview(payload, targetId) {
    var t = node(targetId) || node('root');
    var base = t.filters || [];
    var c = cat(payload.catId);
    if (base.some(function (f) { return f.catId === payload.catId; })) return { ok: false, html: '<strong>Ya está filtrada por ' + esc(c.name) + '</strong>' };
    if (payload.kind === 'cat') {
      if (state.nodes.some(function (n) { return n.type === 'cat' && n.parentId === t.id && n.catId === payload.catId; })) return { ok: false, html: '<strong>Ya abriste ' + esc(c.name) + ' aquí</strong>' };
      var rows = c.options.map(function (o) {
        var k = papersFor(base.concat([{ catId: c.id, value: o }])).length;
        return '<li' + (k ? '' : ' class="zero"') + '><span>' + esc(o) + '</span><span>' + (k ? k : '0 · posible vacío') + '</span></li>';
      }).join('');
      return { ok: true, html: '<strong>Abrir ' + c.options.length + ' ramas' + (t.type === 'root' ? '' : ' en «' + esc(t.value) + '»') + '</strong><ul>' + rows + '</ul>' };
    }
    var filters = base.concat([{ catId: c.id, value: payload.value }]);
    if (state.nodes.some(function (n) { return n.type === 'cat' && n.parentId === t.id && n.catId === c.id && n.value === payload.value; })) return { ok: false, html: '<strong>Esa rama ya existe</strong>' };
    var k = papersFor(filters).length;
    return { ok: true, html: '<strong>Nueva rama: ' + esc(payload.value) + '</strong><ul><li' + (k ? '' : ' class="zero"') + '><span>' + (t.type === 'root' ? 'Desde tu búsqueda' : 'Dentro de «' + esc(t.value) + '»') + '</span><span>' + (k ? k + ' papers' : '0 · posible vacío') + '</span></li></ul>' };
  }

  function applyDrop(payload, targetId) {
    var pv = dropPreview(payload, targetId);
    if (!pv.ok) { showToast(pv.html.replace(/<[^>]+>/g, ''), false, 'error'); return false; }
    var t = node(targetId) || node('root');
    var base = t.filters || [];
    var c = cat(payload.catId);
    pushUndo();
    var groupId = nextId('g');
    var created = [];
    var values = payload.kind === 'cat' ? c.options : [payload.value];
    values.forEach(function (v, i) {
      var n = { id: nextId('n'), type: 'cat', parentId: t.id, groupId: groupId, catId: c.id, value: v, filters: base.concat([{ catId: c.id, value: v }]), tick: 0, order: i };
      state.nodes.push(n); created.push(n);
    });
    save(); renderAll(); startTicker();
    ui.pulse = { id: created[0].id, until: Date.now() + 1200 };
    ui.created = { ids: created.map(function (x) { return x.id; }), until: Date.now() + 1700 };
    announce('Se abrieron ' + created.length + (created.length === 1 ? ' rama' : ' ramas') + ': ' + values.join(', ') + '.');
    setTimeout(function () { ensureVisible(created[0].id); }, 60);
    return true;
  }

  function collectRemoval(id) {
    var remove = {}; remove[id] = true;
    var changed = true;
    while (changed) {
      changed = false;
      state.nodes.forEach(function (n) {
        if (remove[n.id] || n.type === 'root') return;
        if (n.type === 'cat' && remove[n.parentId]) { remove[n.id] = true; changed = true; }
        if (n.links && n.links.length && n.links.every(function (l) { return remove[l.nodeId]; })) { remove[n.id] = true; changed = true; }
      });
    }
    return remove;
  }
  function deleteNode(id) {
    var n = node(id); if (!n || n.type === 'root') return;
    pushUndo();
    var remove = collectRemoval(id);
    state.nodes = state.nodes.filter(function (m) { return !remove[m.id]; });
    state.nodes.forEach(function (m) { if (m.links) m.links = m.links.filter(function (l) { return !remove[l.nodeId]; }); });
    state.attachments = state.attachments.filter(function (a) { return !remove[a.nodeId]; });
    state.savedGaps = state.savedGaps.filter(function (g) { return !remove[g]; });
    save(); renderAll();
    showToast(n.type === 'cat' ? 'Rama «' + n.value + '» eliminada' : 'Nodo eliminado', true);
  }

  function toggleAttach(pid, nodeId) {
    if (isAttached(pid)) state.attachments = state.attachments.filter(function (a) { return a.paperId !== pid; });
    else state.attachments.push({ paperId: pid, nodeId: nodeId });
    save(); renderCanvas(); renderAssistant();
  }

  /* ---------- Acciones del asistente ---------- */
  function runAction(actionId) {
    var att = state.attachments.slice();
    if (!att.length) return;
    var action = TI.ACTIONS.filter(function (a) { return a.id === actionId; })[0];
    var created = [];
    pushUndo();
    if (action.multi || (actionId === 'resumen' && att.length >= 2)) {
      if (att.length < 2) return;
      created.push(makeAnswer({ type: 'compare', action: 'comparar', paperIds: att.map(function (a) { return a.paperId; }), links: att, expanded: true }));
    } else {
      att.forEach(function (a) {
        var dup = state.nodes.filter(function (n) { return n.type === 'answer' && n.action === actionId && n.paperIds[0] === a.paperId && n.links[0].nodeId === a.nodeId; })[0];
        if (dup) { ui.pulse = { id: dup.id, until: Date.now() + 1200 }; return; }
        created.push(makeAnswer({ type: 'answer', action: actionId, paperIds: [a.paperId], links: [a], expanded: att.length === 1 }));
      });
    }
    finishCreate(created, (action.multi || (actionId === 'resumen' && att.length >= 2)) ? 'Comparativa y Síntesis Conjunta' : action.title);
  }

  /* ---------- Operaciones de Comparativa y Síntesis Conjunta ---------- */
  function openLinkPaperMenu(nodeId, anchorEl) {
    var n = node(nodeId);
    if (!n) return;
    var currentIds = n.paperIds.slice();
    if (n.misaligned && n.pendingChange && n.pendingChange.type === 'add') {
      currentIds.push(n.pendingChange.paperId);
    }
    var available = TI.papers.filter(function (p) {
      return currentIds.indexOf(p.id) < 0;
    });

    if (!available.length) {
      showToast('Todos los papers disponibles ya están vinculados a esta comparativa.', false, 'info');
      return;
    }

    var html = '<div class="link-menu-pop">' +
      '<div class="lmp-head">' +
        '<h3>Vincular un paper</h3>' +
        '<p class="lmp-sub">' + fmt(available.length) + ' papers disponibles. Elige uno para integrarlo a la síntesis conjunta.</p>' +
      '</div>' +
      '<label class="sr-only" for="lmp-filter">Filtrar papers por autor, título o método</label>' +
      '<input id="lmp-filter" class="lmp-filter" type="search" placeholder="Filtrar por autor, título o método…" autocomplete="off">' +
      '<div class="lmp-list" id="lmp-list">' +
      available.map(function (p) {
        var search = (p.short + ' ' + p.title + ' ' + (p.attrs.diseno || '') + ' ' + (p.attrs.poblacion || '') + ' ' + (p.attrs.herramienta || '')).toLowerCase();
        return '<div class="lmp-item" data-search="' + esc(search) + '">' +
          '<div class="lmp-main">' +
            '<strong>' + esc(p.short) + '</strong> · <span class="lmp-title">' + esc(p.title) + '</span>' +
            '<div class="lmp-meta"><span>' + esc(p.attrs.diseno || 'Sin dato') + ' · ' + esc(p.attrs.poblacion || 'Sin dato') + ' · ' + esc(p.attrs.herramienta || 'Sin dato') + '</span>' + dirBadge(p, true) + '</div>' +
          '</div>' +
          '<button type="button" class="btn-sm btn-link-select" data-act="compare-do-link" data-node="' + n.id + '" data-paper="' + p.id + '" aria-label="Vincular ' + esc(p.short) + ' a la comparativa">' +
            icon('plus', 13) + ' Vincular' +
          '</button>' +
        '</div>';
      }).join('') +
      '</div>' +
      '<p class="lmp-empty" id="lmp-empty" hidden>No hay papers que coincidan con ese filtro. Prueba con otra palabra.</p>' +
    '</div>';

    openPopover(anchorEl, html);
  }

  function linkPaperToCompare(nodeId, paperId) {
    var n = node(nodeId);
    if (!n || n.type !== 'compare') return;
    closePopover();

    var existingNodeId = findNodeForPaper(paperId);
    if (!existingNodeId) {
      var p = TI.paperById[paperId];
      if (p && p.attrs.poblacion) {
        var popCat = cat('poblacion');
        if (popCat && popCat.options.indexOf(p.attrs.poblacion) >= 0) {
          applyDrop({ kind: 'opt', catId: 'poblacion', value: p.attrs.poblacion }, 'root');
          existingNodeId = findNodeForPaper(paperId);
        }
      }
      if (!existingNodeId && p && p.attrs.diseno) {
        var disCat = cat('diseno');
        if (disCat && disCat.options.indexOf(p.attrs.diseno) >= 0) {
          applyDrop({ kind: 'opt', catId: 'diseno', value: p.attrs.diseno }, 'root');
          existingNodeId = findNodeForPaper(paperId);
        }
      }
    }

    var targetNodeId = existingNodeId || findNodeForPaper(paperId) || 'root';
    n.misaligned = true;
    n.pendingChange = {
      type: 'add',
      paperId: paperId,
      prevPaperIds: n.paperIds.slice()
    };
    n.pendingLink = {
      paperId: paperId,
      nodeId: targetNodeId
    };

    // Marcar de inmediato la casilla del paper en el lienzo y en Adjuntos
    if (!isAttached(paperId)) {
      state.attachments.push({ paperId: paperId, nodeId: targetNodeId });
    }

    save();
    renderCanvas();
    renderAssistant();
    ensureVisible(n.id);
  }

  function removePaperFromCompare(nodeId, paperId) {
    var n = node(nodeId);
    if (!n || n.type !== 'compare') return;
    if (n.paperIds.length <= 2) {
      showToast('Una comparativa necesita al menos 2 papers', false);
      return;
    }
    n.misaligned = true;
    n.pendingChange = {
      type: 'remove',
      paperId: paperId,
      prevPaperIds: n.paperIds.slice()
    };
    save();
    renderCanvas();
    ensureVisible(n.id);
  }

  function confirmCompareUpdate(nodeId) {
    var n = node(nodeId);
    if (!n || !n.pendingChange) return;
    pushUndo();
    if (n.pendingChange.type === 'add') {
      var addPid = n.pendingChange.paperId;
      if (n.paperIds.indexOf(addPid) < 0) {
        n.paperIds.push(addPid);
      }
      var lkNode = (n.pendingLink && n.pendingLink.nodeId) || findNodeForPaper(addPid) || 'root';
      if (!n.links.some(function (l) { return l.paperId === addPid && l.nodeId === lkNode; })) {
        n.links.push({ paperId: addPid, nodeId: lkNode });
      }
      // Asegurar que la casilla quede marcada y esté en Adjuntos
      if (!isAttached(addPid)) {
        state.attachments.push({ paperId: addPid, nodeId: lkNode });
      }
    } else if (n.pendingChange.type === 'remove') {
      var remPid = n.pendingChange.paperId;
      n.paperIds = n.paperIds.filter(function (id) { return id !== remPid; });
      n.links = n.links.filter(function (l) { return l.paperId !== remPid; });
      // Desmarcar la casilla y retirar de Adjuntos
      state.attachments = state.attachments.filter(function (a) { return a.paperId !== remPid; });
    }
    n.misaligned = false;
    n.pendingChange = null;
    n.pendingLink = null;
    ui.focusAfterRender = { nodeId: nodeId, selector: '[data-act="compare-add-paper-btn"]' };
    save();
    renderLight();
    showToast('Síntesis actualizada exitosamente', true);
  }

  function cancelCompareUpdate(nodeId) {
    var n = node(nodeId);
    if (!n) return;
    if (n.pendingChange && n.pendingChange.type === 'add') {
      // Revertir adjunto si fue agregado durante el estado pendiente
      var addPid = n.pendingChange.paperId;
      if (n.paperIds.indexOf(addPid) < 0) {
        state.attachments = state.attachments.filter(function (a) { return a.paperId !== addPid; });
      }
    } else if (n.pendingChange && n.pendingChange.type === 'remove') {
      var remPid = n.pendingChange.paperId;
      var origNodeId = findNodeForPaper(remPid) || 'root';
      if (!isAttached(remPid)) {
        state.attachments.push({ paperId: remPid, nodeId: origNodeId });
      }
    }
    n.misaligned = false;
    n.pendingChange = null;
    n.pendingLink = null;
    ui.focusAfterRender = { nodeId: nodeId, selector: '[data-act="compare-add-paper-btn"]' };
    save();
    renderCanvas();
    renderAssistant();
  }
  function ask(q) {
    q = (q || '').trim();
    var att = state.attachments.slice();
    if (!q || !att.length) return;
    pushUndo();
    var created = [makeAnswer({ type: 'question', question: q, paperIds: att.map(function (a) { return a.paperId; }), links: att, expanded: true })];
    finishCreate(created, q);
  }
  function makeAnswer(o) {
    var n = { id: nextId('a'), type: o.type, action: o.action, question: o.question, paperIds: o.paperIds, links: o.links.map(function (l) { return { paperId: l.paperId, nodeId: l.nodeId }; }), expanded: o.expanded, loading: true, order: state.seq };
    state.nodes.push(n);
    return n;
  }
  function finishCreate(created, title) {
    if (!created.length) { renderLight(); var p = ui.pulse && node(ui.pulse.id); if (p) ensureVisible(p.id); return; }
    ui.status = { busy: true, text: 'Creando «' + title + '» en el lienzo…' };
    save(); renderLight();
    ui.pulse = { id: created[0].id, until: Date.now() + 1400 };
    setTimeout(function () { ensureVisible(created[0].id); }, 60);
    created.forEach(function (n, i) {
      setTimeout(function () {
        var live = node(n.id); if (!live) return;
        live.loading = false;
        if (i === created.length - 1) {
          ui.status = { busy: false, text: '«' + title + '» listo en el lienzo', nodeId: created[0].id };
          ui.pulse = { id: created[0].id, until: Date.now() + 1400 };
        }
        save(); renderLight();
        if (i === 0) ensureVisible(n.id);
      }, 1100 + i * 450);
    });
  }

  /* ---------- Toast y popover ---------- */
  var toastTimer = null;
  function showToast(text, withUndo, tone) {
    tone = tone || 'success';
    el.toast.setAttribute('data-tone', tone);
    el.toast.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    el.toast.innerHTML = '<span class="toast-ic">' + icon(tone === 'error' ? 'alert' : tone === 'info' ? 'info' : 'checkCircle', 16) + '</span>' +
      '<span>' + esc(text) + '</span>' +
      (withUndo ? '<button type="button" data-act="undo">' + icon('undo', 14) + 'Deshacer</button>' : '') +
      '<button type="button" class="toast-x" data-act="toast-close" aria-label="Cerrar aviso">' + icon('x', 12) + '</button>';
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, tone === 'error' ? 6500 : 5000);
  }
  function anyPanelOpen() {
    return document.body.classList.contains('pal-open') || document.body.classList.contains('as-open');
  }
  function syncScrim() {
    if (!el.scrim) return;
    var open = !el.pop.hidden || !el.dialog.hidden || anyPanelOpen();
    el.scrim.hidden = !open;
  }
  function focusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])'));
  }
  function openPopover(anchor, html) {
    ui.popTrigger = anchor || document.activeElement;
    el.pop.innerHTML = html + '<button type="button" class="icon-btn pop-close" data-act="pop-close" aria-label="Cerrar">' + icon('x', 14) + '</button>';
    var popTitle = el.pop.querySelector('h3');
    if (popTitle) {
      if (!popTitle.id) popTitle.id = 'pop-title';
      el.pop.setAttribute('aria-labelledby', 'pop-title');
    } else {
      el.pop.removeAttribute('aria-labelledby');
      el.pop.setAttribute('aria-label', 'Información');
    }
    el.pop.hidden = false;
    el.pop.setAttribute('tabindex', '-1');
    syncScrim();
    var r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: window.innerWidth / 2, right: window.innerWidth / 2, top: window.innerHeight / 2, bottom: window.innerHeight / 2, width: 0, height: 0 };
    var pw = el.pop.offsetWidth, ph = el.pop.offsetHeight;
    var left = Math.min(window.innerWidth - pw - 12, Math.max(12, r.left - pw / 2 + r.width / 2));
    var top = r.bottom + 8; if (top + ph > window.innerHeight - 12) top = r.top - ph - 8;
    el.pop.style.left = left + 'px'; el.pop.style.top = Math.max(12, top) + 'px';
    var body = el.pop.querySelector('.pop-body');
    if (body) body.scrollTop = 0;
    setTimeout(function () {
      var inp = el.pop.querySelector('.lmp-filter');
      if (inp) inp.focus(); else el.pop.focus();
    }, 0);
  }
  function closePopover(keepFocus) {
    if (el.pop.hidden) return;
    el.pop.hidden = true;
    if (!keepFocus && ui.popTrigger && ui.popTrigger.focus) ui.popTrigger.focus();
    ui.popTrigger = null;
    syncScrim();
  }
  function openDialog(html, confirmFn) {
    ui.popTrigger = document.activeElement;
    ui.dialogConfirm = confirmFn || null;
    el.dialog.innerHTML = html;
    el.dialog.hidden = false;
    syncScrim();
    var target = el.dialog.querySelector('[data-autofocus]') || el.dialog.querySelector('.btn-danger, .btn-primary, .btn-quiet');
    setTimeout(function () { if (target) target.focus(); }, 0);
  }
  function closeDialog() {
    if (el.dialog.hidden) return;
    el.dialog.hidden = true;
    ui.dialogConfirm = null;
    if (ui.popTrigger && ui.popTrigger.focus) ui.popTrigger.focus();
    ui.popTrigger = null;
    syncScrim();
  }
  function trapFocus(e) {
    var root = !el.dialog.hidden ? el.dialog : (!el.pop.hidden ? el.pop : null);
    if (!root) return;
    var items = focusables(root).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }
  function syncPanelButtons() {
    var pal = document.querySelector('[data-act="panel-palette"]');
    var as = document.querySelector('[data-act="panel-assistant"]');
    if (pal) pal.setAttribute('aria-expanded', String(document.body.classList.contains('pal-open')));
    if (as) as.setAttribute('aria-expanded', String(document.body.classList.contains('as-open')));
  }
  function setPanel(name) {
    var wasPal = document.body.classList.contains('pal-open');
    var wasAs = document.body.classList.contains('as-open');
    document.body.classList.remove('pal-open', 'as-open');
    if (name === 'palette' && !wasPal) document.body.classList.add('pal-open');
    if (name === 'assistant' && !wasAs) document.body.classList.add('as-open');
    syncPanelButtons(); syncScrim();
    if (document.body.classList.contains('pal-open')) {
      var first = el.palette.querySelector('.tile');
      if (first) setTimeout(function () { first.focus(); }, 30);
    } else if (document.body.classList.contains('as-open')) {
      var inp = el.input;
      if (inp) setTimeout(function () { inp.focus(); }, 30);
    }
  }
  function closePanels() {
    if (!anyPanelOpen()) return;
    var trigger = document.body.classList.contains('pal-open') ? 'panel-palette' : 'panel-assistant';
    document.body.classList.remove('pal-open', 'as-open');
    syncPanelButtons(); syncScrim();
    var btn = document.querySelector('[data-act="' + trigger + '"]');
    if (btn) btn.focus();
  }
  function openHelp() {
    openDialog('<div class="dialog-head"><span class="dialog-ic">' + icon('help', 18) + '</span><div><h2 id="dialog-title">Cómo explorar la evidencia</h2>' +
      '<p>Cuatro pasos para explorar la evidencia, más un modo opcional de seguimiento ocular.</p></div></div>' +
      '<ol class="dialog-steps">' +
        '<li><strong>Añade una categoría.</strong> Arrástrala al lienzo o púlsala en la barra izquierda y elige la ruta. Cada opción abre una rama con los papers que la cumplen.</li>' +
        '<li><strong>Lee la evidencia.</strong> El número de cada opción indica cuántos papers la tienen. Una rama con 0 papers es un posible vacío de conocimiento.</li>' +
        '<li><strong>Adjunta papers.</strong> Marca la casilla ☐ para llevarlos al asistente. Puedes adjuntar varios y compararlos.</li>' +
        '<li><strong>Organiza respuestas.</strong> Arrastra una respuesta o comparativa desde su cabecera. Los papers y las ramas no se mueven. Usa el botón de distribución automática para restablecer.</li>' +
        '<li><strong>Pregunta o sintetiza.</strong> Usa la acción principal del asistente o escribe una pregunta. Cada respuesta queda como un nodo conectado a su fuente.</li>' +
        '<li><strong>Seguimiento ocular (opcional).</strong> Pasa el cursor por el icono de ojo de la barra superior. Permite la cámara y calibra con 20 puntos; el círculo muestra la zona de mirada. Al desactivar se guarda la sesión y puedes ver su mapa de calor.</li>' +
      '</ol>' +
      '<h3>Atajos de teclado</h3><dl class="kbd-list">' +
        '<dt><kbd>Ctrl</kbd> + <kbd>Z</kbd></dt><dd>Deshacer</dd>' +
        '<dt><kbd>Ctrl</kbd> + <kbd>Y</kbd></dt><dd>Rehacer</dd>' +
        '<dt><kbd>+</kbd> / <kbd>−</kbd></dt><dd>Acercar o alejar el lienzo</dd>' +
        '<dt><kbd>0</kbd></dt><dd>Volver al 100 %</dd>' +
        '<dt><kbd>F</kbd></dt><dd>Ajustar y centrar el diagrama</dd>' +
        '<dt><kbd>Esc</kbd></dt><dd>Cerrar ventanas y paneles</dd>' +
      '</dl>' +
      '<h3>Cómo leer las señales</h3><ul class="legend-list">' +
        '<li><span class="legend-dot" style="background:#EDF8F5;border:1px dashed #2C8C80"></span>Rama vacía: ningún paper cumple los filtros.</li>' +
        '<li>' + dirBadge({ dir: 'neg' }, true) + ' Dirección del hallazgo reportado por el paper, no un error.</li>' +
        '<li><span class="dir-badge dir-mix">' + icon('alert', 11) + 'Amarillo</span> Cambio pendiente de confirmar en una comparativa.</li>' +
      '</ul>' +
      '<div class="dialog-actions"><button type="button" class="btn-primary" data-act="dialog-close" data-autofocus>Entendido</button></div>');
  }
  function openResetDialog() {
    var branches = state.nodes.filter(function (n) { return n.type === 'cat'; }).length;
    var answers = state.nodes.filter(function (n) { return n.type !== 'root' && n.type !== 'cat'; }).length;
    var saved = state.saved.length + state.savedGaps.length;
    var pl = function (n, one, many, oneAdj, manyAdj) {
      var adj = n === 1 ? oneAdj : manyAdj;
      return '<strong>' + fmt(n) + '</strong> ' + (n === 1 ? one : many) + (adj ? ' ' + adj : '');
    };
    openDialog('<div class="dialog-head"><span class="dialog-ic" style="background:var(--red-soft);color:var(--red)">' + icon('alert', 18) + '</span><div><h2 id="dialog-title">¿Reiniciar la exploración?</h2>' +
      '<p>Se borrarán de este navegador ' + pl(branches, 'rama', 'ramas') + ', ' + pl(answers, 'respuesta', 'respuestas') + ' y ' + pl(saved, 'elemento', 'elementos', 'guardado', 'guardados') + '.</p></div></div>' +
      '<p class="pop-note">Esta acción no se puede deshacer. Si solo quieres volver atrás, usa Deshacer en el lienzo.</p>' +
      '<div class="dialog-actions"><button type="button" class="btn-quiet" data-act="dialog-close" data-autofocus>Cancelar</button><button type="button" class="btn-danger" data-act="dialog-confirm">' + icon('reset', 14) + 'Sí, reiniciar</button></div>',
      function () {
        try { localStorage.removeItem(STORE_KEY); } catch (err) { /* nada */ }
        state = initialState(); undoStack = []; redoStack = []; ui.status = null; ui.addOpen = false; ui.addError = null; ui.addDraft = ''; ui.trayOpen = false;
        renderAll(); fit(false); closeDialog();
        showToast('Demostración reiniciada', false, 'info'); announce('Exploración reiniciada.');
      });
  }
  function searchInfo() {
    return '<h3>Búsqueda de la demostración</h3>' +
      '<p class="pop-note">La pregunta se tradujo a una consulta simulada en <strong>' + esc(TI.SEARCH.source) + '</strong>:</p>' +
      '<p class="b-quote" style="font-size:12px">' + esc(TI.SEARCH.query) + '</p>' +
      '<dl class="b-kv" style="margin-top:10px"><dt>Fuente</dt><dd>' + esc(TI.SEARCH.source) + '</dd><dt>Papers</dt><dd>' + fmt(TI.papers.length) + ' resultados</dd><dt>Estado</dt><dd>Datos ficticios de prototipo</dd></dl>' +
      '<p class="pop-note">Los filtros del lienzo se aplican sobre estos ' + fmt(TI.papers.length) + ' papers. Los conteos de cada categoría te ayudan a detectar vacíos.</p>';
  }
  function targetBlocked(payload, targetId) {
    var t = node(targetId);
    if (!t) return true;
    var base = t.filters || [];
    if (base.some(function (f) { return f.catId === payload.catId; })) return true;
    if (payload.kind === 'cat') {
      return state.nodes.some(function (n) { return n.type === 'cat' && n.parentId === t.id && n.catId === payload.catId; });
    }
    return state.nodes.some(function (n) { return n.type === 'cat' && n.parentId === t.id && n.catId === payload.catId && n.value === payload.value; });
  }
  function openAddMenu(payload, anchor) {
    var c = cat(payload.catId);
    if (!c) return;
    ui.pendingAdd = payload;
    var isCat = payload.kind === 'cat';
    var targets = [{ id: 'root', label: 'Inicio (tu pregunta)' }].concat(state.nodes.filter(function (n) { return n.type === 'cat'; }).map(function (n) {
      return { id: n.id, label: pathLabel(n) };
    }));
    var firstEnabled = null;
    var opts = targets.map(function (t) {
      var blocked = targetBlocked(payload, t.id);
      if (!blocked && !firstEnabled) firstEnabled = t.id;
      return '<option value="' + t.id + '"' + (blocked ? ' disabled' : '') + '>' + esc(t.label) + (blocked ? ' · ya existe' : '') + '</option>';
    }).join('');
    var countText = isCat
      ? 'Se abrirán ' + c.options.length + ' ramas, una por opción. Cada una mostrará los papers que cumplan el filtro.'
      : 'Se abrirá una rama con los papers que cumplan el filtro.';
    openPopover(anchor, '<div class="add-pop"><h3>' + (isCat ? 'Añadir «' + esc(c.name) + '»' : 'Añadir la rama «' + esc(payload.value) + '»') + '</h3>' +
      '<p>' + esc(countText) + '</p>' +
      '<label for="add-target">¿Dónde añadirla?</label>' +
      '<select class="target-select" id="add-target">' + opts + '</select>' +
      '<p class="add-note">' + (firstEnabled ? 'Elige una ruta sin la categoría repetida.' : 'Esta categoría ya está en todas las rutas disponibles.') + '</p>' +
      '<div class="pop-actions"><button type="button" class="btn-text" data-act="pop-close">Cancelar</button>' +
      '<button type="button" class="btn-primary" data-act="add-confirm"' + (firstEnabled ? '' : ' disabled') + '>Añadir al lienzo</button></div></div>');
    setTimeout(function () {
      var sel = document.getElementById('add-target');
      if (sel && firstEnabled) sel.value = firstEnabled;
    }, 0);
  }
  function confirmAdd() {
    var payload = ui.pendingAdd;
    var sel = document.getElementById('add-target');
    if (!payload) { closePopover(); return; }
    var targetId = sel ? sel.value : 'root';
    var trigger = ui.popTrigger;
    ui.pendingAdd = null;
    closePopover(true);
    if (!targetId) return;
    var ok = applyDrop(payload, targetId);
    if (ok && window.innerWidth <= 980) closePanels();
    else if (trigger && trigger.focus && document.body.contains(trigger)) trigger.focus();
  }
  function focusPaper(pid) {
    var nid = findNodeForPaper(pid);
    if (!nid) { showToast('Ese paper no está en el lienzo. Añade una rama que lo incluya.', false, 'info'); return; }
    if (window.innerWidth <= 980) closePanels();
    ui.pulse = { id: nid, until: Date.now() + 1500 };
    renderCanvas();
    ensureVisible(nid);
    setTimeout(function () {
      var row = document.querySelector('[data-row="' + pid + '"] .cb');
      if (row) row.focus(); else if (el.canvas) el.canvas.focus();
    }, 400);
  }
  function hintAttach() {
    var root = document.querySelector('.node-root');
    var cb = root && root.querySelector('.cb');
    if (!root || !cb) return;
    if (window.innerWidth <= 980) closePanels();
    ensureVisible('root');
    setTimeout(function () { cb.focus(); }, 380);
    ui.pulse = { id: 'root', until: Date.now() + 1200 };
    renderCanvas();
    showToast('Marca la casilla de un paper para adjuntarlo al asistente.', false, 'info');
    announce('Marca la casilla de un paper para adjuntarlo al asistente.');
  }
  function nodeInfo(n) {
    var papers = papersFor(n.filters), parentN = node(n.parentId);
    var chips = n.filters.map(function (f) { return '<span class="f-chip">' + esc(cat(f.catId).name) + ': ' + esc(f.value) + '</span>'; }).join('');
    var c = cat(n.catId);
    return '<h3>¿Cómo se obtuvo?</h3><p class="pop-note"><strong>Ruta:</strong> ' + esc(pathLabel(n)) + '</p><ol class="steps">' +
      '<li>' + esc(TI.SEARCH.source) + ' devolvió <strong>' + fmt(TI.papers.length) + ' papers</strong> para tu pregunta.</li>' +
      '<li>La IA leyó el título y el resumen de cada uno y anotó ' + (c && c.free ? 'si menciona «' + esc(c.name.toLowerCase()) + '»' : 'su ' + esc((c ? c.name : '').toLowerCase())) + '.</li>' +
      '<li>Aquí quedan los que cumplen todo:</li></ol><div class="f-chips">' + chips + '</div>' +
      (papers.length === 0 ? '<p class="pop-note">Ningún artículo de ' + (parentN && parentN.type === 'cat' ? '«' + esc(parentN.value) + '»' : 'tu búsqueda') + ' cumple esto</p>' :
        '<p class="pop-note"><strong>' + fmt(papers.length) + '</strong> de <strong>' + fmt(papersFor((parentN && parentN.filters) || []).length) + '</strong> papers de la rama anterior.</p>');
  }
  function paletteInfo() {
    return '<h3>¿Cómo se generaron?</h3><ul class="steps">' +
      '<li>La IA leyó el resumen de los <strong>' + fmt(TI.papers.length) + ' papers</strong> de tu búsqueda en ' + esc(TI.SEARCH.source) + '.</li>' +
      '<li>Los agrupó en <strong>5 tipos fijos</strong>: diseño, población, herramienta, medida y contexto.</li>' +
      '<li>Cada categoría se abre con <strong>▾</strong>: cerrada muestra su nombre y cuántos papers tienen ese dato.</li>' +
      '<li>Cada categoría muestra hasta <strong>' + TI.LIMITS.maxOptions + ' opciones</strong>, las más frecuentes, para no saturar la decisión.</li>' +
      '<li>Puedes añadir hasta <strong>' + TI.LIMITS.maxCustom + ' categorías propias</strong>; máximo ' + TI.LIMITS.maxCategories + ' en total.</li>' +
      '<li>El número de cada opción es cuántos papers la tienen. «Sin dato»: la IA no lo encontró en el resumen.</li></ul>' +
      '<p class="pop-note">Puedes arrastrar una categoría al lienzo o pulsarla para elegir la ruta. Ambas opciones producen el mismo resultado.</p>';
  }

  /* ---------- Añadir categoría ---------- */
  function setAddError(msg) {
    ui.addError = msg;
    ui.addOpen = true;
    renderPalette();
    var inp = document.getElementById('add-input');
    var form = document.querySelector('.add-form');
    if (inp) inp.focus();
    if (form) { form.classList.remove('wiggle'); void form.offsetWidth; form.classList.add('wiggle'); }
  }
  function addCategory(name) {
    name = (name || '').trim();
    ui.addDraft = name;
    if (!name) { setAddError('Escribe un nombre para la categoría.'); return false; }
    if (name.length > 40) { setAddError('El nombre no puede superar los 40 caracteres.'); return false; }
    if (allCats().length >= TI.LIMITS.maxCategories || state.customCats.length >= TI.LIMITS.maxCustom) {
      setAddError('Llegaste al límite de ' + TI.LIMITS.maxCategories + ' categorías (' + TI.LIMITS.maxCustom + ' propias). Elimina una para continuar.');
      return false;
    }
    if (allCats().some(function (c) { return c.name.toLowerCase() === name.toLowerCase(); })) {
      setAddError('Ya existe una categoría llamada «' + name + '». Prueba con otro nombre.');
      return false;
    }
    var sugg = TI.SUGGESTED_CATEGORIES.filter(function (s) { return s.name.toLowerCase() === name.toLowerCase(); })[0];
    pushUndo();
    var c = sugg ? { id: sugg.id, name: sugg.name, icon: sugg.icon, options: sugg.options.slice(), custom: true }
      : { id: nextId('c'), name: name.charAt(0).toUpperCase() + name.slice(1), icon: 'tag', options: ['Lo menciona', 'No lo menciona'], custom: true, free: true };
    state.customCats.push(c);
    ui.openCat = c.id;
    ui.catLoading[c.id] = { done: 0, total: TI.papers.length };
    ui.addOpen = false;
    ui.addError = null;
    ui.addDraft = '';
    save(); renderPalette(); renderStats(); startTicker();
    el.undo.disabled = false;
    announce('Categoría «' + c.name + '» añadida. La IA está leyendo los papers.');
    return true;
  }

  /* ---------- Arrastrar y soltar ---------- */
  var lastTarget = null;
  function targetAt(x, y) {
    var e = document.elementFromPoint(x, y);
    var t = e && e.closest && e.closest('[data-target]');
    if (!t || !el.canvas.contains(t)) return 'root';
    var id = t.getAttribute('data-node');
    return id === 'ghost' ? 'root' : id;
  }
  function highlight(id) {
    if (lastTarget === id) return;
    var prev = el.world.querySelector('.drop-hover'); if (prev) prev.classList.remove('drop-hover');
    var nt = el.world.querySelector('[data-node="' + (id === 'root' && !el.world.querySelector('.ghost') ? 'root' : id === 'root' ? 'ghost' : id) + '"]');
    if (nt) nt.classList.add('drop-hover');
    lastTarget = id;
  }
  function hideTip() { el.tooltip.hidden = true; var prev = el.world.querySelector('.drop-hover'); if (prev) prev.classList.remove('drop-hover'); lastTarget = null; }

  document.addEventListener('dragstart', function (e) {
    var src = e.target.closest && e.target.closest('[data-drag]');
    if (!src) return;
    ui.drag = JSON.parse(src.getAttribute('data-drag'));
    e.dataTransfer.effectAllowed = 'copy';
    try { e.dataTransfer.setData('text/plain', JSON.stringify(ui.drag)); } catch (err) { /* IE */ }
    el.canvas.classList.add('is-dragging');
    closePopover();
  });
  document.addEventListener('dragend', function () { ui.drag = null; el.canvas.classList.remove('is-dragging'); hideTip(); });
  el.canvas.addEventListener('dragover', function (e) {
    if (!ui.drag) return;
    e.preventDefault();
    var id = targetAt(e.clientX, e.clientY);
    var pv = dropPreview(ui.drag, id);
    e.dataTransfer.dropEffect = pv.ok ? 'copy' : 'none';
    highlight(id);
    el.tooltip.innerHTML = pv.html;
    el.tooltip.className = 'drop-tip' + (pv.ok ? '' : ' bad');
    el.tooltip.hidden = false;
    var r = el.canvas.getBoundingClientRect();
    var x = e.clientX - r.left + 16, y = e.clientY - r.top + 16;
    if (x + el.tooltip.offsetWidth > r.width - 8) x = e.clientX - r.left - el.tooltip.offsetWidth - 12;
    if (y + el.tooltip.offsetHeight > r.height - 8) y = e.clientY - r.top - el.tooltip.offsetHeight - 12;
    el.tooltip.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  });
  el.canvas.addEventListener('dragleave', function (e) { if (!el.canvas.contains(e.relatedTarget)) hideTip(); });
  el.canvas.addEventListener('drop', function (e) {
    if (!ui.drag) return;
    e.preventDefault();
    var payload = ui.drag, id = targetAt(e.clientX, e.clientY);
    ui.drag = null; el.canvas.classList.remove('is-dragging'); hideTip();
    applyDrop(payload, id);
  });

  /* ---------- Pan y zoom ---------- */
  var panning = null;
  el.world.addEventListener('pointerdown', function (e) {
    var head = e.target.closest('.a-head');
    if (!head || e.target.closest('button, a, input, textarea, select')) return;
    var article = head.closest('.node');
    if (!article) return;
    var n = node(article.getAttribute('data-node'));
    if (isMovableNode(n)) beginNodeDrag(e, head, n);
  });

  el.canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    if (e.target.closest('.node, .ghost, button, a, input, textarea, .minimap, .canvas-tools, .drop-tip, .toast')) return;
    panning = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    el.canvas.setPointerCapture(e.pointerId);
    el.canvas.classList.add('panning');
  });
  el.canvas.addEventListener('pointermove', function (e) {
    if (!panning) return;
    view.tx = panning.tx + e.clientX - panning.x; view.ty = panning.ty + e.clientY - panning.y; applyView();
  });
  el.canvas.addEventListener('pointerup', function () { panning = null; el.canvas.classList.remove('panning'); });
  el.canvas.addEventListener('wheel', function (e) {
    if (e.target.closest('.rich, .b-table-wrap') && !e.ctrlKey && !e.metaKey && e.target.closest('.rich').scrollHeight > e.target.closest('.rich').clientHeight) return;
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      var r = el.canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      var ns = Math.max(0.3, Math.min(1.6, view.s * Math.exp(-e.deltaY * 0.0015)));
      view.tx = mx - (mx - view.tx) * ns / view.s; view.ty = my - (my - view.ty) * ns / view.s; view.s = ns;
    } else { view.tx -= e.deltaX; view.ty -= e.deltaY; }
    applyView();
  }, { passive: false });

  var mmDrag = false;
  el.mm.addEventListener('pointerdown', function (e) { mmDrag = true; el.mm.setPointerCapture(e.pointerId); minimapMoveTo(e.clientX, e.clientY); });
  el.mm.addEventListener('pointermove', function (e) { if (mmDrag) minimapMoveTo(e.clientX, e.clientY); });
  el.mm.addEventListener('pointerup', function () { mmDrag = false; });

  /* ---------- Clics (delegación) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!el.pop.hidden && !e.target.closest('#popover') && !(t && /info/.test(t.getAttribute('data-act')))) closePopover();
    if (!t) return;
    var act = t.getAttribute('data-act');
    var nid = t.getAttribute('data-node'), pid = t.getAttribute('data-paper');
    switch (act) {
      case 'attach': toggleAttach(pid, nid); break;
      case 'detach': state.attachments = state.attachments.filter(function (a) { return a.paperId !== pid; }); save(); renderCanvas(); renderAssistant(); break;
      case 'save':
        pushUndo();
        if (isSaved(pid)) {
          state.saved = state.saved.filter(function (x) { return x !== pid; });
        } else {
          state.saved.push(pid);
          ui.trayOpen = true;
        }
        save(); renderLight(); break;
      case 'save-gap':
        pushUndo();
        if (state.savedGaps.indexOf(nid) >= 0) state.savedGaps = state.savedGaps.filter(function (x) { return x !== nid; }); else state.savedGaps.push(nid);
        save(); renderLight(); break;
      case 'tray-toggle':
        ui.trayOpen = !ui.trayOpen;
        renderTray();
        var trayBtn = el.palette.querySelector('.tray-toggle');
        if (trayBtn) trayBtn.focus();
        break;
      case 'show-all': var sn = node(nid); sn.showAll = !sn.showAll; save(); renderCanvas(); break;
      case 'expand': var xn = node(nid); xn.expanded = !xn.expanded; save(); renderCanvas(); if (xn.expanded) ensureVisible(nid); break;
      case 'delete': deleteNode(nid); break;
      case 'info': openPopover(t, nodeInfo(node(nid))); break;
      case 'pal-info': openPopover(t, paletteInfo()); break;
      case 'pop-close': closePopover(); break;
      case 'compare-add-paper-btn': openLinkPaperMenu(nid, t); break;
      case 'compare-do-link': linkPaperToCompare(nid, pid); break;
      case 'compare-remove-chip': removePaperFromCompare(nid, pid); break;
      case 'compare-confirm': confirmCompareUpdate(nid); break;
      case 'compare-cancel': cancelCompareUpdate(nid); break;
      case 'run': runAction(t.getAttribute('data-action')); break;
      case 'ask': ask(t.getAttribute('data-q')); break;
      case 'goto': if (window.innerWidth <= 980) closePanels(); ui.pulse = { id: nid, until: Date.now() + 1200 }; renderCanvas(); ensureVisible(nid); break;
      case 'undo': undo(); el.toast.hidden = true; break;
      case 'redo': redo(); break;
      case 'fit': fit(true); break;
      case 'layout-reset': resetNodeLayout(); break;
      case 'reset': openResetDialog(); break;
      case 'help': openHelp(); break;
      case 'search-info': openPopover(t, searchInfo()); break;
      case 'dialog-close': closeDialog(); break;
      case 'dialog-confirm':
        var confirmFn = ui.dialogConfirm;
        if (confirmFn) { closeDialog(); confirmFn(); } else closeDialog();
        break;
      case 'zoom-in': zoomBy(1.18); break;
      case 'zoom-out': zoomBy(1 / 1.18); break;
      case 'zoom-reset': zoomReset(); break;
      case 'panel-palette': setPanel('palette'); break;
      case 'panel-assistant': setPanel('assistant'); break;
      case 'close-panels': closePanels(); break;
      case 'toast-close': el.toast.hidden = true; break;
      case 'focus-paper': focusPaper(pid); break;
      case 'detach-all': state.attachments = []; save(); renderCanvas(); renderAssistant(); announce('Papers retirados del asistente.'); break;
      case 'hint-attach': hintAttach(); break;
      case 'add-confirm': confirmAdd(); break;
      case 'add-open': ui.addOpen = true; renderPalette(); break;
      case 'add-cancel': ui.addOpen = false; renderPalette(); break;
      case 'add-sugg': addCategory(t.getAttribute('data-name')); break;
      case 'copy':
        var txt = t.getAttribute('data-text');
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { showToast('Cita copiada', false); }, function () { showToast('No se pudo copiar', false); });
        break;
      case 'cat-toggle':
        var cid = t.getAttribute('data-cat');
        ui.openCat = (ui.openCat === cid) ? null : cid;
        renderPalette();
        var opened = el.palette.querySelector('.cat.is-open');
        if (opened) opened.scrollIntoView({ block: 'nearest' });
        break;
      case 'tile':
        if (t.classList.contains('tile') || t.classList.contains('opt')) {
          var payload = null;
          try { payload = JSON.parse(t.getAttribute('data-drag')); } catch (err) { payload = null; }
          if (!payload) break;
          if (ui.catLoading[payload.catId]) { showToast('La IA todavía está leyendo los papers. Espera un momento.', false, 'info'); break; }
          openAddMenu(payload, t);
        }
        break;
      case 'noop': e.preventDefault(); break;
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'add-form') { e.preventDefault(); addCategory(document.getElementById('add-input').value); }
    if (e.target.id === 'as-form') { e.preventDefault(); ask(el.input.value); el.input.value = ''; }
  });
  el.input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(el.input.value); el.input.value = ''; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') { trapFocus(e); return; }
    if (e.key === 'Escape') {
      if (!el.dialog.hidden) { closeDialog(); return; }
      if (!el.pop.hidden) { closePopover(); return; }
      if (anyPanelOpen()) { closePanels(); return; }
      if (ui.addOpen) { ui.addOpen = false; ui.addError = null; renderPalette(); }
      return;
    }
    var active = document.activeElement || document.body;
    var typing = /INPUT|TEXTAREA|SELECT/.test(active.tagName) || active.isContentEditable;
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!el.dialog.hidden || !el.pop.hidden) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(1.18); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(1 / 1.18); }
    else if (e.key === '0') { e.preventDefault(); zoomReset(); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); fit(true); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'add-input') {
      ui.addDraft = e.target.value;
      if (ui.addError) {
        ui.addError = null;
        e.target.classList.remove('is-invalid');
        e.target.setAttribute('aria-invalid', 'false');
        var msg = document.getElementById('add-msg');
        if (msg) msg.hidden = true;
      }
      return;
    }
    if (e.target.id === 'lmp-filter') {
      var q = normalizeText(e.target.value.trim());
      var items = el.pop.querySelectorAll('.lmp-item');
      var shown = 0;
      Array.prototype.forEach.call(items, function (it) {
        var match = !q || normalizeText(it.getAttribute('data-search') || '').indexOf(q) >= 0;
        it.hidden = !match;
        if (match) shown++;
      });
      var empty = document.getElementById('lmp-empty');
      if (empty) empty.hidden = shown > 0;
    }
  });
  window.addEventListener('resize', function () {
    applyView();
    if (window.innerWidth > 980 && anyPanelOpen()) { document.body.classList.remove('pal-open', 'as-open'); syncPanelButtons(); syncScrim(); }
  });
  if (el.scrim) el.scrim.addEventListener('click', function () {
    if (!el.dialog.hidden) closeDialog();
    else if (!el.pop.hidden) closePopover();
    else closePanels();
  });

  /* ---------- Inicio ---------- */
  renderAll();
  fit(false);
  // API de prueba (no se usa en la interfaz)
  window.TI.app = {
    state: function () { return state; },
    view: function () { return { tx: view.tx, ty: view.ty, s: view.s }; },
    drop: applyDrop, run: runAction, ask: ask, attach: toggleAttach, fit: fit, addCategory: addCategory
  };
})();
