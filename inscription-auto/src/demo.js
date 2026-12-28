// Petit site d'essai (/demo) : une page d'accueil, une bannière de cookies et un vrai formulaire d'inscription.
// Il ne garde rien : il sert à voir l'application travailler sans toucher à un site réel.
import express from 'express'

const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const range = (from, to) => Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => (from < to ? from + i : from - i))
const options = (values) => values.map((v) => `<option value="${esc(v[0] ?? v)}">${esc(v[1] ?? v)}</option>`).join('')
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

const page = (title, body) => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#2b2320;background:#fbf7f3}
header{display:flex;justify-content:space-between;align-items:center;padding:18px 48px;background:#fff;border-bottom:1px solid #e9ded4}
header b{font-size:20px;color:#8a3b12}header a{color:#8a3b12;margin-left:24px}
main{max-width:640px;margin:36px auto;padding:0 24px}h1{line-height:1.15;margin:0 0 12px}
form{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}.wide{grid-column:1/-1}label{display:block;font-weight:600;font-size:14px}
input:not([type=checkbox],[type=radio]),select{width:100%;padding:9px 10px;margin-top:4px;font:inherit;border:1px solid #cbbcae;border-radius:6px;background:#fff}
fieldset{border:0;padding:0;margin:0;display:flex;gap:12px;align-items:end}legend{font-weight:600;font-size:14px;padding:0}
.check{font-weight:400;display:flex;gap:8px;align-items:center}.btn{display:inline-block;background:#8a3b12;color:#fff;border:0;border-radius:6px;padding:12px 20px;font:600 16px system-ui;text-decoration:none;cursor:pointer}
.cookies{position:fixed;inset:auto 0 0;background:#2b2320;color:#fff;padding:18px 48px;display:flex;gap:16px;align-items:center}
.cookies button{padding:8px 16px;font:inherit;cursor:pointer}.ok{padding:28px;background:#fff;border:1px solid #e9ded4;border-radius:10px}
</style></head><body><header><b>Boulangerie Démo</b><nav><a href="/demo/">Accueil</a><a href="/demo/connexion">Connexion</a><a href="/demo/inscription">Créer un compte</a></nav></header>${body}</body></html>`

export function demoSite() {
  const site = express.Router()
  site.get('/', (req, res) => res.send(page('Boulangerie Démo', `<main><h1>Le pain de demain, commandé ce soir</h1>
<p>Site d’essai de Guichet : aucune donnée n’est conservée.</p><a class="btn" href="/demo/inscription">Créer un compte</a></main>
<div class="cookies" id="cookies"><span>Nous utilisons des cookies pour améliorer votre visite.</span><button>Tout refuser</button><button>Tout accepter</button></div>
<script>document.querySelectorAll('#cookies button').forEach(b=>b.onclick=()=>document.getElementById('cookies').remove())</script>`)))

  site.get('/connexion', (req, res) => res.send(page('Connexion', `<main><h1>Connexion</h1><form method="post" action="/demo/connexion">
<label class="wide">Email<input type="email" name="email"></label><label class="wide">Mot de passe<input type="password" name="password" autocomplete="current-password"></label>
<button class="btn">Se connecter</button></form></main>`)))

  site.get('/inscription', (req, res) => res.send(page('Créer un compte', `<main><h1>Créer un compte</h1>
<form method="post" action="/demo/inscription">
<fieldset class="wide"><legend>Civilité</legend><label class="check"><input type="radio" name="civilite" value="mme" required> Madame</label><label class="check"><input type="radio" name="civilite" value="m"> Monsieur</label></fieldset>
<label>Prénom<input name="prenom" required></label><label>Nom<input name="nom" required></label>
<fieldset class="wide"><legend>Date de naissance</legend>
<select name="jour" aria-label="Jour" required><option value="">Jour</option>${options(range(1, 31))}</select>
<select name="mois" aria-label="Mois" required><option value="">Mois</option>${options(MONTHS.map((name, i) => [i + 1, name]))}</select>
<select name="annee" aria-label="Année" required><option value="">Année</option>${options(range(2015, 1930))}</select></fieldset>
<label class="wide">Email<input type="email" name="email" required></label>
<label class="wide">Nom d’utilisateur<input name="pseudo" maxlength="14" required></label>
<label>Mot de passe<input type="password" name="mdp" minlength="8" required></label><label>Confirmer le mot de passe<input type="password" name="mdp2" required></label>
<label class="wide check"><input type="checkbox" name="cgu" required> J’accepte les conditions d’utilisation</label>
<label class="wide check"><input type="checkbox" name="news"> Je veux recevoir la newsletter</label>
<button class="btn">Créer mon compte</button></form></main>`)))

  site.post('/inscription', express.urlencoded({ extended: false, limit: '16kb' }), (req, res) =>
    res.send(page('Bienvenue', `<main><div class="ok"><h1>Bienvenue ${esc(req.body?.prenom)}</h1><p>Votre compte « ${esc(req.body?.pseudo)} » a été créé avec succès.</p></div></main>`)))
  return site
}
