// Inscriptions complètes, dans un vrai navigateur, contre les sites factices de sites.js et le site de démo.
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, it } from 'node:test'
import { demoSite } from '../src/demo.js'
import { generateIdentity } from '../src/identity.js'
import { parseSite, Run } from '../src/runner.js'
import { AccountStore } from '../src/store.js'
import { testSites } from './sites.js'

let base, server, received, dir
const email = 'essai.guichet@example.com'
const running = new Set()

before(async () => {
  const sites = testSites()
  received = sites.received
  sites.app.use('/demo', demoSite())
  server = createServer(sites.app)
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  base = `http://127.0.0.1:${server.address().port}`
  dir = await mkdtemp(join(tmpdir(), 'guichet-'))
})
after(async () => {
  for (const run of running) await run.close()
  server.close()
  server.closeAllConnections()
  await rm(dir, { recursive: true, force: true })
})

let files = 0
const newStore = () => new AccountStore(join(dir, `comptes-${++files}.csv`))

/** Lance une inscription ; `onPause(run)` joue le rôle de l'utilisateur. */
async function signup(path, { onPause, identity = {}, acceptTerms = true } = {}) {
  const store = newStore()
  const run = new Run({ id: path, url: parseSite(base + path), email, identity: { ...generateIdentity(), ...identity }, acceptTerms, store })
  running.add(run)
  const pauses = []
  let frames = 0
  run.on('frame', () => frames++)
  let current = null
  run.on('change', () => {
    if (run.pause && run.pause !== current) {
      current = run.pause
      pauses.push(run.pause.kind)
      if (onPause) onPause(run, run.pause)
      else run.cancel()
    }
  })
  await run.start()
  await run.close()
  running.delete(run)
  return { run, pauses, frames, store, account: (await store.list()).at(-1) }
}

/** Clic dans la vue en direct au centre d'un élément, comme le ferait l'utilisateur. */
const clickAt = (run, x, y) => {
  run.input({ kind: 'down', x: x / 1280, y: y / 800 })
  run.input({ kind: 'up', x: x / 1280, y: y / 800 })
}

