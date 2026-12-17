/* Tesis IA · Espacio de investigación por nodos (v3)
   Una sola vista: pregunta → exploración recomendada → papers → criterios → comparación → siguiente pregunta. */
(function () {
  'use strict';
  var esc = TI.esc, icon = TI.icon;
  var STORE_KEY = 'tesis-ia-exploracion-v3';
  var $ = function (s) { return document.querySelector(s); };
  var el = {
    canvas: $('#canvas'), wrap: $('#world-wrap'), world: $('#world'), edges: $('#edges'), labels: $('#edge-labels'),
    start: $('#start-screen'), startForm: $('#start-form'), startInput: $('#start-input'), startError: $('#start-error'),
    headerQ: $('#header-question'), stats: $('#stats'), compareBar: $('#compare-bar'),
    compareBarText: $('#compare-bar-text'), dialog: $('#dialog'), scrim: $('#scrim'), toast: $('#toast'),
    zoomPct: $('#zoom-pct'), undoFab: $('#undo-fab')
  };
  var view = { tx: 30, ty: 30, s: 0.82 };
  var ui = { nodeSizes: {}, drag: null, pan: null, lastCreated: null, fitNext: false };
  var history = [], redoStack = [];
  var defaultState = function () { return { started: false, question: '', seedId: null, nodes: [], positions: {}, seq: 1 }; };
  var state = load() || defaultState();
  var pos = {};

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object' || !Array.isArray(s.nodes)) return null;
      s.positions = s.positions || {};
      return s;
    } catch (e) { return null; }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }
  function pushHistory() {
    history.push(JSON.stringify(state));
    if (history.length > 30) history.shift();
    redoStack = [];
  }
  function restore(snapshot) { state = JSON.parse(snapshot); ui.fitNext = false; renderAll(); applyView(); }
  function nextId(prefix) { state.seq += 1; return (prefix || 'n') + state.seq; }
  function node(id) { return state.nodes.filter(function (n) { return n.id === id; })[0] || null; }
  function paper(id) { return TI.paperById[id] || null; }
  function announce(msg) { var a = $('#announcer'); if (a) a.textContent = msg; }
  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg; el.toast.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.toast.hidden = true; }, 3200);
  }

  /* ---------- Lenguaje natural tolerante a errores leves ---------- */
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
    }
    return d[m][n];
  }
  function fuzzyWord(word, stem) {
    if (!word || !stem) return false;
    if (word === stem || word.indexOf(stem) === 0) return true;
    if (stem.length >= 5 && Math.abs(word.length - stem.length) <= 2) {
      return lev(word, stem) <= (stem.length >= 7 ? 2 : 1);
    }
    return false;
  }
  function matchIntent(text, intents) {
    var t = norm(text), words = t.split(' ').filter(Boolean);
    for (var i = 0; i < intents.length; i++) {
      var intent = intents[i];
      for (var k = 0; k < intent.kw.length; k++) {
        var kw = norm(intent.kw[k]);
        if (kw.indexOf(' ') >= 0) { if (t.indexOf(kw) >= 0) return intent; continue; }
        if (kw.length <= 2) { if (words.indexOf(kw) >= 0) return intent; continue; }
        for (var w = 0; w < words.length; w++) if (fuzzyWord(words[w], kw)) return intent;
      }
    }
    return null;
  }

  /* ---------- Datos y ranking ---------- */
  var ATTR_LABELS = { diseno: 'diseño', poblacion: 'población', herramienta: 'herramienta', medida: 'medida', contexto: 'contexto', area: 'área', tarea: 'tarea' };
  function attrVal(p, key) {
    if (!p) return null;
    if (key === 'medida') return p.instrument || (p.attrs && p.attrs.medida) || null;
    if (key === 'muestra') return p.n ? 'n = ' + p.n : null;
    if (key === 'hallazgo') return p.finding || null;
    if (key === 'citas') return String(p.citas || 0);
    if (key === 'anio') return String(p.year || '');
    return p.attrs ? p.attrs[key] : null;
  }
  function paperBlob(p) {
    return norm([p.title, p.description, p.finding, p.findingLong, p.instrument, p.quote, (p.concepts || []).join(' '), Object.keys(p.attrs || {}).map(function (k) { return p.attrs[k]; }).join(' ')].join(' '));
  }
  function queryTerms(q) {
    var stop = { 'como': 1, 'que': 1, 'los': 1, 'las': 1, 'del': 1, 'una': 1, 'uno': 1, 'para': 1, 'por': 1, 'con': 1, 'sobre': 1, 'afecta': 1, 'uso': 1, 'cual': 1, 'cuales': 1, 'estudiantes': 1 };
    return norm(q).split(' ').filter(function (w) { return w.length > 3 && !stop[w]; }).slice(0, 8);
  }
  function compareWithSeed(p, seed) {
    var matches = [], diffs = [];
    Object.keys(ATTR_LABELS).forEach(function (k) {
      var a = attrVal(p, k), b = attrVal(seed, k);
      if (a && b && norm(a) === norm(b)) matches.push(ATTR_LABELS[k]);
      else if (a && b && norm(a) !== norm(b)) diffs.push(ATTR_LABELS[k]);
    });
    return { matches: matches, diffs: diffs, score: matches.length * 3 + Math.min(1.5, (p.citas || 0) / 100) };
  }
  function rankedItems(seedId, question) {
    var seed = seedId ? paper(seedId) : null;
    var terms = queryTerms(question);
    var pool = TI.papers.filter(function (p) { return !seed || p.id !== seed.id; });
    var scored = pool.map(function (p) {
      if (seed) {
        var c = compareWithSeed(p, seed);
        c.paper = p; c.v = c.score;
        return c;
      }
      var blob = paperBlob(p), hits = terms.filter(function (t) { return blob.indexOf(t) >= 0; });
      var score = hits.length * 2 + Math.min(1.2, (p.citas || 0) / 120) + (p.year >= 2024 ? 0.2 : 0);
      return { paper: p, hits: hits, matches: hits, diffs: [], score: score, v: score };
    }).sort(function (a, b) { return b.v - a.v || (b.paper.citas || 0) - (a.paper.citas || 0); });
    var prev = null;
    return scored.map(function (it, idx) {
      var p = it.paper, reason;
      if (seed) {
        var m = it.matches, d = it.diffs;
        reason = 'Coincide con ' + seed.short + ' en ' + (m.length ? m.join(', ') : 'el tema general') + '.';
        if (d.length) reason += ' Difiere en ' + d.slice(0, 2).join(', ') + '.';
        if (idx === 0) reason = 'Mayor prioridad: ' + reason;
        else {
          var why = (prev.matches.length > m.length) ? 'comparte menos criterios con el paper base' : 'tiene menos citas o años de diferencia';
          reason = reason + ' Queda después de ' + prev.paper.short + ' porque ' + why + '.';
        }
      } else {
        var hitText = it.hits.length ? it.hits.slice(0, 3).join(', ') : 'el tema de IA y pensamiento crítico';
        reason = (idx === 0 ? 'Mayor prioridad: ' : '') + 'se relaciona con tu pregunta por ' + hitText + '.';
        if (idx > 0) reason += ' Queda después de ' + prev.paper.short + ' por menor afinidad temática o menos citas.';
      }
      prev = it;
      return { paperId: p.id, reason: reason };
    });
  }

  function reasonItemsByIds(ids, seedId, question) {
    var seed = seedId ? paper(seedId) : null;
    var terms = queryTerms(question || '');
    var prev = null;
    return ids.map(function (pid, idx) {
      var p = paper(pid); if (!p) return null;
      var reason;
      if (seed) {
        var c = compareWithSeed(p, seed);
        reason = 'Coincide con ' + seed.short + ' en ' + (c.matches.length ? c.matches.join(', ') : 'el tema general') + '.';
        if (c.diffs.length) reason += ' Difiere en ' + c.diffs.slice(0, 2).join(', ') + '.';
        if (idx === 0) reason = 'Mayor prioridad: ' + reason;
        else {
          var prevC = compareWithSeed(prev, seed);
          var why = prevC.matches.length > c.matches.length ? 'comparte menos criterios con el paper base' : 'tiene menos citas o años de diferencia';
          reason += ' Queda después de ' + prev.short + ' porque ' + why + '.';
        }
      } else {
        var blob = paperBlob(p), hits = terms.filter(function (term) { return blob.indexOf(term) >= 0; });
        reason = (idx === 0 ? 'Mayor prioridad: ' : '') + 'se relaciona con tu pregunta por ' + (hits.length ? hits.slice(0, 3).join(', ') : 'el tema de IA y pensamiento crítico') + '.';
        if (idx > 0) reason += ' Queda después de ' + prev.short + ' por menor afinidad temática o menos citas.';
      }
      prev = p;
      return { paperId: pid, reason: reason };
    }).filter(Boolean);
  }

  /* ---------- Creación de nodos ---------- */
  function addNode(o) {
    var n = Object.assign({ id: nextId(o.idPrefix || 'n'), notes: [], qa: [] }, o);
    state.nodes.push(n);
    return n;
  }
  function startResearch(question, seedId) {
    state = defaultState();
    state.started = true;
    state.question = question.trim();
    state.seedId = seedId || null;
    state.seq = 1;
    var root = addNode({ id: 'root', idPrefix: 'root', type: 'root', question: state.question, seedId: state.seedId, parentId: null });
    var items = rankedItems(state.seedId, state.question).slice(0, 4);
    addNode({ type: 'explore', parentId: root.id, seedId: state.seedId, question: state.question, mode: 'initial', items: items, status: '' });
    history = []; redoStack = [];
    save(); ui.fitNext = true; renderAll(); applyView();
    announce('Exploración iniciada.');
  }
  function createExploration(parentId, seedId, question, prefix) {
    var items = rankedItems(seedId, question).slice(0, 4);
    var n = addNode({ type: 'explore', parentId: parentId, seedId: seedId || null, question: question || '', mode: 'child', items: items, status: '' });
    return n;
  }
  function paperNodeFor(paperId, parentId) {
    var existing = state.nodes.filter(function (n) { return n.type === 'paper' && n.paperId === paperId; })[0];
    if (existing) return existing;
    return addNode({ type: 'paper', parentId: parentId, paperId: paperId, selected: false, saved: false });
  }
  function parentsOf(n) {
    if (Array.isArray(n.parentIds) && n.parentIds.length) return n.parentIds.slice();
    return n.parentId ? [n.parentId] : [];
  }
  function isHiddenByClosed(n) {
    var memo = {};
    function visible(x) {
      if (memo[x.id] !== undefined) return memo[x.id];
      if (x.id === 'root') { memo[x.id] = true; return true; }
      var ps = parentsOf(x);
      if (!ps.length) { memo[x.id] = true; return true; }
      var ok = ps.some(function (pid) {
        var p = node(pid);
        return p ? (!p.closed && visible(p)) : false;
      });
      memo[x.id] = ok;
      return ok;
    }
    return !visible(n);
  }
  function visibleNodes() { return state.nodes.filter(function (n) { return !isHiddenByClosed(n); }); }
  function selectedPaperNodes() { return visibleNodes().filter(function (n) { return n.type === 'paper' && n.selected; }); }
  function descendantCount(id) {
    var target = node(id);
    if (!target) return 0;
    var was = target.closed;
    target.closed = false;
    var before = {};
    visibleNodes().forEach(function (n) { before[n.id] = true; });
    target.closed = true;
    var after = {};
    visibleNodes().forEach(function (n) { after[n.id] = true; });
    target.closed = was;
    return Object.keys(before).filter(function (nid) { return nid !== id && !after[nid]; }).length;
  }
  function ensureNotes(n) { if (!Array.isArray(n.notes)) n.notes = []; return n.notes; }

  /* ---------- Prompts internos ---------- */
  var PAPER_INTENTS = [
    { id: 'citar', kw: ['citar', 'cit', 'apa', 'referencia'] },
    { id: 'metodo', kw: ['metodo', 'metod', 'diseno', 'muestra', 'analisis', 'procedim'] },
    { id: 'resultados', kw: ['resultado', 'result', 'hallazgo', 'grafico', 'grafic', 'encontro'] },
    { id: 'limitaciones', kw: ['limitacion', 'limit', 'debilidad', 'critica', 'alance'] },
    { id: 'conceptos', kw: ['concepto', 'concept', 'mapa'] },
    { id: 'terminos', kw: ['termino', 'termin', 'glosario', 'instrumento'] },
    { id: 'evidencia', kw: ['evidencia', 'eviden', 'fuente', 'respaldo', 'cita'] },
    { id: 'sirve', kw: ['sirve', 'servir', 'tesis', 'util', 'relevante'] },
    { id: 'falta', kw: ['falta', 'falt', 'vacio', 'vaci', 'investigar', 'futuro'] },
    { id: 'resumen', kw: ['resumen', 'resum', 'idea', 'principal', 'trata'] }
  ];
  function askPaper(n, text) {
    var p = paper(n.paperId); if (!p) return;
    var intent = matchIntent(text, PAPER_INTENTS), ans, key = intent ? intent.id : null;
    if (!intent) ans = TI.answers.question(text, [p]);
    else if (intent.id === 'evidencia') {
      ans = { title: 'Evidencia y fuente', icon: 'quote', preview: p.quote, source: p.short + ' · ' + p.authors + ' (' + p.year + ')', blocks: [
        { t: 'quote', text: p.quote, where: p.short },
        { t: 'p', text: '**Fuente:** ' + p.authors + ' (' + p.year + '). ' + p.title + '. *' + p.vol + '*(' + p.pages + ').' },
        { t: 'p', text: '**Dato estadístico:** ' + (p.stat || []).join(' — ') }
      ] };
    } else if (['resumen', 'metodo', 'resultados', 'limitaciones', 'conceptos', 'terminos', 'citar'].indexOf(intent.id) >= 0) {
      ans = TI.answers.make(intent.id, [p.id]);
    } else if (intent.id === 'sirve') ans = TI.answers.question('¿Me sirve para mi tesis?', [p]);
    else ans = TI.answers.question('¿Qué falta investigar?', [p]);
    n.qa = n.qa || [];
    n.qa.push({ q: text, key: key || 'consulta', ans: ans });
    n.qa = n.qa.slice(-4);
  }
  var EXPLORE_INTENTS = [
    { id: 'contradice', kw: ['contradice', 'contradiga', 'contrad', 'opuesto', 'opuest', 'difiere', 'difier'] },
    { id: 'otro-metodo', kw: ['otro metodo', 'otro diseno', 'otro diseño'] },
    { id: 'recientes', kw: ['reciente', 'recientes', 'nuevo', 'nuevos', 'actual', 'actuales', 'ultimo', 'ultimos'] },
    { id: 'citados', kw: ['citado', 'citados', 'influyente', 'referente', 'mas citado', 'mas citados'] },
    { id: 'muestra', kw: ['muestra grande', 'muestra amplia', 'muestra', 'participantes'] },
    { id: 'mas', kw: ['mas como este', 'mas', 'similar', 'parecido', 'parecid', 'como este', 'relacionado'] },
    { id: 'metodo', kw: ['metodo', 'metod', 'experimento', 'experimental', 'encuesta', 'longitudinal', 'cualitativo', 'revision sistematica'] },
    { id: 'poblacion', kw: ['poblacion', 'poblac', 'docente', 'docentes', 'secundaria', 'universitario', 'universitarios'] }
  ];
  function anchorPaperFor(n) {
    var papersNodes = state.nodes.filter(function (x) { return x.type === 'paper'; });
    if (papersNodes.length) return paper(papersNodes[papersNodes.length - 1].paperId);
    var items = n.items || [];
    if (items.length) return paper(items[0].paperId);
    return TI.papers[0] || null;
  }
  function detectLocation(text, anchor) {
    var t = norm(text), tc = t.replace(/\s+/g, '');
    var type = null, value = null;
    if (/\b(mismo|misma|del mismo|de la misma)\s+(pais|nacion)\b/.test(t) || /\bpais\b/.test(t)) {
      type = 'pais'; value = anchor ? anchor.pais : null;
    }
    if (/\b(mismo|misma|del mismo|de la misma)\s+(region|contexto|zona)\b/.test(t) || /\bregion\b/.test(t) || /\bcontexto\b/.test(t)) {
      type = 'contexto'; value = anchor ? anchor.attrs.contexto : null;
    }
    var aliases = [
      ['estadosunidos', 'pais', 'EE.UU.'], ['eeuu', 'pais', 'EE.UU.'], ['usa', 'pais', 'EE.UU.'],
      ['coreadelsur', 'pais', 'Corea del Sur'], ['corea', 'pais', 'Corea del Sur'],
      ['latinoamerica', 'contexto', 'Latinoamérica'], ['americalatina', 'contexto', 'Latinoamérica'],
      ['mexico', 'pais', 'México'], ['peru', 'pais', 'Perú'], ['china', 'pais', 'China'],
      ['japon', 'pais', 'Japón'], ['bulgaria', 'pais', 'Bulgaria'], ['italia', 'pais', 'Italia'],
      ['espana', 'pais', 'España'], ['europa', 'contexto', 'Europa'], ['asia', 'contexto', 'Asia']
    ];
    aliases.sort(function (a, b) { return b[0].length - a[0].length; });
    for (var i = 0; i < aliases.length; i++) {
      if (tc.indexOf(aliases[i][0]) >= 0) { type = aliases[i][1]; value = aliases[i][2]; break; }
    }
    if (type === 'pais' && !value && anchor && anchor.attrs && anchor.attrs.contexto) { type = 'contexto'; value = anchor.attrs.contexto; }
    if (type && value) return { type: type, value: value, anchor: anchor };
    return null;
  }
  function matchSummary(p, other) {
    if (!other || other.id === p.id) return '';
    var c = compareWithSeed(p, other);
    var bits = [];
    if (c.matches.length) bits.push('coincide en ' + c.matches.slice(0, 2).join(' y '));
    if (p.pais && other.pais && norm(p.pais) === norm(other.pais) && c.matches.indexOf('contexto') < 0) bits.push('comparte país (' + p.pais + ')');
    return bits.join('; ');
  }
  function promptReason(p, prev, intent, loc, anchor, seedId, question) {
    var id = intent ? intent.id : '';
    var summary = matchSummary(p, anchor);
    if (id === 'ubicacion' && loc) {
      if (loc.type === 'pais') {
        var sameP = norm(p.pais) === norm(loc.value);
        var r = 'Es de ' + (p.pais || 'un país no indicado') + (p.attrs.contexto ? ' (' + p.attrs.contexto + ')' : '') + '.';
        if (sameP) {
          if (loc.anchor && loc.anchor.id !== p.id) r += ' Coincide con ' + loc.anchor.short + ' en el país (' + loc.value + ').';
          else r += ' Coincide con el país que pediste.';
          if (summary) r += ' Además ' + summary + '.';
        } else if (loc.anchor && p.attrs.contexto && anchor && p.attrs.contexto === anchor.attrs.contexto) {
          r += ' No hay más papers de ' + loc.value + ' disponibles; comparte región (' + p.attrs.contexto + ') con ' + loc.anchor.short + '.';
        } else r += ' No coincide con el país solicitado (' + loc.value + '), pero queda como complemento.';
        r += ' Hallazgo: ' + (p.finding || 'sin dato') + '.';
        return r;
      }
      var sameC = norm(p.attrs.contexto) === norm(loc.value);
      var r2 = 'Pertenece a la región ' + (p.attrs.contexto || 'no indicada') + (p.pais ? ' (' + p.pais + ')' : '') + '.';
      if (sameC) {
        if (loc.anchor && loc.anchor.id !== p.id) r2 += ' Coincide con ' + loc.anchor.short + ' en la región (' + loc.value + ').';
        else r2 += ' Coincide con la región que pediste.';
        if (summary) r2 += ' Además ' + summary + '.';
      } else r2 += ' No coincide con la región solicitada (' + loc.value + '), pero queda como complemento.';
      r2 += ' Hallazgo: ' + (p.finding || 'sin dato') + '.';
      return r2;
    }
    if (id === 'contradice') {
      var r3 = 'Su hallazgo es «' + (p.finding || 'sin dato') + '».';
      if (anchor && anchor.id !== p.id && p.dir && anchor.dir && norm(p.dir) !== norm(anchor.dir)) r3 += ' Difiere de ' + anchor.short + ' («' + anchor.finding + '»).';
      else if (anchor && anchor.id !== p.id) r3 += ' Se prioriza para contrastar matices frente a ' + anchor.short + '.';
      else r3 += ' Se prioriza por aportar un resultado opuesto o mixto.';
      return r3;
    }
    if (id === 'otro-metodo' || id === 'metodo') {
      var r4 = 'Usa ' + (p.attrs.diseno || 'un diseño no indicado');
      if (anchor && anchor.id !== p.id && p.attrs.diseno && anchor.attrs.diseno && norm(p.attrs.diseno) !== norm(anchor.attrs.diseno)) r4 += ', distinto al método de ' + anchor.short + ' (' + anchor.attrs.diseno + ')';
      r4 += '.';
      if (id === 'metodo') r4 += ' Coincide con el método que pediste' + (p.attrs.poblacion ? ' y trabaja con ' + p.attrs.poblacion.toLowerCase() : '') + '.';
      if (summary) r4 += ' Además ' + summary + '.';
      return r4;
    }
    if (id === 'poblacion') {
      var r5 = 'Trabaja con ' + (p.attrs.poblacion || 'población no indicada') + (p.pais ? ' en ' + p.pais : '') + '.';
      if (anchor && anchor.id !== p.id && p.attrs.poblacion && norm(p.attrs.poblacion) === norm(anchor.attrs.poblacion)) r5 += ' Coincide con la población de ' + anchor.short + '.';
      else r5 += ' Coincide con la población que pediste.';
      if (summary) r5 += ' Además ' + summary + '.';
      return r5;
    }
    if (id === 'recientes') {
      var r6 = 'Es de ' + p.year + ', uno de los estudios más recientes de la selección.';
      if (summary) r6 += ' ' + capFirst(summary) + '.';
      return r6;
    }
    if (id === 'citados') {
      var r7 = 'Tiene ' + p.citas + ' citas, una de las referencias más citadas del conjunto.';
      if (summary) r7 += ' ' + capFirst(summary) + '.';
      return r7;
    }
    if (id === 'muestra') {
      var r8 = 'Tiene una muestra amplia (n = ' + p.n + ')' + (p.pais ? ' en ' + p.pais : '') + '.';
      if (summary) r8 += ' ' + capFirst(summary) + '.';
      return r8;
    }
    if (id === 'mas') {
      var r9 = 'Se relaciona con ' + (anchor && anchor.id !== p.id ? anchor.short : 'tu pregunta');
      if (summary) r9 += ': ' + summary;
      else r9 += ' por el tema central de la búsqueda';
      return r9 + '.';
    }
    if (summary) return capFirst(summary) + '.';
    if (idxFallback(question)) return 'Se relaciona con tu pregunta por el tema central de la búsqueda.';
    return 'Se relaciona con tu pregunta por el tema central de la búsqueda.';
  }
  function idxFallback(q) { return queryTerms(q || '').length > 0; }
  function capFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function describePromptItems(chosen, seedId, question, intent, text, anchor, loc) {
    var prev = null;
    return chosen.map(function (it) {
      var p = paper(it.paperId); if (!p) return null;
      var reason = promptReason(p, prev, intent, loc, anchor, seedId, question);
      prev = p;
      return { paperId: p.id, reason: reason };
    }).filter(Boolean);
  }
  function askExplore(n, text) {
    var t = norm(text), seed = n.seedId ? paper(n.seedId) : null;
    var question = n.question || state.question;
    var ordered = rankedItems(n.seedId, question).slice();
    var anchor = anchorPaperFor(n);
    var basePaper = seed || anchor;
    var loc = detectLocation(text, anchor);
    var intent = loc ? { id: 'ubicacion' } : matchIntent(text, EXPLORE_INTENTS);
    var msg = '';
    if (intent && intent.id === 'ubicacion') {
      if (loc) {
        ordered.sort(function (a, b) {
          var pa = paper(a.paperId), pb = paper(b.paperId);
          function locScore(p) {
            var va = loc.type === 'pais' ? p.pais : p.attrs.contexto;
            var s = va && norm(va) === norm(loc.value) ? 3 : 0;
            if (loc.type === 'pais' && loc.anchor && p.attrs.contexto && p.attrs.contexto === loc.anchor.attrs.contexto) s += 2;
            return s;
          }
          return locScore(pb) - locScore(pa);
        });
        msg = loc.type === 'pais' ? 'Nuevas recomendaciones de ' + loc.value + '.' : 'Nuevas recomendaciones de la región ' + loc.value + '.';
      } else msg = 'Nuevas recomendaciones según la ubicación.';
    } else if (intent && intent.id === 'contradice') {
      var dir = basePaper && basePaper.dir;
      ordered.sort(function (a, b) {
        var pa = paper(a.paperId), pb = paper(b.paperId);
        var sa = (!dir || pa.dir !== dir) ? 3 : 0, sb = (!dir || pb.dir !== dir) ? 3 : 0;
        return sb - sa;
      });
      msg = 'Nuevas recomendaciones: papers que contradicen o difieren de la referencia.';
    } else if (intent && intent.id === 'otro-metodo') {
      var baseDesign = basePaper && basePaper.attrs ? basePaper.attrs.diseno : null;
      var filtered = ordered.filter(function (it) { return !baseDesign || paper(it.paperId).attrs.diseno !== baseDesign; });
      if (filtered.length) ordered = filtered.concat(ordered.filter(function (it) { return filtered.indexOf(it) < 0; }));
      msg = 'Nuevas recomendaciones con otro método' + (baseDesign ? ' distinto a ' + baseDesign : '') + '.';
    } else if (intent && (intent.id === 'metodo' || intent.id === 'poblacion')) {
      var filteredBy = ordered.filter(function (it) {
        var p = paper(it.paperId), blob = norm([p.attrs.diseno, p.attrs.poblacion, p.instrument, p.attrs.herramienta].join(' '));
        return t.split(' ').some(function (w) { return w.length > 3 && blob.indexOf(w) >= 0; });
      });
      if (filteredBy.length) ordered = filteredBy.concat(ordered.filter(function (it) { return filteredBy.indexOf(it) < 0; }));
      msg = intent.id === 'metodo' ? 'Nuevas recomendaciones según el método mencionado.' : 'Nuevas recomendaciones según la población mencionada.';
    } else if (intent && intent.id === 'recientes') {
      ordered.sort(function (a, b) { var pa = paper(a.paperId), pb = paper(b.paperId); return (pb.year || 0) - (pa.year || 0) || (pb.citas || 0) - (pa.citas || 0); });
      msg = 'Nuevas recomendaciones: los estudios más recientes primero.';
    } else if (intent && intent.id === 'citados') {
      ordered.sort(function (a, b) { var pa = paper(a.paperId), pb = paper(b.paperId); return (pb.citas || 0) - (pa.citas || 0); });
      msg = 'Nuevas recomendaciones: las referencias más citadas primero.';
    } else if (intent && intent.id === 'muestra') {
      ordered.sort(function (a, b) { var pa = paper(a.paperId), pb = paper(b.paperId); return (pb.n || 0) - (pa.n || 0); });
      msg = 'Nuevas recomendaciones: las muestras más amplias primero.';
    } else if (intent && intent.id === 'mas') {
      msg = 'Nuevas recomendaciones relacionadas con tu pregunta.';
    } else {
      var terms = queryTerms(text);
      if (terms.length) {
        ordered.sort(function (a, b) {
          var ba = paperBlob(paper(a.paperId)), bb = paperBlob(paper(b.paperId));
          var sa = terms.filter(function (x) { return ba.indexOf(x) >= 0; }).length;
          var sb = terms.filter(function (x) { return bb.indexOf(x) >= 0; }).length;
          return sb - sa;
        });
        msg = 'Nuevas recomendaciones según tu búsqueda.';
      } else msg = 'Nuevas recomendaciones relacionadas.';
    }
    var included = state.nodes.filter(function (x) { return x.type === 'paper'; }).map(function (x) { return x.paperId; });
    var prevIds = (n.items || []).map(function (x) { return x.paperId; });
    function take(exclude) {
      return ordered.filter(function (it) { return included.indexOf(it.paperId) < 0 && exclude.indexOf(it.paperId) < 0; });
    }
    var chosen = take(prevIds).slice(0, 4);
    if (chosen.length < 4) {
      var chosenIds = chosen.map(function (x) { return x.paperId; });
      chosen = chosen.concat(take(prevIds.concat(chosenIds)).slice(0, 4 - chosen.length));
    }
    if (chosen.length < 4) {
      var chosenIds2 = chosen.map(function (x) { return x.paperId; });
      chosen = chosen.concat(ordered.filter(function (it) { return included.indexOf(it.paperId) < 0 && chosenIds2.indexOf(it.paperId) < 0; }).slice(0, 4 - chosen.length));
    }
    n.items = describePromptItems(chosen, n.seedId, question, intent, text, anchor, loc);
    if (intent && intent.id === 'ubicacion' && loc && n.items.length) {
      var hasMatch = n.items.some(function (it) {
        var pp = paper(it.paperId);
        if (!pp) return false;
        return loc.type === 'pais' ? norm(pp.pais) === norm(loc.value) : norm(pp.attrs.contexto) === norm(loc.value);
      });
      if (!hasMatch) {
        msg = loc.type === 'pais'
          ? 'No hay más papers de ' + loc.value + ' disponibles; se muestran opciones de la misma región o complementarias.'
          : 'No hay más papers de la región ' + loc.value + ' disponibles; se muestran opciones complementarias.';
      }
    }
    n.status = msg;
  }
  var COMPARE_INTENTS = [
    { id: 'diferencias', kw: ['diferencia', 'difieren', 'difier', 'contraste'] },
    { id: 'coincidencias', kw: ['coincidencia', 'coinciden', 'igual', 'comun'] },
    { id: 'vacios', kw: ['vacio', 'vaci', 'falta', 'falt', 'investigar'] },
    { id: 'medida', kw: ['mide', 'instrumento', 'prueba'] },
    { id: 'fuente', kw: ['fuente', 'evidencia', 'eviden', 'verificar', 'cita'] }
  ];
  function askCompare(n, text) {
    var papers = n.paperIds.map(paper).filter(Boolean), intent = matchIntent(text, COMPARE_INTENTS), ans;
    if (!intent) ans = TI.answers.question(text, papers);
    else if (intent.id === 'diferencias') ans = TI.answers.question('¿Por qué difieren?', papers);
    else if (intent.id === 'vacios') ans = TI.answers.question('¿Qué falta investigar?', papers);
    else if (intent.id === 'medida') ans = TI.answers.question('¿Qué mide cada prueba?', papers);
    else if (intent.id === 'fuente') {
      ans = { title: 'Fuentes conservadas', icon: 'quote', preview: papers.map(function (p) { return p.short; }).join(' · '),
        source: 'Metadatos y citas de los papers comparados',
        blocks: papers.map(function (p) { return { t: 'quote', text: p.quote, where: p.short + ' · ' + p.authors + ' (' + p.year + ')' }; }) };
    } else {
      var groups = {};
      papers.forEach(function (p) { Object.keys(ATTR_LABELS).forEach(function (k) { var v = attrVal(p, k); if (v) { groups[k] = groups[k] || {}; groups[k][v] = (groups[k][v] || []).concat(p.short); } }); });
      var items = [];
      Object.keys(groups).forEach(function (k) {
        Object.keys(groups[k]).forEach(function (v) { if (groups[k][v].length > 1) items.push(ATTR_LABELS[k] + ' «' + v + '»: ' + groups[k][v].join(', ') + '.'); });
      });
      ans = { title: 'Coincidencias', icon: 'check', preview: items[0] || 'No hay coincidencias fuertes.', source: 'Atributos de los papers comparados', blocks: [{ t: 'list', items: items.length ? items : ['No se encontraron coincidencias claras en los atributos comparados.'] }] };
    }
    n.qa = n.qa || [];
    n.qa.push({ q: text, key: intent ? intent.id : 'consulta', ans: ans });
    n.qa = n.qa.slice(-3);
  }

  function renderAnswer(ans) {
    if (!ans) return '';
    var html = '<div class="rich">' + TI.renderBlocks(ans.blocks || []) + '</div>';
    if (ans.source) html += '<p class="rw-hint">Fuente: ' + esc(ans.source) + '</p>';
    return html;
  }

  /* ---------- Helpers de render ---------- */
  function branchStatusHTML(n) {
    if (!n.closed) return '';
    var hidden = descendantCount(n.id);
    return '<div class="branch-status"><span>' + (hidden ? hidden + (hidden === 1 ? ' nodo oculto en ramas hijas' : ' nodos ocultos en ramas hijas') : 'Ramas hijas cerradas') + '</span>' +
      '<button type="button" class="rw-btn" data-act="open-node" data-node="' + n.id + '">Mostrar</button></div>';
  }
  function endZone(n) { return branchStatusHTML(n) + noteZone(n); }
  function noteZone(n) {
    var notes = ensureNotes(n);
    var expanded = notes.filter(function (x) { return !x.collapsed; });
    var hidden = notes.filter(function (x) { return x.collapsed; });
    if (!notes.length && !n._showNoteAdd) {
      return '<div class="notes-zone"><button type="button" class="note-badge" data-act="note-open-add" data-node="' + n.id + '">' + icon('pen', 13) + ' Añadir nota</button>' + (n._showNoteAdd ? '' : '') + '</div>';
    }
    var html = '<div class="notes-zone">';
    hidden.forEach(function (note) {
      html += '<button type="button" class="note-badge" data-act="note-toggle" data-node="' + n.id + '" data-note="' + note.id + '" title="Nota oculta; pulsa para mostrar">' + icon('pen', 13) + ' Nota oculta · mostrar</button>';
    });
    expanded.forEach(function (note) {
      html += '<div class="note-card"><div class="note-head"><span>Nota</span><div class="note-actions">' +
        '<button type="button" class="rw-btn" data-act="note-toggle" data-node="' + n.id + '" data-note="' + note.id + '">Ocultar</button>' +
        '<button type="button" class="rw-btn" data-act="note-delete" data-node="' + n.id + '" data-note="' + note.id + '">Eliminar</button></div></div>' +
        '<p>' + esc(note.text) + '</p></div>';
    });
    if (n._showNoteAdd) {
      html += '<form class="note-add" data-form="note-add" data-act="note-add" data-node="' + n.id + '"><input type="text" placeholder="Escribe una nota para este nodo…" aria-label="Nueva nota"><button type="submit">Guardar</button></form>';
    } else {
      html += '<div style="margin-top:6px"><button type="button" class="note-badge" data-act="note-open-add" data-node="' + n.id + '">' + icon('pen', 13) + ' Añadir nota</button></div>';
    }
    html += '</div>';
    return html;
  }
  function renderQa(n) {
    if (!n.qa || !n.qa.length) return '';
    return '<div class="rw-qa">' + n.qa.map(function (item) {
      if (!item.ans) {
        return '<div class="qa-item"><p class="qa-q">' + esc(item.q) + '</p><p class="qa-a"><span class="qa-key">' + esc(item.key) + '</span>' + esc(item.msg || '') + '</p></div>';
      }
      return '<div class="qa-item"><p class="qa-q">' + esc(item.q) + ' <span class="qa-key">' + esc(item.key) + '</span></p><div class="qa-a">' + renderAnswer(item.ans) + '</div></div>';
    }).join('') + '</div>';
  }
  function headerHTML(n, ic, kicker, title, sub) {
    var collapsed = !!n.collapsed;
    var noteCount = ensureNotes(n).length;
    var noteBadge = (collapsed && noteCount) ? '<span class="rw-note-count" title="' + noteCount + (noteCount === 1 ? ' nota anclada' : ' notas ancladas') + '" aria-label="' + noteCount + (noteCount === 1 ? ' nota' : ' notas') + '">' + icon('pen', 11) + noteCount + '</span>' : '';
    var branchBtn = n.closed
      ? '<button type="button" class="rw-icon-btn" data-act="open-node" data-node="' + n.id + '" aria-label="Mostrar ramas hijas" title="Ramas hijas cerradas · mostrar">↺</button>'
      : '<button type="button" class="rw-icon-btn" data-act="close-node" data-node="' + n.id + '" aria-label="Cerrar ramas hijas" title="Cerrar ramas hijas">×</button>';
    var actions = '<div class="rw-head-actions">' + noteBadge +
      '<button type="button" class="rw-icon-btn" data-act="toggle-collapse" data-node="' + n.id + '" aria-label="' + (collapsed ? 'Expandir nodo a información completa' : 'Colapsar nodo a información básica') + '" title="' + (collapsed ? 'Mostrar información completa' : 'Colapsar a información básica') + '">' + (collapsed ? '+' : '−') + '</button>' +
      branchBtn +
    '</div>';
    return '<header class="rw-head"><span class="rw-ic">' + icon(ic, 16) + '</span><div class="rw-head-copy"><span class="rw-kicker">' + kicker + '</span><h3>' + esc(title) + '</h3>' + (sub ? '<span class="rw-sub">' + esc(sub) + '</span>' : '') + '</div>' + actions + '</header>';
  }
  function nodeClass(n, extra) {
    return 'node node-rw ' + (extra || '') + (n.collapsed ? ' is-collapsed' : '');
  }
  function nodeTitle(n) {
    if (n.type === 'root') return n.question;
    if (n.type === 'explore') { var s = n.seedId ? paper(n.seedId) : null; return s ? 'Exploración desde ' + s.short : 'Exploración recomendada'; }
    if (n.type === 'paper') { var p = paper(n.paperId); return p ? p.short + ' — ' + p.title : 'Paper'; }
    if (n.type === 'criteria') return 'Criterios para comparar ' + n.paperIds.length + ' papers';
    if (n.type === 'compare') return 'Comparación de ' + n.paperIds.length + ' papers';
    if (n.type === 'nextq') return n.text;
    return 'Nodo';
  }
  function rootHTML(n) {
    var seed = n.seedId ? paper(n.seedId) : null;
    var terms = queryTerms(n.question).slice(0, 4);
    return '<article class="' + nodeClass(n, 'node-root-rw') + '" data-node="' + n.id + '">' +
      headerHTML(n, 'cap', 'Pregunta inicial', n.question, seed ? 'Paper base: ' + seed.short : 'Exploración desde tu pregunta') +
      '<div class="rw-body">' +
        '<div class="rw-block"><h4>Esto entendí de tu solicitud</h4><p>Quieres explorar <b>' + esc(n.question) + '</b>' + (seed ? ' a partir de <b>' + esc(seed.short) + '</b>.' : '.') + ' Me enfocaré en estos conceptos:</p>' +
        '<div class="kw-list" style="margin-top:6px">' + (terms.length ? terms.map(function (t) { return '<span class="kw">' + esc(t) + '</span>'; }).join('') : '<span class="kw">tema general</span>') + '</div></div>' +
        '<form class="rw-prompt" data-form="root-prompt" data-act="root-prompt" data-node="' + n.id + '"><input type="text" placeholder="Ajusta tu pregunta o enfoque…" aria-label="Ajustar pregunta"><button type="submit" data-act="root-prompt">Ajustar</button></form>' +
      '</div>' + endZone(n) + '</article>';
  }
  function exploreHTML(n) {
    var items = (n.items || []).slice(0, 4);
    var seed = n.seedId ? paper(n.seedId) : null;
    var prios = [
      { label: 'Mayor prioridad', cls: 'p1' },
      { label: 'Prioridad alta', cls: 'p2' },
      { label: 'Prioridad media', cls: 'p3' },
      { label: 'Complementario', cls: 'p4' }
    ];
    var cands = items.map(function (it, i) {
      var p = paper(it.paperId); if (!p) return '';
      var picked = state.nodes.some(function (x) { return x.type === 'paper' && x.paperId === p.id; });
      var pr = prios[Math.min(i, prios.length - 1)];
      return '<div class="cand ' + pr.cls + (picked ? ' picked' : '') + '">' +
        '<div class="cand-top"><div class="cand-copy"><span class="cand-prio">' + pr.label + '</span><p class="cand-title">' + esc(p.title) + '</p>' +
        '<span class="cand-meta">' + esc(p.etal + ' · ' + p.year + ' · ' + (p.attrs.diseno || '') + ' · ' + (p.attrs.poblacion || '')) + '</span></div></div>' +
        '<p class="cand-why"><b>Por qué:</b> ' + esc(it.reason) + '</p>' +
        '<div class="cand-actions"><button type="button" class="rw-btn' + (picked ? ' on' : '') + '" data-act="include-paper" data-node="' + n.id + '" data-paper="' + p.id + '">' + (picked ? 'En el análisis ✓' : 'Incluir en análisis') + '</button></div></div>';
    }).join('');
    return '<article class="' + nodeClass(n, 'node-explore') + '" data-node="' + n.id + '">' +
      headerHTML(n, 'layers', 'Exploración recomendada', seed ? 'Relacionados con ' + seed.short : 'Recomendados para tu pregunta', (n.mode === 'child' && n.question ? 'A partir de: ' + n.question : 'Cada paper indica su prioridad y por qué se relaciona contigo.')) +
      '<div class="rw-body">' +
        '<div class="cand-list">' + cands + '</div>' +
        (n.status ? '<p class="rw-status">' + esc(n.status) + '</p>' : '') +
        '<form class="rw-prompt" data-form="explore-prompt" data-act="explore-prompt" data-node="' + n.id + '"><input type="text" placeholder="Pide: más como este, que lo contradiga u otro método…" aria-label="Pedir nuevos papers"><button type="submit" data-act="explore-ask">Pedir</button></form>' +
      '</div>' + endZone(n) + '</article>';
  }
  function paperSections(p) {
    var met = [p.attrs.diseno, p.attrs.poblacion, p.n ? 'n = ' + p.n : '', p.attrs.herramienta, p.instrument, p.analysis].filter(Boolean).join(' · ');
    return [
      { label: 'Problema', preview: p.title, html: '<p>' + esc(p.description || p.title) + '</p>' },
      { label: 'Método', preview: met, html: '<p>' + esc(met) + '</p><p>País/contexto: ' + esc(p.pais || p.attrs.contexto || 'No indicado') + '.</p>' },
      { label: 'Resultados', preview: p.finding || '', html: '<p>' + esc(p.findingLong || p.finding || '') + '</p><p><b>Dato:</b> ' + esc(p.quote || '') + '</p><p>' + esc((p.stat || []).join(' — ')) + '</p>' },
      { label: 'Limitaciones', preview: p.limitPaper || '', html: '<p>' + esc(p.limitPaper || 'Sin limitaciones declaradas.') + '</p>' }
    ];
  }
  function paperHTML(n) {
    var p = paper(n.paperId); if (!p) return '';
    var secs = paperSections(p);
    var badges = '<div class="p-badges"><span class="p-badge">' + esc(p.attrs.diseno || 'Estudio') + '</span><span class="p-badge">' + esc(p.year) + '</span>' + (n.saved ? '<span class="p-badge saved">Guardado</span>' : '') + '</div>';
    var secHTML = secs.map(function (s) {
      return '<details class="p-sec"><summary data-act="paper-section"><span>' + s.label + '</span><span class="p-sec-preview">' + esc(s.preview) + '</span></summary><div class="p-sec-body">' + s.html + '</div></details>';
    }).join('');
    return '<article class="' + nodeClass(n, 'node-paper' + (n.selected ? ' selected' : '')) + '" data-node="' + n.id + '">' +
      headerHTML(n, 'file', 'Paper · ' + (n.selected ? 'en análisis' : 'candidato'), p.short + ' — ' + p.title, p.etal + ' · ' + p.year) +
      '<div class="rw-body">' + badges +
        '<div class="rw-actions">' +
          '<button type="button" class="rw-btn' + (n.selected ? ' on' : '') + '" data-act="select-paper" data-node="' + n.id + '">' + (n.selected ? 'Seleccionado para comparar ✓' : 'Usar para comparar') + '</button>' +
          '<button type="button" class="rw-btn' + (n.saved ? ' on' : '') + '" data-act="save-node" data-node="' + n.id + '">' + (n.saved ? 'Guardado ★' : 'Guardar') + '</button>' +
          '<button type="button" class="rw-btn" data-act="explore-from-paper" data-node="' + n.id + '">Explorar desde este paper</button>' +
        '</div>' +
        secHTML +
        renderQa(n) +
        '<form class="rw-prompt" data-form="paper-prompt" data-act="paper-prompt" data-node="' + n.id + '"><input type="text" placeholder="Pregunta o pide: resumen, método, limitaciones, evidencia…" aria-label="Preguntar sobre este paper"><button type="submit" data-act="paper-ask">Preguntar</button></form>' +
      '</div>' + endZone(n) + '</article>';
  }
  function criteriaHTML(n) {
    var hasCompare = state.nodes.some(function (x) { return x.type === 'compare' && x.parentId === n.id; });
    var rows = (n.criteria || []).map(function (c) {
      return '<label class="crit-row"><input type="checkbox" class="crit-check" data-act="crit-toggle" data-node="' + n.id + '" data-key="' + esc(c.key) + '"' + (c.on ? ' checked' : '') + '><span>' + esc(c.label) + '</span></label>';
    }).join('');
    return '<article class="' + nodeClass(n, 'node-criteria') + '" data-node="' + n.id + '">' +
      headerHTML(n, 'checkCircle', 'Criterios', 'Elige los criterios para comparar', n.paperIds.length + ' papers seleccionados') +
      '<div class="rw-body">' +
        '<p class="rw-hint">Marca, desmarca o agrega criterios. La comparación se construirá solo con lo que elijas.</p>' +
        '<div class="crit-list">' + rows + '</div>' +
        '<form class="rw-prompt" data-form="criteria-add" data-act="criteria-add" data-node="' + n.id + '"><input type="text" placeholder="Agregar criterio propio…" aria-label="Agregar criterio"><button type="submit" data-act="criteria-add">Agregar</button></form>' +
        '<div class="rw-actions"><button type="button" class="btn-primary sm" data-act="run-compare" data-node="' + n.id + '">' + (hasCompare ? 'Actualizar comparación' : 'Generar comparación') + '</button></div>' +
      '</div>' + endZone(n) + '</article>';
  }
  function compareCell(p, key) {
    if (key.indexOf('custom:') === 0) return 'Por revisar';
    var v = attrVal(p, key);
    return v == null || v === '' ? 'Sin dato' : String(v);
  }
  function compareHTML(n) {
    var papers = n.paperIds.map(paper).filter(Boolean);
    var cols = papers.length + 1;
    var width = Math.max(380, Math.min(1360, 120 + cols * 110));
    var activeCrit = (n.criteria || []).filter(function (c) { return c.on !== false; });
    var head = '<tr><th>Criterio</th>' + papers.map(function (p) { return '<th>' + esc(p.short) + '</th>'; }).join('') + '</tr>';
    var rows = activeCrit.map(function (c) {
      return '<tr><td>' + esc(c.label) + '</td>' + papers.map(function (p) { return '<td>' + esc(compareCell(p, c.key)) + '</td>'; }).join('') + '</tr>';
    }).join('');
    var base = TI.answers.make('comparar', n.paperIds);
    var rest = (base.blocks || []).filter(function (b) { return b.t !== 'table'; });
    return '<article class="' + nodeClass(n, 'node-compare-rw') + '" data-node="' + n.id + '" style="--compare-width:' + width + 'px">' +
      headerHTML(n, 'columns', 'Comparación y síntesis', 'Comparación de ' + papers.length + ' papers', 'Criterios elegidos por ti · síntesis y fuentes verificables') +
      '<div class="rw-body">' +
        '<div class="rw-actions">' + activeCrit.map(function (c) { return '<span class="p-badge">' + esc(c.label) + '</span>'; }).join('') + '</div>' +
        '<details class="cmp-sec" open><summary>Tabla comparativa</summary><div class="cmp-table-wrap"><table class="cmp-table">' + head + rows + '</table></div></details>' +
        '<details class="cmp-sec" open><summary>Hallazgos, síntesis y fuentes</summary><div class="rich">' + TI.renderBlocks(rest) + '</div></details>' +
        renderQa(n) +
        '<form class="rw-prompt" data-form="compare-prompt" data-act="compare-prompt" data-node="' + n.id + '"><input type="text" placeholder="Pregunta: diferencias, coincidencias, vacíos, verificar…" aria-label="Preguntar sobre la comparación"><button type="submit" data-act="compare-ask">Preguntar</button></form>' +
        '<div class="rw-actions"><button type="button" class="rw-btn" data-act="next-question" data-node="' + n.id + '">Crear siguiente pregunta</button></div>' +
      '</div>' + endZone(n) + '</article>';
  }
  function nextqHTML(n) {
    var options = (n.options && n.options.length) ? n.options : [{ priority: 'Mayor prioridad', cls: 'p1', text: n.text || 'Nueva pregunta de investigación', reason: 'Pregunta generada desde la comparación.' }];
    var prios = ['Mayor prioridad', 'Prioridad alta', 'Prioridad media', 'Prioridad complementaria'];
    var classes = ['p1', 'p2', 'p3', 'p4'];
    var cards = options.slice(0, 4).map(function (opt, i) {
      var pr = opt.priority || prios[Math.min(i, prios.length - 1)];
      var cl = opt.cls || classes[Math.min(i, classes.length - 1)];
      var chosen = n.chosen === i ? ' chosen' : '';
      return '<div class="cand ' + cl + chosen + '">' +
        '<div class="cand-top"><div class="cand-copy"><span class="cand-prio">' + esc(pr) + '</span>' +
        '<p class="cand-title">' + esc(opt.text) + '</p></div></div>' +
        '<p class="cand-why"><b>Por qué:</b> ' + esc(opt.reason) + '</p>' +
        '<div class="cand-actions"><button type="button" class="rw-btn' + (n.chosen === i ? ' on' : '') + '" data-act="explore-question" data-node="' + n.id + '" data-index="' + i + '">' + (n.chosen === i ? 'Exploración creada ✓' : 'Explorar esta pregunta') + '</button></div></div>';
    }).join('');
    return '<article class="' + nodeClass(n, 'node-nextq') + '" data-node="' + n.id + '">' +
      headerHTML(n, 'help', 'Siguientes preguntas', 'Siguientes preguntas de investigación', 'Opciones priorizadas a partir de los vacíos de la comparación') +
      '<div class="rw-body"><div class="cand-list">' + cards + '</div></div>' + endZone(n) + '</article>';
  }
  function nodeHTML(n) {
    if (n.type === 'root') return rootHTML(n);
    if (n.type === 'explore') return exploreHTML(n);
    if (n.type === 'paper') return paperHTML(n);
    if (n.type === 'criteria') return criteriaHTML(n);
    if (n.type === 'compare') return compareHTML(n);
    if (n.type === 'nextq') return nextqHTML(n);
    return '';
  }

  /* ---------- Render y layout automático ---------- */
  function updateUndoFab() {
    if (!el.undoFab) return;
    var canUndo = history.length > 0;
    el.undoFab.disabled = !canUndo;
    el.undoFab.title = canUndo ? 'Deshacer última acción' : 'Nada que deshacer todavía';
    el.undoFab.setAttribute('aria-disabled', String(!canUndo));
  }
  function renderAll() {
    updateUndoFab();
    if (el.headerQ) {
      el.headerQ.textContent = state.started ? state.question : 'Espacio de investigación';
      el.headerQ.title = state.started ? state.question : '';
    }
    if (el.start) el.start.hidden = !!state.started;
    if (!state.started) {
      if (el.world) el.world.innerHTML = '';
      if (el.edges) el.edges.innerHTML = '';
      if (el.labels) el.labels.innerHTML = '';
      updateStats();
      return;
    }
    if (el.world) el.world.innerHTML = visibleNodes().map(nodeHTML).join('');
    updateStats();
    layout();
    applyView();
    updateCompareBar();
    if (ui.fitNext) { ui.fitNext = false; fitAll(); }
  }
  function updateStats() {
    if (!el.stats) return;
    var nPapers = state.nodes.filter(function (n) { return n.type === 'paper'; }).length;
    var nSel = selectedPaperNodes().length;
    var nSaved = state.nodes.filter(function (n) { return n.saved; }).length;
    el.stats.innerHTML = state.started ? '<span class="stat"><strong>' + nPapers + '</strong> papers</span>' + (nSaved ? '<span class="stat"><strong>' + nSaved + '</strong> guardados</span>' : '') : '';
  }
  function updateCompareBar() {
    if (!el.compareBar) return;
    var sel = selectedPaperNodes();
    var visible = state.started && sel.length >= 2;
    el.compareBar.hidden = !visible;
    if (visible) el.compareBarText.textContent = sel.length + ' papers seleccionados';
  }
  function layout() {
    pos = {}; ui.nodeSizes = {};
    if (!state.started) return;
    var vis = visibleNodes();
    vis.forEach(function (n) {
      var dom = el.world.querySelector('[data-node="' + n.id + '"]');
      if (dom) ui.nodeSizes[n.id] = { w: dom.offsetWidth || 320, h: dom.offsetHeight || 120 };
      else ui.nodeSizes[n.id] = { w: 320, h: 120 };
    });
    var children = {};
    vis.forEach(function (n) {
      if (n.id === 'root') return;
      var pid = n.parentId || 'root';
      if (!children[pid]) children[pid] = [];
      children[pid].push(n.id);
    });
    var GAP_X = 110, GAP_Y = 34;
    function placeChildren(pid) {
      var list = children[pid] || [];
      if (!list.length || !pos[pid]) return;
      var p = pos[pid], pSize = ui.nodeSizes[pid];
      var x = p.x + pSize.w + GAP_X;
      var totalH = 0;
      list.forEach(function (cid, i) { totalH += ui.nodeSizes[cid].h + (i ? GAP_Y : 0); });
      var y = p.y + pSize.h / 2 - totalH / 2;
      list.forEach(function (cid) {
        var manual = state.positions && state.positions[cid];
        pos[cid] = manual ? { x: manual.x, y: manual.y } : { x: x, y: y };
        y += ui.nodeSizes[cid].h + GAP_Y;
      });
      list.forEach(placeChildren);
    }
    var rootPos = (state.positions && state.positions.root) || { x: 40, y: 80 };
    pos.root = { x: rootPos.x, y: rootPos.y };
    placeChildren('root');
    function shiftSubtree(nid, dx, dy) {
      if (!pos[nid]) return;
      pos[nid].x += dx; pos[nid].y += dy;
      (children[nid] || []).forEach(function (cid) { shiftSubtree(cid, dx, dy); });
    }
    vis.forEach(function (n) {
      if (!Array.isArray(n.parentIds) || n.parentIds.length < 2) return;
      if (state.positions && state.positions[n.id]) return;
      var pcs = n.parentIds.map(function (pid) {
        var pp = pos[pid], ss = ui.nodeSizes[pid];
        return pp && ss ? { p: pp, s: ss } : null;
      }).filter(Boolean);
      if (pcs.length < 2 || !pos[n.id]) return;
      var right = Math.max.apply(null, pcs.map(function (x) { return x.p.x + x.s.w; }));
      var centers = pcs.map(function (x) { return x.p.y + x.s.h / 2; });
      var mid = centers.reduce(function (a, b) { return a + b; }, 0) / centers.length;
      var newX = right + GAP_X;
      var newY = mid - ui.nodeSizes[n.id].h / 2;
      shiftSubtree(n.id, newX - pos[n.id].x, newY - pos[n.id].y);
    });
    // Nodos sin padre colocado (por seguridad)
    state.nodes.forEach(function (n) {
      if (!pos[n.id]) {
        var m = state.positions && state.positions[n.id];
        pos[n.id] = m ? { x: m.x, y: m.y } : { x: 80, y: 80 + state.nodes.indexOf(n) * 140 };
      }
    });
    applyPositions();
  }
  function applyPositions() {
    var vis = visibleNodes();
    vis.forEach(function (n) {
      var dom = el.world.querySelector('[data-node="' + n.id + '"]');
      var p = pos[n.id];
      if (dom && p) dom.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px)';
    });
    drawEdges();
  }
  function drawEdges() {
    if (!el.edges) return;
    var paths = '', labels = '';
    visibleNodes().forEach(function (n) {
      var ps = parentsOf(n);
      if (!ps.length || !pos[n.id]) return;
      var sb = ui.nodeSizes[n.id] || { w: 300, h: 100 };
      var y2 = pos[n.id].y + sb.h / 2;
      var label = n.type === 'paper' ? 'incluye' : n.type === 'explore' ? 'exploración' : n.type === 'criteria' ? 'criterios' : n.type === 'compare' ? 'compara' : n.type === 'nextq' ? 'continúa' : '';
      var labeled = false;
      ps.forEach(function (pid) {
        var parentNode = node(pid);
        var a = pos[pid], b = pos[n.id];
        if (!parentNode || parentNode.closed || !a || !b) return;
        var sa = ui.nodeSizes[pid] || { w: 300, h: 100 };
        var x1 = a.x + sa.w, x2 = b.x;
        var y1 = Math.max(a.y + 18, Math.min(a.y + sa.h - 18, y2));
        var dx = Math.max(34, (x2 - x1) * 0.45);
        paths += '<path class="edge" d="M' + x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + y1 + ',' + (x2 - dx) + ' ' + y2 + ',' + x2 + ' ' + y2 + '"/>';
        if (label && !labeled) {
          labels += '<span class="edge-label" style="transform:translate(' + Math.round((x1 + x2) / 2 - 20) + 'px,' + Math.round((y1 + y2) / 2 - 9) + 'px)">' + label + '</span>';
          labeled = true;
        }
      });
    });
    el.edges.innerHTML = paths;
    if (el.labels) el.labels.innerHTML = labels;
  }
  function applyView() {
    if (el.wrap) el.wrap.style.transform = 'translate(' + view.tx + 'px,' + view.ty + 'px) scale(' + view.s + ')';
    if (el.zoomPct) el.zoomPct.textContent = Math.round(view.s * 100) + ' %';
  }
  function fitAll() {
    if (!el.canvas || !state.nodes.length) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    state.nodes.forEach(function (n) {
      var p = pos[n.id], s = ui.nodeSizes[n.id];
      if (!p || !s) return;
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + s.w); maxY = Math.max(maxY, p.y + s.h);
    });
    if (!isFinite(minX)) return;
    var W = el.canvas.clientWidth || 1200, H = el.canvas.clientHeight || 700;
    var pad = 50, sc = Math.min((W - pad * 2) / Math.max(1, maxX - minX), (H - pad * 2) / Math.max(1, maxY - minY), 1);
    view.s = Math.max(0.42, Math.min(1, sc));
    view.tx = pad - minX * view.s + Math.max(0, (W - pad * 2 - (maxX - minX) * view.s) / 2);
    view.ty = pad - minY * view.s + Math.max(0, (H - pad * 2 - (maxY - minY) * view.s) / 2);
    applyView();
  }
  function centerOn(id) {
    var p = pos[id]; if (!p || !el.canvas) return;
    var s = ui.nodeSizes[id] || { w: 300, h: 100 };
    var W = el.canvas.clientWidth || 1200, H = el.canvas.clientHeight || 700;
    view.s = Math.max(view.s, 0.72);
    view.tx = W / 2 - (p.x + s.w / 2) * view.s;
    view.ty = H / 2 - (p.y + s.h / 2) * view.s;
    applyView();
  }

  /* ---------- Acciones ---------- */
  function createCriteria() {
    var sel = selectedPaperNodes();
    if (sel.length < 2) return;
    pushHistory();
    var defaults = [
      { key: 'diseno', label: 'Diseño', on: true },
      { key: 'poblacion', label: 'Población', on: true },
      { key: 'herramienta', label: 'Herramienta', on: true },
      { key: 'medida', label: 'Medida / instrumento', on: true },
      { key: 'contexto', label: 'Contexto', on: true },
      { key: 'hallazgo', label: 'Hallazgo principal', on: true }
    ];
    var parentIds = sel.map(function (x) { return x.id; });
    var n = addNode({ type: 'criteria', parentId: parentIds[0], parentIds: parentIds, paperIds: sel.map(function (x) { return x.paperId; }), criteria: defaults });
    save(); renderAll(); centerOn(n.id); announce('Criterios listos para editar.');
  }
  function syncCompareWithCriteria(criteriaNode) {
    var existing = state.nodes.filter(function (x) { return x.type === 'compare' && x.parentId === criteriaNode.id; })[0];
    if (!existing) return null;
    var chosen = (criteriaNode.criteria || []).filter(function (c) { return c.on; });
    if (!chosen.length) return null;
    existing.paperIds = criteriaNode.paperIds.slice();
    existing.criteria = chosen.map(function (c) { return { key: c.key, label: c.label, on: true }; });
    existing.qa = [];
    return existing;
  }
  function runCompare(criteriaNode) {
    var chosen = (criteriaNode.criteria || []).filter(function (c) { return c.on; });
    if (!chosen.length) { toast('Elige al menos un criterio.'); return; }
    var existing = state.nodes.filter(function (x) { return x.type === 'compare' && x.parentId === criteriaNode.id; })[0];
    pushHistory();
    if (existing) {
      syncCompareWithCriteria(criteriaNode);
      save(); renderAll(); centerOn(existing.id); announce('Comparación actualizada.');
      toast('Comparación actualizada con los nuevos criterios.');
      return;
    }
    var n = addNode({ type: 'compare', parentId: criteriaNode.id, paperIds: criteriaNode.paperIds.slice(), criteria: chosen.map(function (c) { return { key: c.key, label: c.label, on: true }; }) });
    save(); renderAll(); centerOn(n.id); announce('Comparación generada.');
  }
  function buildQuestionOptions(papers) {
    function uniq(fn) {
      var out = [];
      papers.forEach(function (p) { var v = fn(p); if (v && out.indexOf(v) < 0) out.push(v); });
      return out;
    }
    var neg = papers.filter(function (p) { return p.dir === 'neg'; });
    var pos = papers.filter(function (p) { return p.dir === 'pos'; });
    var pobs = uniq(function (p) { return p.attrs.poblacion; });
    var pob = pobs[0] || 'estudiantes universitarios';
    var countries = uniq(function (p) { return p.pais; });
    var contexts = uniq(function (p) { return p.attrs.contexto; });
    var designs = uniq(function (p) { return p.attrs.diseno; });
    var instruments = uniq(function (p) { return p.instrument; });
    var options = [];
    if (neg.length && pos.length) {
      options.push({ priority: 'Mayor prioridad', cls: 'p1',
        text: '¿Qué condiciones de uso explican que la IA reduzca el pensamiento crítico en ' + neg[0].short + ' pero lo mejore en ' + pos[0].short + '?',
        reason: neg[0].short + ' reporta «' + neg[0].finding + '» y ' + pos[0].short + ' reporta «' + pos[0].finding + '». La diferencia está en cómo se usó la IA (' + [neg[0].attrs.herramienta, pos[0].attrs.herramienta].filter(Boolean).join(' frente a ') + ') y en la tarea medida.' });
    } else {
      var a0 = papers[0];
      options.push({ priority: 'Mayor prioridad', cls: 'p1',
        text: '¿Qué condiciones de uso de la IA explican el efecto observado en ' + pob.toLowerCase() + '?',
        reason: a0.short + ' reporta «' + (a0.findingLong || a0.finding) + '». La comparación todavía no separa el efecto del tipo de uso y del acompañamiento.' });
    }
    if (designs.length > 1 || instruments.length > 1) {
      var text2 = instruments.length > 1
        ? '¿Cómo cambia la conclusión al medir el pensamiento crítico con ' + instruments[0] + ' frente a ' + instruments[1] + '?'
        : '¿Qué método permite comparar mejor el efecto: ' + designs[0] + ' frente a ' + designs[1] + '?';
      options.push({ priority: 'Prioridad alta', cls: 'p2', text: text2,
        reason: 'Los estudios comparados usan ' + designs.join(', ').toLowerCase() + (instruments.length > 1 ? ' y miden con ' + instruments.join(' y ') : '') + '. Cambiar el diseño o el instrumento puede explicar conclusiones distintas.' });
    } else {
      var lim0 = papers[0];
      options.push({ priority: 'Prioridad alta', cls: 'p2',
        text: '¿Qué efecto tiene el uso de la IA con acompañamiento guiado frente a uso libre en ' + pob.toLowerCase() + '?',
        reason: lim0.short + ' limita su alcance: «' + (lim0.limitPaper || 'los resultados corresponden a un solo contexto') + '». Falta una comparación directa entre ambos tipos de uso.' });
    }
    var allContexts = ['Latinoamérica', 'Europa', 'Asia', 'EE.UU.'];
    var missingCtx = allContexts.filter(function (c) { return contexts.indexOf(c) < 0; });
    var missingPop = ['Universitarios', 'Secundaria', 'Docentes'].filter(function (p) { return pobs.indexOf(p) < 0; });
    var ctxTarget = missingCtx.length ? missingCtx[0] : null;
    var popTarget = missingPop.length ? missingPop[0].toLowerCase() : 'otras poblaciones';
    options.push({ priority: 'Prioridad media', cls: 'p3',
      text: ctxTarget ? '¿Se mantiene el efecto en ' + pob.toLowerCase() + ' de ' + ctxTarget + '?' : '¿Se mantiene el efecto en ' + popTarget + '?',
      reason: 'La evidencia comparada proviene de ' + (countries.length ? countries.join(', ') : 'los países de la selección') + ' y se concentra en ' + pobs.join(', ').toLowerCase() + '. ' + (ctxTarget ? 'No hay estudios en ' + ctxTarget + ' dentro de la selección.' : 'Faltan muestras de ' + popTarget + '.') });
    var limPaper = papers.filter(function (p) { return p.limitPaper; })[0] || papers[0];
    options.push({ priority: 'Prioridad complementaria', cls: 'p4',
      text: '¿Cómo cambia el efecto con acompañamiento docente sostenido durante un año?',
      reason: limPaper.short + ' señala como limitación: «' + (limPaper.limitPaper || 'el seguimiento es breve') + '». Un estudio longitudinal permitiría ver si el efecto se mantiene.' });
    return options.slice(0, 4);
  }
  function nextQuestionFrom(compareNode) {
    pushHistory();
    var papers = compareNode.paperIds.map(paper).filter(Boolean);
    var options = buildQuestionOptions(papers);
    var n = addNode({ type: 'nextq', parentId: compareNode.id, text: options[0] ? options[0].text : 'Nueva pregunta de investigación', options: options, sourcePaperId: compareNode.paperIds[0] || null });
    save(); renderAll(); centerOn(n.id);
  }
  function addNote(n, text) {
    ensureNotes(n).push({ id: nextId('note'), text: text.trim(), collapsed: false });
    n._showNoteAdd = false;
  }
  function resetAll() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    state = defaultState(); history = []; redoStack = []; view = { tx: 30, ty: 30, s: 0.82 };
    closeDialog(); renderAll(); if (el.startInput) el.startInput.value = '';
  }
  function openDialog(html) {
    if (!el.dialog || !el.scrim) return;
    el.dialog.innerHTML = html; el.dialog.hidden = false; el.scrim.hidden = false;
    var first = el.dialog.querySelector('button, [href], input');
    if (first) first.focus();
  }
  function closeDialog() { if (el.dialog) el.dialog.hidden = true; if (el.scrim) el.scrim.hidden = true; }
  function helpHTML() {
    return '<div class="dialog-head"><span class="dialog-ic">' + icon('help', 18) + '</span><div><h2 id="dialog-title">Cómo funciona el espacio de investigación</h2><p>Una sola vista, cuatro etapas y prompts dentro de cada nodo.</p></div></div>' +
      '<div class="help-grid">' +
        '<article class="help-card"><div><h3>1 · Pregunta inicial</h3><p>Escribe tu tema o pregunta. La IA muestra qué entendió y recomienda papers ordenados por importancia, explicando por qué.</p></div></article>' +
        '<article class="help-card"><div><h3>2 · Exploración</h3><p>Incluye papers en el análisis. Desde el nodo de exploración pide «más como este», «que lo contradiga» u «otro método».</p></div></article>' +
        '<article class="help-card"><div><h3>3 · Papers y comparación</h3><p>Despliega problema, método, resultados y limitaciones. Pregunta dentro de cada paper. Selecciona dos o más y prepara la comparación con tus criterios.</p></div></article>' +
        '<article class="help-card"><div><h3>4 · Conservar y continuar</h3><p>Agrega notas ocultables a los nodos, guarda papers y elige entre varias siguientes preguntas priorizadas para una nueva exploración.</p></div></article>' +
      '</div>' +
      '<p class="rw-hint" style="margin-top:12px">Cada nodo tiene «−» para colapsarlo a información básica y «×» para cerrar su rama y ocultar sus hijos sin borrarlos. Puedes arrastrar cualquier nodo desde su cabecera y usar «Restablecer distribución automática» para volver al orden calculado.</p>' +
      '<div class="dialog-actions"><button type="button" class="btn-primary" data-act="dialog-close" data-autofocus>Entendido</button></div>';
  }
  function resetDialogHTML() {
    return '<div class="dialog-head"><span class="dialog-ic">' + icon('alert', 18) + '</span><div><h2 id="dialog-title">¿Reiniciar la exploración?</h2><p>Se borrarán los nodos, notas y comparaciones de este navegador.</p></div></div>' +
      '<div class="dialog-actions"><button type="button" class="btn-quiet" data-act="dialog-close" data-autofocus>Cancelar</button><button type="button" class="btn-danger" data-act="reset-confirm">Sí, reiniciar todo</button></div>';
  }

  /* ---------- Eventos ---------- */
  if (el.startForm) {
    el.startForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = el.startInput.value.trim();
      if (!q) { el.startError.hidden = false; el.startInput.focus(); return; }
      el.startError.hidden = true;
      startResearch(q, '');
    });
    el.startInput.addEventListener('input', function () { if (el.startInput.value.trim()) el.startError.hidden = true; });
  }
  if (el.scrim) el.scrim.addEventListener('click', closeDialog);

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    var kind = form.getAttribute('data-form'), id = form.getAttribute('data-node');
    var n = node(id);
    if (kind === 'root-prompt' && n) {
      var q = form.querySelector('input').value.trim();
      if (!q) return;
      pushHistory();
      var explore = state.nodes.filter(function (x) { return x.type === 'explore' && x.parentId === n.id; })[0];
      var items = rankedItems(n.seedId, q).slice(0, 4);
      if (explore) {
        explore.question = q; explore.items = items; explore.status = 'Actualicé la exploración con tu nuevo enfoque.';
        explore.qa = explore.qa || []; explore.qa.push({ q: 'Ajustar pregunta: ' + q, key: 'ajuste', msg: 'Exploración recalculada.' });
        explore.qa = explore.qa.slice(-3);
      }
      state.question = q; n.question = q; save(); renderAll(); fitAll();
    } else if (kind === 'explore-prompt' && n) {
      var text = form.querySelector('input').value.trim(); if (!text) return;
      pushHistory(); askExplore(n, text); save(); renderAll();
    } else if (kind === 'paper-prompt' && n) {
      var text2 = form.querySelector('input').value.trim(); if (!text2) return;
      pushHistory(); askPaper(n, text2); save(); renderAll();
    } else if (kind === 'criteria-add' && n) {
      var label = form.querySelector('input').value.trim(); if (!label) return;
      pushHistory();
      n.criteria = n.criteria || [];
      n.criteria.push({ key: 'custom:' + norm(label).replace(/\s+/g, '-'), label: label, on: true });
      syncCompareWithCriteria(n);
      save(); renderAll();
    } else if (kind === 'compare-prompt' && n) {
      var text3 = form.querySelector('input').value.trim(); if (!text3) return;
      pushHistory(); askCompare(n, text3); save(); renderAll();
    } else if (kind === 'note-add' && n) {
      var input = form.querySelector('input'), val = input.value.trim(); if (!val) return;
      pushHistory(); addNote(n, val); save(); renderAll();
    }
  });

  document.addEventListener('change', function (e) {
    var cb = e.target.closest('.crit-check');
    if (!cb) return;
    var n = node(cb.getAttribute('data-node')), key = cb.getAttribute('data-key');
    if (!n || !n.criteria) return;
    pushHistory();
    n.criteria.forEach(function (c) { if (c.key === key) c.on = cb.checked; });
    syncCompareWithCriteria(n);
    save(); renderAll();
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act'), id = btn.getAttribute('data-node'), n = id ? node(id) : null;
    if (act === 'toggle-collapse' && n) { pushHistory(); n.collapsed = !n.collapsed; save(); renderAll(); return; }
    if (act === 'close-node' && n) {
      if (!descendantCount(n.id)) { toast('Este nodo no tiene ramas hijas.'); return; }
      pushHistory(); n.closed = true; save(); renderAll(); toast('Ramas hijas cerradas. Puedes deshacer o volver a mostrarlas.'); return;
    }
    if (act === 'open-node' && n) { pushHistory(); n.closed = false; save(); renderAll(); return; }
    if (act === 'help') { openDialog(helpHTML()); return; }
    if (act === 'reset') { openDialog(resetDialogHTML()); return; }
    if (act === 'dialog-close') { closeDialog(); return; }
    if (act === 'reset-confirm') { resetAll(); return; }
    if (act === 'fit') { fitAll(); return; }
    if (act === 'layout-reset') { pushHistory(); state.positions = {}; save(); renderAll(); fitAll(); return; }
    if (act === 'zoom-in') { view.s = Math.min(1.5, view.s * 1.12); applyView(); return; }
    if (act === 'zoom-out') { view.s = Math.max(0.3, view.s / 1.12); applyView(); return; }
    if (act === 'zoom-reset') { view.s = 1; applyView(); return; }
    if (act === 'undo') { if (history.length) { redoStack.push(JSON.stringify(state)); restore(history.pop()); save(); } return; }
    if (act === 'redo') { if (redoStack.length) { history.push(JSON.stringify(state)); restore(redoStack.pop()); save(); } return; }
    if (act === 'prepare-compare') { createCriteria(); return; }
    if (act === 'clear-selection') {
      pushHistory();
      state.nodes.forEach(function (x) { if (x.type === 'paper') x.selected = false; });
      save(); renderAll(); toast('Selección limpia. Elige nuevos papers para comparar.');
      return;
    }
    if (act === 'include-paper' && n) {
      var pid = btn.getAttribute('data-paper');
      pushHistory();
      var pn = paperNodeFor(pid, n.id);
      pn.parentId = n.id; pn.selected = true;
      save(); renderAll(); centerOn(pn.id);
      return;
    }
    if (act === 'explore-more' && n) { pushHistory(); n.showAll = true; save(); renderAll(); return; }
    if (act === 'select-paper' && n) { pushHistory(); n.selected = !n.selected; save(); renderAll(); return; }
    if (act === 'save-node' && n) { pushHistory(); n.saved = !n.saved; save(); renderAll(); return; }
    if (act === 'explore-from-paper' && n) {
      pushHistory();
      var p = paper(n.paperId);
      var child = createExploration(n.id, n.paperId, 'Papers relacionados con ' + (p ? p.short : 'este paper'), 'exp');
      save(); renderAll(); centerOn(child.id);
      return;
    }
    if (act === 'run-compare' && n) { runCompare(n); return; }
    if (act === 'next-question' && n) { nextQuestionFrom(n); return; }
    if (act === 'explore-question' && n) {
      var optIdx = parseInt(btn.getAttribute('data-index') || '0', 10) || 0;
      var opt = n.options && n.options[optIdx];
      var qNew = opt ? opt.text : n.text;
      pushHistory();
      n.chosen = optIdx;
      var exp = createExploration(n.id, null, qNew, 'exp');
      save(); renderAll(); centerOn(exp.id);
      return;
    }
    if (act === 'note-open-add' && n) { n._showNoteAdd = true; renderAll(); var inp = el.world.querySelector('[data-form="note-add"] input'); if (inp) inp.focus(); return; }
    if (act === 'note-toggle' && n) {
      var noteId = btn.getAttribute('data-note');
      pushHistory();
      ensureNotes(n).forEach(function (x) { if (x.id === noteId) x.collapsed = !x.collapsed; });
      save(); renderAll(); return;
    }
    if (act === 'note-delete' && n) {
      var delId = btn.getAttribute('data-note');
      pushHistory();
      n.notes = ensureNotes(n).filter(function (x) { return x.id !== delId; });
      save(); renderAll(); return;
    }
  });

  /* ---------- Arrastre de nodos y paneo/zoom ---------- */
  el.world.addEventListener('mousedown', function (e) {
    var head = e.target.closest('.rw-head');
    if (!head) return;
    if (e.target.closest('button, input, textarea, select, a')) return;
    var dom = head.closest('[data-node]'); if (!dom) return;
    var id = dom.getAttribute('data-node');
    e.preventDefault();
    pushHistory();
    ui.drag = { id: id, startX: e.clientX, startY: e.clientY, orig: pos[id] || { x: 0, y: 0 } };
  });
  document.addEventListener('mousemove', function (e) {
    if (ui.drag) {
      var d = ui.drag;
      var nx = d.orig.x + (e.clientX - d.startX) / view.s;
      var ny = d.orig.y + (e.clientY - d.startY) / view.s;
      state.positions[d.id] = { x: nx, y: ny };
      pos[d.id] = { x: nx, y: ny };
      applyPositions();
      return;
    }
    if (ui.pan) {
      view.tx = ui.pan.tx + (e.clientX - ui.pan.x);
      view.ty = ui.pan.ty + (e.clientY - ui.pan.y);
      applyView();
    }
  });
  document.addEventListener('mouseup', function () {
    if (ui.drag) { save(); ui.drag = null; }
    if (ui.pan) { ui.pan = null; el.canvas.classList.remove('panning'); }
  });
  el.canvas.addEventListener('mousedown', function (e) {
    if (e.target.closest('.node, .canvas-tools, .compare-bar, .toast')) return;
    if (e.button !== 0) return;
    ui.pan = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    el.canvas.classList.add('panning');
  });
  el.canvas.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey || e.target.closest('.node')) return;
    e.preventDefault();
    var factor = e.deltaY < 0 ? 1.08 : 1 / 1.08;
    var rect = el.canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left, my = e.clientY - rect.top;
    var old = view.s;
    view.s = Math.max(0.3, Math.min(1.5, view.s * factor));
    view.tx = mx - (mx - view.tx) * (view.s / old);
    view.ty = my - (my - view.ty) * (view.s / old);
    applyView();
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el.dialog && !el.dialog.hidden) { closeDialog(); return; }
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) { if (redoStack.length) { history.push(JSON.stringify(state)); restore(redoStack.pop()); save(); } } else if (history.length) { redoStack.push(JSON.stringify(state)); restore(history.pop()); save(); } }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); if (redoStack.length) { history.push(JSON.stringify(state)); restore(redoStack.pop()); save(); } }
    else if (e.key === 'f' || e.key === 'F') fitAll();
    else if (e.key === '0') { view.s = 1; applyView(); }
  });
  window.addEventListener('resize', function () { if (state.started) fitAll(); });

  window.TI.app = {
    view: function () { return { tx: view.tx, ty: view.ty, s: view.s }; },
    fit: fitAll,
    startResearch: startResearch
  };

  // Inicialización
  renderAll();
  if (state.started) {
    // recalcular tamaños tras cargar
    layout(); ui.fitNext = true; renderAll();
  }
})();
