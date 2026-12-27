(function (g) {
  const CC = g.CC;
  CC.resources = {
    intro: 'Tu n’as besoin de rien d’autre que cette plateforme pour suivre le plan. Voici des compléments gratuits, triés, à ouvrir quand une leçon ne suffit pas.',
    groups: [
      {
        title: 'Le kit gratuit', text: 'Cinq outils couvrent tout le parcours.',
        list: [
          ['TradingView', 'https://www.tradingview.com/chart/', 'Graphiques · gratuit', 'Version gratuite : 2 indicateurs par graphique et l’argent fictif. La relecture bougie par bougie n’est gratuite qu’en journalier et au-dessus.'],
          ['FX Replay', 'https://fxreplay.com/pricing', 'Backtest · gratuit limité', '2 sessions d’un mois et 50 trades chacune : juste assez pour tes 100 trades. Les données sont gardées une semaine, donc note tout dans ton journal.'],
          ['Essai gratuit FTMO', 'https://ftmo.com/en/ftmo-free-trial/', 'Challenge blanc · gratuit', '14 jours, renouvelable, un seul à la fois. Demande MT4, MT5 ou cTrader. À garder pour la phase 6.'],
          ['MetaTrader 5', 'https://www.metatrader5.com/en/download', 'Plateforme · gratuit', 'La plateforme utilisée par la plupart des prop firms CFD.'],
          ['Calendrier économique Investing.com', 'https://fr.investing.com/economic-calendar/', 'Annonces · français', 'Filtre « trois étoiles » et règle ton fuseau horaire. À ouvrir avant chaque session.'],
        ],
      },
      {
        title: 'Cours en français',
        list: [
          ['IG Academy : introduction', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/introduction-aux-marches-financiers', 'Phase 1 · 85 min', 'Clair, avec un quiz. IG est un courtier : lis, n’ouvre pas de compte réel.'],
          ['IG Academy : ordres et levier', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/ordres-execution-et-effet-de-levier', 'Phase 1 · 52 min', 'Pour revoir les ordres autrement.'],
          ['IG Academy : planifier et gérer le risque', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/planifier-et-gerer-le-risque', 'Phase 2 · 60 min', 'Complète bien le module Risque.'],
          ['IG Academy : analyse technique', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/les-bases-de-l-analyse-technique', 'Phase 3 · 55 min', 'La meilleure page unique en français sur les bases.'],
          ['ABC Bourse : les chandeliers', 'https://www.abcbourse.com/apprendre/11_lecon6.html', 'Phase 1 · lecture', 'Pour aller plus loin que notre leçon sur les bougies.'],
          ['FTMO : analyse sur plusieurs unités de temps', 'https://ftmo.com/fr/blog/analyse-multi-temporelle-une-approche-adaptee-a-chaque-trader/', 'Phase 3 · 10 min', 'Un exemple complet sur GBPUSD.'],
          ['FX Replay : construire une stratégie', 'https://fxreplay.com/fr/learn/how-to-build-a-trading-strategy-using-backtesting-and-journaling', 'Phase 4 · 20 min', 'Bonne méthode. L’article fait aussi la publicité de son outil.'],
          ['IG Academy : psychologie', 'https://www.ig.com/fr/apprendre-a-trader/ig-academy/psychologie-de-trading', 'Phase 5 · 35 min', 'Avec un quiz.'],
        ],
      },
      {
        title: 'Cours en anglais',
        list: [
          ['FTMO Academy', 'https://academy.ftmo.com/en/courses', 'Tous niveaux · environ 43 h', 'Six cours en lecture libre. Le plus utile pour un challenge. Attention : le certificat complet sert aussi à te vendre un challenge avec 20 % de remise.'],
          ['FTMO : taux de réussite et ratio', 'https://academy.ftmo.com/en/courses/risk-management/risk-reward-ratio/win-rate-and-rrr', 'Phase 2 · 16 min', 'La page la plus claire que nous ayons trouvée sur l’espérance.'],
          ['StockCharts ChartSchool', 'https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance', 'Phase 3 · référence', 'Un dictionnaire sérieux de l’analyse technique.'],
          ['TradingView : relecture et argent fictif', 'https://www.youtube.com/watch?v=bj6_J4LkhRU', 'Phase 1 · vidéo 12 min', 'Prise en main de l’outil par son éditeur.'],
        ],
      },
      {
        title: 'Livres', text: 'Un seul suffit pendant le parcours. Commence par le premier. Vérifie l’édition avant d’acheter.',
        list: [
          ['Alexander Elder, « Le nouveau Vivre du trading »', 'https://side-ecom-prod-export.cdi.ch/en/9782361170325-le-nouveau-vivre-du-trading', 'Phases 4 à 6', 'Psychologie, méthode, gestion de l’argent. Le meilleur premier livre.'],
          ['Mark Douglas, « Traders : entrez dans la zone »', 'https://www.eltraderfinanciado.com/fr/livres-de-trading/traders-entrez-dans-la-zone', 'Phase 5', 'Pour accepter les pertes et penser en probabilités.'],
          ['Thami Kabbaj, « Psychologie des grands traders »', 'https://www.eyrolles.com/Livre/9782212538809', 'Phase 5', 'Écrit en français, sur les biais du trader.'],
          ['Adam Grimes, « The Art and Science of Technical Analysis »', 'https://marketlife.com/', 'Après la phase 4', 'En anglais. L’analyse technique passée au test des statistiques.'],
        ],
      },
      {
        title: 'À éviter',
        list: [
          ['Groupes de signaux payants', '#/cours/d2', 'Telegram, Discord', 'Copier des signaux est interdit dans beaucoup d’entreprises, et tu n’apprends rien.'],
          ['« On passe ton challenge pour toi »', '#/cours/f4', 'Interdit', 'Tu risques le compte, tes papiers d’identité et ton argent.'],
          ['Liens « meilleure prop firm 2027 »', '#/firms', 'Affiliation', 'Presque tous ces classements touchent une commission sur ton achat. Lis la page officielle.'],
        ],
      },
    ],
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