describe('inscriptions', { concurrency: 4 }, () => {
it('démo : cookies, lien, listes de date, pseudo limité à 14 caractères, CGU', async () => {
  const { run, pauses, frames, account, store } = await signup('/demo/')
  assert.equal(run.state, 'done', JSON.stringify(run))
  assert.deepEqual(pauses, [])
  assert.equal(run.result.status, 'created')
  assert.ok(frames > 10, `${frames} images dans la vue en direct`)
  assert.ok(account.username.length <= 14)
  assert.equal(account.username, run.identity.username)
  assert.equal(account.password, run.identity.password)
  assert.equal(account.birthDate, run.identity.birthDate)
  assert.equal(account.status, 'créé')
  assert.ok(run.log.some((l) => l.text.includes('Tout refuser')))
  assert.ok((await readFile(store.file, 'utf8')).startsWith('\uFEFFDate;Site;Email;Nom de compte;Mot de passe;'))
})

it('ignore la connexion, la newsletter et le champ piège ; respecte maxlength et MM/DD/YYYY', async () => {
  const { run, account } = await signup('/deux-formulaires', { identity: { birthDate: '1994-03-27' } })
  assert.equal(run.state, 'done', JSON.stringify(run))
  const [form] = received.deux
  assert.equal(form.website, '')
  assert.equal(form.dob, '03/27/1994')
  assert.equal(form.password.length, 10)
  assert.equal(account.password, form.password)
  assert.equal(form.full_name, `${run.identity.firstName} ${run.identity.lastName}`)
})

it('plusieurs étapes sans <form>, puis validation par email', async () => {
  const { run, pauses, account } = await signup('/etapes')
  assert.deepEqual(pauses, [])
  assert.equal(run.result.status, 'verify')
  const [form] = received.etapes
  assert.deepEqual(
    { ...form },
    { e: email, firstName: run.identity.firstName, lastName: run.identity.lastName, birthDate: run.identity.birthDate, pw: run.identity.password, cgu: true },
  )
  assert.equal(account.status, 'créé, email à valider')
})

it('nom de compte déjà pris : un nouveau est essayé et c’est lui qui est noté', async () => {
  const { run, account } = await signup('/pseudo-pris')
  assert.equal(run.result.status, 'created')
  assert.equal(received.pseudo.length, 2)
  assert.notEqual(received.pseudo[0].pseudo, received.pseudo[1].pseudo)
  assert.equal(account.username, received.pseudo[1].pseudo)
  assert.equal(account.password, received.pseudo[1].password)
})

it('email déjà pris : pause avec le message du site, puis « échec » si on arrête', async () => {
  let items
  const { run, pauses, account } = await signup('/email-pris', { onPause: (r, pause) => { items = pause.items; r.cancel() } })
  assert.deepEqual(pauses, ['error'])
  assert.deepEqual(items, ['Un compte existe déjà avec cet email.'])
  assert.equal(run.state, 'cancelled')
  assert.equal(received.email.length, 1)
  assert.equal(account.status, 'échec')
})

it('téléphone et majorité obligatoires : demandés à l’utilisateur, jamais inventés', async () => {
  let items
  const { run, pauses } = await signup('/telephone', {
    acceptTerms: false,
    onPause: (r, pause) => { items = pause.items; r.cancel() },
  })
  assert.deepEqual(pauses, ['fields'])
  assert.deepEqual(items, ['Téléphone', 'Conditions d’utilisation', 'Confirmation de votre âge'])
  assert.equal(received.telephone, undefined)
  assert.match(run.result.message, /Rien n’a été envoyé/)
})

it('captcha : l’application attend l’utilisateur et reprend seule', async () => {
  const { run, pauses } = await signup('/captcha', { onPause: (r) => setTimeout(() => clickAt(r, 100, 130), 300) })
  assert.deepEqual(pauses, ['captcha'])
  assert.equal(run.result?.status, 'created', JSON.stringify(run))
  assert.equal(received.captcha.length, 1)
})

it('code reçu par email : un code faux est redemandé, le bon termine', async () => {
  const codes = ['111111', '482913']
  const { run, pauses } = await signup('/code', { onPause: (r) => r.act('code', codes.shift()) })
  assert.deepEqual(pauses, ['code', 'code'])
  assert.deepEqual(received.codeVerifie.map((b) => b.code), ['111111', '482913'])
  assert.equal(run.result.status, 'created')
})

it('réponse muette : l’application demande au lieu d’affirmer', async () => {
  let statusDuringPause
  const { run, pauses, account } = await signup('/muet', {
    onPause: async (r) => { statusDuringPause = (await r.store.list()).at(-1).status; r.act('created') },
  })
  assert.deepEqual(pauses, ['unsure'])
  assert.equal(statusDuringPause, 'non confirmé')
  assert.equal(run.result.status, 'created')
  assert.equal(account.status, 'créé')
})

it('formulaire en arabe, date en trois champs', async () => {
  const { run } = await signup('/arabe', { identity: { birthDate: '1990-11-05' } })
  assert.equal(run.result?.status, 'created', JSON.stringify(run))
  const [form] = received.arabe
  assert.deepEqual([form.a1, form.a2, form.a3], [run.identity.firstName, run.identity.lastName, email])
  assert.equal(form.a4, run.identity.password)
  assert.equal(form.a5, run.identity.password)
  assert.deepEqual([form.j, form.m, form.y], ['05', '11', '1990'])
})

it('jeton caché, date « 04 », sans nom de compte : tout part comme prévu et l’email sert d’identifiant', async () => {
  const { run, pauses, account } = await signup('/jeton/form', { identity: { birthDate: '1995-04-15' } })
  assert.deepEqual(pauses, [])
  assert.equal(run.result.status, 'verify')
  const { state, ...form } = received.jeton[0]
  assert.match(state, /^etat-\d+$/)
  assert.deepEqual(form, {
    email, password: run.identity.password, lastname: run.identity.lastName, firstname: run.identity.firstName,
    'birthday-day': '15', 'birthday-month': '04', 'birthday-year': '1995',
  })
  assert.equal(account.username, email)
  assert.equal(account.password, form.password)
})

it('adresse d’envoi donnée à la place de la page : l’application l’explique', async () => {
  let message
  const { pauses } = await signup('/jeton/form-submit', { onPause: (r, pause) => { message = pause.message; r.cancel() } })
  assert.deepEqual(pauses, ['form'])
  assert.match(message, /celle qui reçoit les données/)
})

it('pare-feu : arrêt net avec la vraie raison, rien dans le fichier', async () => {
  const { run, pauses, account } = await signup('/pare-feu')
  assert.deepEqual(pauses, [])
  assert.equal(run.state, 'failed')
  assert.match(run.result.message, /refuse l’accès.*403/)
  assert.equal(account, undefined)
})

it('vérification humaine : l’utilisateur la passe, puis l’inscription reprend seule', async () => {
  const { run, pauses } = await signup('/verification', { onPause: (r) => clickAt(r, 150, 180) })
  assert.deepEqual(pauses, ['blocked'])
  assert.equal(run.result?.status, 'verify', JSON.stringify(run))
})

it('une page de connexion n’est jamais remplie', async () => {
  const { pauses } = await signup('/connexion')
  assert.deepEqual(pauses, ['form'])
  assert.equal(received.connexion, undefined)
})

it('site introuvable : message clair, rien dans le fichier', async () => {
  const closed = createServer()
  await new Promise((done) => closed.listen(0, '127.0.0.1', done))
  const { port } = closed.address()
  await new Promise((done) => closed.close(done))
  const store = newStore()
  const run = new Run({ id: 'x', url: parseSite(`http://127.0.0.1:${port}`), email, identity: generateIdentity(), acceptTerms: true, store })
  await run.start()
  assert.equal(run.state, 'failed')
  assert.match(run.result.message, /ne répond pas/)
  assert.deepEqual(await store.list(), [])
})
})
