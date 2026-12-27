(function (g) {
  const CC = g.CC, { P, H, UL, OL, KEY, WARN, EX, TAB, CHART, ASK, TOOL, GO, q } = CC.dsl, F = CC.fig;

  CC.lesson({
    id: 's1', module: 'm5', min: 8, title: 'Anatomie d’un setup',
    intro: 'Un setup, c’est une recette. Si deux personnes la lisent, elles doivent prendre exactement les mêmes trades.',
    blocks: [
      H('Les six cases'),
      TAB(['Case', 'Question', 'Mauvaise réponse', 'Bonne réponse'], [['Contexte', 'Quel marché, quelle structure ?', '« Quand ça monte »', '« H1 au-dessus de la moyenne 50, qui monte »'], ['Déclencheur', 'Quel événement précis ?', '« Quand je le sens »', '« Une bougie M15 clôture au-dessus du plus haut de la précédente »'], ['Entrée', 'À quel prix ?', '« Vers là »', '« À l’ouverture de la bougie suivante »'], ['Stop', 'Où ai-je tort ?', '« 20 pips »', '« Sous le creux du repli, moins 0,1 ATR »'], ['Objectif', 'Où je sors gagnant ?', '« On verra »', '« 2R »'], ['Annulation', 'Quand j’oublie l’idée ?', 'Rien', '« Si H1 clôture sous la moyenne 50 »']]),
      ASK('« J’achète quand le marché est fort et que la bougie est belle. » Quel est le problème ?', ['Il manque un indicateur', 'Deux personnes prendraient des trades différents : impossible à tester', 'Aucun'], 1, 'Sans règle vérifiable, tu ne peux ni tester, ni savoir si tu as respecté ton plan.'),
      KEY('Un seul setup, un seul marché, une seule session. Jusqu’à 100 trades.'),
      H('Pourquoi un seul ?'),
      P('Avec trois setups, il faut trois fois plus de trades pour savoir lequel marche. Et surtout, tu auras toujours une excuse pour entrer. Les traders professionnels construisent un carnet de setups, mais un par un.'),
      H('Aucun setup n’est magique'),
      P('Les trois modèles des leçons suivantes sont des <b>points de départ à tester</b>. Leurs paramètres sont des choix raisonnables, pas des secrets. Aucune preuve indépendante ne montre qu’ils sont rentables aujourd’hui, frais compris. C’est ton backtest qui répondra.'),
    ],
    darija: 'الـ setup بحال <b>وصفة ديال الطياب</b>: إلا قراوها جوج ديال الناس، خاصهم يديرو نفس الـ trades. خاصها ستة ديال الحوايج: <b>السياق، الإشارة، الدخول، الـ stop، الهدف، ومتى نلغي</b>. وخد <b>setup واحد، سوق واحد، وقت واحد</b> حتى تكمل 100 trade. وما كاين حتى setup سحري: التجربة ديالك هي اللي غادي تجاوبك.',
    quiz: [
      q('Quelle règle est objective ?', ['« Acheter si la tendance est belle »', '« Acheter si une bougie M15 clôture au-dessus du plus haut de la précédente »', '« Acheter quand le volume semble bon »'], 1, 'On peut la vérifier par oui ou non.'),
      q('Combien de setups au début ?', ['Un seul', 'Trois, pour diversifier', 'Un par jour'], 0, 'Pour obtenir assez de trades comparables.'),
      q('Que contient la case « annulation » ?', ['Le stop', 'La condition qui fait abandonner l’idée avant d’entrer', 'L’objectif'], 1, 'Elle évite de rester accroché à une idée morte.'),
      q('Les setups de cette plateforme sont :', ['Garantis rentables', 'Des modèles à tester', 'Secrets'], 1, 'Personne ne peut garantir un setup.'),
    ],
    cards: [['Les six cases d’un setup ?', 'Contexte, déclencheur, entrée, stop, objectif, annulation.'], ['Test pour savoir si une règle est objective ?', 'Deux personnes doivent prendre exactement les mêmes trades.']],
    sources: [['Steenbarger : le carnet de setups', 'https://traderfeed.blogspot.com/2020/06/two-best-practices-i-see-among.html'], ['IG Academy (français) : planifier et gérer le risque', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/planifier-et-gerer-le-risque']],
  });

  CC.lesson({
    id: 's2', module: 'm5', min: 10, title: 'Setup A : le repli de tendance',
    intro: 'Le marché monte, respire, puis repart. Tu achètes la respiration, pas le sommet. C’est le setup conseillé pour commencer.',
    blocks: [
      CHART(() => F.pullback(), 'Exemple à l’achat : tendance, repli, bougie de reprise, stop sous le creux du repli, objectif à deux fois le risque. Prix fictifs.'),
      H('Les règles (achat, à inverser pour la vente)'),
      TAB(['Case', 'Règle'], [['Contexte H1', 'Clôture au-dessus de la moyenne exponentielle 50 (EMA 50). EMA 20 au-dessus de l’EMA 50. EMA 50 plus haute qu’il y a 5 bougies.'], ['Repli', 'Une bougie M15 vient toucher la zone de l’EMA 20 du H1 (à 0,25 ATR près).'], ['Déclencheur', 'Une bougie M15 clôture au-dessus du plus haut de la bougie précédente.'], ['Entrée', 'Ouverture de la bougie M15 suivante.'], ['Stop', '0,1 ATR sous le creux du repli. On passe si le stop fait moins de 0,5 ATR ou plus de 2 ATR.'], ['Objectif', '2R.'], ['Annulation', 'H1 clôture sous l’EMA 50, ou le repli casse le dernier creux H1.']]),
      ASK('Le prix monte très fort depuis 3 heures sans aucun repli. Le setup A dit :', ['Acheter, la tendance est évidente', 'Attendre un repli, même s’il ne vient pas', 'Vendre, ça a trop monté'], 1, 'Pas de repli, pas de trade. Entrer ici oblige à mettre un stop très loin.'),
      H('Quand il échoue'),
      UL('En <b>range</b> : les moyennes se croisent sans arrêt et chaque « repli » est un faux signal.', '<b>Trop tard</b> dans la tendance, au troisième ou quatrième repli.', 'Quand une <b>résistance</b> H4 se trouve avant ton objectif.'),
      WARN('Le mot « presque » est l’ennemi. « La bougie a presque clôturé au-dessus » = le déclencheur n’est pas là = pas de trade.'),
      GO('#/exercices/pullback', 'S’entraîner : trade valide ou à éviter'),
    ],
    darija: 'السوق طالع، كيرتاح شوية (<b>repli</b>)، ومن بعد كيكمل. حنا كنشريو <b>ملي كيسالي الراحة</b>، ماشي فـ القمة. القواعد: H1 فوق EMA 50 وهي طالعة، M15 رجعات لـ EMA 20، ومن بعد شمعة سدات فوق الشمعة اللي قبلها. الـ stop تحت القاع ديال التراجع، والهدف <b>2R</b>. وإلا قلتي « <b>تقريبا</b> كاين الشرط »، راه ما كاينش.',
    quiz: [
      q('Quelles sont les trois conditions du setup A ?', ['Tendance, repli, reprise', 'Range, cassure, volume', 'RSI, MACD, volume'], 0, 'S’il en manque une, on passe.'),
      q('Où se place le stop à l’achat ?', ['Sous le creux du repli', 'À 20 pips', 'Au prix d’entrée'], 0, 'Si ce creux casse, l’idée est fausse.'),
      q('Le stop calculé fait 2,5 ATR. Tu :', ['Prends le trade avec une petite taille', 'Passes : la règle limite à 2 ATR', 'Rapproches le stop'], 1, 'La règle est écrite d’avance justement pour ces moments.'),
      q('Dans quel marché ce setup échoue-t-il le plus ?', ['En tendance nette', 'En range', 'Le matin'], 1, 'D’où le filtre de contexte en H1.'),
      q('Entrée 1,1108, stop 1,1088. Objectif à 2R ?', ['1,1128', '1,1148', '1,1168'], 1, 'Risque de 20 pips, donc 40 pips au-dessus de l’entrée.'),
    ],
    cards: [['Setup A : les trois conditions ?', 'Tendance H1 claire, repli vers l’EMA 20, bougie M15 de reprise clôturée.'], ['Setup A : stop et objectif ?', 'Stop sous le creux du repli (0,1 ATR). Objectif 2R.'], ['Setup A : quand annuler ?', 'H1 clôture sous l’EMA 50, ou le dernier creux H1 casse.']],
    sources: [['Moskowitz, Ooi, Pedersen : tendance sur 1 à 12 mois, pas en intraday', 'https://econpapers.repec.org/RePEc:eee:jfinec:v:104:y:2012:i:2:p:228-250'], ['Neely, Weller, Ulrich : règles de tendance sur le forex', 'https://files.stlouisfed.org/files/htdocs/wp/2006/2006-046.pdf']],
  });

  CC.lesson({
    id: 's3', module: 'm5', min: 9, title: 'Setup B : cassure et retest',
    intro: 'Le marché casse un niveau, revient le tester, puis repart. Tu entres au retour, pas pendant la cassure.',
    blocks: [
      CHART(() => F.retest(), 'Le niveau est cassé, le prix revient dessus, une bougie repart dans le sens de la cassure. Prix fictifs.'),
      TAB(['Case', 'Règle'], [['Contexte', 'Un niveau tracé avant la session : plus haut ou plus bas de la veille, ou plus haut des 20 dernières bougies H1.'], ['Cassure', 'Une clôture M15 à plus de 0,1 ATR au-delà du niveau.'], ['Retest', 'Dans les 12 bougies suivantes, le prix revient à moins de 0,1 ATR du niveau, puis une bougie clôture dans le sens de la cassure.'], ['Entrée', 'Ouverture de la bougie suivante.'], ['Stop', '0,5 ATR de l’autre côté du niveau, ou derrière la mèche du retest si elle est plus loin.'], ['Objectif', '2R.'], ['Annulation', 'Clôture à 0,25 ATR de retour derrière le niveau, ou pas de retest en 12 bougies.']]),
      ASK('Le prix casse le niveau et part sans revenir. Après 12 bougies, toujours pas de retest. Tu :', ['Entres quand même', 'Annules', 'Attends jusqu’au lendemain'], 1, 'Les meilleures cassures ne reviennent parfois jamais. C’est le défaut du setup, et il faut l’accepter.'),
      H('Son défaut caché'),
      P('En attendant le retest, tu élimines les cassures les plus fortes et tu gardes les plus hésitantes. Seul un backtest te dira si l’échange vaut la peine.'),
      WARN('Tracer le niveau après la cassure, c’est tricher avec toi-même. Note tes niveaux avec l’heure, avant l’ouverture.'),
    ],
    darija: 'الثمن كيكسر مستوى، <b>كيرجع يقيسو</b>، ومن بعد كيكمل. حنا كندخلو <b>ملي يرجع</b>، ماشي وقت الكسر. خاص المستوى يكون مرسوم <b>قبل</b> الجلسة. إلا ما رجعش الثمن فـ 12 شمعة، <b>نلغيو</b>. شي كسورات قوية ما كيرجعوش، وهادشي عادي، ما نجريوش موراهم.',
    quiz: [
      q('Quand entres-tu dans le setup B ?', ['Pendant la cassure', 'Après le retest et une clôture dans le bon sens', 'Avant la cassure'], 1, 'Le retest donne un stop plus court et une confirmation.'),
      q('Quel niveau est valable ?', ['Un niveau tracé après la cassure', 'Le plus haut de la veille, noté avant la session', 'N’importe quel chiffre'], 1, 'Un niveau décidé d’avance évite le biais de recul.'),
      q('Quel est le défaut du retest ?', ['Il coûte plus cher', 'Il fait rater les cassures les plus fortes', 'Il est interdit en challenge'], 1, 'À mesurer dans ton backtest.'),
      q('Une bougie clôture nettement de retour derrière le niveau. Tu :', ['Ajoutes une position', 'Annules l’idée', 'Attends 12 bougies de plus'], 1, 'La cassure a échoué.'),
    ],
    cards: [['Setup B en une phrase ?', 'Niveau tracé d’avance, clôture au-delà, retour sur le niveau, bougie de reprise, entrée.'], ['Setup B : quand annuler ?', 'Pas de retest en 12 bougies M15, ou clôture nette de retour derrière le niveau.']],
    sources: [['Osler, Fed de New York : niveaux et ordres stop', 'https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html']],
  });

  CC.lesson({
    id: 's4', module: 'm5', min: 9, optional: true, title: 'Setups C et D : ouverture et balayage',
    intro: 'Deux modèles liés à une heure précise. Intéressants si tu ne peux trader qu’un petit créneau par jour. Plus difficiles que A et B.',
    blocks: [
      H('C. Cassure de la fourchette d’ouverture'),
      P('On note le plus haut et le plus bas des 15 premières minutes de la bourse américaine (14:30 à 14:45 au Maroc en hiver, 13:30 à 13:45 en été). On entre à la première clôture M5 hors de cette fourchette, stop au milieu, objectif 2R, un seul trade par jour.'),
      P('<b>Les preuves :</b> une étude célèbre affiche des gains énormes sur le Nasdaq. Mais une reproduction indépendante sur 2015 à 2026 trouve +0,13R par trade avant les frais et <b>+0,002R après</b>, donc zéro. Et quatre autres indices sont perdants.'),
      ASK('Une étude annonce +1 484 % sur 7 ans. Quelle est ta première question ?', ['Où l’acheter ?', 'Avec quels frais, sur quelles données, et est-ce que quelqu’un l’a refait ?', 'Quel levier ?'], 1, 'Le même modèle peut passer de +0,13R à zéro quand on ajoute le spread et le slippage.'),
      H('D. Balayage du range de la nuit'),
      CHART(() => F.sweep(), 'Le prix sort du range de la nuit, puis une bougie clôture à nouveau dedans. Entrée vers l’autre côté. Prix fictifs.'),
      TAB(['Case', 'Règle'], [['Contexte', 'Plus haut et plus bas de 00:00 à 07:00 GMT. On garde seulement si la hauteur fait moins de 50 % de l’ATR journalier.'], ['Déclencheur', 'Dans les 3 heures après l’ouverture de Londres, le prix sort d’au moins 0,1 ATR, puis une bougie M15 clôture dedans en 3 bougies au plus.'], ['Stop', '0,1 ATR derrière l’extrême du balayage.'], ['Objectif', 'L’autre côté du range. On passe si c’est moins de 1,5R.'], ['Annulation', 'Trois clôtures M15 de suite en dehors : c’est une vraie cassure.']]),
      WARN('Le piège du balayage : on ne le voit qu’après le retournement. En direct, un balayage et le début d’une grande tendance se ressemblent. Les études disent même que la poursuite est plus fréquente.'),
    ],
    darija: 'هادو جوج setups مرتبطين بساعة محددة. <b>C</b>: كسر أول 15 دقيقة ديال البورصة الأمريكية. الدراسات الكبيرة كتبان واعرة، ولكن ملي كتحسب المصاريف كيبقى الربح <b>تقريبا صفر</b>. <b>D</b>: الثمن كيخرج على range ديال الليل وكيرجع ليه. صعيب فـ الوقت الحقيقي. <b>ابدا بـ A ولا B</b>، وخلي هادو من بعد.',
    quiz: [
      q('Pour le setup C, que montre la reproduction indépendante sur le Nasdaq ?', ['Gros gains confirmés', 'Un gain avant frais, presque zéro après', 'Une perte avant frais'], 1, '+0,131R avant, +0,002R après.'),
      q('Dans le setup D, trois bougies M15 de suite clôturent hors du range. C’est :', ['Un signal d’entrée', 'Une annulation', 'Une raison d’élargir le stop'], 1, 'Le marché accepte les nouveaux prix : ce n’était pas un piège.'),
      q('Quel setup commencer en premier ?', ['A ou B', 'C', 'Les quatre ensemble'], 0, 'Plus simples à définir et moins sensibles aux frais d’ouverture.'),
      q('Qu’est-ce qui rend une étude plus crédible ?', ['Un gros pourcentage', 'Des frais inclus et une reproduction par d’autres', 'Un auteur connu'], 1, 'C’est vrai aussi pour ton propre backtest.'),
    ],
    cards: [['Cassure d’ouverture : que reste-t-il après les frais ?', 'Presque rien dans une reproduction indépendante sur le Nasdaq (+0,002R).'], ['Balayage de range : condition d’annulation ?', 'Trois clôtures M15 de suite en dehors du range.']],
    sources: [['Zarattini et Aziz : étude sur la cassure d’ouverture', 'https://papers.ssrn.com/abstract=4416622'], ['Reproduction sur cinq indices, frais compris', 'https://www.mql5.com/en/blogs/post/776235']],
  });

  CC.lesson({
    id: 's5', module: 'm5', min: 10, title: 'Backtester 100 trades sans tricher',
    intro: 'Un backtest honnête est la chose la plus rentable que tu puisses faire. Un backtest arrangé est la plus dangereuse.',
    blocks: [
      H('La méthode'),
      OL('Écris les règles sur une page. <b>Tu ne les changes plus.</b>', 'Choisis un historique et avance <b>bougie par bougie</b>, sans voir la suite.', 'Prends <b>tous</b> les trades qui respectent les règles, même les laids.', 'Ajoute les frais : environ 1 pip par trade sur EURUSD.', 'Note chaque trade : date, sens, résultat en R.', 'À 100 trades, regarde les chiffres. Pas avant.'),
      ASK('Au trade 34, tu vois que « si j’évite le lundi », le résultat est bien meilleur. Tu fais quoi ?', ['J’ajoute la règle et je continue', 'Je note l’idée, je finis les 100 trades, et je testerai cette version à part', 'J’efface les trades du lundi'], 1, 'Chercher la règle qui arrange le passé s’appelle le surajustement. Avec assez d’essais, on trouve toujours une règle magique, qui échoue ensuite.'),
      H('Avec quels outils'),
      UL('<b>Le simulateur de cette plateforme</b>, avec un fichier CSV d’historique : les trades vont tout seuls dans ton journal.', '<b>FX Replay gratuit</b> : 2 sessions de 50 trades, soit 100 trades.', '<b>TradingView gratuit</b> : attention, la relecture bougie par bougie n’est gratuite qu’en journalier et au-dessus.'),
      H('Lire le résultat'),
      TAB(['Mesure', 'Bon signe', 'Mauvais signe'], [['Espérance après frais', '+0,15R ou plus', 'Moins de 0,05R'], ['Facteur de profit (gains ÷ pertes)', '1,2 ou plus', 'Moins de 1,1'], ['Pire baisse', 'Moins de 12R', 'Plus de 20R'], ['Pire série de pertes', 'Tu l’as vécue et tu as continué', 'Tu as sauté des trades après']]),
      P('Ces seuils sont des repères de cette plateforme, pas une loi. À 100 trades, l’incertitude reste grande : l’outil « Assez de trades ? » te montre la fourchette.'),
      KEY('Si le résultat est négatif, tu viens de gagner le prix d’un challenge. Passe au setup B, avec une nouvelle page de règles.'),
      WARN('Trois idées au maximum. Si tu en testes quinze, l’une d’elles aura l’air géniale par hasard.'),
      GO('#/simulateur', 'Ouvrir le simulateur'),
    ],
    darija: 'الـ backtest = كتجرب القواعد ديالك على <b>شارت قديم</b>، شمعة بشمعة، بلا ما تشوف المستقبل. دير <b>100 trade</b>، خد <b>كاع</b> الـ trades اللي فيهم الشروط، وحسب المصاريف. <b>ما تبدلش القواعد فـ الوسط</b>. إلا خرجات النتيجة خايبة، راك ربحتي الثمن ديال challenge كنتي غادي تخسرو. دوز لـ setup آخر، وما تفوتش 3 أفكار.',
    quiz: [
      q('Quand peux-tu changer une règle de ton backtest ?', ['Dès que tu vois une amélioration', 'Après les 100 trades, puis tu recommences à zéro avec la nouvelle version', 'Après 5 pertes'], 1, 'Sinon tu ajustes la règle au passé.'),
      q('Tu sautes un trade valide parce qu’il « ne te plaisait pas ». Effet ?', ['Aucun', 'Ton backtest ne mesure plus tes règles', 'Il devient plus précis'], 1, 'Tu mesures alors tes règles plus ton intuition après coup.'),
      q('Espérance de +0,18R sur 100 trades, frais compris. Conclusion ?', ['Prêt pour un challenge', 'Encourageant : passer à la démo avec les mêmes règles', 'Doubler le risque'], 1, 'Le backtest est une étape, pas une preuve finale.'),
      q('Pourquoi limiter à 3 idées testées ?', ['Par manque de temps', 'Plus on teste d’idées, plus une mauvaise aura l’air bonne par hasard', 'Parce que les brokers l’imposent'], 1, 'Avec 5 idées inutiles testées sur 30 trades, il y a 63 % de chances qu’une paraisse excellente.'),
      q('Que faut-il ajouter aux résultats bruts ?', ['Un bonus', 'Les frais : spread, commission, slippage', 'Rien'], 1, 'Sans frais, beaucoup de stratégies mortes ont l’air vivantes.'),
    ],
    cards: [['Les règles d’un backtest honnête ?', 'Règles écrites et figées, bougie par bougie, tous les trades valides, frais inclus, 100 trades avant de juger.'], ['Surajustement ?', 'Ajouter des règles qui arrangent le passé et échouent ensuite.'], ['Seuils après 100 trades ?', 'Espérance d’au moins +0,15R après frais, facteur de profit d’au moins 1,2.']],
    sources: [['FX Replay (français) : construire une stratégie avec le backtest', 'https://fxreplay.com/fr/learn/how-to-build-a-trading-strategy-using-backtesting-and-journaling'], ['Bailey et coll. : pourquoi les backtests trompent', 'https://carmamaths.org/jon/backtest.pdf']],
  });

  CC.lesson({
    id: 's6', module: 'm5', min: 8, title: 'Écrire son plan de trading',
    intro: 'Une page. Tu l’écris quand tu es calme, pour obéir quand tu ne le seras pas.',
    blocks: [
      P('Le plan répond d’avance à toutes les questions que tu te poseras sous stress. S’il manque une réponse, ton émotion la donnera.'),
      EX('<p><b>Marché :</b> EURUSD. <b>Session :</b> 08:00 à 11:00, heure du Maroc. <b>Unités :</b> H1 et M15.</p><p><b>Setup :</b> repli de tendance (fiche A, version 1).</p><p><b>Risque :</b> 0,5 % par trade. <b>Maximum :</b> 2 trades par jour.</p><p><b>Stop du jour :</b> 2 pertes ou −1 %. <b>Stop de la semaine :</b> −3 %.</p><p><b>Annonces :</b> pas de position 15 minutes avant et après.</p><p><b>Interdits :</b> éloigner un stop, trader sans stop, trader hors session.</p>'),
      ASK('Quelle phrase a sa place dans un plan ?', ['« Rester discipliné »', '« Après 2 pertes, je ferme la plateforme jusqu’à demain »', '« Faire 500 $ par semaine »'], 1, 'Une règle décrit une action vérifiable. « Rester discipliné » est un souhait, et un objectif en dollars pousse à forcer des trades.'),
      H('Les phrases « si… alors… »'),
      P('Elles décident à ta place dans les moments difficiles :'),
      UL('<b>Si</b> je perds 2 trades de suite, <b>alors</b> je m’éloigne 15 minutes et ma journée est finie.', '<b>Si</b> j’ai envie d’éloigner mon stop, <b>alors</b> je ferme le trade.', '<b>Si</b> j’ai raté l’entrée, <b>alors</b> j’attends le prochain setup.', '<b>Si</b> je pense « il faut que je me refasse », <b>alors</b> la journée est terminée.'),
      KEY('Tu ne juges pas un trade à son résultat. Tu le juges à cette question : ai-je suivi le plan ?'),
      GO('#/journal/plan', 'Écrire mon plan maintenant'),
    ],
    darija: 'الـ plan ديالك <b>ورقة وحدة</b>، كتكتبها وانت هاني، باش تتبعها ملي تكون معصب. فيها: السوق، الوقت، الـ setup، شحال كتخاطر، شحال من trade فـ النهار، وفوقاش كتوقف. وخدم بـ « <b>إلا... إذن...</b> »: إلا خسرت جوج، إذن كنسد وكنمشي. وما تكتبش « نربح 500 $ فـ السيمانة »، حيت هادشي كيخليك تفورصي.',
    quiz: [
      q('Quand écrire son plan ?', ['Pendant la session', 'À froid, avant de trader', 'Après la première perte'], 1, 'Il sert justement quand tu n’es plus calme.'),
      q('Pourquoi éviter un objectif en dollars par jour ?', ['Il est trop petit', 'Il pousse à forcer des trades quand il n’y a pas de setup', 'C’est interdit'], 1, 'Le marché ne sait pas combien tu veux gagner.'),
      q('Un trade gagne 2R, mais tu as cassé deux règles. Ce trade est :', ['Bon', 'Mauvais', 'Neutre'], 1, 'Il t’a récompensé d’une mauvaise habitude, c’est pire qu’une perte.'),
      q('Quelle règle « si… alors… » est utilisable ?', ['« Si ça va mal, alors je fais attention »', '« Si je perds 2 trades, alors je ferme la plateforme jusqu’à demain »', '« Si je gagne, alors je suis content »'], 1, 'Condition claire, action claire.'),
    ],
    cards: [['Que contient un plan d’une page ?', 'Marché, session, unités, setup, risque, maximum de trades, stops du jour et de la semaine, règle des annonces, interdits.'], ['Comment juger un trade ?', 'Ai-je suivi le plan ? Pas : ai-je gagné ?'], ['« Il faut que je me refasse » : que faire ?', 'La journée est terminée.']],
    sources: [['EarnForex (arabe) : le plan de trading', 'https://www.earnforex.com/ar/كورس-فوركس/خطة-التداول/']],
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
