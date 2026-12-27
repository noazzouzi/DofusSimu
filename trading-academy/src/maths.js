/* Calculs purs : aucun accès à la page. Testés par tests/run.mjs. */
(function (g) {
  const CC = (g.CC = g.CC || {});
  const M = (CC.maths = {});

  /* Générateur pseudo-aléatoire reproductible (mulberry32). */
  M.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  M.gauss = function (r) {
    let u = 0;
    while (u === 0) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  };

  /* Instruments. `unit` = distance de base (pip, point, $), `value` = gain/perte en USD
     pour 1 unité de distance et 1 lot/contrat. `step` = plus petite taille négociable. */
  M.instruments = {
    EURUSD: { name: 'EURUSD', kind: 'forex', unitName: 'pip', unit: 0.0001, value: 10, step: 0.01, sizeName: 'lot', digits: 5 },
    GBPUSD: { name: 'GBPUSD', kind: 'forex', unitName: 'pip', unit: 0.0001, value: 10, step: 0.01, sizeName: 'lot', digits: 5 },
    USDJPY: { name: 'USDJPY (au cours de 150)', kind: 'forex', unitName: 'pip', unit: 0.01, value: 6.67, step: 0.01, sizeName: 'lot', digits: 3 },
    XAUUSD: { name: 'Or (XAUUSD)', kind: 'métal', unitName: '$', unit: 1, value: 100, step: 0.01, sizeName: 'lot', digits: 2 },
    US100: { name: 'US100 en CFD (contrat FTMO)', kind: 'indice', unitName: 'point', unit: 1, value: 1, step: 0.01, sizeName: 'lot', digits: 2 },
    MES: { name: 'MES (micro S&P 500)', kind: 'future', unitName: 'point', unit: 1, value: 5, tick: 0.25, step: 1, sizeName: 'contrat', digits: 2 },
    ES: { name: 'ES (E-mini S&P 500)', kind: 'future', unitName: 'point', unit: 1, value: 50, tick: 0.25, step: 1, sizeName: 'contrat', digits: 2 },
    MNQ: { name: 'MNQ (micro Nasdaq-100)', kind: 'future', unitName: 'point', unit: 1, value: 2, tick: 0.25, step: 1, sizeName: 'contrat', digits: 2 },
    NQ: { name: 'NQ (E-mini Nasdaq-100)', kind: 'future', unitName: 'point', unit: 1, value: 20, tick: 0.25, step: 1, sizeName: 'contrat', digits: 2 },
    MGC: { name: 'MGC (micro or)', kind: 'future', unitName: '$', unit: 1, value: 10, tick: 0.1, step: 1, sizeName: 'contrat', digits: 1 },
  };

  /* Taille de position : on arrondit TOUJOURS vers le bas, sinon on dépasse le risque prévu. */
  M.positionSize = function ({ risk, stop, value, step }) {
    if (!(risk > 0) || !(stop > 0) || !(value > 0) || !(step > 0)) return { size: 0, raw: 0, realRisk: 0 };
    const raw = risk / (stop * value);
    const size = Math.floor(raw / step + 1e-9) * step;
    const clean = Number(size.toFixed(4));
    return { size: clean, raw, realRisk: clean * stop * value };
  };

  M.breakeven = (rr) => 1 / (1 + rr);
  M.expectancy = (p, rr, cost = 0) => p * rr - (1 - p) - cost;
  M.recovery = (dd) => dd / (1 - dd);
  M.kelly = (p, rr) => p - (1 - p) / rr;

  /* Probabilité d'au moins une série de k pertes d'affilée sur n trades (calcul exact). */
  M.streakProb = function (n, k, lossP) {
    if (k <= 0) return 1;
    if (n < k) return 0;
    let state = new Array(k).fill(0);
    state[0] = 1;
    let hit = 0;
    for (let i = 0; i < n; i++) {
      const next = new Array(k).fill(0);
      for (let s = 0; s < k; s++) {
        next[0] += state[s] * (1 - lossP);
        if (s + 1 === k) hit += state[s] * lossP;
        else next[s + 1] += state[s] * lossP;
      }
      state = next;
    }
    return hit;
  };

  /* Intervalle de Wilson à 95 % : fourchette du vrai taux de réussite. */
  M.wilson = function (wins, n, z = 1.96) {
    if (!n) return [0, 1];
    const p = wins / n, z2 = z * z, d = 1 + z2 / n;
    const c = (p + z2 / (2 * n)) / d;
    const h = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / d;
    return [Math.max(0, c - h), Math.min(1, c + h)];
  };

  /* Statistiques d'une liste de résultats en R. */
  M.stats = function (rs) {
    const n = rs.length;
    if (!n) return { n: 0, wins: 0, winRate: 0, expectancy: 0, pf: 0, avgWin: 0, avgLoss: 0, total: 0, maxDD: 0, worstStreak: 0, ci: [0, 0] };
    let wins = 0, gw = 0, gl = 0, losses = 0, eq = 0, peak = 0, dd = 0, st = 0, worst = 0;
    for (const r of rs) {
      eq += r;
      peak = Math.max(peak, eq);
      dd = Math.max(dd, peak - eq);
      if (r > 0) { wins++; gw += r; st = 0; }
      else if (r < 0) { losses++; gl -= r; st++; worst = Math.max(worst, st); }
    }
    const mean = eq / n;
    const sd = n > 1 ? Math.sqrt(rs.reduce((a, r) => a + (r - mean) ** 2, 0) / (n - 1)) : 0;
    const se = sd / Math.sqrt(n);
    return {
      n, wins, winRate: wins / n, expectancy: mean, pf: gl > 0 ? gw / gl : gw > 0 ? Infinity : 0,
      avgWin: wins ? gw / wins : 0, avgLoss: losses ? gl / losses : 0, total: eq, maxDD: dd, worstStreak: worst,
      ci: [mean - 1.96 * se, mean + 1.96 * se],
    };
  };

  /* Plancher de perte maximale selon le type de drawdown.
     points : [{day, balance, equity}] dans l'ordre ; type : static | eod | intraday ; lock : le plancher
     s'arrête de monter au solde de départ (cas fréquent en futures). */
  M.floors = function (points, start, dd, type, lock) {
    let peak = start, lastDay = null, lastBal = start;
    return points.map((pt) => {
      if (type === 'eod') {
        if (lastDay !== null && pt.day !== lastDay) peak = Math.max(peak, lastBal);
      } else if (type === 'intraday') {
        peak = Math.max(peak, pt.equity);
      }
      lastDay = pt.day; lastBal = pt.balance;
      let floor = (type === 'static' ? start : peak) - dd;
      if (lock) floor = Math.min(floor, start);
      return floor;
    });
  };

  /* Monte-Carlo d'une phase de challenge. Tout est en % du solde de départ.
     Hypothèses : trades indépendants, risque fixe, gain = +rr, perte = -1, `cost` en R par trade, perte flottante comptée. */
  M.simChallenge = function (o) {
    const { p, rr, risk, target, daily, maxDD, ddType = 'static', perDay = 2, maxDays = 60, runs = 4000, cost = 0, seed = 7, stopAfterLosses = 0, lock = false } = o;
    const r = M.rng(seed);
    let pass = 0, failDaily = 0, failMax = 0, open = 0, days = 0;
    for (let i = 0; i < runs; i++) {
      let bal = 0, peak = 0, out = null, d = 0;
      for (d = 1; d <= maxDays && !out; d++) {
        const start = bal;
        let losses = 0;
        for (let t = 0; t < perDay && !out; t++) {
          const win = r() < p;
          /* Perte flottante : même un trade finalement gagnant peut toucher la limite avant de repartir. */
          const low = () => Math.min((ddType === 'static' ? 0 : peak) - maxDD, lock ? 0 : Infinity);
          const lim = Math.max(low(), daily ? start - daily : -Infinity);
          const room = (bal - lim) / risk;
          if (win && room < 1 && r() > (Math.max(0, room) * (1 + rr)) / (rr + Math.max(0, room))) { out = daily && lim === start - daily ? 'daily' : 'max'; break; }
          bal += risk * ((win ? rr : -1) - cost);
          if (!win) losses++;
          if (ddType === 'intraday') peak = Math.max(peak, bal);
          const floor = low();
          if (bal <= floor + 1e-9) out = 'max';
          else if (daily && bal <= start - daily + 1e-9) out = 'daily';
          else if (bal >= target - 1e-9) out = 'pass';
          if (stopAfterLosses && losses >= stopAfterLosses) break;
        }
        if (ddType === 'eod') peak = Math.max(peak, bal);
      }
      if (out === 'pass') { pass++; days += d - 1; }
      else if (out === 'daily') failDaily++;
      else if (out === 'max') failMax++;
      else open++;
    }
    return { pass: pass / runs, failDaily: failDaily / runs, failMax: failMax / runs, open: open / runs, avgDays: pass ? days / pass : null };
  };

  /* Répétition espacée : SM-2 simplifié. grade : 0 = raté, 1 = difficile, 2 = bon, 3 = facile. */
  M.schedule = function (card, grade, today) {
    const c = Object.assign({ ease: 2.5, int: 0, reps: 0, lapses: 0 }, card);
    if (grade === 0) {
      c.reps = 0; c.lapses++; c.int = 0; c.ease = Math.max(1.3, c.ease - 0.2);
    } else {
      if (c.reps === 0) c.int = grade === 3 ? 3 : 1;
      else if (c.reps === 1) c.int = grade === 1 ? 2 : grade === 3 ? 5 : 3;
      else c.int = Math.max(c.int + 1, Math.round(c.int * (grade === 1 ? 1.2 : grade === 3 ? c.ease * 1.3 : c.ease)));
      c.ease = Math.max(1.3, c.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.1 : 0));
      c.reps++;
      c.int = Math.min(c.int, 30); /* plafond : objectif à quelques mois */
    }
    c.due = M.addDays(today, c.int);
    return c;
  };

  /* Dates locales au format AAAA-MM-JJ. */
  M.iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  M.parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  M.addDays = function (s, n) { const d = M.parse(s); d.setDate(d.getDate() + n); return M.iso(d); };
  M.diffDays = (a, b) => Math.round((M.parse(b) - M.parse(a)) / 864e5);
})(typeof globalThis !== 'undefined' ? globalThis : window);
