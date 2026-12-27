/* Marché fictif (graphiques d'exercice), import CSV et moteur du simulateur de challenge. */
(function (g) {
  const CC = (g.CC = g.CC || {});
  const M = CC.maths;
  const K = (CC.market = {});

  /* Construit des bougies qui passent par des points imposés : [[nbBougies, prix], ...].
     Le bruit est un pont brownien : le chemin est irrégulier mais arrive au point demandé. */
  K.path = function (start, legs, noise, seed) {
    const r = M.rng(seed), out = [], SUB = 6;
    let px = start;
    for (const [bars, target] of legs) {
      const steps = bars * SUB, from = px, w = [0];
      for (let i = 1; i <= steps; i++) w.push(w[i - 1] + M.gauss(r));
      const at = (i) => from + ((target - from) * i) / steps + ((w[i] - (w[steps] * i) / steps) * noise) / Math.sqrt(SUB);
      for (let b = 0; b < bars; b++) {
        const pts = [];
        for (let s = 0; s <= SUB; s++) pts.push(at(b * SUB + s));
        out.push({ o: pts[0], c: pts[SUB], h: Math.max(...pts), l: Math.min(...pts) });
      }
      px = target;
    }
    return out;
  };

  /* Points pivots : plus haut / plus bas entouré de k bougies plus basses / plus hautes. */
  K.swings = function (cs, k = 3) {
    const out = [];
    for (let i = k; i < cs.length - k; i++) {
      let hi = true, lo = true;
      for (let j = i - k; j <= i + k; j++) {
        if (j === i) continue;
        if (cs[j].h >= cs[i].h) hi = false;
        if (cs[j].l <= cs[i].l) lo = false;
      }
      if (hi) out.push({ i, p: cs[i].h, t: 'H' });
      if (lo) out.push({ i, p: cs[i].l, t: 'L' });
    }
    return out;
  };

  K.atr = function (cs, end, n = 14) {
    let s = 0, c = 0;
    for (let i = Math.max(1, end - n + 1); i <= end; i++) {
      s += Math.max(cs[i].h - cs[i].l, Math.abs(cs[i].h - cs[i - 1].c), Math.abs(cs[i].l - cs[i - 1].c));
      c++;
    }
    return c ? s / c : cs[end].h - cs[end].l;
  };
  K.sma = (cs, n) => {
    let s = 0;
    return cs.map((c, i) => { s += c.c; if (i >= n) s -= cs[i - n].c; return i >= n - 1 ? s / n : null; });
  };

  /* Séquence M15 fictive pour le simulateur : régimes de tendance / range, volatilité par session.
     Aucun avantage statistique garanti : on y travaille l'exécution et la discipline, pas la stratégie. */
  K.session = function (seed, days = 40, base = 1.1, unit = 0.0001) {
    const r = M.rng(seed), out = [];
    let px = base, drift = 0, left = 0, mid = base, regime = 0, vol = 1;
    for (let d = 0; d < days; d++) {
      const newsAt = r() < 0.25 ? 50 + Math.floor(r() * 12) : -1;
      for (let b = 0; b < 96; b++) {
        if (left <= 0) {
          const x = r();
          regime = x < 0.3 ? 1 : x < 0.6 ? -1 : 0;
          left = 40 + Math.floor(r() * 110);
          drift = regime * (0.55 + r() * 0.6);
          mid = px;
        }
        left--;
        const h = b / 4;
        const s = h < 7 ? 0.55 : h < 10 ? 1.25 : h < 13 ? 0.9 : h < 17 ? 1.4 : h < 20 ? 0.85 : 0.5;
        vol = 0.92 * vol + 0.08 * (0.6 + r() * 0.8);
        const sig = 8 * s * vol * (b === newsAt ? 4 : 1);
        const pull = regime === 0 ? (-(px - mid) / unit) * 0.035 : 0;
        let p = px, hi = px, lo = px;
        for (let k = 0; k < 6; k++) {
          p += (((drift * s + pull) / 6) + (M.gauss(r) * sig) / Math.sqrt(6)) * unit;
          hi = Math.max(hi, p); lo = Math.min(lo, p);
        }
        out.push({ o: px, h: hi, l: lo, c: p, day: d, t: String(Math.floor(h)).padStart(2, '0') + ':' + String((b % 4) * 15).padStart(2, '0'), news: b === newsAt });
        px = p;
      }
    }
    return out;
  };

  /* Lecture d'un export TradingView / MT4 / MT5. Colonnes reconnues : date, time, open, high, low, close. */
  K.parseCSV = function (text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) throw new Error('Fichier vide.');
    const sep = [';', '\t', ','].map((s) => [s, lines[0].split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const split = (l) => l.split(sep).map((x) => x.trim().replace(/^["<]|[">]$/g, ''));
    let head = split(lines[0]).map((x) => x.toLowerCase());
    let idx = { date: head.indexOf('date'), time: head.indexOf('time'), o: head.indexOf('open'), h: head.indexOf('high'), l: head.indexOf('low'), c: head.indexOf('close') };
    let body = lines.slice(1);
    if (idx.o < 0) {
      if (!/^\d/.test(head[0])) throw new Error('Colonnes open, high, low, close introuvables.');
      body = lines;
      idx = head.length >= 6 && /^\d{1,2}:\d{2}/.test(head[1]) ? { date: 0, time: 1, o: 2, h: 3, l: 4, c: 5 } : { date: -1, time: 0, o: 1, h: 2, l: 3, c: 4 };
    }
    const num = (s) => Number(String(s).replace(',', '.'));
    const out = [];
    let day = -1, last = null;
    for (const line of body) {
      const f = split(line);
      const o = num(f[idx.o]), h = num(f[idx.h]), l = num(f[idx.l]), c = num(f[idx.c]);
      if (![o, h, l, c].every((x) => Number.isFinite(x) && x > 0)) continue;
      if (h < Math.max(o, c) || l > Math.min(o, c)) continue;
      let stamp = idx.date >= 0 ? f[idx.date] + ' ' + (idx.time >= 0 ? f[idx.time] : '') : f[idx.time];
      if (/^\d{9,13}$/.test(stamp)) stamp = new Date(Number(stamp) * (stamp.length > 11 ? 1 : 1000)).toISOString().replace('T', ' ');
      stamp = stamp.replace('T', ' ');
      const dkey = stamp.split(' ')[0];
      if (dkey !== last) { day++; last = dkey; }
      const tm = (stamp.split(' ')[1] || '').slice(0, 5);
      out.push({ o, h, l, c, day, t: tm, date: dkey });
    }
    if (out.length < 120) throw new Error('Il faut au moins 120 bougies valides (trouvées : ' + out.length + ').');
    return out;
  };

  /* ---------- Moteur du simulateur ---------- */
  K.programs = {
    cfd: { name: 'Type CFD, phase 1', note: 'objectif 10 %, perte du jour 5 %, perte totale 10 % fixe', balance: 10000, target: 0.1, daily: 0.05, maxDD: 0.1, ddType: 'static', lock: false, minDays: 4 },
    cfd2: { name: 'Type CFD, phase 2', note: 'objectif 5 %, perte du jour 5 %, perte totale 10 % fixe', balance: 10000, target: 0.05, daily: 0.05, maxDD: 0.1, ddType: 'static', lock: false, minDays: 4 },
    futures: { name: 'Type futures 50K', note: 'objectif 3 000 $, plancher suiveur de 2 000 $ calculé en fin de journée, bloqué à 50 000 $', balance: 50000, target: 0.06, daily: 0, maxDD: 0.04, ddType: 'eod', lock: true, minDays: 2 },
  };

  /* Limites personnelles, plus strictes que celles de la prop firm : 3 trades ou 2 pertes par jour. */
  K.locked = function (s, bar) {
    const t = s.trades.filter((x) => x.dayIn === bar.day), l = t.filter((x) => x.r < -0.2).length;
    return l >= 2 ? '2 pertes aujourd’hui' : t.length >= 3 ? '3 trades aujourd’hui' : '';
  };

  K.newSim = function ({ program, source, seed, unit, value, step, spread, digits, startAt }) {
    const P = K.programs[program];
    return {
      program, source, seed, unit, value, step, spread, digits, i: startAt, startAt,
      balance: P.balance, dayStart: P.balance, peak: P.balance, floor: P.balance * (1 - P.maxDD), dailyFloor: P.daily ? P.balance * (1 - P.daily) : null,
      pos: null, order: null, trades: [], days: [], curve: [P.balance], status: 'run', reason: '', stops: 0,
    };
  };

  K.equityAt = (s, px) => s.balance + (s.pos ? ((s.pos.side === 'long' ? px - s.pos.entry : s.pos.entry - px) / s.unit) * s.value * s.pos.size : 0);

  K.close = function (s, px, why, bar) {
    const p = s.pos, pnl = ((p.side === 'long' ? px - p.entry : p.entry - px) / s.unit) * s.value * p.size;
    s.balance += pnl;
    const tr = { side: p.side, entry: p.entry, exit: px, sl: p.sl0, tp: p.tp, size: p.size, pnl, r: p.risk ? pnl / p.risk : 0, risk: p.risk, riskPct: p.riskPct, why, day: bar.day, t: bar.t, setup: p.setup, moved: p.moved, i0: p.at, i1: s.i, dayIn: p.day };
    s.trades.push(tr);
    if (!s.days.includes(bar.day)) s.days.push(bar.day);
    s.pos = null;
    return tr;
  };

  const open = function (s, o, px, bar) {
    s.pos = { side: o.side, entry: px, sl: o.sl, sl0: o.sl, tp: o.tp, size: o.size, setup: o.setup, riskPct: o.riskPct, moved: false, day: bar.day,
      risk: (Math.abs(px - o.sl) / s.unit) * s.value * o.size, at: s.i };
    if (!s.days.includes(bar.day)) s.days.push(bar.day);
    s.order = null;
  };

  /* Ordre au marché : on paie le spread tout de suite. */
  K.market = function (s, o, bar) {
    const sp = s.spread * s.unit;
    open(s, o, o.side === 'long' ? bar.c + sp : bar.c, bar);
    K.check(s, bar.c, bar.c, bar);
  };

  K.check = function (s, worst, last, bar) {
    if (s.status !== 'run') return;
    const P = K.programs[s.program];
    const eqWorst = K.equityAt(s, worst);
    if (P.ddType === 'intraday') s.peak = Math.max(s.peak, K.equityAt(s, last));
    if (P.ddType !== 'static') { let f = s.peak - P.balance * P.maxDD; if (P.lock) f = Math.min(f, P.balance); s.floor = Math.max(s.floor, f); }
    let fail = '';
    if (eqWorst <= s.floor) fail = 'Perte totale maximale touchée';
    else if (s.dailyFloor !== null && eqWorst <= s.dailyFloor) fail = 'Perte journalière maximale touchée';
    if (fail) { if (s.pos) K.close(s, worst, 'règle', bar); s.status = 'fail'; s.reason = fail; return; }
    if (!s.pos && s.balance >= P.balance * (1 + P.target) - 1e-6) {
      if (s.days.length >= P.minDays) { s.status = 'pass'; s.reason = 'Objectif atteint en respectant les règles'; }
    }
  };

  /* Avance d'une bougie. Si SL et TP sont dans la même bougie, on compte le SL (hypothèse prudente). */
  K.step = function (s, cs) {
    if (s.status !== 'run') return null;
    if (s.i >= cs.length - 1) { if (s.pos) K.close(s, cs[s.i].c, 'fin des données', cs[s.i]); s.status = 'end'; s.reason = 'Fin des données'; return null; }
    const prev = cs[s.i];
    s.i++;
    const b = cs[s.i], sp = s.spread * s.unit, P = K.programs[s.program];
    if (b.day !== prev.day) {
      if (P.ddType === 'eod') { s.peak = Math.max(s.peak, s.balance); let f = s.peak - P.balance * P.maxDD; if (P.lock) f = Math.min(f, P.balance); s.floor = Math.max(s.floor, f); }
      s.dayStart = s.balance; /* solde de minuit, comme FTMO */
      s.dailyFloor = P.daily ? s.dayStart - P.balance * P.daily : null;
    }
    let ev = null;
    if (s.order) {
      const o = s.order, ask = (x) => x + sp;
      let px = null;
      if (o.side === 'long' && o.type === 'limit' && ask(b.l) <= o.price) px = Math.min(o.price, ask(b.o));
      if (o.side === 'short' && o.type === 'limit' && b.h >= o.price) px = Math.max(o.price, b.o);
      if (o.side === 'long' && o.type === 'stop' && ask(b.h) >= o.price) px = Math.max(o.price, ask(b.o));
      if (o.side === 'short' && o.type === 'stop' && b.l <= o.price) px = Math.min(o.price, b.o);
      if (px !== null) { open(s, o, px, b); ev = { type: 'fill', px }; }
    }
    if (s.pos) {
      const p = s.pos, long = p.side === 'long';
      const slHit = long ? b.l <= p.sl : b.h + sp >= p.sl;
      const tpHit = p.tp != null && (long ? b.h >= p.tp : b.l + sp <= p.tp) && !(ev && ev.type === 'fill');
      const worst = slHit ? p.sl : long ? b.l : b.h + sp;
      if (slHit) {
        const gap = long ? Math.min(p.sl, b.o) : Math.max(p.sl, b.o + sp);
        const px = p.at === s.i ? p.sl : gap;
        K.check(s, px, px, b);
        if (s.pos) ev = { type: 'sl', trade: K.close(s, px, p.moved ? 'stop déplacé' : 'stop', b) };
      } else {
        K.check(s, worst, b.c, b);
        if (s.pos && tpHit) ev = { type: 'tp', trade: K.close(s, p.tp, 'objectif', b) };
      }
    }
    K.check(s, b.c, b.c, b);
    s.curve.push(K.equityAt(s, b.c));
    return ev;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
