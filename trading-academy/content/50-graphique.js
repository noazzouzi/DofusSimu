(function (g) {
  const CC = g.CC, { P, H, UL, OL, KEY, WARN, EX, TAB, CHART, ASK, TOOL, GO, q } = CC.dsl, F = CC.fig;

  CC.lesson({
    id: 'g1', module: 'm4', min: 10, title: 'La structure : tendance ou range',
    intro: 'Avant tout signal, une seule question : dans quel sens va ce marché ? Il n’y a que trois réponses.',
    blocks: [
      H('Tendance haussière'),
      CHART(() => F.up(), 'Chaque sommet dépasse le précédent, et chaque creux reste plus haut que le précédent.'),
      H('Tendance baissière'),
      CHART(() => F.down(), 'Des creux de plus en plus bas, des sommets de plus en plus bas.'),
      H('Range'),
      CHART(() => F.range(), 'Le prix rebondit entre deux zones. Personne ne gagne.'),
      ASK('Un marché fait un sommet plus haut, mais son creux suivant passe sous le creux précédent. C’est :', ['Une tendance haussière propre', 'Une structure abîmée : on attend', 'Une vente immédiate'], 1, 'Une tendance haussière demande les deux : sommets ET creux plus hauts. Si un des deux manque, tu n’as plus de contexte clair.'),
      H('Quand la tendance change'),
      CHART(() => F.shift(), 'Le marché fait un sommet plus bas, puis casse le dernier creux. La tendance haussière est terminée. Ça ne veut pas dire qu’une baisse commence : ça peut devenir un range.'),
      KEY('Tu trades dans le sens de la structure, ou tu ne trades pas.'),
      WARN('Pour trouver les sommets et les creux, prends ceux qui sautent aux yeux. Si tu dois zoomer pour voir la structure, il n’y a pas de structure.'),
      GO('#/exercices/structure', 'S’entraîner : lire la structure'),
    ],
    darija: 'قبل كل شي، سول راسك: السوق <b>طالع، هابط، ولا واقف</b>؟ طالع = القمم كيطلعو <b>و</b> القيعان كيطلعو. هابط = العكس. واقف (range) = كيدور بين جوج مناطق. ملي كيكسر آخر قاع مهم، الاتجاه الطالع <b>سالا</b>. وإلا ما بانش ليك الاتجاه بالعين المجردة، ما كاينش اتجاه: <b>خليه وزيد</b>.',
    quiz: [
      q('Qu’est-ce qui définit une tendance haussière ?', ['Beaucoup de bougies vertes', 'Des sommets et des creux de plus en plus hauts', 'Un prix au-dessus d’un chiffre rond'], 1, 'Il faut les deux.'),
      q('Quel événement met fin à une tendance haussière ?', ['Une grosse bougie rouge', 'La cassure du dernier creux important', 'Un RSI au-dessus de 70'], 1, 'Tant que le dernier creux tient, la structure est intacte.'),
      q('La structure n’est pas claire. Tu :', ['Prends une petite position pour voir', 'Passes ton tour', 'Changes d’unité de temps jusqu’à trouver un signal'], 1, 'Chercher l’unité de temps qui te donne raison est un piège.'),
      q('Après la fin d’une tendance haussière, que fait le marché ?', ['Il baisse toujours', 'Il peut baisser ou partir en range', 'Il remonte toujours'], 1, 'La fin d’une tendance n’est pas un signal inverse.'),
    ],
    cards: [['Définition d’une tendance haussière ?', 'Sommets plus hauts ET creux plus hauts.'], ['Quand une tendance haussière est-elle terminée ?', 'Quand le dernier creux important est cassé.'], ['Structure illisible : que faire ?', 'Ne pas trader.']],
    sources: [['ABC Bourse : les tendances', 'https://www.abcbourse.com/apprendre/11_lecon1.html'], ['IG Academy (français) : bases de l’analyse technique', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/les-bases-de-l-analyse-technique']],
  });

  CC.lesson({
    id: 'g2', module: 'm4', min: 9, title: 'Supports, résistances : des zones, pas des lignes',
    intro: 'Un bon niveau est un endroit où beaucoup de gens ont déjà réagi. Trois niveaux bien choisis valent mieux que vingt.',
    blocks: [
      UL('<b>Support</b> : une zone où les acheteurs ont repris la main.', '<b>Résistance</b> : une zone où les vendeurs ont repris la main.', 'Une résistance cassée devient souvent un support, et inversement.'),
      ASK('Un niveau a été touché au pip près trois fois. Le prix le dépasse de 3 pips puis revient. Le niveau est-il cassé ?', ['Oui', 'Non : un niveau est une zone, il a une épaisseur'], 1, 'On trace une bande, large d’une partie de la taille moyenne des bougies.'),
      H('Les niveaux à garder'),
      OL('Plus haut et plus bas de la <b>veille</b>.', 'Derniers <b>sommets et creux évidents</b> en H1 ou H4.', '<b>Chiffres ronds</b> (1,1000 ; 3 700 $).'),
      P('Trace-les <b>avant</b> la session. Un niveau tracé après coup a toujours l’air parfait.'),
      H('Est-ce que ça marche vraiment ?'),
      P('Un peu. Une étude de la Réserve fédérale de New York a testé les niveaux publiés par six entreprises : le prix s’y arrêtait 60,8 % du temps, contre 56,2 % pour des niveaux <b>tirés au hasard</b>. L’effet existe, mais il est petit.'),
      KEY('Un niveau ne dit pas « achète ici ». Il dit « regarde ici, et ton stop sera facile à placer ».'),
      WARN('Si ton graphique a plus de six lignes, tu trouveras toujours un niveau pour justifier ton envie de trader.'),
    ],
    darija: 'الدعم والمقاومة هما <b>مناطق</b> ماشي خطوط رقيقة. خد غير المهم: <b>أعلى وأدنى ثمن ديال البارح</b>، القمم والقيعان الواضحين، والأرقام المدورين. رسمهم <b>قبل</b> ما تبدا. الدراسات كيقولو بلي كيخدمو شوية: 60,8 % مقابل 56,2 % لخطوط عشوائية. يعني كيعاونوك تعرف <b>فين تحط الـ stop</b>، ماشي سحر.',
    quiz: [
      q('Comment tracer un support ?', ['Une ligne au pip près', 'Une zone avec une épaisseur', 'Une diagonale'], 1, 'Le marché n’est pas précis au pip.'),
      q('Quand faut-il tracer ses niveaux ?', ['Avant la session', 'Pendant le trade', 'Après, pour comprendre'], 0, 'Après coup, tout semble évident.'),
      q('Selon l’étude de la Fed de New York, l’effet des supports et résistances est :', ['Énorme', 'Réel mais petit', 'Nul'], 1, '60,8 % contre 56,2 % pour des niveaux au hasard.'),
      q('Une résistance est cassée puis le prix revient dessus. Quel rôle peut-elle prendre ?', ['Support', 'Aucun', 'Objectif'], 0, 'C’est l’idée du setup « cassure et retest ».'),
      q('À quoi sert surtout un niveau ?', ['À prédire l’avenir', 'À savoir où regarder et où placer le stop', 'À éviter les frais'], 1, 'Il rend l’idée vérifiable : au-delà, tu as tort.'),
    ],
    cards: [['Les trois types de niveaux à garder ?', 'Haut et bas de la veille, sommets et creux évidents en H1 ou H4, chiffres ronds.'], ['Un niveau est une ligne ou une zone ?', 'Une zone. Une petite mèche au-delà ne la casse pas.'], ['Force réelle des supports et résistances ?', 'Petite : 60,8 % d’arrêts contre 56,2 % au hasard (étude Fed de New York).']],
    sources: [['Osler, Fed de New York : supports et résistances', 'https://www.newyorkfed.org/medialibrary/media/research/epr/00v06n2/0007osle.html'], ['EarnForex (arabe) : support et résistance', 'https://www.earnforex.com/ar/كورس-فوركس/الدعم-والمقاومة/']],
  });

  CC.lesson({
    id: 'g3', module: 'm4', min: 9, title: 'Cassure ou piège ?',
    intro: 'Le prix dépasse un niveau. Est-ce le départ, ou un faux signal ? Tu n’as pas à deviner : tu attends la clôture.',
    blocks: [
      CHART(() => F.breakReal(), 'Vraie cassure : la bougie clôture nettement au-dessus, avec un grand corps.'),
      CHART(() => F.breakFake(), 'Fausse cassure : le prix est passé au-dessus pendant la bougie, mais la clôture est revenue en dessous.'),
      ASK('Tu es acheteur, le prix vient de dépasser la résistance de 4 pips. La bougie M15 ferme dans 9 minutes. Tu fais quoi ?', ['J’entre, sinon je rate le mouvement', 'J’attends la clôture', 'Je vends'], 1, 'À cet instant, les deux graphiques ci-dessus se ressemblent exactement. Seule la clôture les sépare.'),
      H('Pourquoi ces pièges existent'),
      P('Beaucoup de gens placent leurs stops juste derrière les niveaux évidents. Quand le prix y arrive, ces ordres s’exécutent tous ensemble et créent une poussée. Parfois elle continue, parfois elle meurt.'),
      P('Les recherches sur un grand carnet d’ordres montrent que le passage des stops a plutôt tendance à <b>accélérer</b> le mouvement qu’à l’inverser. Donc « le prix a pris les stops, il va se retourner » n’est pas une règle.'),
      KEY('Clôture au-delà du niveau = cassure possible. Clôture de retour = fausse cassure. Avant la clôture = rien.'),
      WARN('Rater un mouvement ne coûte rien. Entrer dans une fausse cassure coûte 1R. Le marché redonnera une occasion demain.'),
      GO('#/exercices/cassure', 'S’entraîner : vraie ou fausse cassure'),
    ],
    darija: 'ملي الثمن كيفوت المستوى، <b>ما تزربش</b>. تسنا الشمعة تسد: إلا سدات <b>من لهيه</b> = كسر بصح. إلا رجعات وسدات <b>من هنا</b> = فخ. قبل ما تسد الشمعة، ما تقدر تعرف والو. وإلا فاتك الموفمون، ما خسرتي والو. ولكن إلا دخلتي فـ الفخ، خسرتي 1R.',
    quiz: [
      q('Qu’est-ce qui confirme une cassure ?', ['Une mèche au-delà du niveau', 'Une clôture au-delà du niveau', 'Le nombre de vues d’une vidéo'], 1, 'La mèche montre un prix refusé.'),
      q('Une bougie monte au-dessus de la résistance, puis clôture en dessous. C’est :', ['Une fausse cassure', 'Une cassure faible mais valide', 'Un support'], 0, 'La clôture décide.'),
      q('Selon les études sur les ordres, que se passe-t-il plutôt quand les stops sont touchés ?', ['Le prix s’inverse toujours', 'Le mouvement a tendance à s’accélérer', 'Rien'], 1, 'C’est l’inverse de ce que racontent beaucoup de vidéos.'),
      q('Tu as raté une belle cassure. La meilleure réaction :', ['Entrer quand même, plus haut', 'Attendre un retest ou le prochain setup', 'Vendre par vengeance'], 1, 'Courir après le prix donne un stop large et un mauvais gain possible.'),
    ],
    cards: [['Comment distinguer vraie et fausse cassure ?', 'Par la clôture : au-delà du niveau = cassure, revenue = piège.'], ['Coût d’un mouvement raté ?', 'Zéro. Le coût d’une entrée forcée : 1R.']],
    sources: [['Osler, Fed de New York : stops et accélération des tendances', 'https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html']],
  });

  CC.lesson({
    id: 'g4', module: 'm4', min: 9, title: 'Trois indicateurs, pas plus',
    intro: 'Un indicateur est un calcul fait sur le prix passé. Il ne sait rien de plus que le graphique. Il peut quand même t’éviter de tricher.',
    blocks: [
      H('La moyenne mobile : le sens'),
      CHART(() => F.sma(), 'La ligne est la moyenne des 20 dernières clôtures. Quand elle monte et que le prix reste au-dessus, le contexte est haussier. En range, elle est plate et le prix la traverse sans arrêt.'),
      P('Usage : un filtre. « Je n’achète que si le prix est au-dessus de la moyenne 50 en H1 et qu’elle monte. » C’est une règle que tu peux vérifier.'),
      H('L’ATR : la taille normale des bougies'),
      P('L’<b>ATR 14</b> est l’amplitude moyenne des 14 dernières bougies. Il sert à placer un stop <b>hors du bruit</b>. Si l’ATR M15 vaut 8 pips, un stop de 4 pips sera touché par un mouvement ordinaire.'),
      ASK('L’ATR M15 est de 8 pips. Quel stop a le moins de chances d’être touché par le simple bruit ?', ['3 pips', '5 pips', '14 pips'], 2, 'Un stop d’une à deux fois l’ATR laisse respirer le prix. La taille de position s’ajuste.'),
      H('Le RSI : utile, souvent mal utilisé'),
      P('Le RSI mesure la vitesse des hausses par rapport aux baisses, de 0 à 100. « RSI au-dessus de 70 = vendre » est faux : dans une forte tendance, il peut rester à 70 pendant des heures.'),
      H('Et le volume ?'),
      P('En futures, le volume est réel car tout passe par une bourse centrale. Sur le forex, le volume affiché est celui de ton courtier seulement : à prendre avec prudence.'),
      KEY('Une moyenne pour le sens, l’ATR pour le stop. Le reste est facultatif.'),
      WARN('Cinq indicateurs qui disent « achète » ne font pas cinq preuves. Ils sont tous calculés sur le même prix : c’est la même information répétée.'),
    ],
    darija: 'المؤشرات غير <b>حساب على الثمن اللي فات</b>، ما كيتنبؤوش بالمستقبل. خد <b>جوج</b>: المتوسط المتحرك باش تعرف الاتجاه، و <b>ATR</b> باش تعرف الحجم العادي ديال الشمعات وتحط stop بعيد على الضجيج. الـ RSI فوق 70 <b>ما كيعنيش بيع</b>. وخمسة ديال المؤشرات كيقولو نفس الحاجة، راه نفس المعلومة معاودة خمسة ديال المرات.',
    quiz: [
      q('À quoi sert surtout l’ATR ?', ['À prédire la direction', 'À mesurer l’amplitude normale et placer un stop hors du bruit', 'À compter les acheteurs'], 1, 'Il ne donne aucune direction.'),
      q('RSI à 75 dans une forte tendance haussière. Tu :', ['Vends tout de suite', 'Ne conclus rien avec ça seul', 'Doubles ton achat'], 1, 'Le RSI peut rester haut très longtemps.'),
      q('Pourquoi empiler 5 indicateurs n’ajoute presque rien ?', ['Ils ralentissent l’ordinateur', 'Ils sont tous calculés à partir du même prix', 'Ils sont payants'], 1, 'Ce sont des copies de la même information.'),
      q('Le volume affiché sur EURUSD dans MetaTrader est :', ['Le volume mondial', 'Celui du courtier seulement', 'Celui de la Fed'], 1, 'Le forex au comptant n’a pas de bourse centrale.'),
      q('La moyenne mobile est plate et le prix la traverse sans arrêt. Le marché est probablement :', ['En tendance', 'En range', 'Fermé'], 1, 'Un setup de tendance ne s’applique pas ici.'),
    ],
    cards: [['À quoi sert l’ATR ?', 'Mesurer la taille normale des bougies pour placer un stop hors du bruit (environ 1 à 2 ATR).'], ['À quoi sert une moyenne mobile ?', 'De filtre objectif pour le sens du marché.'], ['« RSI > 70 = vendre » ?', 'Faux. En tendance forte, il peut y rester longtemps.']],
    sources: [['ABC Bourse : moyennes mobiles', 'https://www.abcbourse.com/apprendre/11_lecon2.html'], ['ABC Bourse : RSI', 'https://www.abcbourse.com/apprendre/11_lecon7_1.html'], ['EarnForex (arabe) : ATR', 'https://www.earnforex.com/ar/كورس-فوركس/متوسط-المدى-الحقيقي/'], ['Park et Irwin : revue de 95 études sur l’analyse technique', 'https://econpapers.repec.org/RePEc:bla:jecsur:v:21:y:2007:i:4:p:786-826']],
  });

  CC.lesson({
    id: 'g5', module: 'm4', min: 7, title: 'Deux unités de temps, pas cinq',
    intro: 'La grande unité donne le sens. La petite donne l’entrée. Si elles se contredisent, tu ne fais rien.',
    blocks: [
      CHART(() => F.mtfHigh(), 'H1 : tendance haussière. La zone surlignée est un repli.'),
      CHART(() => F.mtfLow(), 'M15 : le même repli, vu de près. Il ressemble à une baisse, puis le prix repart.'),
      ASK('En M15, tu vois une belle baisse. En H1, c’est un repli dans une tendance haussière. Que faire ?', ['Vendre, la baisse est claire', 'Chercher un achat quand le repli se termine', 'Passer en M1'], 1, 'Le contexte vient de la grande unité. Vendre ici, c’est vendre contre la tendance.'),
      H('La méthode'),
      OL('<b>H1 (ou H4)</b> : quelle structure ? quels niveaux ? Deux minutes.', '<b>M15</b> : est-ce que mon déclencheur est là ? où est mon stop ?', 'Je décide, puis je ne reviens pas en arrière.'),
      KEY('Garde un rapport de 4 à 6 entre les deux unités : H1 et M15, ou H4 et H1.'),
      WARN('Descendre en M1 pour « affiner l’entrée » donne des stops minuscules. Les frais deviennent énormes en proportion, et le bruit te sort.'),
    ],
    darija: 'خدم غير بجوج: <b>H1</b> كتقول ليك <b>الاتجاه</b>، و <b>M15</b> كتقول ليك <b>فين تدخل</b>. إلا كانو متعاكسين، ما تدير والو. شي مرات M15 كتبان هابطة، ولكن فـ H1 غير تراجع صغير وسط اتجاه طالع. ما تهبطش لـ M1: المصاريف كيوليو كبار والضجيج كيخرجك.',
    quiz: [
      q('Rôle de la grande unité de temps ?', ['Choisir l’entrée exacte', 'Donner le contexte et le sens', 'Calculer les frais'], 1, 'L’entrée se fait sur la petite.'),
      q('H1 haussier, M15 baissier. Le plus logique :', ['Vendre', 'Attendre la fin du repli pour chercher un achat', 'Acheter tout de suite'], 1, 'Un repli n’est pas un retournement.'),
      q('Quel couple d’unités est cohérent ?', ['D1 et M1', 'H1 et M15', 'M5 et M4'], 1, 'Un rapport de 4 à 6.'),
      q('Pourquoi éviter M1 au début ?', ['C’est interdit', 'Trop de bruit et des frais trop lourds par rapport au stop', 'Il n’y a pas de bougies'], 1, 'Un pip de coût sur un stop de 4 pips, c’est 25 % du risque.'),
    ],
    cards: [['Que donnent H1 et M15 ?', 'H1 : le sens et les niveaux. M15 : l’entrée et le stop.'], ['Si les deux unités se contredisent ?', 'On ne trade pas, ou on attend la fin du repli.']],
    sources: [['FTMO (français) : analyse multi-temporelle', 'https://ftmo.com/fr/blog/analyse-multi-temporelle-une-approche-adaptee-a-chaque-trader/']],
  });

  CC.lesson({
    id: 'g6', module: 'm4', min: 8, title: 'Les annonces économiques',
    intro: 'Quelques minutes par mois, le marché devient dangereux. Le travail consiste à savoir quand, et à ne pas être là.',
    blocks: [
      TAB(['Annonce', 'Ce que c’est', 'Heure au Maroc (hiver / été)', 'Mouvement médian de l’or en 30 min'], [['<b>NFP</b>', 'Emplois créés aux États-Unis, souvent le premier vendredi du mois', '13:30 / 12:30', '0,94 %'], ['<b>CPI</b>', 'Inflation américaine', '13:30 / 12:30', '0,72 %'], ['<b>FOMC</b>', 'Taux de la Fed, puis conférence 30 minutes après', '19:00 / 18:00', '0,54 %, puis 0,93 %'], ['<b>BCE</b>', 'Taux de la zone euro', '13:15 / 12:15', 'non mesuré ici']]),
      P('Dans une demi-heure normale, l’or bouge de 0,15 à 0,25 %. Ces chiffres viennent d’une seule source, sur 12 à 17 annonces : ils donnent un ordre de grandeur.'),
      ASK('L’inflation sort plus haute que prévu. Peux-tu savoir à coup sûr où va l’or ?', ['Oui, il baisse', 'Oui, il monte', 'Non : il y a une tendance, mais le premier mouvement s’inverse souvent'], 2, 'En général, une inflation plus forte que prévu soutient le dollar et pèse sur l’or. Mais ce n’est qu’une tendance.'),
      H('Pourquoi c’est dangereux'),
      UL('Le spread peut être multiplié par 3 ou par 8 pendant une minute.', 'Ton stop peut être exécuté bien plus loin que prévu.', 'Sur beaucoup de comptes financés, trader pendant l’annonce est interdit.'),
      KEY('Ta règle : aucune position ouverte de 15 minutes avant à 15 minutes après une annonce « rouge » sur ton marché.'),
      H('Ta routine'),
      P('Chaque matin, 2 minutes : ouvre un calendrier économique, garde seulement les annonces à forte importance (3 étoiles) pour les devises que tu trades, et note les heures.'),
      P('Pour 2027, la Fed a changé son calendrier : une réunion en novembre remplace celle de décembre. Utilise un calendrier à jour, pas une image trouvée en ligne.'),
    ],
    darija: 'كاينين أخبار كيخليو السوق يحماق: <b>NFP</b>، <b>CPI</b>، و <b>الفيد</b>. فـ المغرب: <b>13:30 فـ الشتا، 12:30 فـ الصيف</b>، والفيد مع <b>19:00 / 18:00</b>. القاعدة ديالك: <b>ما يكون عندك حتى trade مفتوح 15 دقيقة قبل و 15 دقيقة من بعد</b>. كل صباح شوف الـ calendrier économique: جوج دقايق كافيين.',
    quiz: [
      q('Quand sort en général le NFP ?', ['Le premier vendredi du mois, à 8 h 30 de New York', 'Tous les lundis', 'À minuit'], 0, 'Soit 13:30 au Maroc en hiver, 12:30 en été.'),
      q('Pourquoi ton stop peut-il coûter plus cher pendant une annonce ?', ['Le levier augmente', 'Spread élargi et slippage', 'La prop firm prend une taxe'], 1, 'Le prix saute, et ton ordre est rempli où il peut.'),
      q('Ta règle personnelle autour d’une annonce rouge :', ['Entrer juste avant pour profiter du mouvement', 'Aucune position de 15 minutes avant à 15 minutes après', 'Enlever le stop'], 1, 'C’est simple, et ça respecte aussi les règles des comptes financés.'),
      q('L’inflation sort plus forte que prévu. Tendance générale, sans garantie ?', ['Dollar soutenu, or sous pression', 'Dollar en baisse, or en hausse', 'Aucun effet'], 0, 'C’est la réaction classique, mais le premier mouvement s’inverse souvent.'),
    ],
    cards: [['Heures du NFP et du CPI au Maroc ?', '13:30 en hiver, 12:30 en été.'], ['Heure de la décision de la Fed au Maroc ?', '19:00 en hiver, 18:00 en été. Conférence 30 minutes après.'], ['Règle personnelle autour des annonces ?', 'Pas de position de 15 minutes avant à 15 minutes après.']],
    sources: [['Calendrier économique Investing.com (français)', 'https://fr.investing.com/economic-calendar/'], ['BLS : dates 2027', 'https://www.bls.gov/schedule/2027/home.htm'], ['Fed : calendrier 2027 révisé', 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20261112a.htm'], ['Mesures sur l’or (source unique, petits échantillons)', 'https://www.mql5.com/en/blogs/post/786266']],
  });

  CC.lesson({
    id: 'g7', module: 'm4', min: 8, optional: true, title: 'SMC et ICT : traduire les mots',
    intro: 'Order block, liquidity sweep, BOS… Tu vas entendre ces mots partout. La plupart sont des idées anciennes avec un nouveau nom.',
    blocks: [
      TAB(['Terme SMC / ICT', 'Ce que c’est', 'Ancien nom'], [['Break of structure (BOS)', 'Nouveau sommet en tendance haussière', 'Continuation de tendance'], ['Change of character (CHoCH)', 'Première cassure contre la tendance', 'Dernier creux ou sommet cassé'], ['Order block', 'Dernière bougie opposée avant un fort mouvement', 'Zone d’offre ou de demande'], ['Fair value gap (FVG)', 'Trou entre la mèche de la bougie 1 et celle de la bougie 3', 'Gap, déséquilibre'], ['Liquidity sweep', 'Dépassement d’un sommet ou d’un creux, puis retour', 'Fausse cassure']]),
      ASK('« Break of structure » en tendance haussière, avec les mots de la leçon sur la structure ?', ['Un creux plus bas', 'Un sommet plus haut', 'Un range'], 1, 'C’est simplement la tendance qui continue.'),
      H('Que disent les tests ?'),
      UL('Les stops se regroupent vraiment près des niveaux évidents : c’est prouvé. Mais les franchir tend à prolonger le mouvement, pas à l’inverser.', 'Un test public sur des données journalières depuis 1974 : order blocks, sweeps et FVG donnent des résultats <b>dans la zone du hasard</b>. Seules les cassures de structure font un peu mieux. Test non relu par des chercheurs.', '« Les gaps se referment à 83 % » : dans un marché fait au hasard, un niveau quelconque est revisité dans la même proportion.', 'Aucune étude scientifique relue ne valide la méthode complète.'),
      KEY('« Pas prouvé » ne veut pas dire « inutile ». Ça veut dire : à toi de tester, avec des règles écrites, comme n’importe quel setup.'),
      WARN('L’histoire de la « smart money qui chasse tes stops » est séduisante, car elle explique toutes tes pertes sans que tu y sois pour quelque chose. C’est justement pour ça qu’elle est dangereuse.'),
    ],
    darija: 'SMC و ICT أغلبهم <b>أفكار قديمة بسميات جديدة</b>: BOS = الاتجاه مكمل، Order block = منطقة العرض والطلب، Liquidity sweep = كسر كاذب. حتى دراسة علمية ما أكدات بلي الطريقة كاملة كتخدم، والاختبارات اللي كاينين عطاو نتائج <b>بحال الزهر</b>. إلا بغيتي تستعملهم، <b>كتب القواعد وجربهم على 100 trade</b> بحال أي استراتيجية.',
    quiz: [
      q('Un « liquidity sweep » correspond le plus à :', ['Une fausse cassure', 'Un range', 'Une moyenne mobile'], 0, 'Le prix dépasse un extrême, puis revient.'),
      q('Que sait-on des stops placés derrière les niveaux évidents ?', ['Ils n’existent pas', 'Ils se regroupent, et les franchir tend à prolonger le mouvement', 'Le prix s’inverse toujours après'], 1, 'C’est le résultat des études de la Fed de New York.'),
      q('« 83 % des FVG se comblent. » Que répondre ?', ['C’est un avantage énorme', 'Un niveau au hasard est revisité presque aussi souvent', 'C’est faux à 100 %'], 1, 'Sans comparaison avec le hasard, un pourcentage ne dit rien.'),
      q('Tu veux utiliser les order blocks. Première étape ?', ['Acheter une formation', 'Écrire des règles objectives et tester 100 trades', 'Trader en réel'], 1, 'Le nom de la méthode ne change rien à la manière de la vérifier.'),
    ],
    cards: [['BOS et CHoCH en mots simples ?', 'BOS : la tendance continue (nouveau sommet ou creux). CHoCH : première cassure contre la tendance.'], ['FVG, c’est quoi ?', 'Un trou de prix entre la mèche de la bougie 1 et celle de la bougie 3.'], ['Preuves sur SMC / ICT ?', 'Aucune étude relue. Les tests publics donnent surtout des résultats proches du hasard.']],
    sources: [['Test public des concepts SMC (GitHub)', 'https://github.com/FibAlgo/smart-money-concepts-backtest'], ['Osler, Fed de New York', 'https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html'], ['Test sur les FVG et le hasard (blog, non relu)', 'https://thortradecopier.com/blog/does-ict-smart-money-concepts-work']],
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
