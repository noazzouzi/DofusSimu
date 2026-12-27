/* Graphiques SVG : bougies annotées et courbes. Dessinés à la largeur réelle du conteneur. */
(function (g) {
  const CC = (g.CC = g.CC || {});
  const C = (CC.chart = { specs: {} });
  let uid = 0;
  const esc = (CC.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]));
  const f1 = (x) => Math.round(x * 10) / 10;

  CC.num = (x, d = 0) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  CC.money = (x, d = 0) => (x < 0 ? '−' : '') + CC.num(Math.abs(x), d) + ' $';
  CC.pct = (x, d = 0) => (x < 0 ? '−' : '') + CC.num(Math.abs(x) * 100, d) + ' %';
  CC.signR = (x, d = 2) => (x > 0 ? '+' : x < 0 ? '−' : '') + CC.num(Math.abs(x), d) + 'R';

  C.html = function (spec, alt) {
    const id = 'c' + ++uid;
    C.specs[id] = spec;
    return '<div class="chart' + (spec.cls ? ' ' + spec.cls : '') + '" data-cid="' + id + '" style="height:' + (spec.h || 300) + 'px" role="img" aria-label="' + esc(alt || spec.alt || 'Graphique') + '"></div>';
  };

  const nice = function (lo, hi, n) {
    const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), x = raw / mag;
    const st = (x < 1.5 ? 1 : x < 3 ? 2 : x < 7 ? 5 : 10) * mag, out = [];
    for (let v = Math.ceil(lo / st) * st; v <= hi + st * 1e-6; v += st) out.push(v);
    return { ticks: out, st };
  };

  /* Bougies. spec : candles, digits, lines[{p,label,cls}], zones[{a,b,from,to,label,cls}], marks[{i,p,text,pos,cls}],
     ma[{v:[...],cls,label}], segs[{i1,p1,i2,p2,cls}], axis(bool), seps(bool) */
  C.candles = function (spec, w, h) {
    const cs = spec.candles, n = cs.length, axis = spec.axis !== false;
    const digits = spec.digits == null ? 2 : spec.digits;
    const R = axis ? Math.max(46, digits * 5 + 34) : 8, L = 6, T = 18, B = spec.time ? 24 : 12;
    let lo = Infinity, hi = -Infinity;
    for (const c of cs) { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); }
    for (const l of spec.lines || []) if (!l.free) { lo = Math.min(lo, l.p); hi = Math.max(hi, l.p); }
    for (const z of spec.zones || []) { lo = Math.min(lo, z.a, z.b); hi = Math.max(hi, z.a, z.b); }
    const pad = (hi - lo) * (spec.pad == null ? 0.09 : spec.pad) || 1;
    lo -= pad; hi += pad;
    const slots = n + (spec.room || 0), sw = (w - L - R) / slots;
    const x = (i) => L + (i + 0.5) * sw, y = (p) => T + ((hi - p) / (hi - lo)) * (h - T - B);
    const inv = (py) => hi - ((py - T) / (h - T - B)) * (hi - lo);
    let s = '';
    const right = w - R;
    if (axis) {
      for (const v of nice(lo, hi, h < 220 ? 3 : 5).ticks) {
        s += '<line class="grid" x1="' + L + '" x2="' + right + '" y1="' + f1(y(v)) + '" y2="' + f1(y(v)) + '"/>';
        s += '<text class="tick" x="' + (right + 6) + '" y="' + f1(y(v) + 4) + '">' + CC.num(v, digits) + '</text>';
      }
    }
    if (spec.seps) for (let i = 1; i < n; i++) if (cs[i].day !== cs[i - 1].day) s += '<line class="daysep" x1="' + f1(x(i) - sw / 2) + '" x2="' + f1(x(i) - sw / 2) + '" y1="' + T + '" y2="' + (h - B) + '"/>';
    if (spec.time) {
      const every = Math.ceil(64 / sw);
      let lastX = -99;
      for (let i = 0; i < n; i++) {
        if (i % every === 0 && x(i) - lastX > 48 && x(i) < right - 14) { s += '<text class="tick" text-anchor="middle" x="' + f1(Math.max(20, x(i))) + '" y="' + (h - 7) + '">' + esc(cs[i].t || i + 1) + '</text>'; lastX = x(i); }
      }
    }
    for (const z of spec.zones || []) {
      const x1 = z.from == null ? L : x(z.from) - sw / 2, x2 = z.to == null ? right : x(z.to) + sw / 2;
      s += '<rect class="zone ' + (z.cls || '') + '" x="' + f1(x1) + '" y="' + f1(y(Math.max(z.a, z.b))) + '" width="' + f1(Math.max(1, x2 - x1)) + '" height="' + f1(Math.abs(y(z.a) - y(z.b))) + '"/>';
      if (z.label) s += '<text class="lab" x="' + f1(x1 + 5) + '" y="' + f1(y(Math.max(z.a, z.b)) - 5) + '">' + esc(z.label) + '</text>';
    }
    const bw = Math.max(1.5, Math.min(13, sw * 0.66));
    for (let i = 0; i < n; i++) {
      const c = cs[i], up = c.c >= c.o, X = x(i), yo = y(Math.max(c.o, c.c)), yc = y(Math.min(c.o, c.c));
      s += '<g class="' + (up ? 'up' : 'dn') + (spec.dim && i < spec.dim ? ' dim' : '') + '"><line x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + f1(y(c.h)) + '" y2="' + f1(y(c.l)) + '"/>' +
        '<rect x="' + f1(X - bw / 2) + '" y="' + f1(yo) + '" width="' + f1(bw) + '" height="' + f1(Math.max(1.2, yc - yo)) + '" rx="' + (bw > 5 ? 1 : 0) + '"/></g>';
    }
    for (const m of spec.ma || []) {
      let d = '', pen = false;
      m.v.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + f1(x(i)) + ' ' + f1(y(v)); pen = true; });
      s += '<path class="ma ' + (m.cls || '') + '" d="' + d + '"/>';
    }
    for (const q of spec.segs || []) s += '<line class="seg ' + (q.cls || '') + '" x1="' + f1(x(q.i1)) + '" y1="' + f1(y(q.p1)) + '" x2="' + f1(x(q.i2)) + '" y2="' + f1(y(q.p2)) + '"/>';
    /* Étiquettes de niveaux : décalées si elles se chevauchent. */
    const ys = [];
    for (const l of spec.lines || []) {
      const Y = y(l.p);
      if (Y < 0 || Y > h) continue;
      s += '<line class="lvl ' + (l.cls || '') + '" x1="' + L + '" x2="' + right + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"' + (l.drag ? ' data-drag="' + l.drag + '"' : '') + '/>';
      if (l.drag) s += '<rect class="grab" data-drag="' + l.drag + '" x="' + L + '" y="' + f1(Y - 11) + '" width="' + f1(right - L) + '" height="22"/>';
      if (l.label) {
        let ly = Y - 5;
        while (ys.some((v) => Math.abs(v - ly) < 14)) ly += 15;
        ys.push(ly);
        s += '<text class="lab ' + (l.cls || '') + '" x="' + (l.side === 'left' ? L + 4 : right - 6) + '" text-anchor="' + (l.side === 'left' ? 'start' : 'end') + '" y="' + f1(ly) + '">' + esc(l.label) + '</text>';
      }
    }
    for (const m of spec.marks || []) {
      const above = m.pos !== 'below', c = cs[m.i], p = m.p != null ? m.p : above ? c.h : c.l, Y = y(p) + (above ? -7 : 16);
      const X = Math.min(right - 8, Math.max(12, x(m.i)));
      if (m.dot) s += '<circle class="dot" cx="' + f1(x(m.i)) + '" cy="' + f1(y(p)) + '" r="4"/>';
      if (m.text) s += '<text class="mark ' + (m.cls || '') + '" text-anchor="' + (m.anchor || (X > right - 60 ? 'end' : X < 50 ? 'start' : 'middle')) + '" x="' + f1(X) + '" y="' + f1(Math.max(11, Math.min(h - 3, Y))) + '">' + esc(m.text) + '</text>';
    }
    s += '<g class="hover"></g>';
    return { svg: '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + s + '</svg>', x, y, inv, sw, L, right, T, B, n, digits };
  };

  /* Courbes. spec.series[{name, v:[...], cls, step}], spec.refs[{p,label}], spec.yf formateur, spec.xl(i) étiquette. */
  C.lines = function (spec, w, h) {
    const N = Math.max(...spec.series.map((s) => s.v.length), 2), R = spec.right == null ? 14 : spec.right, T = 14, B = 26;
    let lo = spec.min != null ? spec.min : Infinity, hi = spec.max != null ? spec.max : -Infinity;
    for (const q of spec.series) for (const v of q.v) if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (const r of spec.refs || []) { lo = Math.min(lo, r.p); hi = Math.max(hi, r.p); }
    if (hi === lo) { hi += 1; lo -= 1; }
    if (spec.min == null) lo -= (hi - lo) * 0.06;
    if (spec.max == null) hi += (hi - lo) * 0.06;
    const yf = spec.yf || ((v) => CC.num(v, 0));
    const tk = nice(lo, hi, h < 200 ? 3 : 5).ticks;
    const L = Math.max(...tk.map((t) => yf(t).length)) * 7 + 12;
    const x = (i) => L + (i / (N - 1)) * (w - L - R), y = (p) => T + ((hi - p) / (hi - lo)) * (h - T - B);
    let s = '';
    for (const v of tk) s += '<line class="grid" x1="' + L + '" x2="' + (w - R) + '" y1="' + f1(y(v)) + '" y2="' + f1(y(v)) + '"/><text class="tick" text-anchor="end" x="' + (L - 7) + '" y="' + f1(y(v) + 4) + '">' + yf(v) + '</text>';
    const xl = spec.xl || ((i) => String(i));
    const cnt = Math.max(2, Math.min(6, Math.floor(w / 110)));
    for (let k = 0; k <= cnt; k++) { const i = Math.round((k / cnt) * (N - 1)); const t = xl(i); if (t) s += '<text class="tick" text-anchor="' + (k === 0 ? 'start' : k === cnt ? 'end' : 'middle') + '" x="' + f1(x(i)) + '" y="' + (h - 7) + '">' + esc(t) + '</text>'; }
    for (const r of spec.refs || []) s += '<line class="ref" x1="' + L + '" x2="' + (w - R) + '" y1="' + f1(y(r.p)) + '" y2="' + f1(y(r.p)) + '"/><text class="lab" text-anchor="' + (r.left ? 'start' : 'end') + '" x="' + (r.left ? L + 4 : w - R - 4) + '" y="' + f1(y(r.p) - 5) + '">' + esc(r.label) + '</text>';
    for (const q of spec.series) {
      let d = '', pen = false, last = null;
      q.v.forEach((v, i) => {
        if (v == null) { pen = false; return; }
        if (pen && q.step) d += 'H' + f1(x(i));
        d += (pen ? (q.step ? 'V' + f1(y(v)) : 'L' + f1(x(i)) + ' ' + f1(y(v))) : 'M' + f1(x(i)) + ' ' + f1(y(v)));
        pen = true; last = [x(i), y(v)];
      });
      s += '<path class="line ' + (q.cls || 's1') + '" d="' + d + '"/>';
      if (q.dot && last) s += '<circle class="enddot ' + (q.cls || 's1') + '" cx="' + f1(last[0]) + '" cy="' + f1(last[1]) + '" r="5"/>';
    }
    s += '<g class="hover"></g>';
    return { svg: '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + s + '</svg>', x, y, L, right: w - R, T, B, n: N, sw: (w - L - R) / (N - 1), yf };
  };

  C.draw = function (el) {
    const spec = C.specs[el.dataset.cid];
    if (!spec) return;
    const w = Math.floor(el.clientWidth);
    if (w < 40) return;
    const h = spec.h || 300;
    const m = spec.series ? C.lines(spec, w, h) : C.candles(spec, w, h);
    el.innerHTML = m.svg + '<div class="readout" aria-hidden="true"></div>';
    el._m = m; el._w = w;
  };
  C.mount = function (root) {
    root.querySelectorAll('.chart[data-cid]').forEach((el) => { C.draw(el); if (C.ro) C.ro.observe(el); });
  };
  C.update = function (el, spec) { C.specs[el.dataset.cid] = spec; C.draw(el); };

  if (typeof document !== 'undefined') {
    if (typeof ResizeObserver !== 'undefined') C.ro = new ResizeObserver((es) => es.forEach((e) => { if (Math.abs(e.target.clientWidth - (e.target._w || 0)) > 2) C.draw(e.target); }));
    const clear = (el) => { const h = el.querySelector('.hover'), r = el.querySelector('.readout'); if (h) h.innerHTML = ''; if (r) r.textContent = ''; };
    let cur = null;
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.chart[data-cid]');
      if (cur && cur !== el) { clear(cur); cur = null; }
      if (!el || !el._m) return;
      cur = el;
      const m = el._m, spec = C.specs[el.dataset.cid], b = el.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      const hov = el.querySelector('.hover'), out = el.querySelector('.readout');
      if (spec.series) {
        const i = Math.max(0, Math.min(m.n - 1, Math.round((px - m.L) / m.sw)));
        let s = '<line class="cross" x1="' + f1(m.x(i)) + '" x2="' + f1(m.x(i)) + '" y1="' + m.T + '" y2="' + (spec.h - m.B) + '"/>', t = [];
        for (const q of spec.series) if (q.v[i] != null) { s += '<circle class="enddot ' + (q.cls || 's1') + '" cx="' + f1(m.x(i)) + '" cy="' + f1(m.y(q.v[i])) + '" r="4"/>'; t.push(q.name + ' : ' + m.yf(q.v[i])); }
        hov.innerHTML = s;
        out.textContent = ((spec.xl ? spec.xl(i) || i : i) + ' · ' + t.join(' · '));
      } else {
        const i = Math.floor((px - m.L) / m.sw);
        if (i < 0 || i >= m.n) { clear(el); return; }
        const c = spec.candles[i];
        hov.innerHTML = '<line class="cross" x1="' + f1(m.x(i)) + '" x2="' + f1(m.x(i)) + '" y1="' + m.T + '" y2="' + ((spec.h || 300) - m.B) + '"/>' + (py > m.T && py < (spec.h || 300) - m.B ? '<line class="cross" x1="' + m.L + '" x2="' + m.right + '" y1="' + f1(py) + '" y2="' + f1(py) + '"/>' : '');
        const d = m.digits;
        out.textContent = spec.noread ? '' : (c.t ? c.t + ' · ' : '') + 'O ' + CC.num(c.o, d) + ' · H ' + CC.num(c.h, d) + ' · L ' + CC.num(c.l, d) + ' · C ' + CC.num(c.c, d);
      }
    });
    document.addEventListener('pointerleave', () => { if (cur) { clear(cur); cur = null; } });
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
