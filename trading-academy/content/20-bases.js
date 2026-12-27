(function (g) {
  const CC = g.CC, { P, H, UL, OL, KEY, WARN, EX, TAB, CHART, ASK, TOOL, GO, q } = CC.dsl, F = CC.fig;

  CC.lesson({
    id: 'b1', module: 'm1', min: 8, title: 'Un prix, deux camps : acheter, vendre, le spread',
    intro: 'Un marché, c’est une enchère qui ne s’arrête jamais. Le prix bouge quand un camp est plus pressé que l’autre.',
    blocks: [
      H('Acheter et vendre'),
      UL('<b>Long</b> (acheteur) : tu achètes maintenant pour revendre plus haut. Tu gagnes si ça monte.', '<b>Short</b> (vendeur) : tu vends d’abord, puis tu rachètes plus bas. Tu gagnes si ça baisse. La plateforme te prête ce que tu vends.'),
      P('EURUSD à 1,1000 veut dire : 1 euro coûte 1,10 dollar. Si tu achètes EURUSD, tu paries que l’euro monte face au dollar.'),
      ASK('Il y a toujours deux prix affichés : 1,1000 et 1,1001. Lequel paies-tu quand tu achètes ?', ['Le plus petit', 'Le plus grand', 'La moyenne'], 1, 'Tu achètes au prix demandé par les vendeurs (ask, le plus haut) et tu vends au prix offert par les acheteurs (bid, le plus bas).'),
      H('Bid, ask et spread'),
      P('Le <b>bid</b> est le prix auquel tu peux vendre. L’<b>ask</b> est le prix auquel tu peux acheter. L’écart s’appelle le <b>spread</b>. C’est ton premier coût : au moment où tu entres, tu es déjà légèrement en perte.'),
      EX('<p>Bid 1,1000 / ask 1,1001. Tu achètes à 1,1001. Si tu revends tout de suite, c’est à 1,1000 : tu perds 1 pip.</p>'),
      H('Pourquoi le prix bouge'),
      P('Si beaucoup de gens veulent acheter tout de suite, ils acceptent de payer plus cher, et le prix monte. Personne ne connaît la raison exacte de chaque mouvement. Un trader n’a pas besoin de savoir <i>pourquoi</i> : il a besoin de savoir <b>où il a tort</b>.'),
      WARN('« Il y a plus d’acheteurs que de vendeurs » est faux : chaque échange a un acheteur et un vendeur. Ce qui change, c’est qui est le plus pressé.'),
    ],
    darija: 'السوق بحال <b>الجوطية</b>: واحد باغي يشري وواحد باغي يبيع. <b>Long</b> = كتشري باش يطلع. <b>Short</b> = كتبيع باش يهبط، ومن بعد كتعاود تشري رخيص. ديما كاينين جوج أثمنة: كتشري بالغالي (ask) وكتبيع بالرخيص (bid). الفرق بيناتهم سميتو <b>spread</b>، وهو أول مصروف ديالك.',
    quiz: [
      q('Tu penses que l’or va baisser. Que fais-tu ?', ['Un achat (long)', 'Une vente (short)', 'Rien n’est possible à la baisse'], 1, 'Un short gagne quand le prix baisse.'),
      q('Bid 2 650,10 et ask 2 650,40. À quel prix achètes-tu ?', ['2 650,10', '2 650,25', '2 650,40'], 2, 'On achète à l’ask, le prix le plus haut.'),
      q('Pourquoi une position est-elle un peu négative juste après l’ouverture ?', ['À cause du spread', 'C’est une erreur de la plateforme', 'À cause du levier'], 0, 'Tu as acheté à l’ask, et ta position est évaluée au bid.'),
      q('Tu achètes EURUSD. Tu paries que :', ['Le dollar monte face à l’euro', 'L’euro monte face au dollar', 'Les deux montent'], 1, 'La première devise est celle que tu achètes.'),
      q('Quand le prix monte vite, c’est parce que :', ['Il y a plus d’acheteurs que de vendeurs', 'Les acheteurs sont plus pressés et acceptent de payer plus cher', 'Le courtier l’a décidé'], 1, 'Chaque transaction a toujours un acheteur et un vendeur.'),
    ],
    cards: [['Long / short ?', 'Long : gagner si ça monte. Short : gagner si ça baisse.'], ['Bid et ask ?', 'Bid : le prix où tu vends. Ask : le prix où tu achètes, plus haut.'], ['Qu’est-ce que le spread ?', 'L’écart entre l’ask et le bid. C’est le premier coût de chaque trade.']],
    sources: [['ABC Bourse : présentation du forex', 'https://www.abcbourse.com/apprendre/17_forex_1.html'], ['FTMO Academy : bid, ask et spread', 'https://academy.ftmo.com/en/courses/introduction-to-trading/trading-terminology/bid-ask-spread']],
  });

  CC.lesson({
    id: 'b2', module: 'm1', min: 11, title: 'Pips, points, lots, contrats : combien vaut un mouvement',
    intro: 'Tu dois savoir répondre sans réfléchir : « si le prix bouge de ça, je gagne ou je perds combien ? »',
    blocks: [
      H('Forex'),
      P('Un <b>pip</b>, c’est 0,0001 sur la plupart des paires (0,01 sur les paires en yen). Un <b>lot</b> standard, c’est 100 000 unités.'),
      TAB(['Taille', 'Unités', '1 pip sur EURUSD'], [['1 lot', '100 000', '10 $'], ['0,1 lot (mini)', '10 000', '1 $'], ['0,01 lot (micro)', '1 000', '0,10 $']]),
      ASK('Tu as 0,3 lot sur EURUSD et le prix fait 25 pips dans ton sens. Combien gagnes-tu ?', ['7,50 $', '75 $', '750 $'], 1, '0,3 lot = 3 $ par pip. 25 × 3 = 75 $.'),
      H('Or et indices en CFD'),
      UL('<b>Or (XAUUSD)</b> : 1 lot = 100 onces. Un mouvement de 1 $ = <b>100 $</b> par lot. Compte l’or en dollars, pas en pips : le mot « pip » n’a pas le même sens partout.', '<b>Indices</b> : chez FTMO, 1 lot de US100 = <b>1 $ par point</b>. Chez d’autres entreprises, c’est différent.'),
      WARN('La taille du contrat change d’une prop firm à l’autre, surtout sur les indices. Avant ton premier ordre, ouvre la fiche de l’instrument et lis la ligne « Contract size ».'),
      H('Futures (CME)'),
      P('On parle de <b>contrats</b> et de <b>ticks</b> (le plus petit pas de prix). Commence toujours par les « micros ».'),
      TAB(['Contrat', 'Marché', 'Tick', 'Valeur du tick', '1 point'], [['MES', 'micro S&P 500', '0,25', '1,25 $', '5 $'], ['ES', 'S&P 500', '0,25', '12,50 $', '50 $'], ['MNQ', 'micro Nasdaq-100', '0,25', '0,50 $', '2 $'], ['NQ', 'Nasdaq-100', '0,25', '5 $', '20 $'], ['MGC', 'micro or', '0,10', '1 $', '10 $'], ['GC', 'or', '0,10', '10 $', '100 $']]),
      KEY('Une seule formule : gain ou perte = distance × valeur d’une unité × taille.'),
      H('Par quoi commencer ?'),
      P('Un seul marché, pendant tout le programme. EURUSD est le plus simple : coûts faibles, mouvements réguliers. L’or et le Nasdaq bougent beaucoup plus : à garder pour plus tard.'),
    ],
    darija: 'خاصك تعرف كل حركة شحال كتسوا: فـ EURUSD، <b>1 lot = 10 $ لكل pip</b>، و 0,1 lot = 1 $. فـ الذهب، 1 lot = <b>100 $</b> إلا تحرك الثمن بـ 1 $. فـ الـ futures كاينين <b>micros</b> (MES, MNQ) صغار ومزيانين للبداية. اختار <b>سوق واحد</b> وبقى معاه. ورد البال: حجم العقد كيتبدل من prop firm لوحدة خرى.',
    quiz: [
      q('0,5 lot EURUSD, stop touché à 12 pips. Perte ?', ['6 $', '60 $', '600 $'], 1, '0,5 lot = 5 $ par pip. 12 × 5 = 60 $.'),
      q('0,2 lot d’or, le prix monte de 3 $. Gain à l’achat ?', ['6 $', '60 $', '300 $'], 1, '1 lot = 100 $ par dollar de mouvement. 0,2 × 100 × 3 = 60 $.'),
      q('2 contrats MNQ, gain de 40 points (1 point = 2 $).', ['80 $', '160 $', '1 600 $'], 1, '40 × 2 $ × 2 contrats = 160 $.'),
      q('Avant de trader US100 dans une nouvelle prop firm, que vérifies-tu en premier ?', ['La couleur du graphique', 'La taille du contrat (contract size)', 'L’avis d’un youtubeur'], 1, 'La valeur d’un point peut être très différente d’une entreprise à l’autre.'),
      q('Quelle différence entre ES et MES ?', ['ES vaut 10 fois MES par point', 'Ce sont deux marchés différents', 'MES est plus risqué'], 0, 'Même marché : 50 $ par point contre 5 $.'),
    ],
    cards: [['Valeur d’un pip pour 1 lot EURUSD ?', '10 $. Donc 1 $ pour 0,1 lot et 0,10 $ pour 0,01 lot.'], ['Or : valeur d’un mouvement de 1 $ pour 1 lot ?', '100 $ (1 lot = 100 onces).'], ['Valeur d’un point : MES et MNQ ?', 'MES : 5 $. MNQ : 2 $.'], ['Formule générale du gain ou de la perte ?', 'Distance × valeur d’une unité × taille.']],
    sources: [['FTMO : fiches des instruments', 'https://ftmo.com/en/symbols/'], ['CME : questions sur les micro E-mini', 'https://www.cmegroup.com/articles/faqs/micro-e-mini-equity-index-futures-frequently-asked-questions.html'], ['ABC Bourse : les marchés à terme', 'https://www.abcbourse.com/apprendre/3_les_marches_a_terme.html']],
  });

  CC.lesson({
    id: 'b3', module: 'm1', min: 7, title: 'Le levier et la marge',
    intro: 'Le levier ne te rend ni riche ni pauvre. C’est la taille de ta position qui le fait.',
    blocks: [
      P('Avec un levier de 1:100, tu contrôles 100 000 $ avec 1 000 $ bloqués. Ces 1 000 $ s’appellent la <b>marge</b> : ce n’est pas un coût, c’est une garantie, rendue à la fermeture.'),
      ASK('Deux traders ont la même position de 0,2 lot EURUSD. L’un a un levier de 1:30, l’autre de 1:100. Qui perd le plus si le prix baisse de 20 pips ?', ['Celui à 1:100', 'Celui à 1:30', 'Ils perdent pareil'], 2, '0,2 lot = 2 $ par pip, donc 40 $ pour les deux. Le levier change seulement la marge bloquée.'),
      KEY('Le levier est un plafond. Le risque, c’est la distance du stop × la taille.'),
      H('Alors où est le danger ?'),
      P('Le levier te <b>permet</b> de prendre des positions beaucoup trop grandes. Sur un compte de 10 000 $ à 1:100, tu pourrais ouvrir presque 9 lots d’EURUSD : 90 $ par pip. Six pips contre toi, et tu dépasses la limite journalière de 500 $.'),
      EX('<p>Position de 0,25 lot EURUSD à 1,10 : valeur 27 500 $. À 1:100, marge bloquée = 275 $. À 1:30, marge = 917 $. Dans les deux cas, 1 pip = 2,50 $.</p>'),
      WARN('« Cette prop firm est mieux, elle donne plus de levier » n’est pas un bon argument. Avec 0,5 % de risque par trade, tu utilises rarement plus de 1:10.'),
    ],
    darija: 'الـ levier كيخليك تحكم فـ مبلغ كبير بضمانة صغيرة سميتها <b>marge</b>. ولكن الـ levier <b>ماشي هو اللي كيخسرك</b>، الحجم ديال الـ position هو اللي كيخسرك. جوج ديال الناس عندهم 0,2 lot كيخسرو بحال بحال، واخا واحد عندو 1:30 ولاخر 1:100. الخطر هو أن الـ levier كيخليك تقدر تدير position كبيرة بزاف.',
    quiz: [
      q('Qu’est-ce que la marge ?', ['Les frais du courtier', 'Une garantie bloquée pendant le trade, puis rendue', 'Ton gain potentiel'], 1, 'Ce n’est pas un coût.'),
      q('Ton levier passe de 1:30 à 1:100, ta position reste la même. Ton risque ?', ['Il triple', 'Il ne change pas', 'Il baisse'], 1, 'Seule la marge bloquée diminue.'),
      q('Valeur de position 50 000 $, levier 1:50. Marge ?', ['500 $', '1 000 $', '5 000 $'], 1, '50 000 ÷ 50 = 1 000 $.'),
      q('Qu’est-ce qui détermine ta perte si le stop est touché ?', ['Le levier du compte', 'La distance du stop et la taille', 'La marge disponible'], 1, 'C’est la seule formule qui compte.'),
    ],
    cards: [['Qu’est-ce que la marge ?', 'Une garantie bloquée pendant le trade. Marge = valeur de la position ÷ levier.'], ['Le levier change-t-il ta perte pour une même taille ?', 'Non. Il change seulement la marge bloquée et la taille maximale possible.']],
    sources: [['IG Academy (français) : ordres, exécution et effet de levier', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/ordres-execution-et-effet-de-levier'], ['FTMO Academy : leverage and margin', 'https://academy.ftmo.com/en/courses/introduction-to-trading/trading-terminology/margin-trading-explained']],
  });

  CC.lesson({
    id: 'b4', module: 'm1', min: 10, title: 'Les ordres : marché, limite, stop',
    intro: 'Quatre ordres suffisent. La seule difficulté est de ne pas les confondre sous pression.',
    blocks: [
      TAB(['Ordre', 'Quand il se déclenche', 'Tu l’utilises pour'], [['<b>Marché</b>', 'Tout de suite, au prix disponible', 'Entrer ou sortir maintenant'], ['<b>Limite</b>', 'À ton prix ou mieux', 'Acheter plus bas, vendre plus haut'], ['<b>Stop</b>', 'Quand le prix atteint un niveau, puis au marché', 'Entrer sur cassure, couper une perte']]),
      KEY('Limite = « moins cher, sinon rien ». Stop = « seulement si ça casse ».'),
      H('Le tableau à connaître par cœur'),
      TAB(['', 'Plus bas que le prix actuel', 'Plus haut que le prix actuel'], [['<b>Acheter</b>', 'Buy limit', 'Buy stop'], ['<b>Vendre</b>', 'Sell stop', 'Sell limit']]),
      ASK('EURUSD cote 1,1050. Tu veux acheter seulement si le prix casse 1,1080. Quel ordre ?', ['Buy limit', 'Buy stop', 'Sell limit'], 1, 'Tu achètes plus haut que le prix actuel, sur cassure : buy stop.'),
      H('Stop-loss et take-profit'),
      P('Le <b>stop-loss</b> ferme ta position quand tu as tort. Le <b>take-profit</b> la ferme quand l’objectif est atteint. Place les deux <b>au moment</b> d’entrer, pas après.'),
      H('Le slippage'),
      P('Un stop devient un ordre au marché : il prend le prix disponible, qui peut être un peu plus mauvais. En temps normal, l’écart est petit. Pendant une annonce, il peut être grand. Donc un risque de 50 $ peut devenir 60 $.'),
      WARN('Éloigner son stop « juste cette fois » est l’erreur la plus chère du débutant. Règle : un stop peut se rapprocher du prix, jamais s’en éloigner.'),
      GO('#/exercices/ordres', 'S’entraîner : choisir le bon ordre'),
    ],
    darija: '<b>Limit</b> = باغي ثمن أحسن (نشري لتحت، نبيع لفوق). <b>Stop</b> = غير إلا كسر الثمن داك المستوى. <b>Marché</b> = دابا نيت. والـ <b>stop-loss</b> كيحميك: حطو <b>فـ نفس الوقت</b> اللي كتدخل، ماشي من بعد. والقاعدة: الـ stop يقدر يقرب، ولكن <b>عمرو ما يبعد</b>.',
    quiz: [
      q('L’or cote 3 650 $. Tu veux acheter à 3 640 $. Ordre ?', ['Buy stop', 'Buy limit', 'Sell limit'], 1, 'Acheter plus bas que le prix actuel = buy limit.'),
      q('Tu es acheteur. Ton stop-loss est techniquement un ordre :', ['Sell stop', 'Buy stop', 'Sell limit'], 0, 'Il vend si le prix descend jusqu’au niveau.'),
      q('Pourquoi un stop peut-il coûter plus que prévu ?', ['Le courtier vole', 'Il s’exécute au prix disponible, parfois plus mauvais (slippage)', 'Le levier augmente'], 1, 'Surtout pendant les annonces et les ouvertures.'),
      q('Quand places-tu le stop-loss ?', ['Quand la position devient perdante', 'En même temps que l’entrée', 'À la fin de la journée'], 1, 'Sans stop, tu n’as pas de taille calculée, donc pas de risque maîtrisé.'),
      q('Le prix s’approche de ton stop et tu as peur. Tu :', ['L’éloignes un peu', 'Le laisses en place', 'Le supprimes'], 1, 'Le stop a été choisi à froid. À chaud, on ne l’éloigne jamais.'),
    ],
    cards: [['Buy limit / buy stop ?', 'Buy limit : acheter plus bas que le prix actuel. Buy stop : acheter plus haut, sur cassure.'], ['Sell limit / sell stop ?', 'Sell limit : vendre plus haut. Sell stop : vendre plus bas, sur cassure (c’est aussi le stop-loss d’un achat).'], ['Qu’est-ce que le slippage ?', 'L’écart entre le prix demandé et le prix obtenu. Il grandit pendant les annonces.'], ['Dans quel sens peut-on bouger un stop ?', 'Seulement vers le prix, pour réduire le risque. Jamais plus loin.']],
    sources: [['ABC Bourse : les ordres de bourse', 'https://www.abcbourse.com/apprendre/2_les_ordres_de_bourse1.html'], ['EarnForex (arabe) : les ordres', 'https://www.earnforex.com/ar/كورس-فوركس/أوامر-التداول/']],
  });

  CC.lesson({
    id: 'b5', module: 'm1', min: 10, title: 'Les horaires et les coûts',
    intro: 'Le même graphique n’a pas la même valeur à 9 h et à minuit. Et chaque trade se paie, même gagnant.',
    blocks: [
      H('Les trois sessions'),
      P('Le forex tourne 24 h sur 24, 5 jours sur 7. Mais les mouvements propres et les coûts faibles se concentrent quand Londres et New York travaillent.'),
      TAB(['Événement', 'Maroc, hiver', 'Maroc, été', 'France'], [['Ouverture de Londres', '08:00', '07:00', '09:00'], ['Grandes annonces US', '13:30', '12:30', '14:30'], ['Ouverture de la bourse US', '14:30', '13:30', '15:30'], ['Décision de la Fed', '19:00', '18:00', '20:00'], ['Remise à zéro de la limite du jour FTMO', '23:00', '22:00', '00:00']]),
      P('« Hiver » et « été » suivent l’heure des États-Unis et de l’Europe. Entre leurs changements d’heure (fin mars, fin octobre), il y a une à deux semaines de décalage : vérifie.'),
      KEY('Depuis le 20 septembre 2026, le Maroc est à l’heure GMT toute l’année, même pendant le Ramadan. Beaucoup de tableaux en ligne disent encore GMT+1 : ils sont faux.'),
      ASK('Tu peux trader 2 heures par jour. Quelle fenêtre choisir pour EURUSD, depuis le Maroc, en hiver ?', ['00:00 à 02:00', '08:00 à 10:00 ou 13:30 à 15:30', '21:00 à 23:00'], 1, 'Matinée de Londres, ou début de New York quand les deux places sont ouvertes. Autour de 22:00, le spread est au plus haut.'),
      H('Ce que coûte un trade'),
      UL('<b>Spread</b> : payé à chaque entrée.', '<b>Commission</b> : par exemple 5 $ par lot aller-retour sur le forex chez FTMO.', '<b>Slippage</b> : le prix obtenu un peu plus mauvais que prévu.', '<b>Swap</b> : pour une position gardée la nuit, compté trois fois dans la nuit de mercredi à jeudi sur le forex.'),
      EX('<p>Stop de 10 pips, coût total de 1 pip : tu paies <b>10 % de ton risque</b> à chaque trade. Avec un objectif à 1R, il faut maintenant 55 % de réussite au lieu de 50 %.</p>'),
      P('Conséquence : plus ton stop est serré, plus les coûts pèsent. Avec un stop de 5 pips, le même pip coûte 20 % du risque.'),
      WARN('Certaines prop firms vendent une option « swap-free » (sans swap), parfois plus chère. FundedNext ajoute 10 % au prix. Pour la question religieuse, demande à une personne compétente : cette plateforme n’est pas qualifiée.'),
    ],
    darija: 'من <b>20 شتنبر 2026</b> المغرب ولا فـ <b>GMT العام كامل</b>، حتى فـ رمضان. بزاف ديال الجداول فـ الأنترنت باقي غالطين. أحسن الأوقات: <b>صباح لندن</b> (8:00 فـ الشتا، 7:00 فـ الصيف) و <b>البداية ديال نيويورك</b> (13:30 فـ الشتا، 12:30 فـ الصيف). وكل trade فيه مصاريف: spread و commission. إلا كان الـ stop صغير بزاف، المصاريف كياكلو ليك الربح.',
    quiz: [
      q('Depuis septembre 2026, à quelle heure est le Maroc par rapport à GMT ?', ['GMT+1 sauf pendant le Ramadan', 'GMT toute l’année', 'GMT+1 en été, GMT en hiver'], 1, 'Le décret 2.26.530 a mis fin au GMT+1.'),
      q('En hiver, une annonce américaine sort à 8 h 30 à New York. Quelle heure au Maroc ?', ['12:30', '13:30', '14:30'], 1, '8 h 30 à New York = 13:30 GMT en hiver, et 12:30 en été.'),
      q('Coût total 1 pip, stop de 5 pips. Quelle part de ton risque part en frais ?', ['5 %', '10 %', '20 %'], 2, '1 ÷ 5 = 20 %. Les stops très serrés coûtent cher.'),
      q('Avec des frais de 0,10R et un objectif à 1R, quel taux de réussite minimum ?', ['50 %', '55 %', '60 %'], 1, '(1 + 0,10) ÷ (1 + 1) = 55 %.'),
      q('Quand le swap forex est-il compté trois fois ?', ['Dans la nuit de vendredi', 'Dans la nuit de mercredi à jeudi', 'Le dimanche'], 1, 'Pour couvrir le week-end.'),
    ],
    cards: [['Heure du Maroc depuis le 20 septembre 2026 ?', 'GMT (UTC+0) toute l’année, sans changement pendant le Ramadan.'], ['Meilleures fenêtres depuis le Maroc en hiver ?', '08:00 à 11:00 (Londres) et 13:30 à 16:00 (Londres et New York ensemble). Une heure plus tôt en été.'], ['Les quatre coûts d’un trade ?', 'Spread, commission, slippage, swap.'], ['Pourquoi un stop très serré coûte cher ?', 'Le coût est fixe en pips : 1 pip sur un stop de 5 pips, c’est 20 % du risque.']],
    sources: [['Hespress : retour du Maroc à l’heure GMT', 'https://fr.hespress.com/480202-maroc-le-retour-a-lheure-gmt-officiellement-acte-a-partir-du-20-septembre.html'], ['FTMO Academy : horaires des sessions', 'https://academy.ftmo.com/lesson/forex-trading-hours-and-sessions/'], ['FTMO : commissions', 'https://ftmo.com/en/blog/trading-updates/trading-update-25-sep-2025/'], ['FTMO : le swap', 'https://ftmo.com/en/blog/what-is-a-swap-and-for-whom-is-it-important/'], ['FundedNext : option sans swap', 'https://help.fundednext.com/en/articles/8592191-how-does-the-add-on-feature-work-with-the-fundednext-new-challenge-purchase']],
  });

  CC.lesson({
    id: 'b6', module: 'm1', min: 9, title: 'Lire une bougie, choisir une unité de temps',
    intro: 'Une bougie résume un combat : où il a commencé, où il a fini, et jusqu’où chaque camp est allé.',
    blocks: [
      CHART(() => F.candles(), 'À gauche, bougie haussière : elle clôture au-dessus de son ouverture. À droite, bougie baissière. Le rectangle est le corps, les traits sont les mèches.'),
      UL('<b>Ouverture et clôture</b> : les deux bouts du corps.', '<b>Mèches</b> : les prix touchés, puis refusés.', '<b>Corps grand</b> : un camp a dominé. <b>Petit corps, longues mèches</b> : hésitation.'),
      ASK('Une bougie a une très longue mèche en bas et un petit corps en haut. Que s’est-il passé ?', ['Les vendeurs ont gagné du début à la fin', 'Les vendeurs ont poussé, puis les acheteurs ont tout repris', 'Il n’y a pas eu d’échange'], 1, 'La mèche montre un prix atteint puis rejeté.'),
      KEY('La clôture compte plus que la mèche. Tant que la bougie n’est pas fermée, elle peut tout changer.'),
      H('Les unités de temps'),
      P('Une bougie H1 résume une heure, une M15 résume 15 minutes. Quatre bougies M15 forment une bougie H1 : c’est le <b>même marché</b>, vu de plus ou moins loin.'),
      TAB(['Unité', 'Usage pour toi'], [['H4 / H1', 'Le contexte : dans quel sens va le marché ?'], ['M15', 'Le déclencheur : où j’entre, où est mon stop ?'], ['M1', 'À éviter au début : trop de bruit, frais trop lourds']]),
      WARN('Apprendre 40 noms de bougies est une perte de temps. Une bougie n’a de sens qu’à un endroit important du graphique. La même mèche au milieu de nulle part ne vaut rien.'),
      GO('#/exercices/bougies', 'S’entraîner : reconnaître les bougies'),
    ],
    darija: 'الشمعة كتعاود ليك القصة: منين بدا الثمن، فين سالا، وفين وصل كل واحد. <b>الجسم</b> كبير = واحد من الجوج غلب. <b>الفتيلة</b> طويلة = الثمن مشا تماك ورجعوه. أهم حاجة هي <b>الإغلاق</b>: تسنا الشمعة تسد. وخدم بـ <b>H1</b> باش تشوف الاتجاه، و <b>M15</b> باش تدخل. بعد من M1 فـ البداية.',
    quiz: [
      q('Que montre le corps d’une bougie ?', ['Le volume', 'La distance entre l’ouverture et la clôture', 'Le plus haut et le plus bas'], 1, 'Les extrêmes sont montrés par les mèches.'),
      q('Longue mèche haute, petit corps en bas. Lecture ?', ['Rejet des prix hauts', 'Achat fort', 'Marché fermé'], 0, 'Les acheteurs ont poussé, les vendeurs ont tout repris.'),
      q('Il reste 10 minutes avant la clôture de la bougie M15. Elle semble parfaite. Tu :', ['Entres maintenant', 'Attends la clôture', 'Doubles la taille'], 1, 'Une bougie non fermée peut changer complètement.'),
      q('Combien de bougies M15 dans une bougie H1 ?', ['2', '4', '15'], 1, '60 ÷ 15 = 4.'),
      q('Un marteau apparaît au milieu d’un range, loin de tout niveau. Tu :', ['Achètes', 'L’ignores', 'Vends'], 1, 'Une bougie sans contexte n’est pas un signal.'),
    ],
    cards: [['Les quatre prix d’une bougie ?', 'Ouverture, plus haut, plus bas, clôture (OHLC).'], ['Que signifie une longue mèche ?', 'Un prix atteint puis refusé.'], ['Pourquoi attendre la clôture ?', 'Avant la clôture, la bougie peut encore s’inverser.']],
    sources: [['ABC Bourse : les chandeliers', 'https://www.abcbourse.com/apprendre/11_lecon6.html'], ['EarnForex (arabe) : les chandeliers de base', 'https://www.earnforex.com/ar/كورس-فوركس/نماذج-الشموع-اليابانية-الأساسية/']],
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
