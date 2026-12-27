/* Sauvegarde locale, progression, plan, routeur. */
(function (g) {
  const CC = (g.CC = g.CC || {});
  const M = CC.maths, KEY = 'cap-challenge-v1';
  CC.lessons = CC.lessons || {};
  CC.modules = CC.modules || [];
  CC.today = () => CC._today || M.iso(new Date());

  const fresh = () => ({
    v: 1, created: CC.today(),
    settings: { hours: 2, days: [1, 2, 3, 4, 5, 6], theme: 'auto', track: 'cfd', darija: false, onboarded: false },
    lessons: {}, cards: {}, missed: {}, drills: {}, sims: [], sim: null, journal: [], manual: {}, tplan: {}, exam: { best: 0, tries: 0, last: null }, days: {}, doneOn: {}, ready: {},
  });
  const S = (CC.store = { ok: true });
  S.load = function () {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { S.ok = false; }
    const base = fresh();
    if (raw) { try { const d = JSON.parse(raw); CC.state = Object.assign(base, d, { settings: Object.assign(base.settings, d.settings) }); return; } catch (e) { S.broken = raw; } }
    CC.state = base;
  };
  S.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(CC.state)); S.ok = true; } catch (e) { S.ok = false; }
  };
  S.replace = function (obj) {
    if (!obj || obj.v !== 1 || typeof obj.lessons !== 'object' || !Array.isArray(obj.journal)) throw new Error('Ce fichier n’est pas une sauvegarde Cap Challenge.');
    const base = fresh();
    CC.state = Object.assign(base, obj, { settings: Object.assign(base.settings, obj.settings) });
    S.save();
  };
  S.reset = function () { CC.state = fresh(); S.save(); };
  CC.touch = function (min) { const d = CC.today(); const x = CC.state.days[d] || (CC.state.days[d] = { min: 0, acts: 0 }); x.min += min || 0; x.acts++; CC.state.ready[d] = Math.round(CC.readiness().score * 10) / 10; };

  /* ---- Cours ---- */
  CC.lesson = function (l) { CC.lessons[l.id] = l; const m = CC.modules.find((x) => x.id === l.module); m.lessons.push(l.id); };
  CC.order = () => CC.modules.flatMap((m) => m.lessons);
  CC.passMark = (id) => (CC.modules.find((m) => m.id === CC.lessons[id].module).pass || 0.8);
  CC.passed = (id) => !!(CC.state.lessons[id] && CC.state.lessons[id].done);
  CC.required = () => CC.order().filter((id) => !CC.lessons[id].optional);
  CC.nextLesson = () => CC.required().find((id) => !CC.passed(id)) || null;

  /* ---- Cartes : celles des leçons validées + les questions ratées ---- */
  CC.allCards = function () {
    const out = [];
    for (const id of CC.order()) {
      if (!CC.passed(id)) continue;
      CC.lessons[id].cards.forEach((c, i) => out.push({ key: id + '#' + i, front: c[0], back: c[1], lesson: id }));
    }
    for (const k of Object.keys(CC.state.missed)) {
      const [id, qi] = k.split('?'), l = CC.lessons[id], q = l && l.quiz[Number(qi)];
      if (q) out.push({ key: k, front: q.q, back: q.o[q.a] + '. ' + q.why, lesson: id, missed: true });
    }
    return out;
  };
  CC.dueCards = function () {
    const t = CC.today();
    const due = CC.allCards().filter((c) => { const s = CC.state.cards[c.key]; return !s || s.due <= t; });
    /* Entrelacement : on alterne les leçons au lieu de les réviser en bloc. */
    const by = {};
    due.forEach((c) => (by[c.lesson] = by[c.lesson] || []).push(c));
    const groups = Object.values(by), out = [];
    while (out.length < due.length) for (const gr of groups) if (gr.length) out.push(gr.shift());
    return out;
  };

  /* ---- Exercices ---- */
  CC.drillScore = function (id) {
    const h = (CC.state.drills[id] || {}).hist || [], last = h.slice(-20);
    return { n: h.length, last: last.length, rate: last.length ? last.reduce((a, b) => a + b, 0) / last.length : 0, ok: last.length >= 20 && last.reduce((a, b) => a + b, 0) >= 17 };
  };

  /* ---- Journal ---- */
  CC.trades = (src) => CC.state.journal.filter((t) => t.src === src);
  CC.jstats = (src) => { const t = CC.trades(src); const s = M.stats(t.map((x) => Number(x.r))); s.rules = t.length ? t.filter((x) => x.rules).length / t.length : 0; s.days = new Set(t.map((x) => x.date)).size; return s; };

  /* Backtest : on compte un seul setup, jamais la somme de plusieurs. */
  CC.btStats = function () {
    const by = {};
    CC.trades('backtest').forEach((t) => (by[t.setup] = by[t.setup] || []).push(Number(t.r)));
    /* Un setup déjà prouvé reste acquis ; sinon on suit celui que tu testes en ce moment. */
    const last = CC.trades('backtest').slice(-1)[0];
    const ok = Object.keys(by).find((k) => by[k].length >= 100 && M.stats(by[k]).expectancy >= 0.15), k = ok || (last && last.setup);
    return Object.assign(M.stats(k ? by[k] : []), { setup: k || '' });
  };

  /* ---- Go / no-go : critères mesurés ---- */
  CC.criteria = function () {
    const order = CC.required(), done = order.filter(CC.passed).length, d = CC.drills ? CC.drills.list.filter((x) => x.core) : [];
    const bt = CC.btStats(), dm = CC.jstats('demo'), wins = CC.state.sims.filter((s) => s.status === 'pass').length;
    const lastSims = CC.state.sims.slice(-2), c = (v, n) => Math.max(0, Math.min(1, v / n));
    const list = [
      { id: 'lessons', w: 20, label: 'Toutes les leçons validées', now: done + ' / ' + order.length, p: c(done, order.length), go: '#/cours' },
      { id: 'drills', w: 10, label: 'Exercices essentiels maîtrisés (17/20 sur les 20 derniers)', now: d.filter((x) => CC.drillScore(x.id).ok).length + ' / ' + d.length, p: c(d.filter((x) => CC.drillScore(x.id).ok).length, d.length || 1), go: '#/exercices' },
      { id: 'exam', w: 10, label: 'Examen final à 85 % ou plus', now: Math.round(CC.state.exam.best * 100) + ' %', p: c(CC.state.exam.best, 0.85), go: '#/examen' },
      { id: 'plan', w: 5, label: 'Plan de trading écrit, complet', now: CC.tplanDone() + ' / ' + CC.tplanFields.length, p: c(CC.tplanDone(), CC.tplanFields.length), go: '#/journal/plan' },
      { id: 'bt', w: 15, label: 'Backtest : 100 trades du même setup', now: bt.n + ' / 100', p: c(bt.n, 100), go: '#/journal' },
      { id: 'btx', w: 10, label: 'Backtest : espérance d’au moins +0,15R (sur 100 trades)', now: bt.n ? CC.signR(bt.expectancy) : 'pas encore', p: bt.n < 100 ? Math.min(0.5, c(bt.n, 200)) : bt.expectancy >= 0.15 ? 1 : 0.5, go: '#/journal' },
      { id: 'demo', w: 15, label: 'Démo en temps réel : 60 trades sur 30 jours différents', now: dm.n + ' trades, ' + dm.days + ' jours', p: (c(dm.n, 60) + c(dm.days, 30)) / 2, go: '#/journal' },
      { id: 'demox', w: 5, label: 'Démo : espérance positive après 60 trades', now: dm.n ? CC.signR(dm.expectancy) : 'pas encore', p: dm.n < 60 ? Math.min(0.5, c(dm.n, 120)) : dm.expectancy > 0 ? 1 : 0.5, go: '#/journal' },
      { id: 'rules', w: 5, label: 'Démo : au moins 90 % des trades respectent tes règles', now: dm.n ? Math.round(dm.rules * 100) + ' %' : 'pas encore', p: dm.n < 60 ? Math.min(0.5, c(dm.n, 120)) : dm.rules >= 0.9 ? 1 : 0.5, go: '#/journal' },
      { id: 'sims', w: 5, label: 'Simulateur de la plateforme : 2 challenges réussis de suite', now: wins + ' réussi' + (wins > 1 ? 's' : ''), p: lastSims.length === 2 && lastSims.every((s) => s.status === 'pass') ? 1 : lastSims.length && lastSims[lastSims.length - 1].status === 'pass' ? 0.5 : 0, go: '#/simulateur' },
    ];
    list.forEach((x) => (x.ok = x.p >= 1));
    return list;
  };
  CC.readiness = function () { const l = CC.criteria(); return { list: l, score: l.reduce((a, x) => a + x.w * x.p, 0), ok: l.every((x) => x.ok) }; };
  CC.tplanDone = () => CC.tplanFields.filter((f) => String(CC.state.tplan[f.id] || '').trim().length >= 3).length;

  /* ---- Plan jour par jour : recalculé à partir de ce qui reste, donc jamais « en retard » ---- */
  CC.taskDone = function (t) {
    if (t.lesson) return CC.passed(t.lesson);
    if (t.drill) return CC.drillScore(t.drill).ok || !!CC.state.manual[t.id];
    if (t.journal) return (t.journal[0] === 'backtest' ? CC.btStats().n : CC.trades(t.journal[0]).length) >= t.journal[1];
    if (t.exam) return CC.state.exam.best >= 0.85;
    if (t.simWin) return CC.state.sims.filter((s) => s.status === 'pass').length >= t.simWin;
    if (t.tplan) return CC.tplanDone() === CC.tplanFields.length;
    return !!CC.state.manual[t.id];
  };
  CC.taskMin = (t) => (t.lesson ? CC.lessons[t.lesson].min + 8 : t.min);
  CC.taskLabel = (t) => (t.lesson ? CC.lessons[t.lesson].title : t.label);
  CC.taskGo = (t) => (t.lesson ? '#/cours/' + t.lesson : t.go || null);
  CC.schedule = function (opt) {
    const o = Object.assign({ hours: CC.state.settings.hours, days: CC.state.settings.days, from: CC.today(), all: false, used: 0 }, opt);
    const days = o.days.length ? o.days : [1, 2, 3, 4, 5];
    const out = [], budget = o.hours * 60, maxLessons = 3; /* au-delà, on lit sans retenir */
    let date = o.from, cur = null, guard = 0;
    const wk = days.some((d) => d >= 1 && d <= 5), closed = (t) => wk && t.market && [0, 6].includes(M.parse(date).getDay());
    const nextDate = () => { do { date = M.addDays(date, 1); } while (!days.includes(M.parse(date).getDay()) && guard++ < 5000); };
    const open = (ph) => { cur = { date, phase: ph.id, tasks: [], left: budget - (out.length ? 10 : o.used) }; out.push(cur); };
    /* Le jour de l'inscription compte toujours, même si c'est un jour de repos. */
    if (!days.includes(M.parse(date).getDay()) && !o.used && date !== CC.state.created) nextDate();
    const span = {};
    for (const ph of CC.plan.phases) {
      const todo = ph.tasks.filter((t) => o.all || !CC.taskDone(t));
      if (!todo.length) continue;
      let first = null, count = 0;
      if (cur && cur.tasks.length) { nextDate(); cur = null; } /* une phase commence toujours un nouveau jour */
      for (const t of todo) {
        const need = CC.taskMin(t);
        if (!cur) {
          /* Ce qui a déjà été fait aujourd'hui remplit la journée : la suite passe au prochain jour d'étude. */
          const left = budget - o.used;
          if (!out.length && o.used && left < budget * 0.5 && left < need) { o.used = 0; nextDate(); }
          while (closed(t)) nextDate();
          open(ph);
        }
        else if (closed(t) && !cur.tasks.length) { out.pop(); while (closed(t)) nextDate(); open(ph); }
        else if ((cur.tasks.length || cur.left < budget * 0.5) && (cur.left < need || (t.oncePerDay && cur.tasks.some((q) => q.oncePerDay)) || (t.lesson && cur.tasks.filter((q) => q.lesson).length >= maxLessons) || closed(t))) { do nextDate(); while (closed(t)); open(ph); }
        if (!cur.tasks.length) cur.phase = ph.id;
        cur.tasks.push(t); cur.left -= need;
        if (!first) first = cur.date;
        if (cur !== span._last) { count++; span._last = cur; }
      }
      span[ph.id] = { from: first, to: cur.date, days: count };
    }
    delete span._last;
    for (let i = out.length - 1; i >= 0; i--) if (!out[i].tasks.length) out.splice(i, 1);
    return { days: out, span, end: out.length ? out[out.length - 1].date : o.from };
  };
  CC.markDone = function (id, min) { CC.state.doneOn[id] = CC.today(); CC.touch(min); };

  /* ---- Routeur et actions ---- */
  CC.views = {}; CC.actions = {};
  CC.go = (h) => { if (location.hash === h) CC.render(); else location.hash = h; };
  CC.fdate = (s, o) => M.parse(s).toLocaleDateString('fr-FR', o || { weekday: 'long', day: 'numeric', month: 'long' });
  CC.toast = function (msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(CC._tt); CC._tt = setTimeout(() => t.classList.remove('on'), 3200); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
