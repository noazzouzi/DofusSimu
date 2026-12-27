/* Écrit PLAN.md à partir du plan de la plateforme : node plan.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { files } from './build.mjs';
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {} };
for (const f of files) if (!/app|views/.test(f)) (0, eval)(readFileSync(new URL(f, import.meta.url), 'utf8'));
const { CC } = globalThis, M = CC.maths, START = '2027-01-04';
CC._today = START; CC.store.load();
const txt = (h) => String(h).replace(/<\/p>\s*<p>/g, '\n\n').replace(/<b>|<\/b>/g, '**').replace(/<[^>]+>/g, '').trim();
const at = (h) => CC.schedule({ hours: h, from: START }), wk = (d) => Math.floor(M.diffDays(START, d) / 7) + 1;
const J = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'], rhythms = [1, 2, 3, 4], S = Object.fromEntries(rhythms.map((h) => [h, at(h)]));
const out = [], w = (...x) => out.push(...x, '');
w('# Plan : de zéro au premier challenge', 'Ce document est la version imprimable du plan de la plateforme. Dans la plateforme, le plan se recalcule tout seul selon ton rythme et ce que tu as déjà fait. Si tu rates un jour, il n’y a pas de retard à rattraper.');
w('## En bref', '- **Objectif :** acheter un premier challenge seulement quand les chiffres disent que tu es prêt.', '- **Marché :** EURUSD, en H1 et M15, une session par jour.', '- **Méthode :** un seul setup, 0,5 % de risque par trade, 2 trades par jour au maximum.', '- **Preuve demandée :** 100 trades de backtest, 60 trades en démo sur 30 jours, 2 challenges blancs réussis de suite.', '- **Argent dépensé avant le feu vert :** zéro.');
w('## Combien de temps ?', '| Temps par jour | Au plus tôt | Plus réaliste |', '|---|---|---|', ...rhythms.map((h) => { const n = Math.ceil((M.diffDays(START, S[h].end) + 1) / 7); return `| ${h} h | ${n} semaines | ${Math.round(n * 1.5 / 4.35)} à ${Math.round(n * 2 / 4.35)} mois |`; }));
w('La première colonne suppose six jours par semaine et que tout passe du premier coup. En pratique, beaucoup devront tester un deuxième setup (une à deux semaines) ou refaire un challenge blanc (deux semaines chacun). Au-delà de 2 h par jour, le gain ralentit : la moitié du parcours dépend des jours de marché, pas de tes heures.');
w('Aucune étude sérieuse ne dit combien d’heures il faut pour devenir rentable. Ces durées sont une estimation construite à partir des tâches ci-dessous.');
w('## Les sept phases', '| Phase | But | Semaines (à 2 h par jour) |', '|---|---|---|', ...CC.plan.phases.map((p) => { const s = S[2].span[p.id], a = wk(s.from), b = wk(s.to); return `| ${p.n}. ${p.title} | ${p.goal} | ${a === b ? a : a + ' à ' + b} |`; }));
w('On passe à la phase suivante quand les critères de sortie sont remplis, jamais parce que la date est arrivée.');
w('## Ta journée type (2 h)', '| Bloc | Quoi |', '|---|---|', ...CC.plan.routine.map((r) => `| ${r[0]} | ${r[1]} |`));
for (const p of CC.plan.phases) {
  w(`## Phase ${p.n} : ${p.title}`, `**But :** ${p.goal}`);
  if (p.advice) w(txt(p.advice));
  w('**Critères de sortie**', '', ...p.exit.map((e) => `- [ ] ${txt(e.label)}`));
  w('**Jour par jour, à 2 h par jour**', '', '| Quand | À faire | Durée |', '|---|---|---|', ...S[2].days.filter((d) => d.phase === p.id).map((d) => `| S${wk(d.date)} ${J[M.parse(d.date).getDay()]} | ${d.tasks.map((t) => (t.lesson ? 'Leçon : ' : '') + CC.taskLabel(t)).join('<br>')} | ${d.tasks.reduce((a, t) => a + CC.taskMin(t), 0) + 10} min |`));
  const how = p.tasks.filter((t) => t.how && !/^(dr-|at[2-8]|bt([2-9]|10)$)/.test(t.id) && t.kind !== 'Revue');
  if (how.length) w('**Comment faire**', '', ...how.map((t) => `- **${t.label.replace(/ : session 1 sur \d+| 1 sur 8/, '')}.** ${txt(t.how)}`));
}
w('## Tes règles de risque', '| Situation | Règle |', '|---|---|', '| Risque par trade | 0,5 % ; 0,25 % pour les 10 premiers trades d’un challenge et sur compte financé |', '| Trades par jour | 2 au maximum |', '| Stop du jour | 2 pertes ou −1 % |', '| Stop de la semaine | −3 % |', '| Annonces trois étoiles | Aucune position 15 minutes avant et après |', '| Challenge à −4 % | Risque divisé par deux jusqu’au retour à −2 % |', '| Challenge à −6 % | Une semaine de pause et revue du journal |', '| Challenge perdu | Aucun rachat pendant 30 jours |');
w('## Le feu vert', 'Tout doit être vrai. La plateforme mesure les premiers points toute seule.', '', ...CC.criteria().map((c) => `- [ ] ${c.label}`), ...CC.plan.honest.map((h) => `- [ ] ${h.label}`));
w('**D’où viennent ces seuils.** C’est un compromis de cette plateforme entre vitesse et sûreté. Pour une vraie certitude statistique, il faudrait 200 trades ou plus. La version prudente : va jusqu’à 100 trades en démo avant de payer.');
w('## Si ça ne marche pas', '- **Backtest négatif :** passe à l’autre setup, avec une nouvelle fiche. Trois idées au maximum.', '- **Backtest bon, démo mauvaise :** compare les trades « règles suivies » et « règles cassées » dans le journal. Si seuls les seconds perdent, le problème est la discipline, pas le setup.', '- **Challenge blanc raté :** règle cassée ? Une semaine de pause puis on recommence. Règles suivies ? Continue en démo.', '- **Aucun résultat positif après 12 mois sérieux :** reconsidère l’objectif. S’arrêter à temps est aussi une bonne décision.');
w('## Les chiffres à garder en tête', '- FPFX Tech, sur plus de 300 000 comptes en 2024 : environ 14 % ont réussi un challenge, environ 7 % ont reçu un paiement. Chiffres rapportés par la presse.', '- Topstep, janvier à décembre 2025 : 16,8 % des évaluations commencées ont été réussies, et un tiers des participants financés ont reçu un paiement.', '- FundedNext, février 2026 : paiement médian de 567 $.');
writeFileSync(new URL('PLAN.md', import.meta.url), out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n');
console.log('PLAN.md écrit');
