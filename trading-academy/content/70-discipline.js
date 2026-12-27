(function (g) {
  const CC = g.CC, { P, H, UL, OL, KEY, WARN, EX, TAB, CHART, ASK, TOOL, GO, q } = CC.dsl;

  CC.lesson({
    id: 'p1', module: 'm6', min: 9, title: 'Les pièges de ton cerveau',
    intro: 'Tu feras ces erreurs. Pas parce que tu es faible : même des professionnels les font, et on l’a mesuré.',
    blocks: [
      ASK('10 000 comptes ont été étudiés. Les gens vendent-ils plus vite leurs positions gagnantes ou perdantes ?', ['Les perdantes, pour couper', 'Les gagnantes, et ils gardent les perdantes', 'Pareil'], 1, 'Ils ont encaissé 14,8 % de leurs gains possibles, mais seulement 9,8 % de leurs pertes. Garder une perte évite d’admettre qu’on a eu tort.'),
      H('Les quatre pièges'),
      TAB(['Piège', 'Ce que tu te dis', 'Le blocage'], [['<b>Garder les pertes</b>', '« Ça va revenir »', 'Stop posé à l’entrée, jamais éloigné'], ['<b>Trop trader</b>', '« Il y a sûrement quelque chose à prendre »', '3 trades par jour au maximum'], ['<b>Se refaire</b>', '« Encore un et j’arrête »', 'Après 2 pertes, journée terminée'], ['<b>FOMO</b>', '« Ça part sans moi »', 'Entrée seulement après la clôture et la liste cochée']]),
      P('Trop trader coûte cher : dans une étude sur 66 465 ménages américains, les plus actifs ont gagné 11,4 % par an, contre 17,9 % pour le marché.'),
      P('Et la perte change ton comportement : des traders professionnels de Chicago prenaient plus souvent un risque élevé l’après-midi quand leur matinée était perdante.'),
      KEY('Un rappel ne suffit pas. En laboratoire, les ordres automatiques ont réduit l’erreur, les simples rappels non. C’est pour ça que le simulateur te bloque après 2 pertes.'),
      H('L’erreur du joueur'),
      P('Après 5 pertes, tu sens que « le gain doit arriver ». Non. Si les trades sont indépendants, le suivant a exactement les mêmes chances que le premier.'),
      WARN('Le sommeil et le stress comptent. Une nuit blanche pousse vers la recherche de gains risqués. Nuit de moins de 6 heures, dispute, fièvre : ce jour-là, tu ne trades pas.'),
    ],
    darija: 'الدماغ ديالك كيدير نفس الأخطاء ديال كلشي: كيبيع الرابحة بزربة و <b>كيخلي الخاسرة</b>، كيتريدي بزاف، كيبغي « <b>يرجع فلوسو</b> »، وكيخاف يفوتو الموفمون (<b>FOMO</b>). النصيحة بوحدها ما كتكفيش، خاصك <b>بلوكاج</b>: الـ stop من الأول، 3 trades فـ النهار، وجوج خسارات = سالا النهار. وإلا ما نعستيش مزيان، ما تتريديش.',
    quiz: [
      q('Quel comportement a été mesuré sur 10 000 comptes ?', ['On coupe les pertes trop vite', 'On vend les gagnants plus volontiers que les perdants', 'On ne vend jamais'], 1, 'On appelle ça l’effet de disposition.'),
      q('Qu’est-ce qui réduit vraiment ce biais dans les expériences ?', ['Se rappeler d’être discipliné', 'Des ordres automatiques posés d’avance', 'L’expérience seule'], 1, 'Les rappels n’ont pas suffi.'),
      q('Tu viens de perdre 5 fois de suite avec un setup à 45 %. Chance de gagner le prochain ?', ['Presque 100 %', 'Toujours environ 45 %', '0 %'], 1, 'Le hasard n’a pas de mémoire.'),
      q('« Ça part sans moi ! » Quel piège ?', ['FOMO', 'Effet de disposition', 'Slippage'], 0, 'La réponse : pas de clôture, pas de liste cochée, pas de trade.'),
      q('Tu as dormi 4 heures. Le plan :', ['Trader plus petit', 'Ne pas trader aujourd’hui', 'Boire un café et trader normalement'], 1, 'Un jour sans trade est un jour réussi si c’était la bonne décision.'),
    ],
    cards: [['Les quatre pièges principaux ?', 'Garder les pertes, trop trader, vouloir se refaire, FOMO.'], ['Pourquoi des blocages plutôt que des rappels ?', 'En expérience, les ordres automatiques réduisent l’erreur, les rappels non.'], ['Après 5 pertes, le gain « doit » arriver ?', 'Non : c’est l’erreur du joueur. Les chances ne changent pas.']],
    sources: [['Odean, 1998 : vendre les gagnants, garder les perdants', 'https://faculty.haas.berkeley.edu/odean/papers%20current%20versions/areinvestorsreluctant.pdf'], ['Barber et Odean, 2000 : trop trader coûte cher', 'https://faculty.haas.berkeley.edu/odean/Papers%20current%20versions/Individual_Investor_Performance_Final.pdf'], ['Coval et Shumway : traders de Chicago', 'https://typeset.io/pdf/do-behavioral-biases-affect-prices-42pcrh1of7.pdf'], ['IG Academy (français) : psychologie', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/psychologie-de-trading']],
  });

  CC.lesson({
    id: 'p2', module: 'm6', min: 8, title: 'La routine et la liste à cocher',
    intro: 'Une bonne session se décide avant et après, pas pendant.',
    blocks: [
      H('Avant (10 minutes)'),
      OL('Calendrier : quelles annonces rouges, à quelle heure ?', 'H1 : quelle structure ? Je trace 3 niveaux au maximum.', 'Combien puis-je perdre aujourd’hui ? J’écris le chiffre.', 'Suis-je en état ? Sommeil, calme, pas pressé.'),
      H('Pendant : sept questions, sept oui'),
      OL('Mon setup est dans mon plan ?', 'Bonne session, bon horaire ?', 'Pas d’annonce dans les 15 minutes ?', 'Stop placé là où j’ai tort ?', 'Taille calculée, arrondie vers le bas ?', 'Il me reste assez de marge avant ma limite du jour ?', 'Je suis calme ?'),
      KEY('Un seul « non » = pas de trade. Il n’y a pas de « 6 sur 7 ».'),
      ASK('Six « oui », et une annonce NFP dans 8 minutes. Le setup est magnifique. Tu :', ['Entres avec une demi-taille', 'Passes', 'Entres sans stop pour éviter le slippage'], 1, 'Une liste n’a de valeur que si elle peut dire non.'),
      H('Après (10 minutes)'),
      OL('Capture d’écran, résultat en R, règle suivie ou non.', 'Une phrase : qu’est-ce que je referais pareil ?', 'Je ferme la plateforme. Vraiment.'),
      P('Les listes de contrôle ont fait baisser les complications en chirurgie dans une étude sur huit hôpitaux, mais pas quand on les a imposées partout sans adhésion. La liste marche si tu la lis vraiment, pas si tu la coches par réflexe.'),
      WARN('Regarder un trade ouvert chaque minute ne l’aide pas. Ton stop et ton objectif sont posés : va marcher.'),
    ],
    darija: '<b>قبل</b>: شوف الأخبار، شوف H1، كتب شحال تقدر تخسر اليوم، وسول راسك واش هاني. <b>وقت الـ trade</b>: 7 أسئلة، خاصهم كاملين « <b>إيه</b> ». إلا كاين غير « لا » وحدة، ما كاينش trade. <b>من بعد</b>: سجل، كتب جملة وحدة، و <b>سد البيسي</b>. وما تبقاش تشوف فـ الـ trade كل دقيقة.',
    quiz: [
      q('Tu as 6 « oui » sur 7. Décision ?', ['Trade à taille réduite', 'Pas de trade', 'Trade normal'], 1, 'La liste doit pouvoir dire non.'),
      q('Quand calcules-tu ta perte maximale du jour ?', ['Avant la session', 'Après la première perte', 'Le soir'], 0, 'À froid, avec le chiffre écrit devant toi.'),
      q('Ton trade est ouvert, stop et objectif posés. Le mieux :', ['Surveiller chaque bougie M1', 'T’éloigner de l’écran', 'Rapprocher l’objectif pour être sûr'], 1, 'Regarder pousse à intervenir.'),
      q('Après la session, que notes-tu en priorité ?', ['Seulement les gains', 'Le résultat en R et si la règle a été suivie', 'La météo'], 1, 'C’est la base de ta revue de la semaine.'),
    ],
    cards: [['Les sept questions avant un trade ?', 'Setup dans le plan, bon horaire, pas d’annonce, stop où j’ai tort, taille calculée, marge du jour suffisante, calme.'], ['6 « oui » sur 7 ?', 'Pas de trade.']],
    sources: [['Haynes, 2009 : liste de contrôle en chirurgie', 'https://pubmed.ncbi.nlm.nih.gov/19144931/'], ['Urbach, 2014 : pas d’effet quand elle est imposée', 'https://pubmed.ncbi.nlm.nih.gov/24620866/']],
  });

  CC.lesson({
    id: 'p3', module: 'm6', min: 8, title: 'Le journal, et savoir s’arrêter',
    intro: 'Ton journal répond à la seule question utile : est-ce ma stratégie qui perd, ou est-ce moi qui ne la suis pas ?',
    blocks: [
      H('Quoi noter'),
      P('Date, marché, setup, sens, résultat en R, règles suivies ou non, émotion, une phrase. Trente secondes par trade. Note l’essentiel <b>avant</b> de regarder le résultat du mois.'),
      ASK('Ton journal dit : trades « règles suivies », +0,22R en moyenne. Trades « règles cassées », −0,60R. Que faire ?', ['Changer de setup', 'Garder le setup et supprimer les trades hors règles', 'Augmenter la taille'], 1, 'Le setup va bien. C’est la discipline qui coûte. Beaucoup de gens changent de stratégie alors que le problème est là.'),
      H('La revue du dimanche (20 minutes)'),
      OL('Combien de trades hors règles, et combien ils ont coûté en R ?', 'Quel est mon meilleur trade <b>par la qualité d’exécution</b>, même perdant ?', 'Quelle erreur s’est répétée ?', '<b>Une seule</b> chose à changer la semaine prochaine.'),
      KEY('Une correction par semaine. Pas cinq.'),
      H('Quand ce n’est plus du trading'),
      P('Arrête au moins 30 jours et parles-en à quelqu’un si un seul de ces points est vrai :'),
      UL('J’emprunte, ou j’utilise l’argent du loyer ou de la famille.', 'Je rachète un challenge le jour même d’un échec.', 'Je cache mes pertes à mes proches.', 'Je trade pour ne plus penser à mes problèmes.', 'Je n’arrive pas à m’arrêter une semaine.'),
      P('Dans une enquête espagnole sur 1 429 adultes, un groupe de personnes mêlant jeux et trading comptait près d’un quart de joueurs à problème. Le site <a href="https://gamblingtherapy.org/" target="_blank" rel="noreferrer">Gambling Therapy</a> propose une aide gratuite en ligne.'),
    ],
    darija: 'الـ journal كيجاوبك: واش <b>الاستراتيجية خايبة</b>، ولا <b>أنا اللي ما كنتبعهاش</b>؟ كل trade: 30 ثانية ديال الكتابة. ونهار الحد، 20 دقيقة: شحال من مرة خرقت القواعد؟ وشنو <b>حاجة وحدة</b> نبدل؟ ورد البال: إلا كتسلف، ولا كتشري challenge نهار اللي خسرتي، ولا كتخبي الخسارة على عائلتك، <b>وقف 30 يوم وهضر مع شي واحد</b>.',
    quiz: [
      q('Tes trades « règles suivies » gagnent, tes trades « règles cassées » perdent. Le problème est :', ['Le setup', 'La discipline', 'Le courtier'], 1, 'Changer de stratégie ne réglerait rien.'),
      q('Combien de corrections par semaine ?', ['Une', 'Cinq', 'Toutes en même temps'], 0, 'Sinon tu ne sais pas laquelle a eu un effet.'),
      q('Quel est ton « meilleur trade » de la semaine ?', ['Celui qui a le plus rapporté', 'Celui qui a le mieux suivi le plan', 'Le plus rapide'], 1, 'Tu contrôles l’exécution, pas le résultat.'),
      q('Tu viens d’échouer et tu as déjà ouvert la page pour racheter. C’est :', ['De la motivation', 'Un signal d’arrêt : pause de 30 jours', 'Une bonne affaire s’il y a une promo'], 1, 'Le rachat immédiat fait partie des signes de jeu problématique.'),
    ],
    cards: [['À quelle question répond le journal ?', 'Est-ce la stratégie qui perd, ou moi qui ne la suis pas ?'], ['Combien de choses corriger par semaine ?', 'Une seule.'], ['Signes qu’il faut arrêter 30 jours ?', 'Emprunter, racheter le jour même, cacher ses pertes, trader pour fuir, ne pas pouvoir s’arrêter.']],
    sources: [['EarnForex (arabe) : le journal', 'https://www.earnforex.com/ar/كورس-فوركس/سجل-التداول/'], ['Coloma-Carmona et coll., 2025 : trading et jeu', 'https://zaguan.unizar.es/record/160949?ln=en'], ['Gambling Therapy', 'https://gamblingtherapy.org/']],
  });

  CC.lesson({
    id: 'c1', module: 'm7', min: 9, title: 'Plan de jeu pour le challenge',
    intro: 'Le challenge n’est pas un moment spécial. C’est ta démo, avec un compteur à côté.',
    blocks: [
      ASK('Tu commences ton challenge. Qu’est-ce qui change par rapport à ta démo ?', ['Je risque plus, pour finir vite', 'Rien : même setup, même taille, mêmes horaires', 'Je change de marché'], 1, 'Tout changement remet ton backtest à zéro. Il n’y a pas de limite de temps chez la plupart des entreprises.'),
      H('Le rythme'),
      EX('<p>Risque 0,5 %, espérance +0,20R, 1 à 2 trades par jour. Un objectif de 10 % représente 20R, donc environ <b>100 trades</b>, soit 10 à 15 semaines.</p><p>C’est long. C’est normal. Ceux qui veulent finir en 5 jours prennent le risque qui tue le compte.</p>'),
      H('Les ajustements permis'),
      TAB(['Situation', 'Ce que tu fais'], [['Début du challenge', '0,25 % par trade pendant les 10 premiers trades'], ['Tu es à −4 %', 'Risque divisé par deux, jusqu’au retour à −2 %'], ['Tu es à −6 %', 'Pause d’une semaine, revue du journal'], ['Il reste 1 % avant l’objectif', 'Même taille. On ne force pas la fin.'], ['Objectif atteint, jours minimum manquants', 'La plus petite taille possible, juste pour valider le jour']]),
      H('Les cinq erreurs du premier challenge'),
      OL('Augmenter la taille parce que « c’est de la démo ».', 'Trader un jour sans setup pour « valider un jour ».', 'Oublier l’heure de remise à zéro.', 'Garder une position pendant le NFP.', 'Regarder le compteur au lieu du graphique.'),
      KEY('Ton objectif de la journée : zéro règle cassée. Le pourcentage est une conséquence.'),
    ],
    darija: 'الـ challenge <b>بحال الـ démo بالضبط</b>: نفس الـ setup، نفس الحجم، نفس الوقت. باش تربح 10 % بـ 0,5 % ريسك، خاصك تقريبا <b>100 trade</b>، يعني 10 حتى 15 سيمانة. ما كاينش الزربة. إلا وصلتي لـ <b>−4 %</b>، نقص الريسك للنص. إلا وصلتي لـ <b>−6 %</b>, وقف سيمانة. والهدف ديال كل نهار: <b>حتى قاعدة ما تخرقها</b>.',
    quiz: [
      q('Risque 0,5 %, espérance +0,20R. Combien de trades en moyenne pour faire +10 % ?', ['20', '50', '100'], 2, '10 % ÷ 0,5 % = 20R. 20 ÷ 0,20 = 100 trades.'),
      q('Tu es à −4 % sur le challenge. Tu :', ['Doubles pour revenir vite', 'Divises le risque par deux', 'Rachètes un autre challenge en parallèle'], 1, 'On protège la marge qui reste.'),
      q('Tu es à +9,2 % sur un objectif de 10 %. Le prochain trade :', ['Taille doublée pour finir', 'Taille habituelle', 'Aucun trade avant un mois'], 1, 'Une grosse perte à la fin est un grand classique.'),
      q('Objectif atteint, mais il manque un jour de trading. Tu :', ['Prends une position normale', 'Prends la plus petite taille possible pour valider le jour', 'Attends sans rien faire'], 1, 'Chez FTMO, un jour compte si une position a été ouverte ce jour-là.'),
    ],
    cards: [['Combien de trades pour +10 % à 0,5 % de risque et +0,20R ?', 'Environ 100.'], ['Que faire à −4 % ? à −6 % ?', '−4 % : risque divisé par deux. −6 % : une semaine de pause et revue du journal.'], ['Objectif quotidien pendant un challenge ?', 'Zéro règle cassée.']],
    sources: [['FTMO : objectifs et jours minimum', 'https://ftmo.com/en/trading-objectives/']],
  });

  CC.lesson({
    id: 'c2', module: 'm7', min: 7, title: 'Acheter ou attendre : la décision',
    intro: 'Le jour où tu auras envie de payer, tu ne seras pas objectif. Alors on décide des critères maintenant.',
    blocks: [
      H('Feu vert si TOUT est vrai'),
      UL('100 trades de backtest, mêmes règles, espérance d’au moins +0,15R après frais.', '60 trades en démo, en temps réel, sur 30 jours différents, espérance positive.', 'Au moins 90 % des trades en démo suivent les règles.', '2 challenges blancs réussis de suite (essai gratuit FTMO ou équivalent).', 'Le prix du challenge peut être perdu en entier sans conséquence.', 'Les règles officielles ont été relues cette semaine.'),
      ASK('Tout est vert, sauf la démo : 25 trades au lieu de 60, mais avec de superbes résultats. Décision ?', ['Acheter, les résultats sont superbes', 'Attendre les 60 trades', 'Acheter un petit compte'], 1, 'De superbes résultats sur 25 trades, c’est exactement ce que le hasard produit souvent.'),
      H('D’où viennent ces seuils ?'),
      P('Ils sont un compromis de cette plateforme. Pour une vraie certitude statistique, il faudrait plutôt 200 trades ou plus. Avec 160, il reste du doute. Mais ta perte est limitée au prix du challenge, et attendre un an a aussi un coût.'),
      P('Si tu veux être plus strict, va jusqu’à 100 trades en démo : c’est la version prudente.'),
      H('Essai gratuit'),
      P('FTMO propose un essai gratuit de 14 jours, renouvelable sans limite, un seul à la fois. Mêmes limites de perte que le vrai, avec un objectif de 5 % et 2 jours minimum. C’est la meilleure répétition disponible.'),
      KEY('Réussir deux essais blancs de suite : un trader sans avantage y arrive rarement. Un seul essai réussi ne prouve rien.'),
      GO('#/pret', 'Où j’en suis : la page « Suis-je prêt ? »'),
    ],
    darija: 'ما تشري challenge حتى يكون <b>كلشي أخضر</b>: 100 trade ديال backtest رابحين، 60 trade فـ الـ démo على 30 يوم، 90 % فيهم تبعتي القواعد، و <b>جوج challenges بيض</b> دزتيهم ورا بعضياتهم فـ الـ essai gratuit ديال FTMO. إلا ناقصة غير حاجة وحدة، <b>تسنا</b>. نتيجة زوينة فـ 25 trade ما كتعني والو.',
    quiz: [
      q('Combien de challenges blancs réussis de suite avant de payer ?', ['Zéro', 'Un', 'Deux'], 2, 'Un seul peut venir de la chance.'),
      q('Tu as 95 % des critères. Une promo de −30 % finit ce soir. Tu :', ['Achètes, c’est presque pareil', 'Attends : il y aura d’autres promos', 'Achètes deux comptes'], 1, 'L’urgence est un outil de vente.'),
      q('Essai gratuit FTMO : que sait-on ?', ['14 jours, renouvelable, objectif 5 %', '30 jours, une seule fois', 'Il donne un compte financé'], 0, 'Il sert à répéter, pas à être financé.'),
      q('Pourquoi 60 trades de démo sur 30 jours, et pas en 4 jours ?', ['Pour voir plusieurs situations de marché et ta discipline dans la durée', 'Pour payer moins de frais', 'C’est une règle de FTMO'], 0, 'Une bonne semaine peut venir d’un seul type de marché.'),
    ],
    cards: [['Les critères du feu vert ?', '100 trades de backtest (au moins +0,15R), 60 trades en démo sur 30 jours, 90 % de règles suivies, 2 challenges blancs de suite, argent que tu peux perdre.'], ['Essai gratuit FTMO ?', '14 jours, renouvelable sans limite, un à la fois, objectif 5 %, mêmes limites de perte.']],
    sources: [['FTMO : essai gratuit', 'https://ftmo.com/en/ftmo-free-trial/']],
  });

  CC.lesson({
    id: 'c3', module: 'm7', min: 10, title: 'Après la réussite : retraits, loi et impôts',
    intro: 'Le compte financé est plus fragile que le challenge. Et l’argent reçu doit être en règle dans ton pays.',
    blocks: [
      WARN('Cette leçon résume des textes publics lus en décembre 2026. Ce n’est pas un conseil juridique ou fiscal. Avant ton premier retrait, vois un professionnel et demande une réponse écrite à l’administration.'),
      H('Les 30 premiers jours sur compte financé'),
      UL('Risque divisé par deux : 0,25 %.', 'Relis les règles <b>financées</b> : annonces, week-end, risque maximal.', 'Demande ton premier retrait dès que possible, même petit. Chez FTMO, à partir du 14e jour après le premier trade. Le prix du challenge en 2 phases est remboursé avec ce retrait.', 'Vérifie ce que devient ta limite de perte après un retrait : chez certaines entreprises, il réduit ta marge.'),
      H('Si tu résides au Maroc'),
      P('Aucun texte officiel trouvé ne parle des prop firms ni du forex pour particuliers. Voici ce que disent les règles de change 2026 :'),
      UL('Paiement en ligne à l’étranger par carte : <b>20 000 DH par an</b>.', 'Service rendu à un client étranger : l’argent doit revenir au Maroc <b>dans les 90 jours</b>.', 'Une personne hors registre du commerce peut garder jusqu’à <b>70 %</b> de ces revenus sur un compte en devises.', 'Tout avoir à l’étranger demande une autorisation ou une déclaration. <b>Alimenter ton propre compte chez un courtier étranger est donc la partie la plus risquée</b>, à ne pas confondre avec un challenge.', 'Retraits en <b>crypto</b> : à éviter. L’Office des Changes considère ces opérations comme une infraction.'),
      P('Lecture de cette plateforme, non confirmée par l’administration : payer un challenge par carte et recevoir un virement bancaire est la voie la plus défendable. Garde contrat, factures et preuves de retrait.'),
      P('Côté impôts, le statut d’auto-entrepreneur prévoit 1 % sur les services jusqu’à 200 000 DH par an, mais rien ne confirme qu’il couvre cette activité.'),
      H('Si tu résides en France'),
      P('Les paiements sont souvent déclarés en BNC, par exemple en micro-entreprise (plafond de 83 600 € en 2026). Aucune prise de position officielle trouvée : demande un rescrit fiscal, c’est gratuit et écrit.'),
      ASK('Ta prop firm propose un paiement en crypto ou par virement. Tu résides au Maroc. Le plus prudent ?', ['Crypto, plus rapide', 'Virement vers ton compte bancaire, avec les justificatifs', 'Laisser l’argent sur la plateforme'], 1, 'Le virement laisse une trace claire et respecte l’obligation de rapatrier.'),
      KEY('Ne quitte pas ton travail pour un compte financé. Paiement médian déclaré par FundedNext en février 2026 : 567 $.'),
    ],
    darija: 'ملي تدوز: نقص الريسك للنص، وطلب <b>أول payout</b> فـ أقرب وقت. فـ المغرب: ما كاين حتى قانون كيهضر على prop firms بالسمية. اللي معروف: <b>20 000 درهم فـ العام</b> للأداء فـ الأنترنت، والفلوس اللي جاية من برا خاصها تدخل <b>فـ 90 يوم</b>. بعد من <b>الكريبتو</b>، ودير virement لـ البنك واحتافظ بالوراق. وقبل أول payout، <b>سول مكتب الصرف وشي محاسب</b>. هادشي ماشي استشارة قانونية.',
    quiz: [
      q('Quel risque par trade au début d’un compte financé ?', ['Le double du challenge', 'La moitié du challenge', 'Le même qu’en démo, sans réfléchir'], 1, 'Priorité : arriver au premier retrait.'),
      q('Au Maroc, quelle est la dotation e-commerce annuelle en 2026 ?', ['5 000 DH', '20 000 DH', '100 000 DH'], 1, 'Elle est passée de 15 000 à 20 000 DH.'),
      q('Dans quel délai un revenu de service étranger doit-il être rapatrié au Maroc ?', ['90 jours', '1 an', 'Aucun délai'], 0, 'Article 97 de l’instruction générale 2026.'),
      q('Que faire avant ton premier retrait ?', ['Rien, c’est automatique', 'Demander un avis professionnel et une réponse écrite', 'Ouvrir un compte crypto'], 1, 'Aucune position officielle publiée ne couvre clairement les prop firms.'),
      q('Paiement médian déclaré par FundedNext en février 2026 ?', ['567 $', '5 670 $', '15 000 $'], 0, 'La moyenne est plus haute, tirée par quelques gros paiements.'),
    ],
    cards: [['Premier mois sur compte financé ?', 'Risque divisé par deux, règles financées relues, premier retrait dès que possible.'], ['Maroc : délai pour rapatrier un revenu de service étranger ?', '90 jours.'], ['Maroc : pourquoi éviter les retraits en crypto ?', 'L’Office des Changes les considère comme une infraction aux règles de change.'], ['Premier retrait FTMO ?', 'À partir du 14e jour après le premier trade.']],
    sources: [['Office des Changes : instruction générale 2026 (PDF)', 'https://www.oc.gov.ma/sites/default/files/reglementation/pdf/2026-01/IGOC%202026_0.pdf'], ['Office des Changes : questions fréquentes', 'https://www.oc.gov.ma/fr/faq'], ['Office des Changes : monnaies virtuelles', 'https://www.oc.gov.ma/ar/node/302'], ['FTMO : retirer ses gains', 'https://ftmo.com/en/faq/how-do-i-withdraw-my-profits/'], ['Service-Public : micro-BNC', 'https://entreprendre.service-public.gouv.fr/vosdroits/F23267?lang=en'], ['Le Matin : auto-entrepreneur en 2026', 'https://lematin.ma/economie/auto-entrepreneur-ce-que-prevoit-le-regime-fiscal-en-2026/361537']],
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
