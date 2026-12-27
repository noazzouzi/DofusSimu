# Cap Challenge

Plateforme personnelle pour apprendre le trading avec les prop firms, de zéro jusqu'à la décision d'acheter un premier challenge. Tout tient dans un seul fichier, sans installation, sans compte et sans connexion.

## L'ouvrir

Double-clique sur `index.html` (Chrome, Edge ou Firefox, hors navigation privée). Ta progression est gardée dans ce navigateur. Exporte une sauvegarde chaque semaine depuis **Réglages**.

## Ce qu'il y a dedans

- 36 leçons courtes avec quiz, et une révision espacée qui reprend tes erreurs
- 8 exercices générés à l'infini, corrigés tout de suite
- Un simulateur de challenge, qui sert aussi à backtester un historique CSV
- Un plan en 7 phases, recalculé chaque jour (version imprimable : `PLAN.md`)
- Calculatrices, journal, plan de trading, fiches prop firms, ressources et glossaire
- Une page « Suis-je prêt ? » avec des critères mesurés

## Modifier

| Dossier | Contenu |
|---|---|
| `content/` | Leçons, plan, fiches prop firms, ressources |
| `src/` | Code et styles |
| `tests/run.mjs` | Contrôles automatiques |

```
node build.mjs       # reconstruit index.html
node plan.mjs        # reconstruit PLAN.md
node tests/run.mjs   # vérifie calculs, leçons, plan et exercices
```

Il faut Node 20 ou plus. Aucune dépendance.

Les règles et prix des prop firms ont été relevés le 27 décembre 2026. Relis toujours la page officielle avant de payer. Rien ici n'est un conseil financier, juridique ou fiscal.

Polices : Readex Pro et Atkinson Hyperlegible Next, licence OFL (voir `fonts/`).
