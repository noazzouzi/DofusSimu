# Guichet

Entrez un site et votre email. Guichet génère une identité (prénom, nom, date de naissance, nom de compte) et un mot
de passe solide, remplit le formulaire d'inscription sous vos yeux, puis note le compte dans un fichier.

## Démarrer sur votre ordinateur

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```bash
cd inscription-auto
npm install
npm start
```

Ouvrez ensuite <http://localhost:3000>. Au premier démarrage, le navigateur piloté se télécharge tout seul.
Le bouton « Essayer avec le site de démo » montre tout le parcours sans toucher à un vrai site.

## Comment ça marche

1. **Ouvrir** : le site s'ouvre dans un vrai navigateur, visible en direct dans l'application.
2. **Trouver** : la bannière de cookies est fermée (en refusant si possible), puis le lien « S'inscrire » est suivi.
3. **Remplir** : chaque champ est reconnu à son libellé (français, anglais, arabe). Le mot de passe et le nom de compte
   s'adaptent aux limites du site.
4. **Envoyer** : le compte est noté dans le fichier *avant* l'envoi, pour ne jamais perdre le mot de passe.
5. **Vérifier** : la réponse du site est lue. Si elle n'est pas claire, l'application vous demande.

L'application vous passe la main, dans la vue en direct, quand il faut un humain : captcha, code reçu par email, champ
qu'elle ne peut pas inventer (téléphone, adresse…), confirmation d'âge, ou conditions d'utilisation si vous n'avez pas
coché l'acceptation automatique.

## Le fichier des comptes

`donnees/comptes.csv` s'ouvre dans Excel ou LibreOffice. Colonnes : date, site, email, nom de compte, mot de passe,
prénom, nom, date de naissance, statut, référence.

| Statut | Sens |
|---|---|
| `créé` | le site a confirmé l'inscription (ou vous l'avez confirmée) |
| `créé, email à valider` | il reste à ouvrir l'email envoyé par le site |
| `non confirmé` | formulaire envoyé, mais l'inscription a été arrêtée avant la réponse |
| `échec` | le site a refusé le formulaire |

**Les mots de passe y sont écrits en clair.** Ne partagez pas ce fichier ; il est exclu de Git. Fermez-le dans Excel
pendant une inscription, sinon Windows empêche l'écriture.

## Mettre dans le cloud

L'application a besoin d'un serveur qui accepte Docker et d'un disque persistant pour `/app/donnees`.

```bash
docker build -t guichet .
docker run -d -p 3000:3000 -e APP_PASSWORD='un-mot-de-passe-long' -v guichet:/app/donnees guichet
```

`APP_PASSWORD` est obligatoire dès que l'application est accessible depuis le réseau. Placez-la derrière une adresse
**HTTPS** (la plupart des hébergeurs le font d'office) : sans cela, vos mots de passe circulent en clair.

## Réglages

| Variable | Rôle | Défaut |
|---|---|---|
| `PORT` | port de l'interface | `3000` |
| `HOST` | adresse d'écoute | `127.0.0.1` (cet ordinateur seulement) |
| `APP_PASSWORD` | mot de passe demandé à l'ouverture | aucun |
| `DATA_DIR` | dossier du fichier des comptes | `donnees` |
| `HEADED` | `1` ouvre aussi la vraie fenêtre du navigateur | |
| `CHROMIUM_PATH` | autre Chrome ou Chromium à utiliser | |

## Limites

- Une inscription à la fois, avec l'email que vous donnez. Pas de création en série.
- Aucun captcha ni pare-feu n'est contourné. Si un site refuse le navigateur piloté (« erreur 403 »), il faut s'y
  inscrire à la main.
- Donnez l'adresse de la page où le formulaire **s'affiche**, pas celle qui reçoit les données (`…/form-submit`) : le
  jeton caché du formulaire (`state`) est délivré par la page.
- Si le site ne demande pas de nom de compte, c'est l'email qui est noté comme identifiant.
- Une identité inventée ne convient pas partout : banque, administration, achat ou tout site qui vérifie l'identité
  exigent vos vraies informations. Vérifiez aussi que le site accepte ce type d'inscription.

## Développement

```bash
npm test
```

`src/forms.js` (reconnaissance des champs), `src/runner.js` (déroulement), `src/store.js` (fichier),
`src/server.js` (API et vue en direct), `public/` (interface), `test/sites.js` (sites factices des tests).
