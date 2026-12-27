(function (g) {
  const CC = g.CC;
  CC.firms = {
    intro: 'Une sélection courte, avec les règles lues sur les pages officielles. Aucun lien d’affiliation, aucun code promo.',
    checked: '2026-12-27',
    groups: [
      {
        title: 'Forex, or et indices (CFD)', text: 'Le Maroc et la France ne figurent sur aucune des listes de pays refusés que nous avons lues pour ces cinq entreprises. Ce n’est pas une garantie : la liste peut changer, et le contrôle d’identité arrive après le paiement. Le Sahara occidental est refusé par FTMO et E8.',
        list: [
          { name: 'FTMO, 2 phases', sub: 'La référence de cette plateforme : règles simples, plancher fixe, remboursement. Fondée en 2015.', rows: [['Prix', '10K : 89 €<br>25K : 250 €<br>50K : 345 €'], ['Objectifs', '10 %, puis 5 %'], ['Perte du jour', '5 % du capital de départ, depuis le solde de minuit (heure de Paris)'], ['Perte totale', '10 %, fixe'], ['Jours minimum', '4 par phase, sans limite de temps'], ['Partage', '80 %, jusqu’à 90 %'], ['Premier retrait', 'À partir du 14e jour après le premier trade'], ['Remboursement', 'Oui, avec le premier retrait']], watch: 'une fois financé, aucun ordre exécuté 2 minutes avant et après une annonce, même un stop. Position fermée avant le week-end. Sur la version Swing, la perte du jour passe à 3 % pour certains pays depuis le 17 décembre 2026 : la liste n’est pas publiée, regarde le bon de commande.', links: [['Règles', 'https://ftmo.com/en/trading-objectives/'], ['Pays', 'https://ftmo.com/en/faq/who-can-join-ftmo/'], ['Essai gratuit', 'https://ftmo.com/en/ftmo-free-trial/']] },
          { name: 'The5ers, High Stakes', sub: 'Moins chère que FTMO en 10K. Société enregistrée au Royaume-Uni.', rows: [['Prix', '10K : 69 $<br>25K : 176 $<br>50K : 249 $'], ['Objectifs', '10 %, puis 5 %'], ['Perte du jour', '5 % (4 % à partir de 50K), depuis le plus haut entre solde et équité'], ['Perte totale', '10 % (8 % à partir de 50K), fixe'], ['Jours minimum', '3 jours gagnants d’au moins 0,5 %'], ['Partage', '80 à 100 %'], ['Premier retrait', '14 jours après le compte financé, minimum 150 $'], ['Remboursement', 'Pas clair : demande au support']], watch: 'les gains pris 2 minutes autour d’une annonce sont annulés, à toutes les étapes. Les pertes restent. Paiement en crypto ou via Rise : au Maroc, évite la crypto.', links: [['Règles', 'https://the5ers.com/high-stakes/'], ['Conditions', 'https://the5ers.com/terms-and-conditions/']] },
          { name: 'FundedNext, Stellar 2 phases', sub: 'Objectif plus bas en phase 1, mais plus de règles une fois financé. Basée aux Émirats.', rows: [['Prix', '6K : 59,99 $<br>15K : 119,99 $<br>25K : 199,99 $'], ['Objectifs', '8 %, puis 5 %'], ['Perte du jour', '5 % du capital de départ'], ['Perte totale', '10 %, fixe'], ['Jours minimum', '5 par phase'], ['Partage', '60 à 90 % selon la fréquence de retrait'], ['Premier retrait', '21 jours pour l’option à 80 %'], ['Remboursement', 'Oui, avec le premier retrait']], watch: 'stop obligatoire sur chaque trade. Une fois financé : 3 % de risque ouvert au maximum, et seulement 40 % des gains comptés autour des annonces.', links: [['Règles', 'https://help.fundednext.com/en/articles/17255124-stellar-2-step-challenge'], ['Pays', 'https://help.fundednext.com/en/articles/8020080-are-any-countries-restricted-on-fundednext-cfds']] },
          { name: 'Alpha Capital, Alpha Pro 10 %', sub: 'Règles proches de FTMO, sans remboursement.', rows: [['Prix', 'Non vérifié : regarde le bon de commande'], ['Objectifs', '10 %, puis 5 %'], ['Perte du jour', '5 %, depuis le solde'], ['Perte totale', '10 %, fixe'], ['Jours minimum', '3 par phase'], ['Premier retrait', 'Tous les 14 jours, avec 5 jours tradés'], ['Remboursement', 'Non']], watch: 'durée moyenne des trades supérieure à 2 minutes. Une fois financé, la perte flottante sur un actif ne doit pas atteindre 3 % (2 % à partir de 50K).', links: [['Règles', 'https://help.alphacapitalgroup.uk/en/articles/8420429-alpha-pro-8-10'], ['Pays', 'https://help.alphacapitalgroup.uk/en/articles/8775575-countries-with-limitations']] },
          { name: 'E8 Markets, Classic', sub: 'Une seule phase, mais des limites très serrées. Difficile pour un premier compte.', rows: [['Prix', '10K : 119 $<br>25K : 229 $'], ['Objectif', '8 %'], ['Perte du jour', '2 %'], ['Perte totale', '4 %, fixe'], ['Premier retrait', 'Dès 100 $ de gain']], watch: 'avec 4 % de perte totale, un risque de 0,5 % ne te laisse que 8 pertes. Descends à 0,25 %.', links: [['Règles', 'https://help.e8markets.com/en/articles/18310577-e8-classic-v-2'], ['Pays', 'https://help.e8markets.com/en/articles/5514278-accepted-countries']] },
        ],
      },
      {
        title: 'Futures', text: 'Si tu résides au Maroc, la plupart des entreprises de futures refusent. Topstep et MyFundedFutures le disent sur leur page officielle. Apex, Tradeify et Take Profit Trader aussi, d’après des extraits et des sites de suivi. C’est pour ça que ton parcours commence par les CFD.',
        list: [
          { name: 'FTMO Futures 50K, Growth', sub: 'L’exception trouvée : un résident du Maroc peut passer l’évaluation et être payé sur le compte financé simulé, mais pas obtenir de compte réel.', rows: [['Prix', '119 $ par mois'], ['Objectif', '3 000 $'], ['Perte totale', '2 000 $, suiveuse en fin de journée, bloquée au capital de départ'], ['Régularité', 'Meilleur jour à 40 % du profit au plus'], ['Partage', '90 %']], watch: 'c’est un abonnement : un challenge qui dure quatre mois coûte 476 $.', links: [['Comparatif', 'https://ftmo.com/en/futures/comparison-table/'], ['Pays', 'https://ftmo.com/en/futures/faq/who-can-join-ftmo-futures/']] },
          { name: 'Topstep 50K', sub: 'Refuse les résidents et les citoyens du Maroc. Ouvert à la France.', rows: [['Prix', '49 $ par mois, plus 149 $ à l’activation'], ['Objectif', '3 000 $'], ['Perte totale', '2 000 $, suiveuse en fin de journée'], ['Régularité', 'Meilleur jour sous 1 650 $'], ['Partage', '90 %']], watch: 'VPN interdit. Un citoyen marocain qui réside en France est « peut-être » accepté, avec preuve de résidence : écris au support avant de payer.', links: [['Règles', 'https://help.topstep.com/en/articles/8284197-trading-combine-parameters'], ['Pays', 'https://help.topstep.com/en/articles/8284116-am-i-eligible-to-trade-with-topstep']] },
        ],
      },
    ],
    check: [
      'Mon pays de <b>résidence</b> est accepté aujourd’hui, vu sur la page officielle',
      'Je sais si la limite du jour part du <b>solde</b> ou de l’<b>équité</b>',
      'Je connais l’<b>heure de remise à zéro</b>, convertie dans mon fuseau',
      'Je sais si la limite totale est <b>fixe</b> ou <b>suiveuse</b>',
      'J’ai lu les règles du compte <b>financé</b>, pas seulement celles du challenge',
      'Je sais quand je peux demander le premier retrait, par quel moyen, et le minimum',
      'Le remboursement est en <b>argent</b>, pas en crédits',
      'J’ai cherché des avis de <b>retraits refusés</b>, pas seulement des réussites',
      'J’ai fait une capture datée des règles avant de payer',
      'Je paie avec ma propre carte, à mon nom',
    ],
    after: '<section class="card"><h2>Pourquoi rester prudent</h2><p>Un site spécialisé estime que 80 à 100 entreprises ont fermé entre février 2024 et fin 2025. C’est une estimation, faite par un site qui touche des commissions, mais plusieurs fermetures sont confirmées par la presse. Garde donc une règle simple : ne laisse jamais ton argent sur la plateforme, demande chaque retrait dès qu’il est possible.</p><p>Le régulateur belge a prévenu dès 2024 que ces offres ressemblent à un jeu payant. Il a raison sur un point : si tu entres sans avantage mesuré, c’est exactement ça.</p></section>',
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
