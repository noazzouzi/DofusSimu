/* Contrôles sans navigateur : node tests/run.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { files } from '../build.mjs';
globalThis.window = globalThis;
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
for (const f of files) if (!/app|views/.test(f)) (0, eval)(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const { CC } = globalThis, M = CC.maths, K = CC.market;
let n = 0; const t = (name, fn) => { try { fn(); n++; } catch (e) { console.error('ÉCHEC', name, '\n ', e.message); process.exitCode = 1; } };
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' au lieu de ' + b);
CC._today = '2026-12-28'; CC.store.load();

t('taille de position arrondie vers le bas', () => { const z = M.positionSize({ risk: 50, stop: 15, value: 10, step: 0.01 }); near(z.size, 0.33, 1e-9); near(z.realRisk, 49.5, 1e-9); });
t('seuil et espérance', () => { near(M.breakeven(2), 1 / 3, 1e-9); near(M.expectancy(0.4, 2, 0), 0.2, 1e-9); });
t('séries de pertes : formule contre tirage', () => { const r = M.rng(7); let hit = 0; for (let k = 0; k < 20000; k++) { let s = 0; for (let i = 0; i < 100; i++) { s = r() < 0.55 ? s + 1 : 0; if (s === 6) { hit++; break; } } } near(hit / 20000, M.streakProb(100, 6, 0.55), 0.012); });
t('planchers', () => { const p = [[100, 100], [104, 107], [101, 103]].map(([balance, equity], day) => ({ day, balance, equity })); assert.equal(M.floors(p, 100, 5, 'static', false).at(-1), 95); assert.equal(M.floors(p, 100, 5, 'eod', false).at(-1), 99); assert.equal(M.floors(p, 100, 5, 'intraday', false).at(-1), 102); });
t('le stop passe avant l’objectif dans la même bougie, et la limite du jour ferme le compte', () => {
  const c = (o, h, l, x, day) => ({ o, h, l, c: x, day, t: '' }), cs = [c(1.1, 1.1, 1.1, 1.1, 0), c(1.1, 1.13, 1.07, 1.1, 0), c(1.1, 1.1, 1.1, 1.1, 0)];
  const s = K.newSim({ program: 'cfd', source: 'synth', seed: 1, unit: 1e-4, value: 10, step: 0.01, spread: 0, digits: 5, startAt: 0 });
  K.market(s, { side: 'long', type: 'market', sl: 1.09, tp: 1.12, size: 6, setup: 'x', riskPct: 6 }, cs[0]); K.step(s, cs);
  assert.equal(s.trades.length, 1); assert.ok(s.trades[0].r < 0); assert.equal(s.status, 'fail');
});
t('leçons complètes', () => {
  assert.equal(CC.order().length, 36);
  for (const l of Object.values(CC.lessons)) {
    assert.ok(l.title && l.intro && l.darija && l.min && l.blocks.length && l.cards.length, l.id);
    assert.ok(l.quiz.length >= 4, l.id + ' quiz trop court');
    l.quiz.forEach((q, i) => { assert.ok(q.o.length >= 2 && q.o[q.a] && q.why, l.id + ' question ' + i); assert.equal(new Set(q.o).size, q.o.length, l.id + ' réponses en double ' + i); });
    CC.widgetHTML = (k) => { assert.ok(['taille', 'esperance', 'montecarlo', 'drawdown', 'echantillon'].includes(k), k); return ''; };
    const html = l.blocks.map((b) => (typeof b === 'function' ? b() : b)).join(''); assert.ok(!/undefined|NaN|\[object/.test(html), l.id);
    CC._ask.forEach((q) => assert.ok(q.o[q.a] && q.why, l.id)); CC._ask = [];
    (l.sources || []).forEach((s) => s[1].startsWith('#/') || new URL(s[1]));
    for (const h of html.matchAll(/href="#\/cours\/(\w+)"/g)) assert.ok(CC.lessons[h[1]], h[1]);
  }
});
t('plan : tâches valides, identifiants uniques, toutes les leçons obligatoires', () => {
  const all = CC.plan.phases.flatMap((p) => p.tasks), ids = all.map((x) => x.lesson || x.id).concat(CC.plan.phases.flatMap((p) => p.exit.map((e) => e.id)), CC.plan.honest.map((h) => h.id));
  assert.equal(new Set(ids).size, ids.length);
  all.forEach((x) => { assert.ok(CC.taskMin(x) > 0 && CC.taskLabel(x), JSON.stringify(x)); if (x.drill) assert.ok(CC.drills.by[x.drill]); });
  CC.required().forEach((id) => assert.ok(all.some((x) => x.lesson === id), id));
  assert.equal(CC.plan.phases.length, 7);
  CC.drills.list.forEach((d) => assert.ok(CC.lessons[d.lesson], d.id));
});
t('calendrier : ordre gardé, jamais le week-end pour le marché, trois leçons par jour au plus', () => {
  const want = CC.plan.phases.flatMap((p) => p.tasks).map((x) => x.lesson || x.id).join();
  for (const hours of [1, 1.5, 2, 3, 4]) for (const days of [[1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6], [2, 4], [0, 6], [6]]) {
    const s = CC.schedule({ hours, days });
    assert.equal(s.days.flatMap((d) => d.tasks).map((x) => x.lesson || x.id).join(), want);
    let prev = ''; s.days.forEach((d) => { assert.ok(d.date > prev); prev = d.date; const w = M.parse(d.date).getDay(); assert.ok(d.tasks.filter((x) => x.lesson).length <= 3); assert.ok(d.tasks.filter((x) => x.oncePerDay).length <= 1); if (days.some((x) => x > 0 && x < 6)) assert.ok(!(d.tasks.some((x) => x.market) && [0, 6].includes(w)), d.date); });
  }
});
t('journée déjà remplie : la suite passe au lendemain', () => { assert.equal(CC.schedule({ used: 0 }).days[0].date, CC._today); assert.equal(CC.schedule({ used: 118 }).days[0].date, '2026-12-29'); assert.equal(CC.schedule({ used: 30 }).days[0].date, CC._today); });
t('exercices : 300 questions par type, réponse toujours valide', () => { const r = M.rng(3); CC.drills.list.forEach((d) => { for (let i = 0; i < 300; i++) { const q = d.gen(r); assert.ok(q.q && q.why, d.id); if (q.type === 'mcq') assert.ok(q.o[q.a] !== undefined, d.id); else assert.ok(Number.isFinite(q.ans) && q.tol >= 0, d.id); assert.ok(!/undefined|NaN/.test(q.q + q.why), d.id); } }); });
t('critères : poids 100, un seul setup compté', () => {
  near(CC.criteria().reduce((a, c) => a + c.w, 0), 100, 1e-9); assert.equal(CC.readiness().ok, false);
  const add = (setup, k, r) => { for (let i = 0; i < k; i++) CC.state.journal.push({ src: 'backtest', setup, r, date: '2026-12-01', rules: true }); };
  add('A', 60, 1); add('B', 60, 1); assert.equal(CC.btStats().n, 60); add('B', 40, 1); assert.equal(CC.btStats().n, 100); add('C', 5, -1); assert.equal(CC.btStats().setup, 'B');
});
t('données des pages', () => { CC.firms.groups.flatMap((x) => x.list).forEach((f) => f.links.forEach((l) => new URL(l[1]))); CC.resources.groups.flatMap((x) => x.list).forEach((r) => { assert.equal(r.length, 4); if (r[1][0] !== '#') new URL(r[1]); else assert.ok(!r[1].startsWith('#/cours/') || CC.lessons[r[1].split('/')[2]]); }); assert.equal(new Set(CC.glossary.map((x) => x[0])).size, CC.glossary.length); });
console.log(n + ' contrôles réussis');
