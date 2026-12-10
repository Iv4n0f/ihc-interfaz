/* Íconos y bloques de texto enriquecido (párrafos, tablas, gráficos, diagramas, figuras). */
window.TI = window.TI || {};

TI.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

TI.ICONS = {
  grip: '<circle cx="9" cy="6" r="1.7" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.7" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.7" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.7" fill="currentColor" stroke="none"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevUp: '<path d="m18 15-6-6-6 6"/>',
  undo: '<path d="M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  redo: '<path d="M21 7v6h-6M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>',
  fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  layers: '<path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  bar: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>',
  flow: '<rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="9" width="6" height="6" rx="1"/><path d="M8 12h8M13 9l3 3-3 3"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
  map: '<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/><path d="M6 6.5 9.5 10M18 6.5 14.5 10M6 17.5 9.5 14M18 17.5 14.5 14"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5H3v7h4c0 3-1 5-4 6zM14 21c3 0 7-1 7-8V5h-7v7h4c0 3-1 5-4 6z"/>',
  columns: '<path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7m0-18H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7m0-18v18"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  reset: '<path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/>',
  gap: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  arrowDown: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  approx: '<path d="M4 12c2.5-4 5-4 7.5 0s5 4 7.5 0"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.3 2.3 4.7-4.6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  minus: '<path d="M5 12h14"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2zM19 3v4M21 5h-4"/>'
};

/* Formato de números largos en bloques (chunking). */
TI.fmtNum = function (n) {
  var s = String(n == null ? '' : n);
  if (!/^\d{4,}$/.test(s)) return s;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
};

/* Dirección del hallazgo: ícono + texto + color (codificación redundante). */
TI.dirInfo = function (p) {
  if (!p || !p.dir) return null;
  if (p.dir === 'pos') return { key: 'pos', label: 'Efecto positivo', short: 'Positivo', icon: 'arrowUp', title: 'El estudio reporta un efecto positivo sobre el pensamiento crítico.' };
  if (p.dir === 'neg') return { key: 'neg', label: 'Efecto negativo', short: 'Negativo', icon: 'arrowDown', title: 'El estudio reporta un efecto negativo sobre el pensamiento crítico.' };
  if (p.dir === 'neutro') return { key: 'neutral', label: 'Sin efecto', short: 'Sin efecto', icon: 'approx', title: 'El estudio no encontró una diferencia clara.' };
  return { key: 'mix', label: 'Resultado mixto', short: 'Mixto', icon: 'approx', title: 'El estudio reporta resultados que dependen del contexto o la tarea.' };
};

TI.icon = function (name, size, extra) {
  size = size || 16;
  return '<svg class="ic ' + (extra || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TI.ICONS[name] || '') + '</svg>';
};

