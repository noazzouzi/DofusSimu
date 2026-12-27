/* Simulateur, calculatrices, journal, prop firms, ressources, réglages. */
(function () {
  const CC = window.CC, M = CC.maths, K = CC.market, C = CC.chart, V = CC.views, A = CC.actions, esc = CC.esc, n = CC.num, $$ = CC.money;
  const $ = (s, r) => (r || document).querySelector(s);
  const save = CC.save;
  const SETUPS = (CC.setups = ['Repli de tendance', 'Cassure et retest', 'Cassure d’ouverture', 'Balayage de range', 'Autre']);
  const opt = (v, cur, lab) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(lab == null ? v : lab) + '</option>';

  /* ================= Simulateur ================= */
  const CSVKEY = 'cap-challenge-csv';
  let bars = null, barsKey = '', draft = null, timer = null, csv = null;
  const loadCSV = () => { if (csv) return csv; try { csv = JSON.parse(localStorage.getItem(CSVKEY) || 'null'); } catch (e) { csv = null; } return csv; };
  const candles = function (s) {
    const key = s.source + ':' + s.seed;
    if (barsKey === key && bars) return bars;
    if (s.source === 'csv') { const f = loadCSV(); if (!f || f.id !== s.seed) return null; bars = f.rows.map((r) => ({ o: r[0], h: r[1], l: r[2], c: r[3], day: r[4], t: r[5], date: r[6] })); } else bars = K.session(s.seed);
    barsKey = key; return bars;
  };
  CC.stopAuto = () => { clearInterval(timer); timer = null; const b = $('[data-act="sauto"]'); if (b) { b.textContent = 'Lecture auto'; b.setAttribute('aria-pressed', 'false'); } };

  V.simulateur = function () {
    const s = CC.state.sim;
    if (s && candles(s)) return simHTML();
    draft = null;
    const f = loadCSV(), h = CC.state.sims.slice(-6).reverse();
    return '<header><h1>Simulateur de challenge</h1><p class="lead">Le graphique avance bougie par bougie, avec les vraies règles d’un challenge. Le futur est caché. Le stop est obligatoire.</p>' +
      CC.darija('هنا كتدرب بحال إلا كنتي فـ challenge بصح: كاين هدف، كاين حد ديال الخسارة، والشارت كيتحرك شمعة بشمعة. السوق هنا <b>مصنوع</b>، ماشي حقيقي: كتعلم به الانضباط والتنفيذ. باش تجرب استراتيجية بصح، دخل ملف CSV ديال شارت حقيقي.') + '</header>' +
      '<div class="cols"><section class="card"><h2>Nouveau challenge</h2><form data-submit="snew" class="form"><label>Règles<select name="program">' + Object.entries(K.programs).map(([k, p]) => opt(k, CC.state.settings.track === 'futures' ? 'futures' : 'cfd', p.name + ' : ' + p.note)).join('') + '</select></label>' +
      '<label>Données<select name="source">' + opt('synth', 'synth', 'Marché fictif (type EURUSD, bougies de 15 min)') + (f ? opt('csv', '', 'Ton fichier : ' + f.name + ' (' + f.rows.length + ' bougies)') : '') + '</select></label><button class="btn big">Lancer</button></form></section>' +
      '<section class="card"><h2>Backtester sur de vraies données</h2><p>Importe un historique exporté de TradingView, MT4 ou MT5 (CSV : date, open, high, low, close). Tes trades iront automatiquement dans le journal, colonne « backtest ».</p>' +
      '<form data-submit="scsv" class="form"><label>Instrument<select name="inst">' + Object.entries(M.instruments).map(([k, i]) => opt(k, 'EURUSD', i.name)).join('') + '</select></label><label>Coût par trade (spread, en pips ou points)<input name="spread" value="1" inputmode="decimal"></label><label class="file">Fichier CSV<input type="file" name="file" accept=".csv,.txt" required></label><button class="btn">Importer</button></form></section></div>' +
      (h.length ? '<section><h2>Derniers challenges</h2><div class="scroll"><table class="data"><thead><tr><th>Date</th><th>Règles</th><th>Résultat</th><th>Trades</th><th>Total</th><th>Espérance</th></tr></thead><tbody>' + h.map((x) => '<tr><td>' + CC.fdate(x.at, { day: 'numeric', month: 'short' }) + '</td><td>' + esc(K.programs[x.program].name) + '</td><td>' + (x.status === 'pass' ? '<span class="ok">Réussi</span>' : x.status === 'fail' ? '<span class="ko">Échoué</span> ' + esc(x.reason) : esc(x.reason)) + '</td><td>' + x.n + '</td><td>' + CC.signR(x.total, 1) + '</td><td>' + CC.signR(x.exp) + '</td></tr>').join('') + '</tbody></table></div></section>' : '');
  };
  A.snew = (f) => {
    const program = f.program.value, source = f.source.value;
    let s;
    if (source === 'csv') { const c = loadCSV(), I = M.instruments[c.inst]; const maxStart = Math.max(60, c.rows.length - 400); s = K.newSim({ program, source, seed: c.id, unit: I.unit, value: I.value, step: I.step, spread: c.spread, digits: I.digits, startAt: 60 + Math.floor(Math.random() * (maxStart - 59)) }); s.inst = c.inst; }
    else { const I = M.instruments.EURUSD, fut = program === 'futures'; s = K.newSim({ program, source, seed: Math.floor(Math.random() * 1e9), unit: I.unit, value: I.value, step: fut ? 0.1 : I.step, spread: 1, digits: 5, startAt: 124 }); s.inst = 'EURUSD'; }
    CC.state.sim = s; draft = null; save(); CC.render();
  };
  A.scsv = (f) => {
    const file = f.file.files[0]; if (!file) return;
    file.text().then((t) => {
      const cs = K.parseCSV(t).slice(-8000), sp = CC.parseNum(f.spread.value), I = M.instruments[f.inst.value];
      const row = { id: Date.now(), name: file.name, inst: f.inst.value, spread: Number.isFinite(sp) && sp >= 0 ? sp : 1, rows: cs.map((c) => [c.o, c.h, c.l, c.c, c.day, c.t, c.date]) };
      const days = new Set(cs.map((c) => c.day)).size;
      try { localStorage.setItem(CSVKEY, JSON.stringify(row)); } catch (e) { throw new Error('Fichier trop lourd pour le navigateur. Exporte une période plus courte.'); }
      csv = row; bars = null; barsKey = '';
      CC.toast(cs.length + ' bougies importées, ' + days + ' jours, ' + I.name + '.'); CC.render();
      const sel = $('[name="source"]'); if (sel) sel.value = 'csv';
    }).catch((e) => CC.toast('Import impossible : ' + e.message));
  };

  const setDraft = function (side) {
    const s = CC.state.sim, cs = candles(s), b = cs[s.i], a = Math.max(K.atr(cs, s.i), 3 * s.unit), sg = side === 'long' ? 1 : -1, e = side === 'long' ? b.c + s.spread * s.unit : b.c;
    draft = Object.assign({ risk: 0.5, type: 'market', setup: SETUPS[0] }, draft && { risk: draft.risk, setup: draft.setup }, { side, price: e, sl: e - sg * 2 * a, tp: e + sg * 4 * a, checks: [false, false, false] });
  };
  const entryOf = (s, b) => (draft.type === 'market' ? (draft.side === 'long' ? b.c + s.spread * s.unit : b.c) : draft.price);
  const calc = function () {
    const s = CC.state.sim, b = candles(s)[s.i], P = K.programs[s.program], e = entryOf(s, b), stop = Math.abs(e - draft.sl) / s.unit;
    const z = M.positionSize({ risk: (P.balance * draft.risk) / 100, stop, value: s.value, step: s.step }), sg = draft.side === 'long' ? 1 : -1;
    let err = '';
    if (!((e - draft.sl) * sg > 0)) err = 'Le stop est du mauvais côté de l’entrée.';
    else if (draft.tp != null && !((draft.tp - e) * sg > 0)) err = 'L’objectif est du mauvais côté de l’entrée.';
    else if (draft.type === 'limit' && !((b.c - e) * sg > 0)) err = 'Un ordre limite se place ' + (sg > 0 ? 'sous' : 'au-dessus du') + ' ' + (sg > 0 ? 'le prix actuel.' : 'prix actuel.');
    else if (draft.type === 'stop' && !((e - b.c) * sg > 0)) err = 'Un ordre stop se place ' + (sg > 0 ? 'au-dessus du prix actuel.' : 'sous le prix actuel.');
    else if (z.size <= 0) err = 'Stop trop large pour ce risque : la taille minimale dépasse ton risque.';
    return { e, stop, size: z.size, real: z.realRisk, rr: draft.tp == null ? null : Math.abs(draft.tp - e) / Math.abs(e - draft.sl), err };
  };

  function simHTML() {
    return '<header class="simhead"><h1>Simulateur</h1><div id="simstat"></div></header><div id="sim" class="simgrid"><div class="simleft"><div id="simbanner" aria-live="polite"></div><div id="simchart"></div>' +
      '<div class="simbar"><button class="btn" data-act="sstep" data-v="1">+ 1 bougie</button><button class="btn ghost" data-act="sstep" data-v="4">+ 1 h</button><button class="btn ghost" data-act="sday">Jour suivant</button><button class="btn ghost" data-act="sauto" aria-pressed="false">Lecture auto</button><button class="btn quiet" data-act="squit">Abandonner</button></div><p class="note keys">Clavier : flèche droite pour avancer, A pour acheter, V pour vendre. Les lignes du stop et de l’objectif se déplacent à la souris ou au doigt.</p></div><div id="simpanel" class="card"></div></div>';
  }
  V.simulateur.after = () => { if ($('#sim')) { simPaint(true); } };

  function simPaint(panel) {
    const s = CC.state.sim, cs = candles(s), P = K.programs[s.program], b = cs[s.i], w = $('#simchart').clientWidth, N = Math.min(s.i + 1, w < 480 ? 42 : w < 720 ? 64 : 90), from = s.i + 1 - N;
    const view = cs.slice(from, s.i + 1), sma = K.sma(cs.slice(Math.max(0, from - 50), s.i + 1), 50).slice(-N), lines = [];
    if (s.pos) {
      lines.push({ p: s.pos.entry, label: 'Entrée ' + n(s.pos.entry, s.digits), cls: 'entry' }, { p: s.pos.sl, label: 'Stop ' + n(s.pos.sl, s.digits), cls: 'sl', drag: 'psl' });
      if (s.pos.tp != null) lines.push({ p: s.pos.tp, label: 'Objectif ' + n(s.pos.tp, s.digits), cls: 'tp', drag: 'ptp' });
    } else if (s.order) lines.push({ p: s.order.price, label: 'Ordre ' + n(s.order.price, s.digits), cls: 'entry' }, { p: s.order.sl, label: 'Stop', cls: 'sl' }, { p: s.order.tp, label: 'Objectif', cls: 'tp' });
    else if (draft) {
      const e = entryOf(s, b);
      lines.push({ p: e, label: 'Entrée', cls: 'entry', drag: draft.type === 'market' ? null : 'price' }, { p: draft.sl, label: 'Stop ' + n(draft.sl, s.digits), cls: 'sl', drag: 'sl' });
      if (draft.tp != null) lines.push({ p: draft.tp, label: 'Objectif ' + n(draft.tp, s.digits), cls: 'tp', drag: 'tp' });
    }
    const marks = s.trades.slice(-6).filter((t) => t.i1 >= from).map((t) => ({ i: t.i1 - from, text: CC.signR(t.r, 1), pos: t.side === 'long' ? 'above' : 'below' }));
    const spec = { candles: view, digits: s.digits > 3 ? 4 : s.digits, h: w < 480 ? 330 : 430, lines, marks, seps: true, time: true, room: w < 480 ? 5 : 9, ma: [{ v: sma, cls: 'm1' }], alt: 'Graphique du simulateur' };
    const old = $('#simchart .chart');
    if (old) C.update(old, spec); else { $('#simchart').innerHTML = C.html(spec) + '<ul class="legend"><li><i class="m1"></i>Moyenne mobile 50</li></ul>'; C.mount($('#simchart')); }
    const eq = K.equityAt(s, b.c), prog = (s.balance - P.balance) / (P.balance * P.target), left = eq - s.floor, dl = s.dailyFloor === null ? null : eq - s.dailyFloor;
    $('#simstat').innerHTML = [['Équité', $$(eq), ''], ['Objectif', $$(P.balance * (1 + P.target)), CC.bar(prog, 'Progression')], dl === null ? null : ['Reste aujourd’hui', $$(dl), CC.bar(dl / (P.balance * P.daily), 'Marge du jour')], ['Reste au total', $$(left), CC.bar(left / (P.balance * P.maxDD), 'Marge totale')], ['Jours tradés', s.days.length + ' / ' + P.minDays + ' min', '']].filter(Boolean).map((x) => '<div class="st"><span>' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>').join('');
    const nx = cs.slice(s.i + 1, s.i + 9).findIndex((x) => x.news);
    $('#simbanner').innerHTML = b.news ? '<p class="newsflag">Annonce importante en cours : mouvements violents.</p>' : nx >= 0 ? '<p class="newsflag">Calendrier : annonce importante à ' + cs[s.i + 1 + nx].t + '.</p>' : '<p class="simwhen">Jour ' + (b.day + 1) + (b.date ? ' (' + esc(b.date) + ')' : '') + ', ' + esc(b.t || '') + '</p>';
    if (panel) panelPaint(); else sumPaint();
  }
  function panelPaint() {
    const s = CC.state.sim, box = $('#simpanel'), b = candles(s)[s.i];
    if (s.status !== 'run') return endPaint(box);
    if (s.pos) {
      const p = s.pos, pnl = K.equityAt(s, b.c) - s.balance;
      box.innerHTML = '<h2>' + (p.side === 'long' ? 'Achat' : 'Vente') + ' en cours</h2><div class="bigline"><b>' + CC.signR(pnl / p.risk) + '</b><span>' + $$(pnl) + '</span></div><table class="plain"><tbody><tr><th>Taille</th><td>' + n(p.size, 2) + ' lot</td></tr><tr><th>Risque pris</th><td>' + $$(p.risk) + '</td></tr><tr><th>Setup</th><td>' + esc(p.setup) + '</td></tr></tbody></table><p>Ton travail est fini : le stop et l’objectif sont en place. Laisse le marché décider.</p><div class="row"><button class="btn ghost" data-act="sbe">Stop à l’entrée</button><button class="btn ghost" data-act="sclose">Fermer maintenant</button></div>';
      return;
    }
    if (s.order) { box.innerHTML = '<h2>Ordre en attente</h2><p>' + (s.order.side === 'long' ? 'Achat' : 'Vente') + ' ' + (s.order.type === 'limit' ? 'limite' : 'stop') + ' à ' + n(s.order.price, s.digits) + '. Avance le temps : il se déclenche si le prix le touche.</p><button class="btn ghost" data-act="scancel">Annuler l’ordre</button>'; return; }
    const lock = K.locked(s, b);
    if (lock) { draft = null; box.innerHTML = '<h2>Journée terminée</h2><p>' + lock + ' : ta limite personnelle est atteinte. Les ordres sont bloqués jusqu’à demain, comme dans ton plan.</p><p>Un simple rappel ne suffit pas à arrêter quelqu’un qui veut se refaire. Un blocage, oui.</p><button class="btn" data-act="sday">Passer au jour suivant</button>' + lastTrades(s); return; }
    if (!draft) { box.innerHTML = '<h2>Pas de position</h2><p>Avance jusqu’à voir ton setup. Ne rien faire est une décision valable : la plupart des bougies ne méritent pas un trade.</p><div class="row two"><button class="btn long" data-act="sside" data-v="long">Acheter</button><button class="btn short" data-act="sside" data-v="short">Vendre</button></div>' + lastTrades(s); return; }
    const d = draft, f = (x) => (x == null ? '' : n(x, s.digits));
    box.innerHTML = '<div class="row two seg"><button data-act="sside" data-v="long" aria-pressed="' + (d.side === 'long') + '" class="btn long">Acheter</button><button data-act="sside" data-v="short" aria-pressed="' + (d.side === 'short') + '" class="btn short">Vendre</button></div><div class="form tight">' +
      '<label>Type<select data-chg="sd" name="type">' + opt('market', d.type, 'Au marché') + opt('limit', d.type, 'Limite (meilleur prix)') + opt('stop', d.type, 'Stop (sur cassure)') + '</select></label>' + (d.type === 'market' ? '' : '<label>Prix d’entrée<input data-chg="sd" name="price" value="' + f(d.price) + '" inputmode="decimal"></label>') +
      '<label>Stop<input data-chg="sd" name="sl" value="' + f(d.sl) + '" inputmode="decimal"></label><label>Objectif<input data-chg="sd" name="tp" value="' + f(d.tp) + '" inputmode="decimal"></label>' +
      '<label>Risque<select data-chg="sd" name="risk">' + [0.25, 0.5, 1, 2].map((r) => opt(r, d.risk, n(r, r % 1 ? (r === 0.5 ? 1 : 2) : 0) + ' % du compte')).join('') + '</select></label><label>Setup<select data-chg="sd" name="setup">' + SETUPS.map((x) => opt(x, d.setup)).join('') + '</select></label></div><div id="simsum"></div>' +
      ['Mon setup est complet, pas « presque »', 'Mon stop est là où mon idée devient fausse', 'J’accepte de perdre ce montant'].map((t, i) => '<label class="chk"><input type="checkbox" data-chg="scheck" data-v="' + i + '"' + (d.checks[i] ? ' checked' : '') + '><span>' + t + '</span></label>').join('') +
      '<div class="row"><button class="btn big" id="simgo" data-act="splace">Passer l’ordre</button><button class="btn quiet" data-act="sdrop">Annuler</button></div>';
    sumPaint();
  }
  const lastTrades = (s) => (s.trades.length ? '<h3>Derniers trades</h3><ul class="lt">' + s.trades.slice(-5).reverse().map((t) => '<li><span>' + (t.side === 'long' ? 'Achat' : 'Vente') + ' · ' + esc(t.why) + '</span><b>' + CC.signR(t.r) + '</b></li>').join('') + '</ul>' : '');
  function sumPaint() {
    const box = $('#simsum'); if (!box || !draft) { if (CC.state.sim.pos) panelPaint(); return; }
    const c = calc(), ready = !c.err && draft.checks.every(Boolean), s = CC.state.sim, P = K.programs[s.program];
    box.innerHTML = c.err ? '<p class="err">' + c.err + '</p>' : '<table class="plain"><tbody><tr><th>Distance du stop</th><td>' + n(c.stop, 1) + ' ' + (s.inst ? M.instruments[s.inst].unitName + 's' : 'pips') + '</td></tr><tr><th>Taille</th><td><b>' + n(c.size, 2) + '</b></td></tr><tr><th>Perte si stop</th><td>' + $$(-c.real) + ' (' + n((c.real / P.balance) * 100, 2) + ' %)</td></tr><tr><th>Gain visé</th><td>' + (c.rr == null ? 'libre' : $$(c.real * c.rr) + ' (' + n(c.rr, 1) + 'R)') + '</td></tr></tbody></table>';
    const g = $('#simgo'); g.disabled = !ready;
  }
  A.sside = (el) => { CC.stopAuto(); setDraft(el.dataset.v); simPaint(true); };
  A.sdrop = () => { draft = null; simPaint(true); };
  A.scheck = (el) => { draft.checks[Number(el.dataset.v)] = el.checked; sumPaint(); };
  A.sd = (el) => {
    const k = el.name, s = CC.state.sim, b = candles(s)[s.i];
    if (k === 'type') { draft.type = el.value; const a = K.atr(candles(s), s.i), sg = draft.side === 'long' ? 1 : -1, dir = el.value === 'limit' ? -1 : 1; if (el.value !== 'market') { const old = entryOf(Object.assign({}, s), b); const e = b.c + sg * dir * a; const sh = e - (draft.type === 'market' ? old : b.c); draft.price = e; draft.sl += sh; draft.tp += sh; } return simPaint(true); }
    if (k === 'setup') { draft.setup = el.value; return; }
    if (k === 'risk') { draft.risk = Number(el.value); return simPaint(false); }
    const v = CC.parseNum(el.value);
    if (!Number.isFinite(v)) { if (k === 'tp') { draft.tp = null; return simPaint(false); } el.value = n(draft[k], s.digits); return CC.toast('Écris un prix valide.'); }
    draft[k] = v; simPaint(false);
  };
  A.splace = () => {
    const s = CC.state.sim, c = calc(); if (c.err || !draft.checks.every(Boolean)) return;
    const o = { side: draft.side, type: draft.type, price: draft.price, sl: draft.sl, tp: draft.tp, size: c.size, setup: draft.setup, riskPct: draft.risk };
    if (o.type === 'market') K.market(s, o, candles(s)[s.i]); else s.order = o;
    draft = null; after();
  };
  A.scancel = () => { CC.state.sim.order = null; save(); simPaint(true); };
  A.sbe = () => { const s = CC.state.sim, p = s.pos, b = candles(s)[s.i]; const ok = p.side === 'long' ? b.c > p.entry : b.c < p.entry; if (!ok) return CC.toast('Le prix n’a pas encore dépassé ton entrée.'); p.sl = p.entry; p.moved = true; save(); simPaint(true); };
  A.sclose = () => { const s = CC.state.sim, b = candles(s)[s.i]; K.close(s, s.pos.side === 'long' ? b.c : b.c + s.spread * s.unit, 'fermé à la main', b); K.check(s, b.c, b.c, b); after(); };
  function after() { const s = CC.state.sim; if (s.status !== 'run') finish(); save(); simPaint(true); }
  function advance(k, until) {
    const s = CC.state.sim, cs = candles(s), d0 = cs[s.i].day; let ev = null;
    for (let j = 0; j < k && s.status === 'run'; j++) { ev = K.step(s, cs); if (ev) break; if (until && cs[s.i].day !== d0 && (s.pos || s.order || !(cs[s.i].t < '07:00'))) break; }
    if (ev || s.status !== 'run') CC.stopAuto();
    if (ev && ev.type === 'fill') CC.toast('Ordre exécuté.');
    if (ev && ev.trade) CC.toast((ev.type === 'tp' ? 'Objectif touché : ' : 'Stop touché : ') + CC.signR(ev.trade.r));
    const fin = s.status !== 'run'; if (fin) finish(); if (fin || ev || s.i % 8 === 0) save();
    simPaint(fin || !!ev || !!s.pos || !draft);
  }
  A.sstep = (el) => { CC.stopAuto(); advance(Number(el.dataset.v)); save(); };
  A.sday = () => { CC.stopAuto(); advance(2000, true); save(); };
  A.sauto = (el) => { if (timer) { CC.stopAuto(); save(); return; } el.textContent = 'Pause'; el.setAttribute('aria-pressed', 'true'); timer = setInterval(() => advance(1), 380); };
  A.squit = () => { const s = CC.state.sim; if (s.trades.length && s.status === 'run' && !confirm('Abandonner ce challenge ? Il sera compté comme abandonné.')) return; if (s.status === 'run' && s.trades.length) { s.status = 'end'; s.reason = 'Abandonné'; finish(); } CC.state.sim = null; draft = null; save(); CC.render(); };
  CC.simKey = (e) => { const s = CC.state.sim; if (!s || s.status !== 'run') return; const k = e.key.toLowerCase(); if (e.key === 'ArrowRight') { e.preventDefault(); CC.stopAuto(); advance(1); } else if (!s.pos && !s.order && !K.locked(s, candles(s)[s.i]) && (k === 'a' || k === 'v')) { setDraft(k === 'a' ? 'long' : 'short'); simPaint(true); } };

  function finish() {
    const s = CC.state.sim; if (s.saved) return; s.saved = true;
    const st = M.stats(s.trades.map((t) => t.r));
    CC.state.sims.push({ at: CC.today(), program: s.program, status: s.status, reason: s.reason, n: st.n, total: st.total, exp: st.expectancy, source: s.source });
    const src = s.source === 'csv' ? 'backtest' : 'simu', f = loadCSV();
    s.trades.forEach((t, i) => CC.state.journal.push({ id: 's' + Date.now() + i, date: CC.today(), src, market: s.source === 'csv' && f ? M.instruments[f.inst].name : 'Marché fictif', setup: t.setup, side: t.side, r: Math.round(t.r * 100) / 100, rules: t.riskPct <= 1, mood: '', note: t.why }));
    CC.touch(20);
  }
  /* Débrief : comportements repérés automatiquement dans les trades. */
  const debrief = (CC.debrief = function (s, cs) {
    const out = [], T = s.trades, per = {};
    T.forEach((t) => (per[t.day] = (per[t.day] || 0) + 1));
    const big = T.filter((t) => t.riskPct > 1).length, rev = T.filter((t, i) => i && T[i - 1].r < 0 && t.i0 - T[i - 1].i1 <= 2).length, many = Object.values(per).filter((x) => x > 3).length;
    const news = T.filter((t) => cs.slice(Math.max(0, t.i0 - 1), t.i0 + 3).some((c) => c.news)).length, hand = T.filter((t) => t.why === 'fermé à la main' && t.r > 0 && t.r < 1).length;
    if (big) out.push(big + ' trade' + (big > 1 ? 's' : '') + ' à plus de 1 % de risque.');
    if (rev) out.push(rev + ' trade' + (rev > 1 ? 's pris' : ' pris') + ' juste après une perte : le schéma du « revenge trading ».');
    if (many) out.push(many + ' jour' + (many > 1 ? 's' : '') + ' avec plus de 3 trades.');
    if (news) out.push(news + ' entrée' + (news > 1 ? 's' : '') + ' autour d’une annonce importante.');
    if (hand) out.push(hand + ' gain' + (hand > 1 ? 's coupés' : ' coupé') + ' avant 1R : la peur de perdre un petit gain coûte cher.');
    return out;
  });
  function endPaint(box) {
    const s = CC.state.sim, st = M.stats(s.trades.map((t) => t.r)), db = debrief(s, candles(s));
    box.innerHTML = '<h2>' + (s.status === 'pass' ? 'Challenge réussi' : s.status === 'fail' ? 'Challenge perdu' : 'Terminé') + '</h2><p>' + esc(s.reason) + '.</p><table class="plain"><tbody><tr><th>Trades</th><td>' + st.n + '</td></tr><tr><th>Taux de réussite</th><td>' + CC.pct(st.winRate) + '</td></tr><tr><th>Espérance</th><td>' + CC.signR(st.expectancy) + '</td></tr><tr><th>Pire série</th><td>' + st.worstStreak + ' pertes</td></tr></tbody></table><h3>Débrief</h3>' + (db.length ? '<ul>' + db.map((x) => '<li>' + x + '</li>').join('') + '</ul>' : '<p>Aucune erreur de discipline repérée.</p>') + '<button class="btn big" data-act="squit">Nouveau challenge</button>';
    document.querySelectorAll('.simbar .btn:not(.quiet)').forEach((b) => (b.disabled = true));
  }
  /* Déplacement des lignes à la souris ou au doigt. */
  let drag = null;
  document.addEventListener('pointerdown', (e) => { const t = e.target.closest && e.target.closest('#simchart [data-drag]'); if (!t) return; CC.stopAuto(); drag = t.dataset.drag; e.preventDefault(); });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return; const el = $('#simchart .chart'); if (!el) return;
    const s = CC.state.sim, y = Math.max(20, Math.min(el.clientHeight - 26, e.clientY - el.getBoundingClientRect().top)), dg = Math.pow(10, s.digits), p = Math.round(el._m.inv(y) * dg) / dg, b = candles(s)[s.i];
    if (drag === 'psl') { const P = s.pos, long = P.side === 'long'; if (long ? p > P.sl && p < b.c : p < P.sl && p > b.c) { P.sl = p; P.moved = true; } }
    else if (drag === 'ptp') { const P = s.pos; if (P.side === 'long' ? p > b.c : p < b.c) P.tp = p; }
    else if (draft) { draft[drag] = p; const i = $('#simpanel [name="' + drag + '"]'); if (i) i.value = n(p, s.digits); }
    simPaint(false);
  });
  document.addEventListener('pointerup', () => { if (drag) { drag = null; save(); } });

  /* ================= Calculatrices ================= */
  const TOOLS = [['taille', 'Taille de position'], ['esperance', 'Espérance'], ['montecarlo', 'Chances de réussir'], ['drawdown', 'Types de drawdown'], ['echantillon', 'Assez de trades ?']];
  const T = (CC.toolState = { acc: 10000, risk: 0.5, inst: 'EURUSD', stop: 15, val: 10, wr: 42, rr: 2, cost: 0.05, mrisk: 0.5, per: 2, prog: 'cfd', wins: 42, tot: 100, max: 250 });
  const field = (k, lab, x) => '<label>' + lab + '<input data-inp="tool" name="' + k + '" value="' + n(T[k], T[k] % 1 ? 2 : 0) + '" inputmode="decimal"' + (x || '') + '></label>';
  const out = (rows) => '<table class="plain res"><tbody>' + rows.map((r) => '<tr' + (r[2] ? ' class="hot"' : '') + '><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>').join('') + '</tbody></table>';
  const W = (CC.widgets = {
    taille: { form: () => field('acc', 'Compte ($)') + field('risk', 'Risque (%)') + '<label>Instrument<select data-inp="tool" name="inst">' + Object.entries(M.instruments).map(([k, i]) => opt(k, T.inst, i.name)).join('') + '</select></label>' + field('stop', 'Distance du stop (pips, points ou $)') + field('val', 'Valeur d’une unité pour 1 lot ($)'),
      out() { const I = M.instruments[T.inst], risk = (T.acc * T.risk) / 100, z = M.positionSize({ risk, stop: T.stop, value: T.val, step: I.step }); return out([['Risque prévu', $$(risk, 2)], ['Perte pour 1 ' + I.sizeName, $$(T.stop * T.val, 2)], ['Taille à prendre', n(z.size, I.step < 1 ? 2 : 0) + ' ' + I.sizeName + (z.size > 1 ? 's' : ''), true], ['Perte réelle si stop', $$(z.realRisk, 2)]]) + (z.size === 0 ? '<p class="err">Stop trop large pour ce risque. Prends un contrat plus petit ou passe ce trade.</p>' : '') + '<p class="note">Ici, 1 ' + I.unitName + ' = ' + n(T.val, T.val % 1 ? 2 : 0) + ' $ pour 1 ' + I.sizeName + '. Cette valeur change d’une prop firm à l’autre, surtout sur les indices : lis « Contract size » dans la fiche de l’instrument et corrige-la ici.</p>'; } },
    esperance: { form: () => field('wr', 'Taux de réussite (%)') + field('rr', 'Gain moyen (en R)') + field('cost', 'Coûts par trade (en R)'),
      out() { const p = T.wr / 100, e = M.expectancy(p, T.rr, T.cost), be = (1 + T.cost) / (1 + T.rr); return out([['Espérance par trade', CC.signR(e, 2), true], ['Sur 100 trades', CC.signR(e * 100, 0)], ['Taux de réussite minimum', n(be * 100, 1) + ' %'], ['Risque de 6 pertes de suite sur 100 trades', CC.pct(M.streakProb(100, 6, 1 - p))], ['Risque de 10 pertes de suite sur 100 trades', CC.pct(M.streakProb(100, 10, 1 - p))]]) + '<p>' + (e > 0.02 ? 'Avantage positif, si ces chiffres viennent d’au moins 100 trades.' : e < -0.02 ? 'Avantage négatif : trader plus ne fera qu’accélérer la perte.' : 'Presque zéro : le hasard décide.') + '</p>'; } },
    montecarlo: { form: () => field('wr', 'Taux de réussite (%)') + field('rr', 'Gain moyen (en R)') + field('cost', 'Coûts par trade (en R)') + field('per', 'Trades par jour') + '<label>Règles<select data-inp="tool" name="prog">' + Object.entries(K.programs).map(([k, p]) => opt(k, T.prog, p.name)).join('') + '</select></label>',
      out() {
        const P = K.programs[T.prog], rs = [0.25, 0.5, 0.75, 1, 1.5, 2, 3];
        const rows = rs.map((r) => [r, M.simChallenge({ p: T.wr / 100, rr: T.rr, cost: T.cost, risk: r, target: P.target * 100, daily: P.daily * 100, maxDD: P.maxDD * 100, ddType: P.ddType, lock: P.lock, perDay: Math.max(1, Math.min(10, Math.round(T.per))), maxDays: 120, runs: 1500 })]);
        return '<p class="note">' + esc(P.name) + ' : ' + esc(P.note) + '. 1 500 challenges simulés par ligne, 120 jours de trading au plus.</p><div class="scroll"><table class="data"><thead><tr><th>Risque par trade</th><th>Réussite</th><th>Compte perdu</th><th>Pas fini</th><th>Jours en moyenne</th></tr></thead><tbody>' + rows.map(([r, x]) => '<tr><td>' + n(r, r % 1 ? 2 : 0) + ' %</td><td><span class="mini"><i style="width:' + (x.pass * 100).toFixed(0) + '%"></i></span>' + CC.pct(x.pass) + '</td><td>' + CC.pct(x.failDaily + x.failMax) + '</td><td>' + CC.pct(x.open) + '</td><td>' + (x.avgDays ? n(x.avgDays) : '–') + '</td></tr>').join('') + '</tbody></table></div><p class="note">Hypothèses : trades indépendants, risque fixe, gain et perte toujours identiques. Le vrai marché est moins régulier : prends ces chiffres comme un maximum.</p>'; } },
    drawdown: { form: () => '',
      out() {
        const eq = [50000, 50500, 51400, 51000, 52100, 53000, 52300, 51800, 52600, 51900, 51200, 50700], pk = [50300, 50900, 51900, 51500, 52700, 53600, 53100, 52400, 53000, 52700, 52000, 51300];
        const pts = eq.map((b, i) => ({ day: i, balance: b, equity: pk[i] })), dd = 2000, f = (t) => M.floors(pts, 50000, dd, t, false), a = f('static'), b = f('eod'), c = f('intraday');
        const dead = (fl) => { const i = eq.findIndex((v, k) => v <= fl[k]); return i < 0 ? 'Compte vivant' : 'Compte perdu au jour ' + i; };
        const one = (t, fl, txt) => '<div class="ddone"><h4>' + t + '</h4>' + C.html({ series: [{ name: 'Solde', v: eq, cls: 's1', dot: true }, { name: 'Plancher', v: fl, cls: 's2', step: true }], h: 190, min: 47500, max: 53500, yf: (v) => n(v), xl: (i) => 'J' + i }, t) + '<p><b>' + dead(fl) + '.</b> ' + txt + '</p></div>';
        return '<p>Le même trader, les mêmes trades, trois règles de drawdown de 2 000 $ différentes :</p><ul class="legend"><li><i class="s1"></i>Solde en fin de journée</li><li><i class="s2"></i>Plancher : si tu le touches, c’est fini</li></ul><div class="ddgrid">' + one('Fixe (static)', a, 'Le plancher reste à 48 000 $. Tes gains t’éloignent du danger.') + one('Suiveur fin de journée (EOD)', b, 'Le plancher monte avec ton meilleur solde de clôture.') + one('Suiveur en direct (intraday)', c, 'Le plancher suit ton meilleur gain <i>non réalisé</i>. Un trade qui monte puis redescend te rapproche de la fin.') + '</div>'; } },
    echantillon: { form: () => field('wins', 'Trades gagnants') + field('tot', 'Nombre total de trades') + field('rr', 'Gain moyen (en R)'),
      out() { const w = Math.min(T.wins, T.tot), ci = M.wilson(w, T.tot), be = M.breakeven(T.rr); return out([['Taux mesuré', T.tot ? CC.pct(w / T.tot) : '–'], ['Vrai taux probable (95 %)', 'entre ' + CC.pct(ci[0]) + ' et ' + CC.pct(ci[1]), true], ['Seuil de rentabilité', CC.pct(be)]]) + '<p>' + (ci[0] > be ? 'Même dans le mauvais cas, tu es au-dessus du seuil : résultat encourageant.' : ci[1] < be ? 'Même dans le bon cas, tu es sous le seuil : ce setup perd.' : 'Le seuil est dans la fourchette : tu ne peux pas encore savoir. Il faut plus de trades.') + '</p>'; } },
  });
  const widget = (k) => '<div class="widget" data-w="' + k + '">' + (W[k].form() ? '<div class="form inline">' + W[k].form() + '</div>' : '') + '<div class="wout">' + W[k].out() + '</div></div>';
  CC.widgetHTML = widget;
  A.tool = (el) => {
    const w = el.closest('.widget'), k = el.name;
    if (el.tagName === 'SELECT') { T[k] = el.value; if (k === 'inst') { T.val = M.instruments[el.value].value; const v = $('[name="val"]', w); if (v) v.value = n(T.val, T.val % 1 ? 2 : 0); } } else { const v = CC.parseNum(el.value); if (!Number.isFinite(v) || v < 0) return; T[k] = v; }
    clearTimeout(A._t); A._t = setTimeout(() => { const o = $('.wout', w); o.innerHTML = W[w.dataset.w].out(); C.mount(o); }, w.dataset.w === 'montecarlo' ? 250 : 0);
  };
  V.outils = (id) => { const cur = W[id] ? id : 'taille'; return '<header><h1>Calculatrices</h1></header><nav class="pills">' + TOOLS.map((t) => '<a href="#/outils/' + t[0] + '"' + (t[0] === cur ? ' aria-current="true"' : '') + '>' + t[1] + '</a>').join('') + '</nav><section class="card">' + widget(cur) + '</section>'; };

  /* ================= Journal ================= */
  const SRC = { backtest: 'Backtest', demo: 'Démo', challenge: 'Challenge', simu: 'Simulateur' };
  let jsrc = 'demo';
  V.journal = function (sub) {
    const tabs = '<nav class="pills">' + [['', 'Trades'], ['plan', 'Mon plan de trading'], ['revue', 'Revue de la semaine']].map((t) => '<a href="#/journal' + (t[0] ? '/' + t[0] : '') + '"' + ((sub || '') === t[0] ? ' aria-current="true"' : '') + '>' + t[1] + '</a>').join('') + '</nav>';
    if (sub === 'plan') return '<header><h1>Journal</h1></header>' + tabs + '<section class="card"><h2>Mon plan de trading</h2><p>Si ce n’est pas écrit, ce n’est pas une règle. Remplis chaque ligne avec des mots que quelqu’un d’autre pourrait vérifier.</p><div class="form">' + CC.tplanFields.map((f) => '<label>' + f.label + '<textarea data-chg="tplan" name="' + f.id + '" rows="2" placeholder="' + esc(f.ph) + '">' + esc(CC.state.tplan[f.id] || '') + '</textarea></label>').join('') + '</div><p class="note">Enregistré automatiquement. ' + CC.tplanDone() + ' lignes remplies sur ' + CC.tplanFields.length + '.</p></section>';
    if (sub === 'revue') return '<header><h1>Journal</h1></header>' + tabs + review();
    const has = Object.keys(SRC).filter((k) => CC.trades(k).length); if (!CC.trades(jsrc).length && has.length) jsrc = has[0];
    const list = CC.trades(jsrc), s = CC.jstats(jsrc);
    return '<header><h1>Journal</h1><p class="lead">Un trade non noté est une leçon perdue. Note tout, surtout les mauvais.</p></header>' + tabs +
      '<details class="card addt"' + (list.length ? '' : ' open') + '><summary><b>Ajouter un trade</b></summary><form data-submit="jadd" class="form grid2">' +
      '<label>Type<select name="src">' + ['backtest', 'demo', 'challenge'].map((k) => opt(k, jsrc, SRC[k])).join('') + '</select></label><label>Date<input type="date" name="date" value="' + CC.today() + '" required></label><label>Marché<input name="market" value="' + esc(lastOf('market') || 'EURUSD') + '" required></label><label>Setup<select name="setup">' + SETUPS.map((x) => opt(x, lastOf('setup'))).join('') + '</select></label><label>Sens<select name="side">' + opt('long', '', 'Achat') + opt('short', '', 'Vente') + '</select></label><label>Résultat en R<input name="r" inputmode="decimal" placeholder="2 ou -1" required></label>' +
      '<label>Règles respectées ?<select name="rules">' + opt('1', '1', 'Oui, toutes') + opt('0', '1', 'Non') + '</select></label><label>Émotion<select name="mood">' + ['Calme', 'Pressé (FOMO)', 'Peur', 'Colère / revanche', 'Trop confiant', 'Fatigué'].map((x) => opt(x, 'Calme')).join('') + '</select></label><label class="wide">Note<textarea name="note" rows="2" placeholder="Pourquoi ce trade ? Qu’est-ce que je referais pareil ?"></textarea></label><button class="btn">Enregistrer</button></form></details>' +
      (has.length ? '<div class="pills">' + has.map((k) => '<button data-act="jsrc" data-v="' + k + '" aria-pressed="' + (k === jsrc) + '">' + SRC[k] + ' (' + CC.trades(k).length + ')</button>').join('') + '</div>' + (jsrc === 'simu' ? '<p class="note">Marché fictif : ces chiffres mesurent ta discipline, pas la valeur de ton setup.</p>' : '') + stats(list, s) + table(list) : '<p>Aucun trade pour l’instant. Le simulateur remplit le journal tout seul ; tes trades sur TradingView ou en démo se notent ici.</p>');
  };
  const lastOf = (k) => { const l = CC.state.journal.filter((t) => t.src !== 'simu'); return l.length ? l[l.length - 1][k] : ''; };
  function stats(list, s) {
    if (!s.n) return '';
    let eq = 0; const v = [0].concat(list.map((t) => (eq += Number(t.r)))), by = (k) => { const o = {}; list.forEach((t) => { const q = t[k] === true ? 'Règles respectées' : t[k] === false ? 'Règles cassées' : t[k] || 'Non noté'; (o[q] = o[q] || []).push(Number(t.r)); }); return Object.entries(o).map(([q, r]) => [q, M.stats(r)]).sort((a, b) => b[1].n - a[1].n); };
    const tb = (t, k) => '<div><h3>' + t + '</h3><table class="data"><thead><tr><th></th><th>Trades</th><th>Réussite</th><th>Espérance</th></tr></thead><tbody>' + by(k).map(([q, x]) => '<tr><td>' + esc(q) + '</td><td>' + x.n + '</td><td>' + CC.pct(x.winRate) + '</td><td>' + CC.signR(x.expectancy) + '</td></tr>').join('') + '</tbody></table></div>';
    return '<section class="card"><div class="kpis">' + [['Trades', s.n], ['Réussite', CC.pct(s.winRate)], ['Espérance', CC.signR(s.expectancy)], ['Facteur de profit', s.pf === Infinity ? '∞' : n(s.pf, 2)], ['Pire baisse', n(s.maxDD, 1) + 'R'], ['Règles', CC.pct(s.rules)]].map((x) => '<div class="st"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('') + '</div>' +
      (s.n > 1 ? C.html({ series: [{ name: 'Cumul', v, cls: 's1', dot: true }], refs: [{ p: 0, label: '', left: true }], h: 230, yf: (x) => n(x, Math.abs(v[v.length - 1]) < 5 ? 1 : 0) + 'R', xl: (i) => (i ? 'n° ' + i : '') }, 'Résultat cumulé en R') : '') +
      '<p class="note">Avec ' + s.n + ' trades, ta vraie espérance est probablement entre ' + CC.signR(s.ci[0]) + ' et ' + CC.signR(s.ci[1]) + ' (intervalle à 95 %).' + (s.n < 30 ? ' Trop tôt pour conclure.' : '') + '</p><div class="cols">' + tb('Par setup', 'setup') + tb('Discipline', 'rules') + '</div></section>';
  }
  const table = (list) => '<div class="scroll"><table class="data"><thead><tr><th>Date</th><th>Marché</th><th>Setup</th><th>Sens</th><th>R</th><th>Règles</th><th>Note</th><th></th></tr></thead><tbody>' + list.slice().reverse().slice(0, 200).map((t) => '<tr><td>' + CC.fdate(t.date, { day: 'numeric', month: 'short' }) + '</td><td>' + esc(t.market) + '</td><td>' + esc(t.setup) + '</td><td>' + (t.side === 'long' ? 'Achat' : 'Vente') + '</td><td><b>' + CC.signR(Number(t.r)) + '</b></td><td>' + (t.rules ? 'Oui' : 'Non') + '</td><td class="nt">' + esc([t.mood, t.note].filter(Boolean).join(' · ')) + '</td><td><button class="link" data-act="jdel" data-id="' + esc(t.id) + '" aria-label="Supprimer ce trade">Supprimer</button></td></tr>').join('') + '</tbody></table></div><p><button class="btn ghost" data-act="jcsv">Exporter en CSV</button></p>';
  A.jsrc = (el) => { jsrc = el.dataset.v; CC.refresh(); };
  A.jadd = (f) => { const r = CC.parseNum(f.r.value); if (!Number.isFinite(r)) { f.r.focus(); return CC.toast('Résultat en R : écris un nombre, par exemple 2 ou -1.'); } jsrc = f.src.value; CC.state.journal.push({ id: 'j' + Date.now(), date: f.date.value, src: jsrc, market: f.market.value.trim(), setup: f.setup.value, side: f.side.value, r, rules: f.rules.value === '1', mood: f.mood.value, note: f.note.value.trim() }); CC.touch(4); CC.plan.phases.forEach((p) => p.tasks.forEach((t) => { if (t.journal && CC.taskDone(t) && !CC.state.doneOn[t.id]) CC.state.doneOn[t.id] = CC.today(); })); save(); CC.toast('Trade enregistré.'); CC.refresh(); };
  A.jdel = (el) => { if (!confirm('Supprimer ce trade du journal ?')) return; CC.state.journal = CC.state.journal.filter((t) => t.id !== el.dataset.id); save(); CC.refresh(); };
  const dl = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  A.jcsv = () => { const q = (x) => { let s = String(x == null ? '' : x); if (/^[=+@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; dl('journal-' + CC.today() + '.csv', '\uFEFF' + ['date', 'type', 'marché', 'setup', 'sens', 'R', 'règles', 'émotion', 'note'].join(';') + '\n' + CC.state.journal.map((t) => [t.date, SRC[t.src], t.market, t.setup, t.side === 'long' ? 'achat' : 'vente', n(t.r, 2), t.rules ? 'oui' : 'non', t.mood, t.note].map(q).join(';')).join('\n'), 'text/csv'); };
  A.tplan = (el) => { CC.state.tplan[el.name] = el.value; save(); };
  function review() {
    const from = M.addDays(CC.today(), -6), L = CC.state.journal.filter((t) => t.date >= from && t.src !== 'simu'), s = M.stats(L.map((t) => Number(t.r))), bad = L.filter((t) => !t.rules), lost = bad.reduce((a, t) => a + Number(t.r), 0), md = {};
    L.forEach((t) => { if (t.mood && t.mood !== 'Calme') md[t.mood] = (md[t.mood] || 0) + 1; });
    const w = Object.entries(CC.state.days).filter(([d]) => d >= from);
    return '<section class="card"><h2>Ces 7 derniers jours</h2>' + out([['Jours actifs', w.length + ' (' + n(w.reduce((a, x) => a + x[1].min, 0) / 60, 1) + ' h environ)'], ['Trades notés', s.n], ['Total', CC.signR(s.total, 1)], ['Trades hors règles', bad.length + (bad.length ? ' (' + CC.signR(lost, 1) + ')' : '')], ['Émotions à surveiller', Object.entries(md).map((x) => x[0] + ' × ' + x[1]).join(', ') || 'aucune']]) +
      '<h3>Quatre questions, dix minutes</h3><div class="form">' + CC.plan.review.map((q, i) => '<label>' + q + '<textarea data-chg="tplan" name="rev' + i + '" rows="2">' + esc(CC.state.tplan['rev' + i] || '') + '</textarea></label>').join('') + '</div></section>';
  }

  /* ================= Prop firms, ressources, réglages ================= */
  V.firms = function () {
    const F = CC.firms;
    return '<header><h1>Prop firms</h1><p class="lead">' + F.intro + '</p>' + CC.darija(F.darija) + '</header><p class="stamp">Vérifié le ' + CC.fdate(F.checked, { day: 'numeric', month: 'long', year: 'numeric' }) + '. Les règles changent souvent : relis la page officielle avant de payer.</p>' +
      F.groups.map((G) => '<section><h2>' + G.title + '</h2><p>' + G.text + '</p><div class="firms">' + G.list.map((f) => '<article class="card firm"><h3>' + esc(f.name) + '</h3><p class="note">' + f.sub + '</p><table class="plain"><tbody>' + f.rows.map((r) => '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>').join('') + '</tbody></table>' + (f.watch ? '<p class="watch"><b>À surveiller : </b>' + f.watch + '</p>' : '') + '<p>' + f.links.map((l) => '<a href="' + l[1] + '" target="_blank" rel="noreferrer">' + esc(l[0]) + '</a>').join(' · ') + '</p></article>').join('') + '</div></section>').join('') +
      '<section class="card"><h2>Avant de payer : la liste à cocher</h2><ul class="exit">' + F.check.map((c, i) => { const id = 'fc' + i, ok = !!CC.state.manual[id]; return '<li><button class="tickbtn" data-act="manual" data-id="' + id + '" aria-pressed="' + ok + '" aria-label="' + esc(c.replace(/<[^>]+>/g, '')) + '">' + CC.tick(ok) + '</button><span>' + c + '</span></li>'; }).join('') + '</ul></section>' + F.after;
  };
  V.ressources = function () {
    const X = CC.resources;
    return '<header><h1>Ressources</h1><p class="lead">' + X.intro + '</p></header>' + X.groups.map((G) => '<section><h2>' + G.title + '</h2>' + (G.text ? '<p>' + G.text + '</p>' : '') + '<ul class="rlist">' + G.list.map((r) => '<li><a href="' + r[1] + '"' + (r[1][0] === '#' ? '' : ' target="_blank" rel="noreferrer"') + '>' + esc(r[0]) + '</a><span class="rmeta">' + r[2] + '</span><p>' + r[3] + '</p></li>').join('') + '</ul></section>').join('') +
      '<section><h2>Glossaire</h2><label class="search">Chercher un mot<input data-inp="gfilter" autocomplete="off" placeholder="drawdown, pip, spread…"></label><dl class="gloss">' + CC.glossary.slice().sort((a, b) => a[0].localeCompare(b[0], 'fr')).map((g) => '<div data-g="' + esc((g[0] + ' ' + g[1]).toLowerCase()) + '"><dt>' + esc(g[0]) + '</dt><dd>' + g[1] + '</dd></div>').join('') + '</dl></section>';
  };
  A.gfilter = (el) => { const q = el.value.toLowerCase().trim(); document.querySelectorAll('.gloss > div').forEach((d) => (d.hidden = !!q && !d.dataset.g.includes(q))); };
  V.reglages = function () {
    const s = CC.state.settings;
    return '<header><h1>Réglages</h1></header><section class="card"><h2>Rythme</h2>' + paceWrap() + '</section><section class="card"><h2>Marché visé</h2><fieldset class="pick"><legend>Type de prop firm</legend>' + [['cfd', 'Forex, or, indices (CFD)'], ['futures', 'Futures']].map((x) => '<button data-act="track" data-v="' + x[0] + '" aria-pressed="' + (s.track === x[0]) + '">' + x[1] + '</button>').join('') + '</fieldset><p class="note">Ce choix règle le simulateur par défaut. Les leçons couvrent les deux.</p></section><section class="card"><h2>Apparence</h2><fieldset class="pick"><legend>Thème</legend>' + [['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map((x) => '<button data-act="theme" data-v="' + x[0] + '" aria-pressed="' + (s.theme === x[0]) + '">' + x[1] + '</button>').join('') + '</fieldset></section><section class="card"><h2>Résumés en darija</h2><fieldset class="pick"><legend>À la fin de chaque leçon</legend>' + [['0', 'Masqués'], ['1', 'Affichés']].map((x) => '<button data-act="dar" data-v="' + x[0] + '" aria-pressed="' + (!!s.darija === (x[0] === '1')) + '">' + x[1] + '</button>').join('') + '</fieldset></section>' +
      '<section class="card"><h2>Sauvegarde</h2><p>Ta progression est gardée dans ce navigateur, sur cet appareil. Exporte une sauvegarde une fois par semaine : si tu vides le navigateur, tout est perdu.</p>' + CC.darija('التقدم ديالك مسجل غير فـ هاد النافيگاتور. دير <b>Exporter</b> مرة فـ السيمانة باش ما يضيع والو.', '') + '<div class="row"><button class="btn" data-act="exp">Exporter</button><label class="btn ghost filebtn">Importer<input type="file" accept=".json" data-chg="imp"></label><button class="btn quiet" data-act="reset">Tout effacer</button></div></section>';
  };
  const paceWrap = () => CC.paceForm();
  A.track = (el) => { CC.state.settings.track = el.dataset.v; save(); CC.refresh(); };
  A.dar = (el) => { CC.state.settings.darija = el.dataset.v === '1'; save(); CC.refresh(); };
  A.theme = (el) => { CC.state.settings.theme = el.dataset.v; save(); CC.theme(); CC.refresh(); };
  A.exp = () => dl('cap-challenge-' + CC.today() + '.json', JSON.stringify(CC.state), 'application/json');
  A.imp = (el) => { const f = el.files[0]; if (!f) return; f.text().then((t) => { const o = JSON.parse(t); if (!confirm('Remplacer ta progression actuelle par cette sauvegarde ?')) return; CC.store.replace(o); CC.theme(); CC.render(); CC.toast('Sauvegarde importée.'); }).catch((e) => CC.toast('Import impossible : ' + (e instanceof SyntaxError ? 'fichier illisible.' : e.message))); };
  A.reset = () => { if (confirm('Effacer toute ta progression, ton journal et tes réglages ? Impossible à annuler.')) { CC.store.reset(); CC.theme(); CC.go('#/'); CC.render(); } };
})();
