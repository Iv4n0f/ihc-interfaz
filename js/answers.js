/* Respuestas simuladas de la IA (Mago de Oz). Cada generador devuelve:
   { title, icon, preview, blocks, source } — blocks se dibujan con TI.renderBlocks. */
window.TI = window.TI || {};

TI.ACTIONS = [
  { id: 'resumen', label: 'Resumir', desc: 'Idea principal y datos del paper', title: 'Resumen', icon: 'file', group: 'leer' },
  { id: 'metodo', label: 'Método', desc: 'Diseño, muestra y análisis', title: 'Método', icon: 'flow', group: 'leer' },
  { id: 'resultados', label: 'Resultados', desc: 'Hallazgo y gráfico del estudio', title: 'Resultados', icon: 'bar', group: 'leer' },
  { id: 'limitaciones', label: 'Limitaciones', desc: 'Qué no permite concluir', title: 'Limitaciones', icon: 'alert', group: 'leer' },
  { id: 'conceptos', label: 'Conceptos', desc: 'Mapa de conceptos clave', title: 'Conceptos clave', icon: 'map', group: 'profundizar' },
  { id: 'terminos', label: 'Términos', desc: 'Glosario de instrumentos', title: 'Términos explicados', icon: 'book', group: 'profundizar' },
  { id: 'citar', label: 'Citar (APA)', desc: 'Referencia lista para copiar', title: 'Cita APA', icon: 'quote', group: 'profundizar' },
  { id: 'comparar', label: 'Comparar', desc: 'Tabla, hallazgos y síntesis', title: 'Comparación', icon: 'columns', multi: true, group: 'sintetizar' }
];