(function () {
  var esc = TI.esc;
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }

  function marker(n) { return '<span class="marker" aria-label="Hallazgo ' + n + '">' + n + '</span>'; }

  var chartSeq = 0;
  function chartSVG(c) {
    var k = c.series.length;
    var W = 400, H = 214, L = 42, R = 14, T = k > 1 ? 38 : 16, B = 46;
    var pw = W - L - R, ph = H - T - B;
    var all = []; c.series.forEach(function (s) { all = all.concat(s.values); });
    /* Dos tonos con luminancia distinta + trama + marcadores distintos:
       el color nunca es la única señal. */
    var colors = [
      { fill: '#4A30BD', stroke: '#4A30BD', text: '#3D259F' },
      { fill: '#0F766E', stroke: '#0F766E', text: '#0B5D54' },
      { fill: '#B45309', stroke: '#B45309', text: '#8A4B00' }
    ];
    var uid = 'chart' + (++chartSeq);
    var defs = '<defs>';
    colors.forEach(function (col, si) {
      defs += '<pattern id="' + uid + '-p' + si + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<rect width="7" height="7" fill="' + col.fill + '"/>' +
        '<line x1="0" y1="0" x2="0" y2="7" stroke="#fff" stroke-width="2.4" opacity=".5"/>' +
        '</pattern>';
    });
    defs += '</defs>';

    var out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="' + uid + '-t ' + uid + '-d">' +
      '<title id="' + uid + '-t">' + esc(c.title) + '</title>' +
      '<desc id="' + uid + '-d">' + esc(c.series.map(function (s) { return s.name + ': ' + s.values.join(', '); }).join('; ')) + '</desc>' + defs;

    var lo, hi;
    if (c.kind === 'line') {
      lo = Math.min.apply(null, all); hi = Math.max.apply(null, all);
      var pad = (hi - lo) * 0.25 || 1; lo -= pad; hi += pad;
    } else { lo = 0; hi = Math.max.apply(null, all) * 1.15; }
    var y = function (v) { return T + ph - (v - lo) / (hi - lo) * ph; };
    var num = function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); };

    for (var g = 0; g <= 3; g++) {
      var gv = lo + (hi - lo) * g / 3, gy = y(gv);
      out += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '" class="grid"/>';
      out += '<text x="' + (L - 6) + '" y="' + (gy + 4) + '" text-anchor="end" class="axis">' + num(gv) + '</text>';
    }
    var n = c.labels.length, step = pw / n;
    c.labels.forEach(function (lab, i) {
      out += '<text x="' + (L + step * i + step / 2) + '" y="' + (H - B + 18) + '" text-anchor="middle" class="axis lab">' + esc(lab) + '</text>';
    });

    if (c.kind === 'line') {
      c.series.forEach(function (s, si) {
        var col = colors[si % colors.length];
        var pts = s.values.map(function (v, i) { return [L + step * i + step / 2, y(v)]; });
        out += '<polyline fill="none" stroke="' + col.stroke + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"' +
          (si === 1 ? ' stroke-dasharray="6 4"' : '') +
          ' points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>';
        pts.forEach(function (p) {
          out += si === 1
            ? '<rect x="' + (p[0] - 3) + '" y="' + (p[1] - 3) + '" width="6" height="6" fill="' + col.fill + '" stroke="#fff" stroke-width="1"/>'
            : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" fill="' + col.fill + '" stroke="#fff" stroke-width="1"/>';
        });
        var last = pts[pts.length - 1];
        out += '<text x="' + (last[0] - 5) + '" y="' + (last[1] + (si === 0 ? -9 : 17)) + '" text-anchor="end" class="series" fill="' + col.text + '">' + esc(s.name) + '</text>';
      });
    } else {
      var bw = Math.min(46, step / (k + 0.8));
      c.series.forEach(function (s, si) {
        var col = colors[si % colors.length];
        s.values.forEach(function (v, i) {
          var x = L + step * i + step / 2 - (bw * k) / 2 + bw * si;
          var yy = y(v);
          var fill = si === 1 ? 'url(#' + uid + '-p1)' : col.fill;
          out += '<rect x="' + x + '" y="' + yy + '" width="' + (bw - 3) + '" height="' + (T + ph - yy) + '" rx="3" fill="' + fill + '"/>';
          out += '<text x="' + (x + (bw - 3) / 2) + '" y="' + (yy - 5) + '" text-anchor="middle" class="val">' + num(v) + '</text>';
        });
      });
    }

    /* Leyenda con muestras grandes (14 × 14) para discriminación periférica. */
    if (k > 1) {
      var lx = L;
      c.series.forEach(function (s, si) {
        var col = colors[si % colors.length];
        var sw = si === 1 ? 'url(#' + uid + '-p1)' : col.fill;
        out += '<rect x="' + lx + '" y="7" width="14" height="14" rx="3" fill="' + sw + '" stroke="rgba(0,0,0,.18)"/>' +
          '<text x="' + (lx + 19) + '" y="18" class="axis">' + esc(s.name) + '</text>';
        lx += 38 + s.name.length * 6.2;
      });
    }
    out += '</svg>';

    /* Tabla de datos: alternativa textual y verificación visual. */
    var table = '<details class="chart-data"><summary>Ver datos de la gráfica</summary><table>' +
      '<thead><tr><th scope="col">Categoría</th>' + c.series.map(function (s) { return '<th scope="col">' + esc(s.name) + '</th>'; }).join('') + '</tr></thead><tbody>';
    c.labels.forEach(function (lab, i) {
      table += '<tr><th scope="row">' + esc(lab) + '</th>' + c.series.map(function (s) { return '<td>' + esc(TI.fmtNum(s.values[i])) + '</td>'; }).join('') + '</tr>';
    });
    table += '</tbody></table></details>';

    return '<figure class="b-chart"><figcaption>' + esc(c.title) + (c.unit ? ' <span>(' + esc(c.unit) + ')</span>' : '') + '</figcaption>' + out + table + '</figure>';
  }

  function mapSVG(center, items) {
    var W = 400, H = 210, cx = W / 2, cy = H / 2;
    var out = '<svg class="cmap" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mapa de conceptos: ' + esc(items.join(', ')) + '">';
    var pos = items.map(function (t, i) {
      var a = -Math.PI / 2 + (Math.PI * 2 * i) / items.length + (items.length === 3 ? Math.PI / 6 : Math.PI / 4);
      return [cx + Math.cos(a) * 140, cy + Math.sin(a) * 72, t];
    });
    pos.forEach(function (p) { out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#B9ACF2" stroke-width="2"/>'; });
    out += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="74" ry="24" fill="#5B3FD9"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" class="cmap-c">' + esc(center) + '</text>';
    pos.forEach(function (p) {
      var w = Math.min(150, p[2].length * 7 + 20);
      out += '<rect x="' + (p[0] - w / 2) + '" y="' + (p[1] - 14) + '" width="' + w + '" height="28" rx="14" fill="#fff" stroke="#B9ACF2"/>';
      out += '<text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" class="cmap-i">' + esc(p[2]) + '</text>';
    });
    return out + '</svg>';
  }

  function person(x, y, fill) {
    return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + fill + '"/><path d="M' + (x - 9) + ' ' + (y + 20) + 'q9 -14 18 0z" fill="' + fill + '"/>';
  }
  function people(x, y, n, fill) { var s = ''; for (var i = 0; i < n; i++) s += person(x + i * 20, y, fill); return s; }
  function figureSVG(kind) {
    var s = '<svg class="fig" viewBox="0 0 400 140" role="img" aria-label="Esquema del estudio: ' + esc(kind) + '">';
    var P = '#5B3FD9', L = '#B9ACF2', G = '#A9A6B8';
    var arrow = function (x1, x2, y) { return '<path d="M' + x1 + ' ' + y + 'H' + x2 + '" stroke="' + G + '" stroke-width="2"/><path d="M' + x2 + ' ' + (y - 5) + 'l7 5-7 5z" fill="' + G + '"/>'; };
    var sheet = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="52" height="66" rx="4" fill="#fff" stroke="' + G + '" stroke-width="1.5"/><path d="M' + (x + 10) + ' ' + (y + 16) + 'h32M' + (x + 10) + ' ' + (y + 28) + 'h32M' + (x + 10) + ' ' + (y + 40) + 'h22M' + (x + 10) + ' ' + (y + 52) + 'h28" stroke="' + L + '" stroke-width="3"/>'; };
    if (kind === 'Experimento') {
      s += people(30, 22, 3, G) + '<text x="50" y="66" class="fig-t">Control</text>';
      s += people(30, 84, 3, P) + '<text x="50" y="128" class="fig-t">Con IA</text>';
      s += arrow(110, 200, 70) + sheet(220, 37) + '<text x="246" y="122" text-anchor="middle" class="fig-t">Prueba final</text>';
      s += arrow(285, 330, 70) + '<rect x="342" y="56" width="10" height="28" fill="' + G + '"/><rect x="358" y="40" width="10" height="44" fill="' + P + '"/>';
    } else if (kind === 'Encuesta') {
      s += people(20, 30, 5, P) + people(20, 80, 5, L) + '<text x="60" y="130" text-anchor="middle" class="fig-t">Muchos participantes</text>';
      s += arrow(125, 190, 70) + sheet(210, 37) + '<text x="236" y="122" text-anchor="middle" class="fig-t">Cuestionario</text>';
      s += arrow(275, 320, 70) + '<path d="M335 100 L355 80 L370 88 L390 50" fill="none" stroke="' + P + '" stroke-width="3"/><text x="362" y="122" text-anchor="middle" class="fig-t">Relación</text>';
    } else if (kind === 'Longitudinal') {
      s += '<path d="M30 70H370" stroke="' + G + '" stroke-width="2"/>';
      [70, 200, 330].forEach(function (x, i) { s += '<circle cx="' + x + '" cy="70" r="14" fill="' + (i === 2 ? P : L) + '"/><text x="' + x + '" y="105" text-anchor="middle" class="fig-t">Medición ' + (i + 1) + '</text>'; });
      s += people(150, 18, 3, P) + '<text x="200" y="130" text-anchor="middle" class="fig-t">Las mismas personas a lo largo del tiempo</text>';
    } else if (kind === 'Revisión sistemática') {
      for (var i = 0; i < 5; i++) s += '<rect x="' + (20 + i * 8) + '" y="' + (30 + i * 6) + '" width="48" height="60" rx="3" fill="#fff" stroke="' + G + '"/>';
      s += '<text x="64" y="128" text-anchor="middle" class="fig-t">Estudios encontrados</text>';
      s += arrow(110, 160, 70) + '<path d="M175 35h90l-30 40v30l-30 10v-40z" fill="' + L + '"/><text x="220" y="128" text-anchor="middle" class="fig-t">Criterios</text>';
      s += arrow(275, 315, 70) + '<rect x="330" y="45" width="48" height="60" rx="3" fill="#fff" stroke="' + P + '" stroke-width="2"/><text x="354" y="128" text-anchor="middle" class="fig-t">Síntesis</text>';
    } else {
      s += people(40, 50, 2, P) + '<rect x="100" y="24" width="120" height="40" rx="14" fill="' + L + '"/><text x="160" y="49" text-anchor="middle" class="fig-t">¿Cómo la usas?</text>';
      s += arrow(235, 290, 70) + '<rect x="305" y="40" width="80" height="22" rx="11" fill="#fff" stroke="' + P + '"/><rect x="305" y="70" width="80" height="22" rx="11" fill="#fff" stroke="' + P + '"/><text x="345" y="122" text-anchor="middle" class="fig-t">Temas</text>';
    }
    return s + '</svg>';
  }

  var R = {
    p: function (b) { return '<p>' + inline(b.text) + '</p>'; },
    kv: function (b) {
      return '<dl class="b-kv">' + b.rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
    },
    list: function (b) {
      var kinds = {};
      b.items.forEach(function (it) { if (typeof it !== 'string' && it.by) kinds[it.by] = true; });
      var keys = Object.keys(kinds);
      var showTags = keys.length > 1;
      var legend = '';
      if (keys.length === 1) {
        legend = '<p class="b-legend">' + TI.icon(keys[0] === 'paper' ? 'file' : 'sparkles', 12) +
          (keys[0] === 'paper' ? 'Todo lo anterior proviene del paper.' : 'Marcado por la IA a partir del texto del paper.') + '</p>';
      }
      return legend + '<ul class="b-list">' + b.items.map(function (it) {
        if (typeof it === 'string') return '<li>' + inline(it) + '</li>';
        var tag = showTags && it.by ? '<span class="by ' + (it.by === 'paper' ? 'by-paper' : 'by-ia') + '">' + (it.by === 'paper' ? 'Del paper' : 'IA') + '</span>' : '';
        return '<li>' + inline(it.text) + (tag ? ' ' + tag : '') + '</li>';
      }).join('') + '</ul>';
    },
    checks: function (b) {
      return '<ul class="b-checks">' + b.items.map(function (c) {
        return '<li class="' + (c.ok ? 'ok' : 'no') + '">' + TI.icon(c.ok ? 'check' : 'x', 14) + '<span>' + esc(c.text) + '</span></li>';
      }).join('') + '</ul>';
    },
    table: function (b) {
      var h = '<div class="b-table-wrap"><table class="b-table"><thead><tr>' + b.head.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
      b.rows.forEach(function (row, r) {
        h += '<tr>';
        row.forEach(function (cell, c) {
          var m = b.hl && b.hl[r + ',' + c];
          var tagName = (b.rowHead && c === 0) ? 'th scope="row"' : 'td';
          h += '<' + tagName + (m ? ' class="hl"' : '') + '>' + (m ? '<span class="cell">' + esc(cell) + marker(m) + '</span>' : esc(cell)) + '</' + tagName.split(' ')[0] + '>';
        });
        h += '</tr>';
      });
      return h + '</tbody></table></div>';
    },
    findings: function (b) {
      return '<ol class="b-findings">' + b.items.map(function (f) { return '<li>' + marker(f.n) + '<span>' + esc(f.text) + ' <a href="#" class="link" data-act="noop">Ver citas</a></span></li>'; }).join('') + '</ol>';
    },
    chart: function (b) { return chartSVG(b.chart); },
    flow: function (b) {
      return '<ol class="b-flow">' + b.steps.map(function (s) { return '<li><strong>' + esc(s[0]) + '</strong><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>';
    },
    map: function (b) { return '<figure class="b-map">' + mapSVG(b.center, b.items) + '</figure>'; },
    figure: function (b) { return '<figure class="b-figure">' + figureSVG(b.kind) + '<figcaption>' + esc(b.caption) + '</figcaption></figure>'; },
    quote: function (b) { return '<blockquote class="b-quote">' + esc(b.text) + '<cite>' + esc(b.where) + '</cite></blockquote>'; },
    cite: function (b) {
      return '<div class="b-cite"><p>' + esc(b.text) + '</p><button type="button" class="btn-sm" data-act="copy" data-text="' + esc(b.text) + '">' + TI.icon('copy', 14) + 'Copiar</button></div>';
    }
  };

  TI.renderBlocks = function (blocks) {
    return blocks.map(function (b) { return (R[b.t] || R.p)(b); }).join('');
  };
})();
