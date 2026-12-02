# Qui y pense ? Test de charge mentale du couple

Le site https://quiypense.org/ : un couple fait le point, en une dizaine de minutes, sur qui s'occupe de quoi à la
maison (en heures) et qui y pense (la charge mentale). Gratuit, anonyme, sans inscription. Le calcul se fait dans le
navigateur ; pour afficher le résultat, une copie anonymisée des réponses, sans prénoms, part vers l'étude, et c'est
annoncé avant le résultat.

Ce dépôt est le **site public**, déployé par GitHub Pages depuis `main` : **toute fusion sur `main` est en ligne**.
Le flow de mise en ligne est dans [`RELEASE.md`](RELEASE.md). Le travail de conception (spec, recherche, catalogue,
outils de calcul des chiffres, diffusion) vit dans le dépôt privé `charge_mentale`.

## Contenu
- `index.html` : l'application (questionnaire et résultat), un fichier autonome, sans framework ni build.
- `en/` : la version anglaise. `en/index.html` et `catalogue-en.js` sont **générés** par `node tools/traduire.mjs`
  depuis le français et `i18n/` : on ne les modifie jamais à la main.
- `catalogue.js` : le catalogue de tâches (familles, fréquences et durées par défaut), généré depuis le dépôt privé.
- `reperes.js` : les repères « Et les autres couples ? », générés depuis l'étude (`tools/reperes.py` du dépôt privé).
- `methode/`, `chiffres/`, `blog/`, `presse/`, `partenaires/`, `professionnels/`, `entreprises/` et pages légales :
  pages statiques. Les articles partagent `blog/blog.css`.
- `fonts/` : Fraunces et Instrument Sans, auto-hébergées (licence OFL), rien n'est chargé chez un tiers.
- `sw.js` et les manifestes : l'app installable sur téléphone.
- `tools/` : outils de travail, jamais publiés (traduction, contrôle des commits orphelins).

## Règles de calcul
Le poids d'une tâche selon sa fréquence (`poids`) et les catégories d'heures de travail (`travailCat`) sont écrits
dans `index.html`, copie des règles de `data/regles.json` du dépôt privé. Après un changement, lancer
`python3 tools/test_regles.py` dans le dépôt privé : il vérifie que le site, le serveur MCP et les outils d'étude
disent la même chose.

## Contrôles au déploiement
L'Action `pages` refuse de mettre en ligne si la version anglaise n'a pas été régénérée, si un tiret cadratin traîne
dans le dépôt, ou si un fichier interne (`.md`, `tools/`, `i18n/`, fichiers cachés) partirait en ligne.

Sources des valeurs par défaut : INSEE, enquête Emploi du temps 2010 ; Fair Play (Eve Rodsky, 2019) ;
Allison Daminger, « The Cognitive Dimension of Household Labor », 2019.
