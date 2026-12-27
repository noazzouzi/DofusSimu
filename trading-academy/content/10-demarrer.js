(function (g) {
  const CC = g.CC, { P, H, UL, OL, KEY, WARN, EX, TAB, CHART, ASK, TOOL, GO, q } = CC.dsl;

  CC.lesson({
    id: 'd1', module: 'm0', min: 8, title: 'Apprendre vite et bien : la méthode',
    intro: 'Relire donne l’impression de savoir. Se tester fait vraiment apprendre. Toute la plateforme est construite là-dessus.',
    blocks: [
      ASK('Deux groupes étudient le même texte. L’un le relit, l’autre essaie de s’en souvenir sans regarder. Une semaine plus tard, qui se rappelle le mieux ?', ['Ceux qui ont relu', 'Ceux qui se sont testés', 'Pareil'], 1, 'Dans une étude célèbre, ceux qui se sont testés ont retenu 61 % après une semaine, contre 40 % pour ceux qui ont relu. Et ce sont les relecteurs qui étaient les plus sûrs d’eux.'),
      H('Les quatre règles'),
      OL('<b>Se tester.</b> Chaque leçon finit par un quiz. Réponds sans remonter dans le texte, même si c’est inconfortable.', '<b>Espacer.</b> Les cartes reviennent après 1 jour, 3 jours, une semaine, puis plus tard. Dix minutes par jour valent mieux que deux heures le dimanche.', '<b>Mélanger.</b> Quand les exercices sont dans le désordre, c’est plus dur et on apprend mieux à distinguer les situations.', '<b>Pratiquer avec correction.</b> Passer des heures devant un écran n’est pas de la pratique. Faire, voir l’erreur, corriger : ça, c’est de la pratique.'),
      KEY('Vite, ça veut dire : zéro minute perdue. Ça ne veut pas dire sauter les étapes.'),
      H('Ce que cette plateforme peut faire, et ne peut pas faire'),
      P('Elle peut te faire apprendre les bases, le risque et les règles beaucoup plus vite que des vidéos au hasard. Elle peut aussi t’empêcher de payer un challenge trop tôt.'),
      P('Elle ne peut pas te promettre de gagner. Ces techniques d’apprentissage sont prouvées pour la mémoire et la reconnaissance. Personne n’a prouvé qu’elles rendent un trader rentable. C’est pour ça que le plan mesure tes résultats au lieu de les supposer.'),
      H('Ta séance type'),
      OL('10 minutes de cartes à réviser.', 'Une ou deux leçons avec leur quiz.', '10 à 15 minutes d’exercices ou de simulateur.', 'Une phrase sur ce que tu as compris aujourd’hui, avec tes mots.'),
    ],
    darija: 'باش تتعلم دغيا ومزيان: <b>ماتبقاش تعاود تقرا</b>، سول راسك. الكويز والكارطات هما اللي كيخليو المعلومة تبقى. دير <b>10 دقايق</b> ديال المراجعة كل نهار، ومن بعد درس ولا جوج، ومن بعد التمارين. والمنصة كتعاونك تتعلم، ولكن ما كاين حتى واحد يقدر يضمن ليك الربح.',
    quiz: [
      q('Tu viens de finir une leçon. Quelle est la meilleure chose à faire ?', ['La relire une deuxième fois', 'Faire le quiz sans regarder le texte', 'Surligner les phrases importantes', 'Passer à une vidéo sur le même sujet'], 1, 'Chercher la réponse dans sa mémoire est ce qui la fixe.'),
      q('Pourquoi les cartes reviennent-elles après plusieurs jours, et pas toutes les heures ?', ['Pour gagner du temps de calcul', 'Parce qu’un léger oubli avant de réviser rend la mémoire plus solide', 'Parce que le cerveau a besoin de tout oublier d’abord'], 1, 'L’espacement est l’un des effets les mieux établis en psychologie de l’apprentissage.'),
      q('Tu regardes les graphiques pendant 4 heures sans rien noter ni corriger. C’est :', ['De la pratique', 'Du temps d’écran', 'Du backtest'], 1, 'Sans retour ni correction, il n’y a pas de pratique.'),
      q('Un exercice mélangé te semble plus difficile. Que faut-il en conclure ?', ['Que la méthode est mauvaise', 'Que tu apprends probablement mieux, même si ça ne se sent pas', 'Qu’il faut revenir aux exercices en bloc'], 1, 'Dans les études, la plupart des gens croient que travailler en bloc marche mieux, alors que leurs résultats montrent l’inverse.'),
      q('Que promet cette plateforme ?', ['Que tu gagneras de l’argent', 'Que tu apprendras efficacement et que tes résultats seront mesurés', 'Que tu réussiras ton premier challenge'], 1, 'Aucune formation honnête ne promet de gains.'),
    ],
    cards: [
      ['Quelles sont les 4 règles pour apprendre vite et bien ?', 'Se tester, espacer, mélanger, pratiquer avec correction.'],
      ['Différence entre temps d’écran et pratique ?', 'La pratique a trois étapes : faire, recevoir une correction, recommencer autrement.'],
    ],
    sources: [['Roediger et Karpicke, 2006 : effet du test sur la mémoire', 'https://psychology.ecu.edu/wp-content/pv-uploads/sites/216/2019/03/Roediger-Karpicke-2006.pdf'], ['Steenbarger, TraderFeed : temps d’écran et pratique', 'https://traderfeed.blogspot.com/2014/09/how-can-competent-traders-become-great.html']],
  });

  CC.lesson({
    id: 'd2', module: 'm0', min: 9, title: 'La réalité en chiffres',
    intro: 'Avant d’apprendre à gagner, il faut savoir combien de gens gagnent. Ces chiffres sont durs, et ils vont te protéger.',
    blocks: [
      ASK('Sur 100 personnes qui achètent un challenge, combien touchent un jour un paiement ?', ['Environ 7', 'Environ 25', 'Environ 50'], 0, 'Une étude de 2024 sur plus de 300 000 comptes dans 10 prop firms : environ 14 % ont réussi le challenge, et environ 7 % ont reçu au moins un paiement.'),
      H('Côté prop firms'),
      TAB(['Source', 'Ce qui est mesuré', 'Résultat'], [
        ['FPFX, 2024 (300 000 comptes)', 'Challenge réussi / au moins un paiement', '14 % / 7 %'],
        ['FPFX, 2024', 'Dépense moyenne en challenges', '800 $'],
        ['Topstep, 2025', 'Tentatives réussies', '16,8 %'],
        ['Topstep, 2025', 'Traders financés qui ont reçu un paiement', '33,3 %'],
        ['FundedNext, février 2026', 'Paiement médian (chiffre de l’entreprise)', '567 $'],
      ]),
      P('Regarde bien la différence entre <b>tentatives</b> et <b>personnes</b> : chez Topstep, 51,8 % des personnes finissent par réussir au moins un challenge, souvent après en avoir payé plusieurs.'),
      H('Côté trading en général'),
      UL('Brésil : parmi ceux qui ont fait du day trading sur futures pendant plus de 300 jours, <b>97 % ont perdu</b>.', 'Taïwan : moins de <b>1 %</b> des day traders gagnent de façon régulière après les frais.', 'Europe : <b>74 à 89 %</b> des comptes particuliers perdent sur les CFD.'),
      KEY('« Continue, tu finiras par gagner » est faux. Au Brésil, l’expérience seule n’a rien amélioré. Ce qui compte, c’est de mesurer et de corriger.'),
      H('Alors, pourquoi essayer ?'),
      P('Parce que la perte peut être limitée et connue d’avance : c’est le prix du challenge. Et parce que beaucoup de comptes meurent d’erreurs évitables. Le peu de données disponibles dit que la limite de perte journalière est la première cause d’échec. C’est de la discipline, et ça s’apprend.'),
      WARN('Si tu as besoin de cet argent pour vivre, ne commence pas par un challenge. La pression financière pousse à prendre plus de risque, et c’est exactement ce qui fait perdre le compte.'),
      H('Ta première décision'),
      P('Fixe maintenant ton <b>budget maximum pour un an de challenges</b>. Une somme que tu peux perdre en entier sans que rien ne change dans ta vie. Écris-la dans ton plan de trading.'),
      GO('#/journal/plan', 'Écrire mon budget dans le plan'),
    ],
    darija: 'من كل <b>100 واحد</b> كيشريو challenge، تقريبا <b>14</b> كيدوزو، و <b>7</b> بحال هكا كيتخلصو. هادي هي الحقيقة. ماشي باش نخلعوك، ولكن باش ما تخلصش challenge قبل ما تكون واجد. حدد من دابا شحال تقدر تخسر فـ العام بلا ما يتأثر عيشك. وإلا كنتي محتاج هاد الفلوس باش تعيش، ماتبداش بـ challenge.',
    quiz: [
      q('D’après l’étude FPFX sur 300 000 comptes, quelle part a reçu au moins un paiement ?', ['Environ 7 %', 'Environ 14 %', 'Environ 33 %', 'Environ 50 %'], 0, '14 % réussissent le challenge, mais seulement 7 % environ reçoivent un paiement.'),
      q('Topstep annonce 16,8 % de tentatives réussies et 51,8 % de personnes qui réussissent au moins une fois. Pourquoi cet écart ?', ['L’un des chiffres est faux', 'Beaucoup de personnes paient plusieurs tentatives', 'Les challenges deviennent plus faciles avec le temps'], 1, 'Un pourcentage par personne cache le nombre de challenges payés.'),
      q('Au Brésil, que sont devenus ceux qui ont persisté plus de 300 jours en day trading sur futures ?', ['La plupart sont devenus rentables', '97 % ont perdu de l’argent', 'La moitié a gagné'], 1, 'Persister sans mesurer ni corriger ne suffit pas.'),
      q('Une prop firm affiche « 650 millions de dollars payés ». Que sais-tu sur tes chances ?', ['Elles sont bonnes', 'Rien : il manque le nombre de personnes qui ont payé et perdu', 'Elles sont supérieures à 50 %'], 1, 'Un total payé ne dit rien sans le nombre d’acheteurs.'),
      q('Quel budget pour les challenges est raisonnable ?', ['Un petit crédit remboursé avec les gains', 'Le loyer, si on est sûr de soi', 'Une somme fixée d’avance qu’on peut perdre en entier'], 2, 'Le prix du challenge doit être considéré comme perdu dès l’achat.'),
    ],
    cards: [
      ['Part des acheteurs de challenge qui réussissent, puis qui sont payés (FPFX 2024) ?', 'Environ 14 % réussissent, environ 7 % sont payés au moins une fois.'],
      ['Quelle est la première cause d’échec connue des challenges ?', 'La limite de perte journalière (données partielles, d’une seule petite entreprise).'],
      ['Quelle est ta perte maximale quand tu achètes un challenge ?', 'Le prix payé. Le vrai danger, c’est d’en racheter sans arrêt.'],
    ],
    sources: [['Finance Magnates : 7 % des 300 000 comptes ont reçu un paiement', 'https://www.financemagnates.com/forex/analysis/exclusive-only-7-of-300000-prop-trading-accounts-achieved-payouts/'], ['Topstep, statistiques 2025', 'https://www.topstep.com/risk-disclosure'], ['Chague, De-Losso, Giovannetti : day trading au Brésil', 'https://ideas.repec.org/p/spa/wpaper/2019wpecon47.html'], ['Barber, Lee, Liu, Odean : Taïwan', 'https://ideas.repec.org/a/eee/finmar/v18y2014icp1-24.html'], ['ESMA : pertes sur CFD', 'https://www.esma.europa.eu/node/84933'], ['FundedNext, paiements de février 2026', 'https://fundednext.com/blog/fundednext-payout-report-feb-2026']],
  });

  CC.lesson({
    id: 'd3', module: 'm0', min: 8, title: 'C’est quoi une prop firm ?',
    intro: 'Tu paies un examen. Si tu le réussis en respectant les règles, l’entreprise partage avec toi les gains d’un compte simulé.',
    blocks: [
      H('Le parcours'),
      OL('<b>Tu achètes un challenge.</b> Par exemple 89 € pour un compte de 10 000 $ chez FTMO (prix vu le 27 décembre 2026).', '<b>Phase 1.</b> Tu dois atteindre un objectif, souvent 8 à 10 %, sans toucher les limites de perte.', '<b>Phase 2.</b> Mêmes limites, objectif plus petit, souvent 5 %. Certaines formules n’ont qu’une phase.', '<b>Compte « financé ».</b> Tu trades, et tu demandes un retrait. Tu gardes en général 80 à 90 % des gains.'),
      ASK('Sur un compte « financé » de 10 000 $, avec quel argent trades-tu ?', ['10 000 $ déposés à mon nom', 'Un compte de démonstration, dans presque tous les cas', 'L’argent d’autres clients'], 1, 'FTMO, The5ers, E8, Alpha Capital, FundedNext : toutes écrivent que les comptes sont simulés. Ce qui est réel, c’est le prix que tu paies et le paiement que tu reçois.'),
      H('Ce que ça change pour toi'),
      UL('Ta perte maximale est le prix du challenge, pas 10 000 $.', 'Un retrait n’est pas « ton argent » : c’est un paiement prévu par un contrat avec une entreprise privée. Si elle ferme ou refuse, tu as peu de recours.', 'L’entreprise gagne surtout grâce aux challenges achetés. Elle n’est pas ton ennemie, mais elle n’est pas ton école non plus.'),
      KEY('Le vrai compte, c’est la marge de perte, pas le gros chiffre. Un « 10 000 $ » avec 10 % de perte maximale, c’est un compte de 1 000 $.'),
      H('Deux grandes familles'),
      TAB(['', 'CFD (forex, or, indices)', 'Futures (CME)'], [
        ['Exemples', 'FTMO, The5ers, FundedNext, Alpha Capital', 'Topstep, Apex, FTMO Futures'],
        ['Prix', 'Une fois', 'Souvent un abonnement par mois'],
        ['Perte maximale', 'Souvent fixe', 'Souvent un plancher qui monte avec tes gains'],
        ['Si tu résides au Maroc', 'Pas sur les listes d’exclusion lues en décembre 2026', 'La plupart refusent. FTMO Futures accepte, sans accès à un compte réel'],
      ]),
      WARN('Les listes de pays changent. Avant de payer, demande par écrit au support : « J’habite dans tel pays, j’ai telle nationalité, puis-je acheter <b>et recevoir un paiement</b> ? » Garde la réponse.'),
      H('Est-ce réglementé ?'),
      P('Non, pas comme un courtier. Les autorités belge, italienne et espagnole ont publié des mises en garde. La Belgique parle d’un « jeu d’investissement » qui coûte de l’argent et peut pousser à un comportement imprudent. Entre 80 et 100 prop firms auraient fermé entre 2024 et 2025 (estimation).'),
    ],
    darija: 'prop firm = كتخلص <b>امتحان</b>. إلا دزتي الهدف بلا ما تقيس الحدود ديال الخسارة، كيعطيوك حساب وكتقسم معاهم الأرباح. ولكن رد البال: الحساب <b>ماشي فلوس بصح</b>، راه démo تقريبا ديما. اللي حقيقي هو الثمن اللي كتخلص، والـ payout اللي كيصيفطو ليك. و <b>10 000 $</b> فيها حد 10 % ديال الخسارة، راه بصح حساب ديال <b>1 000 $</b>.',
    quiz: [
      q('Sur un compte dit « financé », tu trades le plus souvent :', ['De l’argent réel déposé pour toi', 'Un compte simulé, avec des paiements réels selon un contrat', 'Ton propre argent'], 1, 'Les entreprises l’écrivent elles-mêmes dans leurs conditions.'),
      q('Compte de 50 000 $, perte maximale de 2 000 $. Quel est ton « vrai » compte ?', ['50 000 $', '2 000 $', '48 000 $'], 1, 'Tu ne peux perdre que 2 000 $ : c’est sur cette somme que tu dois raisonner.'),
      q('Tu échoues ton challenge de 10 000 $ acheté 89 €. Combien dois-tu à l’entreprise ?', ['1 000 $', 'Rien de plus que les 89 € déjà payés', '10 000 $'], 1, 'Les pertes sont simulées.'),
      q('Une prop firm refuse ton retrait. Quel est ton recours en général ?', ['Un fonds de garantie des investisseurs', 'Un litige de contrat, souvent à l’étranger', 'L’autorité des marchés rembourse'], 1, 'Pas de licence, donc pas de garantie. D’où l’importance de l’ancienneté et des règles écrites.'),
      q('Ton pays n’apparaît pas sur la liste des pays refusés. Que fais-tu ?', ['J’achète, c’est bon', 'Je demande une confirmation écrite au support, paiement compris', 'J’utilise un VPN par sécurité'], 1, 'Certaines listes ne sont pas complètes, et un VPN peut faire fermer le compte.'),
    ],
    cards: [
      ['Le compte financé contient-il de l’argent réel ?', 'Presque jamais : c’est un compte simulé. Le prix payé et les retraits sont réels.'],
      ['Comment calculer la vraie taille d’un compte prop ?', 'C’est la perte maximale autorisée, pas le montant affiché. 10 000 $ avec 10 % = 1 000 $.'],
      ['Quelle question écrire au support avant de payer ?', '« J’habite dans tel pays, j’ai telle nationalité : puis-je acheter et recevoir un paiement ? »'],
    ],
    sources: [['FTMO : comptes de démonstration', 'https://ftmo.com/en/terms-and-conditions/'], ['FTMO : qui peut s’inscrire', 'https://ftmo.com/en/faq/who-can-join-ftmo/'], ['Topstep : pays acceptés', 'https://help.topstep.com/en/articles/8284116-am-i-eligible-to-trade-with-topstep'], ['FSMA (Belgique) : mise en garde', 'https://www.fsma.be/en/warnings/fsma-warns-consumers-against-shadow-investment-game'], ['CONSOB (Italie) : mise en garde', 'https://www.consob.it/web/area-pubblica/-/comunicazione-del-2024-07-08']],
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
