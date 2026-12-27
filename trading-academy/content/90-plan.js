/* Plan d'action et plan d'étude. Les dates sont calculées par CC.schedule à partir du rythme choisi. */
(function (g) {
  const CC = g.CC;
  const L = (id) => ({ lesson: id });
  const T = (id, kind, min, label, how, go) => ({ id, kind, label, min, how, go, manual: true });
  /* mk : ne peut se faire qu'un jour où le marché est ouvert. */
  const MK = (...a) => Object.assign(T(...a), { market: true, oncePerDay: true });
  const D = (drill, min) => ({ id: 'dr-' + drill, kind: 'Exercice', drill, min, label: 'Maîtriser : ' + { taille: 'taille de position', regles: 'limites du jour et du compte', rr: 'gain, perte et espérance', ordres: 'choisir le bon ordre', structure: 'lire la structure', cassure: 'vraie ou fausse cassure', pullback: 'trade valide ou à éviter', bougies: 'lire une bougie' }[drill], how: 'Séries de 10 questions, jusqu’à 17 bonnes réponses sur les 20 dernières. Coupe en plusieurs séances si tu fatigues.', go: '#/exercices/' + drill });
  const page = (id, sujet) => T(id, 'Mémoire', 20, 'Page blanche : ' + sujet, 'Dix minutes, sans aide : écris tout ce que tu sais. Puis compare avec les leçons et note ce qui manquait.');
  const review = (id, k) => T(id, 'Revue', 40, 'Revue de la semaine ' + k, 'Quatre questions, une seule correction pour la semaine suivante. Exporte aussi ta sauvegarde.', '#/journal/revue');

  const atelier = Array.from({ length: 8 }, (_, i) => T('at' + (i + 1), 'Atelier', 45, 'Atelier graphique ' + (i + 1) + ' sur 8', 'Ouvre 5 graphiques H1 à une date passée. Sur chacun : hauts et bas, tendance ou range, 3 niveaux au plus. Écris ta lecture, puis avance pour vérifier.', 'https://www.tradingview.com/chart/'));
  const back = Array.from({ length: 10 }, (_, i) => ({ id: 'bt' + (i + 1), kind: 'Backtest', label: 'Backtest : trades ' + (i * 10 + 1) + ' à ' + (i + 1) * 10, min: 50, journal: ['backtest', (i + 1) * 10], how: i ? 'Mêmes règles, bougie par bougie. Tous les trades valides, même les laids.' : 'Avec un CSV dans le simulateur, ou FX Replay gratuit (2 sessions de 50 trades). Se coche tout seul quand le journal contient les trades.', go: '#/simulateur' }));
  const demo = (from, n, lab, how) => Array.from({ length: n }, (_, i) => Object.assign(MK('dm' + (from + i), 'Marché', 75, lab + ' : session ' + (i + 1) + ' sur ' + n, i ? '' : how, '#/journal'), { oncePerDay: true }));
  const d1 = demo(1, 20, 'Démo', 'Avant : 10 min de préparation. Pendant : 1 h, 2 trades au maximum, liste des sept questions. Après : journal, puis tu fermes. Une session sans trade compte aussi.');
  const c1 = demo(21, 10, 'Challenge blanc 1', 'Essai gratuit FTMO de 14 jours, avec ton setup, ta taille et tes horaires habituels. Note chaque trade dans le journal, type « démo ».');
  const c2 = demo(31, 10, 'Challenge blanc 2', 'Un deuxième essai, sans rien changer. Un seul essai réussi peut venir de la chance.');
  const done = (...m) => () => CC.order().filter((id) => m.includes(CC.lessons[id].module) && !CC.lessons[id].optional).every(CC.passed);
  const drills = (...d) => () => d.every((x) => CC.drillScore(x).ok);

  CC.plan = {
    phases: [
      {
        id: 'p1', n: 1, title: 'Les bases du marché', goal: 'savoir ce qu’est un prix, un ordre, un lot, et ce que vend vraiment une prop firm.',
        tasks: [
          L('d1'), L('d2'), L('d3'),
          T('tv', 'Installation', 30, 'Installer tes outils gratuits', 'Compte TradingView gratuit, graphique EURUSD, unités H1 et M15, fuseau horaire réglé sur ta ville. Rien d’autre à installer pour l’instant.', 'https://www.tradingview.com/chart/'),
          L('b1'), L('b2'), L('b3'),
          MK('spread', 'Observation', 20, 'Relever le spread à trois moments', 'EURUSD et or : le matin, vers 15 h, et tard le soir. Note les trois chiffres. Tu verras quand trader coûte cher.'),
          L('b4'), D('ordres', 40), L('b5'),
          MK('obs1', 'Observation', 30, 'Regarder l’ouverture de Londres sans trader', 'EURUSD en M15. Note le mouvement en pips de la première heure et une chose qui t’a surpris.'),
          L('b6'), D('bougies', 25),
          MK('paper', 'Pratique', 60, 'Passer 10 ordres en argent fictif', 'Dans TradingView, « Paper Trading » : 4 ordres au marché, 3 limites, 3 stops. Le but est de ne plus te tromper de bouton, pas de gagner.', 'https://www.tradingview.com/chart/'),
          T('igi', 'Complément', 45, 'Deuxième voix : le cours d’introduction d’IG', 'En français, gratuit. IG est un courtier : lis pour comprendre, n’ouvre pas de compte réel.', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/introduction-aux-marches-financiers'),
          page('pb1', 'les bases du marché'),
        ],
        exit: [
          { id: 'x1a', label: 'Leçons des modules « Démarrer » et « Bases » validées', test: done('m0', 'm1') },
          { id: 'x1b', label: 'Exercice « ordres » maîtrisé', test: drills('ordres') },
          { id: 'x1c', label: 'J’explique à voix haute, sans notes, ce que gagne une prop firm quand j’échoue' },
        ],
      },
      {
        id: 'p2', n: 2, title: 'Le risque et les règles', goal: 'calculer ta taille sans hésiter et ne jamais casser une limite.',
        advice: '<p>C’est la phase que la plupart des gens sautent. Les quiz demandent 100 %, parce qu’ici une seule erreur coûte un compte.</p>',
        tasks: [
          L('r1'), D('taille', 60), L('r2'), D('rr', 45), L('r3'), L('r4'),
          T('mc', 'Pratique', 40, 'Trouver un risque qui survit', 'Teste cinq combinaisons de taux de réussite et de gain. Écris à partir de quel risque par trade les chances chutent.', '#/outils/montecarlo'),
          L('f1'), D('regles', 60), L('f2'), L('f3'), L('f4'),
          T('fiche', 'Fiche', 45, 'Lire la page officielle de FTMO et faire ta fiche', 'En une demi-page : objectif, limite du jour et son heure, limite totale et son type, jours minimum, annonces, week-end, retrait.', 'https://ftmo.com/fr/trading-objectives/'),
          T('sim1', 'Simulateur', 60, 'Premier challenge au simulateur : zéro règle cassée', 'Oublie le résultat. Le but est de finir sans dépasser 0,5 % de risque et sans jamais trader après deux pertes.', '#/simulateur'),
          T('mix1', 'Exercice', 45, 'Trois séances d’exercices mélangés', 'À faire sur trois jours différents si possible.', '#/exercices/mix'),
          page('pb2', 'le risque et les règles'),
        ],
        exit: [
          { id: 'x2a', label: 'Leçons « Risque » et « Règles » validées à 100 %', test: done('m2', 'm3') },
          { id: 'x2b', label: 'Exercices « taille », « gain et perte » et « limites » maîtrisés', test: drills('taille', 'rr', 'regles') },
          { id: 'x2c', label: 'Je récite les règles de l’entreprise visée de mémoire' },
        ],
      },
      {
        id: 'p3', n: 3, title: 'Lire un graphique', goal: 'reconnaître tendance, range, niveau et cassure sur des graphiques que tu n’as jamais vus.',
        tasks: [
          L('g1'), D('structure', 60), atelier[0], atelier[1], L('g2'), atelier[2], atelier[3], L('g3'), D('cassure', 60), L('g4'), atelier[4], L('g5'), D('pullback', 60), atelier[5], L('g6'),
          MK('news1', 'Observation', 20, 'Regarder une annonce importante sans trader (1 sur 2)', 'Choisis une annonce trois étoiles. Note le spread et le mouvement des cinq premières minutes.', 'https://fr.investing.com/economic-calendar/'),
          atelier[6],
          MK('news2', 'Observation', 20, 'Regarder une annonce importante sans trader (2 sur 2)', '', 'https://fr.investing.com/economic-calendar/'),
          atelier[7],
          T('igt', 'Complément', 55, 'Deuxième voix : analyse technique, par IG', 'Compare avec tes leçons : où est-ce que vous dites la même chose, où est-ce différent ?', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/les-bases-de-l-analyse-technique'),
          T('sim2', 'Simulateur', 60, 'Deuxième challenge au simulateur', 'Écris la structure avant chaque trade.', '#/simulateur'),
          page('pb3', 'structure, niveaux, cassures'),
        ],
        exit: [
          { id: 'x3a', label: 'Leçons « Lire un graphique » validées', test: done('m4') },
          { id: 'x3b', label: 'Exercices « structure », « cassure » et « trade valide » maîtrisés', test: drills('structure', 'cassure', 'pullback') },
          { id: 'x3c', label: 'Mes 40 graphiques sont annotés, et je lis une structure en moins de 15 secondes' },
        ],
      },
      {
        id: 'p4', n: 4, title: 'Un setup, 100 trades', goal: 'avoir une recette écrite et savoir, chiffres en main, si elle gagne après les frais.',
        advice: '<p><b>Si le résultat est mauvais après 100 trades :</b> c’est normal, et c’est une bonne nouvelle pour ton argent. Passe à l’autre setup avec une nouvelle fiche, et refais 100 trades (environ 10 heures). Trois idées au maximum. Si aucune ne marche, reviens à la phase 3.</p>',
        tasks: [
          L('s1'), L('s2'), L('s3'),
          T('choix', 'Décision', 45, 'Choisir A ou B et écrire ta fiche de règles', 'Six cases, une page, une date et « version 1 » en haut. Tu ne la modifies plus pendant 100 trades.'),
          T('ex20', 'Pratique', 60, 'Trouver 20 exemples passés de ton setup', 'Dix qui marchent, dix qui échouent. Fais une capture de chacun.', 'https://www.tradingview.com/chart/'),
          L('s5'), ...back.slice(0, 5),
          T('rejuge', 'Contrôle', 30, 'Rejuger les 20 premiers trades', 'Sans regarder tes notes : prendrais-tu les mêmes ? Il faut au moins 18 décisions identiques, sinon ta fiche est trop floue.'),
          ...back.slice(5),
          T('bilan', 'Bilan', 45, 'Lire le résultat des 100 trades', 'Espérance, facteur de profit, pire série. Puis l’outil « Assez de trades ? » pour voir l’incertitude.', '#/outils/echantillon'),
          L('s6'),
          { id: 'tplan', kind: 'Écriture', label: 'Remplir ton plan de trading', min: 60, tplan: true, how: 'Chaque ligne doit pouvoir être vérifiée par quelqu’un d’autre.', go: '#/journal/plan' },
          { id: 'simw', kind: 'Simulateur', label: 'Réussir 2 challenges au simulateur', min: 120, simWin: 2, how: 'Même risque que dans ton plan. Se coche tout seul.', go: '#/simulateur' },
        ],
        exit: [
          { id: 'x4a', label: '100 trades de backtest avec le même setup', test: () => CC.btStats().n >= 100 },
          { id: 'x4b', label: 'Espérance d’au moins +0,15R après les frais', test: () => { const s = CC.btStats(); return s.n >= 100 && s.expectancy >= 0.15; } },
          { id: 'x4c', label: 'Plan de trading complet', test: () => CC.tplanDone() === CC.tplanFields.length },
        ],
      },
      {
        id: 'p5', n: 5, title: 'Quatre semaines en démo', goal: 'prouver que tu suis ton plan en temps réel, quand le futur est vraiment caché.',
        advice: '<p>Ici, étudier plus d’heures n’accélère rien : il faut des jours de marché. Utilise le temps restant pour tes révisions, ou pour vivre. Une seule session par jour, toujours à la même heure.</p>',
        tasks: [
          L('p1'), d1[0], L('p2'), d1[1], L('p3'), d1[2], d1[3], d1[4], review('rv1', 1),
          ...d1.slice(5, 10), review('rv2', 2),
          T('mix2', 'Exercice', 30, 'Entretien : deux séances mélangées', '', '#/exercices/mix'),
          ...d1.slice(10, 15), review('rv3', 3), ...d1.slice(15, 20), review('rv4', 4),
        ],
        exit: [
          { id: 'x5a', label: 'Au moins 25 trades en démo notés dans le journal', test: () => CC.trades('demo').length >= 25 },
          { id: 'x5b', label: 'Au moins 90 % des trades respectent mes règles', test: () => { const s = CC.jstats('demo'); return s.n >= 25 && s.rules >= 0.9; } },
          { id: 'x5c', label: 'Je n’ai jamais éloigné un stop ni tradé après mon stop du jour' },
        ],
      },
      {
        id: 'p6', n: 6, title: 'Deux challenges blancs', goal: 'réussir deux répétitions complètes, avec les vraies limites de perte, sans payer.',
        advice: '<p><b>Si tu échoues un essai :</b> cherche la cause dans ton journal. Règle cassée ? Refais un essai après une semaine de pause. Règles suivies mais perte ? Continue en démo jusqu’à avoir plus de trades. Tu peux recommencer autant de fois qu’il faut, un essai à la fois.</p><p>L’essai FTMO demande MT4, MT5 ou cTrader. Vérifie au moment de l’inscription qu’il est ouvert dans ton pays : nous n’avons pas pu le confirmer.</p>',
        tasks: [
          L('c1'),
          T('mt5', 'Installation', 45, 'Ouvrir l’essai gratuit et prendre MT5 en main', 'Passe cinq ordres au plus petit volume avec stop et objectif. Vérifie la valeur du pip dans la fiche de l’instrument.', 'https://ftmo.com/en/ftmo-free-trial/'),
          ...c1.slice(0, 5), review('rv5', 5), ...c1.slice(5), review('rv6', 6),
          { id: 'exam', kind: 'Examen', label: 'Examen final, 85 % ou plus', min: 60, exam: true, how: '40 questions sur tout le programme. Les erreurs vont dans tes révisions.', go: '#/examen' },
          ...c2.slice(0, 5), review('rv7', 7), ...c2.slice(5), review('rv8', 8),
        ],
        exit: [
          { id: 'x6a', label: '60 trades en démo, sur 30 jours différents', test: () => { const s = CC.jstats('demo'); return s.n >= 60 && s.days >= 30; } },
          { id: 'x6b', label: 'Deux essais gratuits réussis de suite, sans changer de méthode' },
          { id: 'x6c', label: 'Examen final à 85 % ou plus', test: () => CC.state.exam.best >= 0.85 },
        ],
      },
      {
        id: 'p7', n: 7, title: 'La décision', goal: 'choisir l’entreprise, vérifier la loi, puis acheter un petit challenge ou attendre, sans regret.',
        advice: '<p><b>Après l’achat :</b> 0,25 % de risque sur les 10 premiers trades, puis 0,5 %. À −4 %, tu divises par deux. À −6 %, une semaine de pause. Aucun rachat dans les 30 jours après un échec.</p>',
        tasks: [
          L('c2'), L('c3'),
          T('cmp', 'Comparaison', 60, 'Comparer trois entreprises sur leurs pages officielles', 'Même grille pour les trois : limites, type de drawdown, annonces, premier retrait, remboursement, pays accepté.', '#/firms'),
          T('loi', 'Démarche', 45, 'Poser tes questions à l’administration ou à un comptable', 'Trois questions : puis-je payer ce service par carte, comment recevoir le virement, quel statut fiscal ? Demande une réponse écrite.'),
          T('budget', 'Budget', 20, 'Fixer ton budget de l’année', 'Une somme que tu peux perdre en entier. Exemple : trois petits challenges au maximum, jamais deux le même mois.', '#/journal/plan'),
          T('feu', 'Décision', 30, 'Acheter ou attendre', 'Tous les critères sont verts ? Tu peux acheter un compte de 10 000. Il en manque un ? Tu attends, et tu sais quoi travailler.', '#/pret'),
        ],
        exit: [
          { id: 'x7a', label: 'Tous les critères mesurés sont verts', test: () => CC.readiness().ok },
          { id: 'x7b', label: 'J’ai relu les règles officielles cette semaine' },
          { id: 'x7c', label: 'J’ai une réponse claire sur l’argent et les impôts dans mon pays' },
        ],
      },
    ],
    routine: [
      ['Révisions, 10 min', 'Les cartes du jour, avant tout le reste. C’est ce qui empêche d’oublier.'],
      ['Nouveau, 40 min', 'Une ou deux leçons, avec leur quiz. Jamais plus de trois par jour.'],
      ['Pratique, 60 min', 'Exercices, graphiques, backtest ou session de marché, selon la phase.'],
      ['Clôture, 10 min', 'Journal, une phrase sur ce que tu as appris, et tu fermes.'],
      ['Dimanche', 'Repos, ou 20 minutes de revue. Le cerveau trie pendant les pauses.'],
    ],
    honest: [
      { id: 'h1', label: 'Je peux perdre le prix du challenge en entier sans toucher au loyer ni à la famille' },
      { id: 'h2', label: 'Je n’achète pas à cause d’une promo, d’une vidéo ou d’un ami' },
      { id: 'h3', label: 'Je n’ai pas besoin de cet argent dans les six prochains mois' },
      { id: 'h4', label: 'Si j’échoue, j’attends 30 jours avant d’en racheter un' },
      { id: 'h5', label: 'Mes deux derniers essais gratuits sont réussis, avec la même méthode' },
    ],
    review: [
      'Combien de trades hors règles, et combien ont-ils coûté en R ?',
      'Quel est mon trade le mieux exécuté, même s’il a perdu ?',
      'Quelle erreur s’est répétée ?',
      'La seule chose que je change la semaine prochaine :',
    ],
  };

  CC.tplanFields = [
    { id: 'market', label: 'Marché', ph: 'EURUSD uniquement' },
    { id: 'tf', label: 'Unités de temps', ph: 'H1 pour le contexte, M15 pour l’entrée' },
    { id: 'hours', label: 'Horaires', ph: '08:00 à 11:00, du lundi au vendredi' },
    { id: 'setup', label: 'Setup et version', ph: 'Repli de tendance, version 1' },
    { id: 'entry', label: 'Conditions d’entrée', ph: 'H1 au-dessus de l’EMA 50, repli sur l’EMA 20, clôture M15 au-dessus du plus haut précédent' },
    { id: 'stop', label: 'Stop', ph: '0,1 ATR sous le creux du repli. Je passe si moins de 0,5 ou plus de 2 ATR' },
    { id: 'target', label: 'Objectif', ph: '2R, sans y toucher' },
    { id: 'risk', label: 'Risque par trade', ph: '0,5 % du compte' },
    { id: 'max', label: 'Maximum de trades par jour', ph: '2' },
    { id: 'daystop', label: 'Stop du jour et de la semaine', ph: '2 pertes ou −1 % : terminé. −3 % sur la semaine : terminé' },
    { id: 'news', label: 'Annonces', ph: 'Aucune position 15 minutes avant et après une annonce trois étoiles' },
    { id: 'ifthen', label: 'Mes phrases « si… alors… »', ph: 'Si je veux éloigner mon stop, alors je ferme le trade' },
    { id: 'budget', label: 'Budget annuel pour les challenges', ph: '250 € au total, un seul challenge à la fois' },
    { id: 'quit', label: 'Quand j’arrête', ph: 'Si je n’ai pas de résultat positif après 12 mois sérieux, ou si je dépasse mon budget' },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : window);
