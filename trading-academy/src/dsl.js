/* Petits blocs pour écrire les leçons. */
(function (g) {
  const CC = (g.CC = g.CC || {});
  CC._ask = [];
  CC.dsl = {
    P: (h) => '<p>' + h + '</p>',
    H: (h) => '<h2>' + h + '</h2>',
    UL: (...a) => '<ul>' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>',
    OL: (...a) => '<ol>' + a.map((x) => '<li>' + x + '</li>').join('') + '</ol>',
    KEY: (h) => '<p class="keyw"><span class="key">' + h + '</span></p>',
    WARN: (h) => '<div class="warnbox"><b>Piège</b><p>' + h + '</p></div>',
    EX: (h) => '<div class="exbox"><b>Exemple</b>' + h + '</div>',
    TAB: (head, rows) => '<div class="scroll"><table class="data"><thead><tr>' + head.map((x) => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>',
    CHART: (spec, cap) => () => '<figure>' + CC.chart.html(typeof spec === 'function' ? spec() : spec, String(cap || '').replace(/<[^>]+>/g, '')) + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>',
    ASK: (q, o, a, why) => () => { const k = CC._ask.push({ q, o, a, why }) - 1; return '<div class="ask" data-k="' + k + '"><p><span class="asklab">À toi</span> ' + q + '</p><div class="opts">' + o.map((x, i) => '<button data-act="ask" data-v="' + i + '">' + x + '</button>').join('') + '</div></div>'; },
    TOOL: (k, t) => () => '<section class="toolbox"><h3>' + t + '</h3>' + CC.widgetHTML(k) + '</section>',
    GO: (href, t) => '<p><a class="btn ghost" href="' + href + '">' + t + '</a></p>',
    q: (q, o, a, why, fixed) => ({ q, o, a, why, fixed: !!fixed }),
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
