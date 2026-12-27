(function (g) {
  const CC = g.CC, { P, H, UL, OL, KEY, WARN, EX, TAB, CHART, ASK, TOOL, GO, q } = CC.dsl, M = CC.maths, n = CC.num;

  CC.lesson({
    id: 'r1', module: 'm2', min: 11, title: 'La taille de position : combien prendre',
    intro: 'Le débutant demande « combien je peux gagner ». Le trader demande « combien je perds si j’ai tort ». Cette réponse décide de la taille.',
    blocks: [
      ASK('Tu risques 50 $ par trade. Ton stop passe de 10 à 20 pips. Que devient ta taille ?', ['Elle double', 'Elle est divisée par deux', 'Elle ne change pas'], 1, 'Le risque en dollars reste le même. Stop deux fois plus loin, donc taille deux fois plus petite.'),
      H('L’ordre des étapes'),
      OL('Je place mon <b>stop</b> là où mon idée devient fausse.', 'Je mesure la <b>distance</b> entre l’entrée et le stop.', 'Je calcule la <b>taille</b> pour que cette distance me coûte exactement mon risque prévu.'),
      KEY('Taille = risque en $ ÷ (distance du stop × valeur d’une unité pour 1 lot)'),
      EX('<p>Compte 10 000 $, risque 0,5 % = <b>50 $</b>. EURUSD, stop à 20 pips. 1 lot = 10 $ par pip.</p><p>50 ÷ (20 × 10) = <b>0,25 lot</b>. Si le stop est touché : 20 pips × 10 $ × 0,25 = 50 $.</p>'),
      EX('<p>Même compte, or (XAUUSD), stop à 5 $ de distance. 1 lot = 100 $ pour 1 $ de mouvement.</p><p>50 ÷ (5 × 100) = <b>0,10 lot</b>.</p>'),
      WARN('Ne fais jamais l’inverse : choisir « 1 lot » puis chercher un stop qui « rentre ». Un stop trop serré se fait toucher par le bruit normal du marché.'),
      H('On arrondit vers le bas'),
      P('Si le calcul donne 0,337 lot, tu prends 0,33. Arrondir vers le haut, c’est dépasser ton risque, et le faire tous les jours.'),
      H('Combien risquer ?'),
      P('Pour un challenge, <b>0,25 à 0,5 % par trade</b> est une base prudente, 1 % est déjà beaucoup. La leçon « Combien risquer en challenge » te montre pourquoi avec une simulation.'),
      TOOL('taille', 'Essaie avec tes chiffres'),
      GO('#/exercices/taille', 'S’entraîner : calculer la taille'),
    ],
    darija: 'قبل ما تدخل، خاصك تعرف <b>شحال غادي تخسر</b> إلا غلطتي. حط الـ stop فين الفكرة ديالك كتولي غالطة، قيس المسافة، ومن بعد حسب الحجم: <b>الريسك ÷ (المسافة × قيمة الـ pip)</b>. مثال: 50 $ ريسك، 20 pip، إذن 0,25 lot. ودير ديما التقريب <b>لـ لتحت</b>، عمرك لـ لفوق.',
    quiz: [
      q('Compte 10 000 $, risque 0,5 %, EURUSD, stop 25 pips (1 lot = 10 $ par pip). Taille ?', ['0,50 lot', '0,20 lot', '0,25 lot', '2 lots'], 1, '50 $ ÷ (25 × 10) = 0,20 lot.'),
      q('Quel est le bon ordre ?', ['Taille, puis stop, puis entrée', 'Stop, puis distance, puis taille', 'Gain visé, puis taille'], 1, 'Le stop dépend du graphique. La taille s’adapte au stop, jamais l’inverse.'),
      q('Le calcul donne 0,378 lot. Tu prends :', ['0,38', '0,37', '0,40'], 1, 'Toujours arrondir vers le bas pour ne pas dépasser le risque.'),
      q('Or (1 lot = 100 $ pour 1 $ de mouvement). Risque 100 $, stop à 8 $. Taille ?', ['0,12 lot', '0,80 lot', '1,25 lot'], 0, '100 ÷ (8 × 100) = 0,125, arrondi à 0,12 lot.'),
      q('Ton stop est loin parce que le marché est agité. Que fais-tu ?', ['Je rapproche le stop pour garder ma taille', 'Je réduis la taille pour garder mon risque', 'Je garde la taille et le stop'], 1, 'Le risque en dollars ne bouge pas. La taille s’ajuste.'),
    ],
    cards: [
      ['Formule de la taille de position ?', 'Risque en $ ÷ (distance du stop × valeur d’une unité pour 1 lot), arrondi vers le bas.'],
      ['Compte 10 000 $, risque 0,5 %, stop 20 pips sur EURUSD : taille ?', '50 ÷ (20 × 10) = 0,25 lot.'],
      ['Où place-t-on le stop ?', 'Là où l’idée du trade devient fausse. Pas là où la perte « semble acceptable ».'],
      ['Stop deux fois plus loin : que devient la taille ?', 'Deux fois plus petite, pour garder le même risque.'],
    ],
    sources: [['FTMO Academy : position sizing', 'https://academy.ftmo.com/en/courses/risk-management/position-sizing/position-sizing'], ['EarnForex (arabe) : taille de position', 'https://www.earnforex.com/ar/كورس-فوركس/تحديد-حجم-مركز-التداول/']],
  });

  CC.lesson({
    id: 'r2', module: 'm2', min: 11, title: 'R, taux de réussite et espérance',
    intro: 'On peut perdre 6 trades sur 10 et gagner de l’argent. On peut aussi en gagner 7 sur 10 et se ruiner. L’espérance explique pourquoi.',
    blocks: [
      H('Compter en R'),
      P('<b>1R</b>, c’est ce que tu risques sur un trade. Si tu risques 50 $ et que tu gagnes 100 $, tu as fait +2R. Si ton stop est touché, −1R. Compter en R permet de comparer tous tes trades, même avec des tailles différentes.'),
      ASK('Trader A gagne 70 % du temps, mais ses gains valent 0,3R. Trader B gagne 40 % du temps, avec des gains de 2R. Qui gagne de l’argent ?', ['A', 'B', 'Les deux'], 1, 'A : 0,7 × 0,3 − 0,3 × 1 = −0,09R par trade. B : 0,4 × 2 − 0,6 × 1 = +0,20R par trade.'),
      H('L’espérance'),
      KEY('Espérance = (taux de réussite × gain moyen) − (taux de perte × perte moyenne)'),
      P('C’est ce que tu gagnes <b>en moyenne</b> par trade. À +0,20R, 100 trades rapportent environ +20R. Avec 0,5 % de risque, ça fait environ +10 %.'),
      H('Le seuil à dépasser'),
      TAB(['Gain visé', 'Taux de réussite minimum'], [1, 1.5, 2, 3].map((r) => [n(r, 1) + 'R', n(100 / (1 + r), 1) + ' %'])),
      P('Formule : 1 ÷ (1 + gain en R). C’est <b>avant les frais</b>. Avec le spread et la commission, il faut un peu plus.'),
      WARN('Viser 10R n’est pas une astuce. Plus l’objectif est loin, moins il est touché. Le gain visé et le taux de réussite sont liés : seul un test sur beaucoup de trades te dit ce que ton setup donne vraiment.'),
      TOOL('esperance', 'Change les chiffres et regarde l’espérance'),
      GO('#/exercices/rr', 'S’entraîner : compter en R'),
    ],
    darija: '<b>1R</b> هي شحال كتخاطر فـ trade واحد. ربحتي الضعف = <b>+2R</b>، خسرتي = <b>−1R</b>. ماشي مهم شحال من مرة كتربح، المهم هو <b>المعدل</b>: 40 % ديال الربح مع 2R كتعطي +0,20R فـ كل trade. ولكن 70 % مع 0,3R كتخسر. ديك الناس اللي كيقولو « عندي 90 % ديال الربح » سولهم شحال كيخسرو ملي كيخسرو.',
    quiz: [
      q('Taux de réussite 45 %, gain moyen 2R, perte 1R. Espérance ?', ['+0,35R', '+0,90R', '−0,10R', '+0,45R'], 0, '0,45 × 2 − 0,55 × 1 = 0,90 − 0,55 = +0,35R.'),
      q('Tu vises 1,5R. Quel taux de réussite minimum, sans les frais ?', ['33 %', '40 %', '50 %', '60 %'], 1, '1 ÷ 2,5 = 40 %.'),
      q('« J’ai 85 % de réussite ! » Quelle est la bonne question ?', ['Sur quel marché ?', 'Combien vaut un gain moyen, et une perte moyenne ?', 'Avec quel indicateur ?'], 1, 'Sans la taille des gains et des pertes, le taux de réussite ne veut rien dire.'),
      q('Tu risques 40 $ et tu fermes avec 60 $ de gain. En R ?', ['+0,67R', '+1,5R', '+60R'], 1, '60 ÷ 40 = 1,5R.'),
      q('Espérance de +0,20R, 0,5 % de risque par trade, 100 trades. Résultat moyen ?', ['Environ +10 %', 'Environ +20 %', 'Environ +1 %'], 0, '100 × 0,20R = 20R, et 20 × 0,5 % = 10 %. C’est une moyenne : le résultat réel varie beaucoup autour.'),
    ],
    cards: [
      ['Que vaut 1R ?', 'La somme risquée sur le trade, de l’entrée au stop.'],
      ['Formule de l’espérance ?', 'Réussite × gain moyen − perte × perte moyenne, en R.'],
      ['Taux de réussite minimum pour un objectif à 2R ?', '1 ÷ (1 + 2) = 33,3 %, avant les frais.'],
      ['Pourquoi un taux de réussite de 80 % ne prouve rien ?', 'Si les gains sont petits et les pertes grandes, l’espérance peut être négative.'],
    ],
    sources: [['FTMO Academy : win rate and RRR', 'https://academy.ftmo.com/en/courses/risk-management/risk-reward-ratio/win-rate-and-rrr']],
  });

  CC.lesson({
    id: 'r3', module: 'm2', min: 10, title: 'Séries de pertes et drawdown',
    intro: 'Tu vas perdre 6 ou 7 fois de suite. Pas « peut-être » : c’est presque certain. La question est de savoir si ton compte survit.',
    blocks: [
      ASK('Ton setup gagne 40 % du temps. Sur 100 trades, quelle est la chance de vivre au moins une série de 7 pertes d’affilée ?', ['Environ 3 %', 'Environ 25 %', 'Environ 69 %'], 2, 'Le calcul exact donne 69 %. Une longue série n’est pas un signe que ton setup est cassé.'),
      H('Les séries sont normales'),
      TAB(['Taux de réussite', '5 pertes de suite', '7 pertes de suite', '10 pertes de suite'], [0.35, 0.4, 0.5, 0.6].map((p) => [CC.pct(p), CC.pct(M.streakProb(100, 5, 1 - p)), CC.pct(M.streakProb(100, 7, 1 - p)), CC.pct(M.streakProb(100, 10, 1 - p))])),
      P('Chance de vivre au moins une série de cette longueur sur 100 trades, si les trades sont indépendants.'),
      H('Ce qu’une série coûte'),
      TAB(['Risque par trade', 'Après 7 pertes', 'Après 10 pertes'], [0.25, 0.5, 1, 2].map((r) => [n(r, 2) + ' %', '−' + n(7 * r, 2) + ' %', '−' + n(10 * r, 2) + ' %'])),
      KEY('Règle simple : 10 pertes de suite ne doivent jamais dépasser la moitié de ta perte maximale. Avec 10 % de perte maximale, ça donne 0,5 % par trade.'),
      H('Le drawdown et la remontée'),
      P('Le <b>drawdown</b>, c’est la baisse depuis ton plus haut. Et la remontée est plus dure que la chute :'),
      CHART(() => ({ series: [{ name: 'Gain nécessaire', v: Array.from({ length: 61 }, (_, i) => M.recovery(i / 100) * 100), cls: 's1' }], h: 230, yf: (v) => n(v) + ' %', xl: (i) => '−' + i + ' %', min: 0 }), 'Gain nécessaire pour revenir au départ, selon la perte subie. À −10 % il faut +11 %. À −50 % il faut +100 %.'),
      WARN('Après une perte, augmenter la taille pour « se refaire » est la façon la plus rapide de perdre un compte. Après 3 pertes, la bonne taille est la même, ou plus petite.'),
    ],
    darija: 'حتى إلا كانت الاستراتيجية ديالك مزيانة، غادي تجيك <b>7 خسارات ورا بعضياتهم</b>. هادي حساب ماشي زهر خايب. إلا كتخاطر بـ 2 %، 7 خسارات = <b>−14 %</b>، يعني الحساب مشا. إلا كتخاطر بـ 0,5 %، = <b>−3,5 %</b>، وباقي عايش. وعمرك ما تكبر الحجم باش « ترجع فلوسك ».',
    quiz: [
      q('Setup à 40 % de réussite. Tu viens de perdre 6 trades de suite en suivant tes règles. Que conclure ?', ['Le setup ne marche plus, j’en cherche un autre', 'C’est une série normale : je continue avec la même taille', 'Je double la taille, le gain arrive'], 1, 'Sur 100 trades, une série de 6 pertes ou plus arrive environ 87 fois sur 100 avec 40 % de réussite.'),
      q('Perte maximale 10 %. Tu risques 2 % par trade. Combien de pertes pleines de suite perdent le compte ?', ['5', '10', '20'], 0, '5 × 2 % = 10 %.'),
      q('Un compte a perdu 20 %. Quel gain pour revenir au départ ?', ['20 %', '25 %', '40 %'], 1, '0,20 ÷ 0,80 = 25 %.'),
      q('Avec la règle « 10 pertes = moitié de la perte maximale », quel risque pour une perte maximale de 8 % ?', ['0,8 %', '0,4 %', '1 %'], 1, 'La moitié de 8 % est 4 %, divisé par 10 = 0,4 %.'),
      q('Après 4 pertes de suite, ta prochaine position doit être :', ['Plus grande, pour récupérer', 'Identique ou plus petite', 'Sans stop, pour laisser respirer'], 1, 'Augmenter après une perte, c’est transformer une série normale en compte perdu.'),
    ],
    cards: [
      ['Avec 40 % de réussite, chance d’avoir 7 pertes de suite sur 100 trades ?', 'Environ 69 %.'],
      ['Règle simple pour fixer le risque par trade ?', '10 pertes de suite ne dépassent pas la moitié de la perte maximale. 10 % de maximum donne 0,5 %.'],
      ['Gain nécessaire après −50 % ?', '+100 %.'],
      ['Qu’est-ce que le drawdown ?', 'La baisse depuis le plus haut atteint par le compte.'],
    ],
    sources: [['Calculs de la plateforme (probabilité exacte des séries)', '#/outils/esperance']],
  });

  CC.lesson({
    id: 'r4', module: 'm2', min: 9, title: 'Hasard ou talent ? La taille de l’échantillon',
    intro: 'Quinze trades gagnants ne prouvent rien. Voici combien il en faut avant de croire un résultat.',
    blocks: [
      ASK('Tu testes une stratégie qui n’a aucun avantage : c’est pile ou face, à 1R. Quelle est la chance qu’elle affiche quand même 60 % de réussite ou plus sur 30 trades ?', ['Moins de 1 %', 'Environ 5 %', 'Environ 18 %'], 2, 'Presque une fois sur cinq. Et si tu testes 5 stratégies inutiles, il y a 63 % de chances qu’au moins une ait l’air géniale.'),
      H('La fourchette du vrai taux'),
      P('Si tu mesures 50 % de réussite, ton vrai taux est quelque part autour. Plus tu as de trades, plus la fourchette se resserre :'),
      TAB(['Trades', 'Vrai taux probable (95 %)'], [30, 50, 100, 200, 400].map((k) => { const c = M.wilson(k / 2, k); return [String(k), 'entre ' + CC.pct(c[0]) + ' et ' + CC.pct(c[1])]; })),
      KEY('30 trades : la règle est-elle claire ? 100 trades : ça vaut la peine de continuer ? 200 trades : début de réponse sérieuse.'),
      H('Changer une règle remet le compteur à zéro'),
      P('Si tu modifies ton setup au trade 60, tes 60 premiers trades parlent d’une autre stratégie. C’est frustrant, mais c’est comme ça qu’on évite de se mentir.'),
      H('Et le challenge lui-même ?'),
      P('Un challenge, c’est 20 à 40 trades. Donc <b>réussir un challenge ne prouve pas que tu sais trader</b>. Dans une simulation simple avec un objectif de 3 000 $ et un plancher suiveur de 2 000 $, un trader sans aucun avantage réussit environ une fois sur quatre. À l’inverse, un bon trader peut échouer par malchance.'),
      TOOL('echantillon', 'Ton résultat est-il fiable ?'),
    ],
    darija: 'إلا ربحتي 10 ديال trades، هادشي ما كيعني والو، يقدر يكون غير <b>الزهر</b>. خاصك <b>100 trade</b> بنفس القواعد باش تبدا تعرف واش الاستراتيجية كتخدم. وإلا بدلتي شي قاعدة، <b>كتعاود الحساب من الصفر</b>. وحتى إلا دزتي challenge واحد، راه ماشي دليل بلي وليتي trader.',
    quiz: [
      q('18 gains sur 30 trades à 1R (60 %). Que sais-tu ?', ['Le setup est rentable', 'Presque rien : une stratégie sans avantage fait ça environ une fois sur cinq', 'Il faut augmenter la taille'], 1, '30 trades laissent une énorme place au hasard.'),
      q('Tu changes la règle du stop après 70 trades de backtest. Combien de trades valides as-tu pour la nouvelle version ?', ['70', '35', '0'], 2, 'La nouvelle version est une nouvelle stratégie.'),
      q('50 % de réussite mesurés sur 100 trades. Vrai taux probable ?', ['Exactement 50 %', 'Entre 40 % et 60 %', 'Entre 49 % et 51 %'], 1, 'Même à 100 trades, la fourchette fait environ 20 points.'),
      q('Tu testes 10 idées différentes sur 30 trades chacune et tu gardes la meilleure. Quel est le danger ?', ['Aucun, c’est la bonne méthode', 'Tu as probablement choisi la plus chanceuse', 'Tu manques d’indicateurs'], 1, 'Il faut la retester sur des données qu’elle n’a jamais vues.'),
      q('Un ami réussit son premier challenge en 5 jours. Que peut-on dire ?', ['Il a un avantage prouvé', 'C’est possible par chance : il faut voir la suite', 'Il a triché'], 1, 'Quelques trades ne suffisent pas pour séparer le talent du hasard.'),
    ],
    cards: [
      ['Combien de trades avant de juger un setup ?', '100 avec les mêmes règles, au minimum. 200 pour une réponse plus sérieuse.'],
      ['Que se passe-t-il si tu changes une règle en plein test ?', 'Le compteur repart à zéro.'],
      ['Réussir un challenge prouve-t-il que tu sais trader ?', 'Non. Trop peu de trades : la chance suffit parfois.'],
    ],
    sources: [['Bailey, Borwein, López de Prado, Zhu : les backtests trompeurs', 'https://carmamaths.org/jon/backtest.pdf'], ['Calculs de la plateforme (intervalle de Wilson)', '#/outils/echantillon']],
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
