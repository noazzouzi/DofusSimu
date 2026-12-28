// Sites factices couvrant les formes courantes d'inscription. `received` garde ce que chaque site a reçu.
import express from 'express'

const html = (body, title = 'Site', lang = 'fr') => `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title></head><body>${body}</body></html>`

export function testSites() {
  const app = express()
  const received = {}
  const keep = (name, req) => (received[name] ??= []).push(req.body)
  app.use(express.urlencoded({ extended: true }), express.json())

  // Connexion et inscription sur la même page, champ piège hors écran, labels anglais, date en texte.
  app.get('/deux-formulaires', (req, res) => res.send(html(`
    <form action="/login" method="post"><h2>Login to your account</h2><input type="email" name="email" placeholder="Email Address"><input type="password" name="password" placeholder="Password"><button type="submit">Login</button></form>
    <form action="/deux-formulaires" method="post"><h2>New User Signup!</h2>
      <input name="website" style="position:absolute;left:-9999px">
      <input name="full_name" placeholder="Name" required><input type="email" name="email" placeholder="Email Address" required>
      <input name="dob" placeholder="MM/DD/YYYY"><input type="password" name="password" autocomplete="new-password" placeholder="Password" maxlength="10">
      <button type="submit">Signup</button></form>
    <form action="/news"><input type="email" name="newsletter"><button>Subscribe</button></form>`, 'Signup', 'en')))
  app.post('/deux-formulaires', (req, res) => { keep('deux', req); res.send(html('<h1>Account created!</h1><p>Congratulations!</p>')) })

  // Plusieurs étapes sans balise <form>, façon application JavaScript ; case CGU habillée ; validation par email.
  app.get('/etapes', (req, res) => res.send(html(`<h1>Créer un compte</h1><div id="app"></div><script>
    const app=document.getElementById('app'),data={};
    const steps=[
      ()=>'<label for="e">Adresse e-mail</label><input id="e" type="text"><button type="button">Continuer</button>',
      ()=>'<div><span>Prénom</span><input id="firstName"></div><div><span>Nom de famille</span><input id="lastName"></div><div><span>Date de naissance</span><input id="birthDate" type="date"></div><button type="button">Suivant</button>',
      ()=>'<p>8 caractères : doit contenir une majuscule</p><label>Choisissez un mot de passe <input type="password" id="pw"></label><input type="checkbox" id="cgu" style="opacity:0;position:absolute"><label for="cgu">J’accepte les CGU</label><button type="button">S’inscrire</button>'];
    let i=0;const show=()=>{app.innerHTML=steps[i]();const b=app.querySelector('button');b.onclick=async()=>{
      app.querySelectorAll('input').forEach(x=>data[x.id]=x.type==='checkbox'?x.checked:x.value);
      if(++i<steps.length)return setTimeout(show,300);
      await fetch('/etapes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
      app.innerHTML='<h2>Vérifiez votre boîte mail</h2><p>Un lien de confirmation a été envoyé.</p>'}};show();
  </script>`)))
  app.post('/etapes', (req, res) => { keep('etapes', req); res.json({}) })

  // Le premier nom de compte est refusé.
  const pseudo = (error = '', values = {}) => html(`<h1>Inscription</h1><form method="post">${error && `<div class="error">${error}</div>`}
    <label>Pseudo <input name="pseudo" value="${values.pseudo ?? ''}" required></label><label>E-mail <input type="email" name="email" value="${values.email ?? ''}" required></label>
    <label>Mot de passe <input type="password" name="password" required></label><button>Valider</button></form>`)
  app.get('/pseudo-pris', (req, res) => res.send(pseudo()))
  app.post('/pseudo-pris', (req, res) => {
    keep('pseudo', req)
    res.send(received.pseudo.length < 2 ? pseudo('Ce pseudo est déjà utilisé.', req.body) : html('<p>Votre inscription est confirmée.</p><a href="#">Déconnexion</a>'))
  })

  app.get('/email-pris', (req, res) => res.send(pseudo()))
  app.post('/email-pris', (req, res) => { keep('email', req); res.send(pseudo('Un compte existe déjà avec cet email.', req.body)) })

  // Champ que l'application ne peut pas inventer.
  app.get('/telephone', (req, res) => res.send(html(`<h1>Inscription</h1><form method="post"><label>Email* <input type="email" name="email"></label>
    <label>Numéro de téléphone* <input type="tel" name="tel" id="tel" required></label><label>Mot de passe* <input type="password" name="password"></label>
    <label><input type="checkbox" name="cgu" required> J’accepte les conditions générales</label><label><input type="checkbox" name="majeur" required> J’ai plus de 18 ans</label><button>S’inscrire</button></form>`)))
  app.post('/telephone', (req, res) => { keep('telephone', req); res.send(html('<p>Merci pour votre inscription</p>')) })

  // Captcha factice : même structure qu'un vrai (iframe + jeton), résolu par un clic humain.
  app.get('/captcha', (req, res) => res.send(html(`<h1>Inscription</h1><form method="post"><input type="email" name="email" placeholder="Email"><input type="password" name="password" placeholder="Mot de passe">
    <div class="g-recaptcha" id="box" style="width:300px;height:70px;border:1px solid"></div><textarea name="g-recaptcha-response" style="display:none"></textarea><button>S’inscrire</button></form>
    <script>box.onclick=()=>document.querySelector('textarea').value='x'.repeat(40)</script>`)))
  app.post('/captcha', (req, res) => { keep('captcha', req); res.send(html('<p>Compte créé</p>')) })

  // Code reçu par email, saisi en six cases.
  app.get('/code', (req, res) => res.send(html(`<h1>Inscription</h1><form method="post"><input type="email" name="email" placeholder="Email"><input type="password" name="password" placeholder="Mot de passe"><button>S’inscrire</button></form>`)))
  const codeForm = (error = '') => html(`<h1>Code de vérification</h1><p>Entrez le code envoyé à votre adresse e-mail</p>${error}<form method="post" action="/code/verifier"><input type="hidden" name="code">
    ${[0, 1, 2, 3, 4, 5].map((i) => `<input class="c" maxlength="1" aria-label="Code de vérification ${i + 1}" autocomplete="one-time-code">`).join('')}<button>Vérifier</button></form>
    <script>const c=[...document.querySelectorAll('.c')];c.forEach((x,i)=>x.oninput=()=>{document.querySelector('[name=code]').value=c.map(y=>y.value).join('');c[i+1]?.focus()})</script>`)
  app.post('/code', (req, res) => { keep('code', req); res.send(codeForm()) })
  app.post('/code/verifier', (req, res) => { keep('codeVerifie', req); res.send(req.body.code === '482913' ? html('<h1>Bienvenue</h1><p>Compte créé avec succès</p>') : codeForm('<p class="error">Code incorrect</p>')) })

  // Réponse muette : l'application ne doit pas affirmer que le compte existe.
  app.get('/muet', (req, res) => res.send(pseudo()))
  app.post('/muet', (req, res) => { keep('muet', req); res.send(html('<p>Tarte aux pommes du jour</p>')) })

  // Formulaire en arabe, et date en trois champs texte.
  app.get('/arabe', (req, res) => res.send(html(`<h1>إنشاء حساب جديد</h1><form method="post"><label>الاسم الشخصي <input name="a1"></label><label>الاسم العائلي <input name="a2"></label>
    <label>البريد الإلكتروني <input name="a3"></label><label>كلمة المرور <input type="password" name="a4"></label><label>تأكيد كلمة المرور <input type="password" name="a5"></label>
    <fieldset><legend>Date de naissance</legend><input name="j" placeholder="JJ"><input name="m" placeholder="MM"><input name="y" placeholder="AAAA"></fieldset><button>تسجيل</button></form>`, 'حساب', 'ar')))
  app.post('/arabe', (req, res) => { keep('arabe', req); res.send(html('<p>تم إنشاء حسابك</p>')) })

  // Jeton caché à usage unique, date en trois listes « 04 », pas de nom de compte ; l'adresse d'envoi n'est pas une page.
  const tokens = new Set()
  app.get('/jeton/form', (req, res) => {
    const token = `etat-${tokens.size + 1}`
    tokens.add(token)
    const list = (name, label, from, to) => `<select name="${name}" aria-label="${label}"><option value="">${label}</option>${Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => String(from < to ? from + i : from - i).padStart(2, '0')).map((v) => `<option>${v}</option>`).join('')}</select>`
    res.send(html(`<h1>Créer un compte</h1><form method="post" action="/jeton/form-submit"><input type="hidden" name="state" value="${token}"><input type="email" name="email" placeholder="Email" required>
      <input type="password" name="password" placeholder="Mot de passe" required><input name="lastname" placeholder="Nom" required><input name="firstname" placeholder="Prénom" required>
      ${list('birthday-day', 'Jour', 1, 31)}${list('birthday-month', 'Mois', 1, 12)}${list('birthday-year', 'Année', 2026, 1900)}<button type="submit">Valider</button></form>`))
  })
  app.post('/jeton/form-submit', (req, res) => {
    if (!tokens.delete(req.body.state)) return res.status(400).send(html('<p class="error">Session invalide</p>'))
    keep('jeton', req)
    res.send(html('<p>Un email de confirmation vous a été envoyé.</p>'))
  })
  app.get('/jeton/form-submit', (req, res) => res.status(405).send(html('<p>Method Not Allowed</p>')))

  // Refus net d'un pare-feu, et vérification humaine que l'utilisateur doit passer.
  app.get('/pare-feu', (req, res) => res.status(403).send(html('<h1>403 ERROR</h1><h2>The request could not be satisfied.</h2><p>Request blocked.</p>', 'ERROR')))
  let human = false
  app.get('/verification', (req, res) => (human ? res.redirect('/jeton/form')
    : res.status(405).send(html('<h1>Human Verification</h1><button style="position:absolute;left:50px;top:150px;width:200px;height:60px" onclick="location=\'/verification/ok\'">Commencer</button>', 'Human Verification'))))
  app.get('/verification/ok', (req, res) => { human = true; res.redirect('/verification') })

  // Rien à remplir, et une connexion qui ne doit surtout pas être prise pour une inscription.
  app.get('/connexion', (req, res) => { res.send(html('<h1>Connexion</h1><form method="post"><input type="email" name="email"><input type="password" name="password"><button>Se connecter</button></form>', 'Connexion')) })
  app.post('/connexion', (req, res) => { keep('connexion', req); res.send(html('ok')) })

  return { app, received }
}