TI.answers = (function () {
  var P = function (id) { return TI.paperById[id]; };
  var DESIGN = {
    'Encuesta': 'una encuesta',
    'Experimento': 'un experimento con grupo control',
    'Longitudinal': 'un estudio longitudinal',
    'Revisión sistemática': 'una revisión sistemática',
    'Cualitativo': 'un estudio cualitativo con entrevistas'
  };
  var POP = { 'Universitarios': 'universitarios', 'Secundaria': 'estudiantes de secundaria', 'Docentes': 'docentes' };

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function isReview(p) { return p.attrs.diseno === 'Revisión sistemática'; }
  function sample(p) { return isReview(p) ? p.n + ' estudios' : fmt(p.n) + ' ' + POP[p.attrs.poblacion]; }
  function sampleShort(p) { return isReview(p) ? p.n + ' estudios' : fmt(p.n); }
  function where(p) { return p.pais ? ' en ' + p.pais : ''; }
  function names(list) {
    if (list.length === 1) return list[0];
    return list.slice(0, -1).join(', ') + ' y ' + list[list.length - 1];
  }

  function flowFor(p) {
    var a = p.attrs;
    switch (a.diseno) {
      case 'Encuesta': return [['Participantes', sample(p)], ['Cuestionario', p.instrument], ['Análisis', p.analysis], ['Hallazgo', p.finding]];
      case 'Experimento': return [['Participantes', sample(p)], ['Grupos', 'Control vs. ' + a.herramienta], ['Medición', p.instrument], ['Análisis', p.analysis]];
      case 'Longitudinal': return [['Participantes', sample(p)], ['Seguimiento', a.duracion || 'Varios periodos'], ['Mediciones', p.instrument + ', varias veces'], ['Análisis', p.analysis]];
      case 'Revisión sistemática': return [['Búsqueda', 'Bases de datos académicas'], ['Selección', p.n + ' estudios'], ['Síntesis', p.analysis], ['Conclusión', p.finding]];
      default: return [['Participantes', sample(p)], ['Entrevistas', 'Semiestructuradas'], ['Análisis', p.analysis], ['Temas', p.finding]];
    }
  }

  function limitations(p) {
    var items = [];
    if (p.limitPaper) items.push({ text: p.limitPaper, by: 'paper' });
    if (!isReview(p) && p.n < 100) items.push({ text: 'Muestra pequeña (' + p.n + ' participantes): los resultados pueden no generalizarse.', by: 'ia' });
    if (p.attrs.medida === 'Cuestionario') items.push({ text: 'Mide lo que el estudiante cree de sí mismo, no su habilidad real.', by: 'ia' });
    if (p.attrs.diseno === 'Encuesta') items.push({ text: 'Muestra relación, no causa: no sabemos si la IA reduce el pensamiento crítico o al revés.', by: 'ia' });
    if (p.attrs.diseno === 'Experimento') items.push({ text: p.attrs.duracion === 'Una sesión' ? 'El efecto se midió en una sola sesión.' : 'No mide si la mejora se mantiene después del curso.', by: 'ia' });
    if (p.pais) items.push({ text: 'Solo se estudió' + where(p) + (/\.$/.test(p.pais) ? '' : '.'), by: 'ia' });
    return items;
  }

  function relevance(p) {
    var a = p.attrs;
    return [
      { ok: a.poblacion === 'Universitarios', text: a.poblacion === 'Universitarios' ? 'Estudia universitarios, como tu pregunta.' : 'Estudia ' + POP[a.poblacion] + ', no universitarios.' },
      { ok: true, text: 'Trata sobre IA y pensamiento crítico.' },
      { ok: a.medida === 'Prueba de habilidades' || a.medida === 'Ensayos', text: a.medida === 'Prueba de habilidades' || a.medida === 'Ensayos' ? 'Mide habilidad, no solo opinión.' : 'No mide habilidad directamente (' + (a.medida ? a.medida.toLowerCase() : 'revisión') + ').' },
      { ok: a.contexto === 'Latinoamérica', text: a.contexto === 'Latinoamérica' ? 'Es de Latinoamérica.' : 'No es de Latinoamérica.' },
      { ok: p.year >= 2023, text: p.year >= 2023 ? 'Es reciente (' + p.year + ').' : 'Es de ' + p.year + '; busca si hay algo más reciente.' }
    ];
  }

  function gapsFor(p) {
    var out = [];
    var contexts = ['Asia', 'EE.UU.', 'Europa', 'Latinoamérica'];
    contexts.forEach(function (c) {
      var n = TI.papers.filter(function (q) { return q.attrs.diseno === p.attrs.diseno && q.attrs.contexto === c; }).length;
      if (n === 0 && !isReview(p)) out.push('No hay estudios de tipo «' + p.attrs.diseno.toLowerCase() + '» en ' + c + '.');
    });
    var skills = TI.papers.filter(function (q) { return q.attrs.contexto === 'Latinoamérica' && q.attrs.medida === 'Prueba de habilidades'; }).length;
    if (skills === 0) out.push('Ningún estudio de Latinoamérica mide la habilidad con una prueba; solo opinión o ensayos.');
    out.push(limitations(p)[0].text);
    return out;
  }

  var single = {
    resumen: function (p) {
      return {
        preview: cap(p.findingLong) + '.',
        source: 'Resumen del paper',
        blocks: [
          { t: 'p', text: '**' + p.title + '** es ' + DESIGN[p.attrs.diseno] + ' con ' + sample(p) + where(p) + '. Encontró que ' + p.findingLong + '.' },
          { t: 'kv', rows: [['Diseño', p.attrs.diseno], ['Muestra', sample(p)], ['Herramienta', p.attrs.herramienta], ['Medida', p.instrument], ['Duración', p.attrs.duracion || 'Sin dato']] },
          { t: 'quote', text: p.quote, where: 'Resumen' }
        ]
      };
    },
    metodo: function (p) {
      return {
        preview: cap(DESIGN[p.attrs.diseno]) + ' con ' + sample(p) + where(p) + '.',
        source: 'Sección Métodos',
        blocks: [
          { t: 'p', text: cap(DESIGN[p.attrs.diseno]) + ' con ' + sample(p) + where(p) + '.' },
          { t: 'flow', steps: flowFor(p) },
          { t: 'figure', kind: p.attrs.diseno, caption: 'Esquema del estudio, dibujado por la IA a partir de la sección Métodos.' }
        ]
      };
    },
    resultados: function (p) {
      return {
        preview: cap(p.findingLong) + '.',
        source: 'Sección Resultados',
        blocks: [
          { t: 'p', text: cap(p.findingLong) + '.' },
          { t: 'chart', chart: p.chart },
          { t: 'quote', text: p.quote, where: 'Resultados' }
        ]
      };
    },
    limitaciones: function (p) {
      var items = limitations(p);
      return {
        preview: items[0].text,
        source: 'Sección Discusión + revisión de la IA',
        blocks: [{ t: 'list', items: items }]
      };
    },
    conceptos: function (p) {
      return {
        preview: p.concepts.join(' · '),
        source: 'Introducción y Discusión',
        blocks: [
          { t: 'map', center: 'Pensamiento crítico', items: p.concepts },
          { t: 'p', text: 'Conceptos con los que el paper explica sus resultados.' }
        ]
      };
    },
    terminos: function (p) {
      var rows = [];
      rows.push([p.instrument, TI.INSTRUMENTS[p.instrument] || '']);
      var d = TI.DESIGN_TERMS[p.attrs.diseno];
      if (d) rows.push(d);
      if (p.stat) rows.push(p.stat);
      return {
        preview: rows.map(function (r) { return r[0]; }).join(' · '),
        source: 'Términos detectados en el texto',
        blocks: [{ t: 'table', head: ['Término', 'Qué significa'], rows: rows }]
      };
    },
    citar: function (p) {
      var cite = p.authors + ' (' + p.year + '). ' + p.title + '. Revista de Educación y Tecnología (ejemplo), ' + p.vol + ', ' + p.pages + '. https://doi.org/10.0000/demo.' + p.id;
      return { preview: p.authors + ' (' + p.year + ')', source: 'Metadatos de Semantic Scholar', blocks: [{ t: 'cite', text: cite }] };
    }
  };

  function makeSynthesisNarrative(papers) {
    var hasZhang = papers.some(function (p) { return p.id === 'zhang'; });
    var hasJohnson = papers.some(function (p) { return p.id === 'johnson'; });
    var hasChen = papers.some(function (p) { return p.id === 'chen'; });

    var parts = [];
    if (hasZhang) {
      parts.push('Zhang et al. (2023) identifican que el uso diario no guiado de ChatGPT correlaciona negativamente con la disposición crítica en universitarios (β = −0,21)');
    }
    if (hasJohnson) {
      parts.push('Johnson (2023) aporta la perspectiva docente cualitativa, advirtiendo sobre la pérdida de razonamiento autónomo cuando los estudiantes no reciben andamiaje socrático');
    }
    if (hasChen) {
      parts.push('Chen et al. (2024) extienden el patrón a estudiantes de secundaria con una merma de 21 puntos en CTDI ante el uso frecuente');
    }
    papers.forEach(function (p) {
      if (p.id !== 'zhang' && p.id !== 'johnson' && p.id !== 'chen') {
        parts.push(p.etal + ' (' + p.year + ') reporta ' + (p.findingLong || p.finding));
      }
    });

    var conclusion = 'La integración conjunta evidencia que el impacto en el pensamiento crítico está condicionado a la mediación pedagógica y al tipo de tarea, conservando la trazabilidad de los criterios cuantitativos y cualitativos contrastados.';
    if (parts.length >= 2) {
      return parts.slice(0, -1).join('; ') + '; y ' + parts[parts.length - 1] + '. ' + conclusion;
    } else if (parts.length === 1) {
      return parts[0] + '. ' + conclusion;
    }
    return conclusion;
  }

  function compare(papers) {
    var head = ['Criterio'].concat(papers.map(function (p) { return p.short; }));
    var rows = [
      ['Diseño'].concat(papers.map(function (p) { return p.attrs.diseno || 'Sin dato'; })),
      ['Población'].concat(papers.map(function (p) { return p.attrs.poblacion || 'Sin dato'; })),
      ['Muestra'].concat(papers.map(function (p) { return sampleShort(p); })),
      ['Herramienta'].concat(papers.map(function (p) { return p.attrs.herramienta || 'Sin dato'; })),
      ['Medida'].concat(papers.map(function (p) { return p.instrument || 'Sin dato'; })),
      ['Hallazgo principal'].concat(papers.map(function (p) { return p.finding || 'Sin dato'; })),
      ['Citas'].concat(papers.map(function (p) { return String(p.citas); }))
    ];
    var hl = {}, findings = [], k = 0;
    var neg = papers.filter(function (p) { return p.dir === 'neg'; });
    var pos = papers.filter(function (p) { return p.dir === 'pos'; });
    if (neg.length && pos.length) {
      k++;
      papers.forEach(function (p, i) { if (p.dir === 'neg' || p.dir === 'pos') hl['5,' + (i + 1)] = k; });
      findings.push({ n: k, text: 'Resultados opuestos: ' + names(neg.map(function (p) { return p.short; })) + ' encuentra' + (neg.length > 1 ? 'n' : '') + ' menor pensamiento crítico; ' + names(pos.map(function (p) { return p.short; })) + ', mayor. Revisa si el uso fue libre o guiado.' });
    }
    var studies = papers.filter(function (p) { return !isReview(p); });
    if (studies.length >= 2) {
      var min = studies.reduce(function (a, b) { return a.n <= b.n ? a : b; });
      var max = studies.reduce(function (a, b) { return a.n >= b.n ? a : b; });
      var ratio = Math.round(max.n / min.n);
      if (ratio >= 5) {
        k++;
        hl['2,' + (papers.indexOf(min) + 1)] = k;
        findings.push({ n: k, text: 'La muestra de ' + min.short + ' es ' + ratio + ' veces menor que la de ' + max.short + '.' });
      }
    }
    var instruments = {};
    papers.forEach(function (p) { instruments[p.instrument] = true; });
    if (Object.keys(instruments).length > 1) {
      k++;
      papers.forEach(function (p, i) { hl['4,' + (i + 1)] = k; });
      findings.push({ n: k, text: 'Miden constructos distintos (actitud, habilidad o entrevistas): compara con cautela metodológica.' });
    }
    if (!findings.length) findings.push({ n: 0, text: 'No se detectan discrepancias severas entre estas fuentes.' });

    var narrative = makeSynthesisNarrative(papers);

    var blocks = [
      { t: 'table', head: head, rows: rows, hl: hl, rowHead: true },
      findings[0].n > 0 ? { t: 'findings', items: findings } : { t: 'p', text: findings[0].text },
      { t: 'p', text: '**Síntesis conjunta e integración:** ' + narrative },
      { t: 'p', text: '**Citas y fuentes conservadas:** ' + papers.map(function (p) { return p.authors + ' (' + p.year + ')'; }).join('; ') + '.' }
    ];

    return {
      title: 'Comparativa y Síntesis Conjunta', icon: 'columns',
      preview: findings[0].text,
      source: 'Resumen, Métodos y Resultados de ' + names(papers.map(function (p) { return p.short; })),
      blocks: blocks
    };
  }

  function question(q, papers) {
    var key = q.trim().toLowerCase();
    var shorts = papers.map(function (p) { return p.short; });
    if (key.indexOf('difieren') >= 0 && papers.length > 1) {
      var reasons = [];
      var designs = {}; papers.forEach(function (p) { designs[p.attrs.diseno] = true; });
      if (Object.keys(designs).length > 1) reasons.push('Usan diseños distintos (' + Object.keys(designs).join(', ').toLowerCase() + '): una encuesta muestra relación; un experimento, efecto.');
      var inst = {}; papers.forEach(function (p) { inst[p.instrument] = true; });
      if (Object.keys(inst).length > 1) reasons.push('Miden cosas distintas: ' + Object.keys(inst).join(', ') + '.');
      var guided = papers.filter(function (p) { return /guiad|socr|guía/i.test(p.findingLong + p.finding); });
      if (guided.length) reasons.push('Donde la IA se usó con guía (' + names(guided.map(function (p) { return p.short; })) + '), el efecto fue positivo o mixto.');
      reasons.push('Las poblaciones y países no son iguales: ' + papers.map(function (p) { return p.short + (p.pais ? ' (' + p.pais + ')' : ' (varios países)'); }).join(', ') + '.');
      return { title: q, icon: 'help', preview: reasons[0], source: 'Métodos y Resultados de ' + names(shorts), blocks: [{ t: 'p', text: 'Las diferencias se explican sobre todo por **cómo** se usó la IA y **qué** se midió:' }, { t: 'list', items: reasons }] };
    }
    if (key.indexOf('mide') >= 0 || key.indexOf('instrumento') >= 0) {
      var rows = papers.map(function (p) { return [p.short, p.instrument, TI.INSTRUMENTS[p.instrument] || '']; });
      return { title: q, icon: 'help', preview: papers.map(function (p) { return p.short + ': ' + p.instrument; }).join(' · '), source: 'Sección Métodos de cada paper', blocks: [{ t: 'table', head: ['Paper', 'Instrumento', 'Qué mide'], rows: rows }] };
    }
    if (key.indexOf('sirve') >= 0 || key.indexOf('tesis') >= 0) {
      var p = papers[0];
      var checks = relevance(p);
      var good = checks.filter(function (c) { return c.ok; }).length;
      return { title: q, icon: 'help', preview: good + ' de ' + checks.length + ' criterios a favor.', source: 'Tu pregunta + metadatos de ' + p.short, blocks: [{ t: 'checks', items: checks }, { t: 'p', text: good >= 4 ? 'Es un buen candidato para tu estado del arte.' : good >= 3 ? 'Sirve como antecedente, con reservas.' : 'Úsalo solo como contexto.' }] };
    }
    if (key.indexOf('falta') >= 0 || key.indexOf('investigar') >= 0) {
      var g = gapsFor(papers[0]);
      return { title: q, icon: 'help', preview: g[0], source: 'Comparación con los 18 papers de tu búsqueda', blocks: [{ t: 'list', items: g }] };
    }
    return {
      title: q, icon: 'help',
      preview: 'Lo más cercano a tu pregunta en ' + names(shorts) + '.',
      source: 'Texto completo de ' + names(shorts),
      blocks: [{ t: 'p', text: 'Esto es lo que dicen ' + (papers.length > 1 ? 'los papers adjuntos' : 'el paper') + ' sobre «' + q + '»:' }].concat(papers.map(function (p) { return { t: 'quote', text: p.quote, where: p.short }; }))
    };
  }

  return {
    make: function (actionId, paperIds) {
      var papers = paperIds.map(P);
      var action = TI.ACTIONS.filter(function (a) { return a.id === actionId; })[0];
      if (actionId === 'comparar') return compare(papers);
      var r = single[actionId](papers[0]);
      r.title = action.title; r.icon = action.icon;
      return r;
    },
    question: question,
    suggestions: function (count) {
      if (count >= 2) return ['¿Por qué difieren?', '¿Qué mide cada prueba?', '¿Qué falta investigar?'];
      if (count === 1) return ['¿Me sirve para mi tesis?', '¿Qué falta investigar?'];
      return [];
    }
  };
})();
