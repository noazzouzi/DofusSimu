import assert from 'node:assert/strict'
import { mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { chooseOption, classifyFields, formatBirthDate, isUsernameTaken, readOutcome } from '../src/forms.js'
import { generateBirthDate, generateIdentity, generatePassword, generateUsername, parseIdentity } from '../src/identity.js'
import { parseEmail, parseSite } from '../src/runner.js'
import { AccountStore, parseCsv, toCsv } from '../src/store.js'

test('mot de passe : longueur, quatre familles de caractères, commence par une lettre, jamais deux fois le même', () => {
  const seen = new Set()
  for (let i = 0; i < 2000; i++) {
    const password = generatePassword(16)
    assert.equal(password.length, 16)
    for (const rule of [/[a-z]/, /[A-Z]/, /\d/, /[!@#$%*\-_?]/, /^[a-zA-Z]/]) assert.match(password, rule)
    seen.add(password)
  }
  assert.equal(seen.size, 2000)
  for (const length of [4, 6, 8, 64]) assert.equal(generatePassword(length).length, length)
})

test('date de naissance : toujours entre 18 et 45 ans, 29 février compris', () => {
  for (const now of [new Date('2026-12-28T10:00:00Z'), new Date('2028-02-29T10:00:00Z')]) {
    for (let i = 0; i < 3000; i++) {
      const [y, m, d] = generateBirthDate(now).split('-').map(Number)
      const before = now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d)
      const age = now.getUTCFullYear() - y - (before ? 1 : 0)
      assert.ok(age >= 18 && age <= 45, `${y}-${m}-${d} → ${age}`)
    }
  }
})

test('nom de compte : lettres et chiffres sans accent, dans la limite', () => {
  for (let i = 0; i < 500; i++) {
    const username = generateUsername({ firstName: 'Élise', lastName: 'Lefebvre' }, 10)
    assert.match(username, /^[a-z]+\d{3,4}$/)
    assert.ok(username.length <= 10)
  }
})

test('identité : aller-retour valide, valeurs impossibles refusées', () => {
  const identity = generateIdentity({ country: 'MA' })
  assert.deepEqual(parseIdentity(identity), identity)
  for (let i = 0; i < 300; i++) assert.match(Object.values(generateIdentity()).join(''), /^[\x21-\x7e]+$/)
  assert.throws(() => parseIdentity({ ...identity, birthDate: '1999-02-31' }), /Date de naissance/)
  assert.throws(() => parseIdentity({ ...identity, password: '' }), /Mot de passe/)
})

test('adresse du site et email', () => {
  assert.equal(parseSite('exemple.fr/inscription').href, 'https://exemple.fr/inscription')
  assert.equal(parseSite('localhost:3000/demo').href, 'http://localhost:3000/demo')
  for (const bad of ['', 'bonjour', 'file:///etc/passwd', 'javascript:alert(1)']) assert.throws(() => parseSite(bad))
  assert.equal(parseEmail(' a.b+c@exemple.fr '), 'a.b+c@exemple.fr')
  for (const bad of ['', 'a@b', 'a b@c.fr', 'a@c.fr,d@e.fr', 'a@c.fr\nd@e.fr']) assert.throws(() => parseEmail(bad))
})

test('listes jour / mois / année reconnues à leurs options, même sans libellé', () => {
  const list = (name, values) => ({
    name, group: '0', tag: 'select', type: 'select-one', visible: true, label: '', placeholder: '', domId: name, context: '', autocomplete: '', value: '',
    options: ['-', ...values].map((v) => ({ value: v === '-' ? '' : String(v), text: String(v), disabled: false })),
  })
  const count = (from, to) => Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + Math.sign(to - from) * i)
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const fields = classifyFields([list('days', count(1, 31)), list('months', months), list('years', count(2021, 1900)), list('qty', count(1, 10))])
  assert.deepEqual(fields.map((f) => f.role), ['birthDay', 'birthMonth', 'birthYear', 'other'])
  const identity = { birthDate: '1994-03-07', gender: 'femme', country: 'MA' }
  assert.deepEqual(fields.map((f) => chooseOption(f, identity)?.text), ['7', 'March', '1994', undefined])
})

test('format de la date selon l’indication du champ', () => {
  const format = (placeholder, lang) => formatBirthDate({ type: 'text', placeholder, label: '' }, '1994-03-27', lang)
  assert.equal(format('JJ/MM/AAAA'), '27/03/1994')
  assert.equal(format('MM/DD/YYYY'), '03/27/1994')
  assert.equal(format('dd-mm-yyyy'), '27-03-1994')
  assert.equal(format('', 'en-US'), '03/27/1994')
  assert.equal(format('', 'fr'), '27/03/1994')
})

test('lecture de la réponse du site', () => {
  const verdict = (...lines) => readOutcome(lines).verdict
  assert.equal(verdict('Votre compte a bien été créé.'), 'created')
  assert.equal(verdict('Merci pour votre inscription !'), 'created')
  assert.equal(verdict('Sign out'), 'created')
  assert.equal(verdict('Please check your inbox to activate your account'), 'verify')
  assert.equal(verdict('Un email de confirmation vous a été envoyé'), 'verify')
  assert.equal(verdict('Le compte n’a pas pu être créé'), null)
  assert.equal(verdict('Un compte existe déjà avec cet email'), null)
  assert.equal(verdict('Créez votre compte en deux minutes'), null)
  assert.deepEqual(readOutcome(['Vous avez déjà un compte ? Connectez-vous']).errors, [])
  assert.ok(isUsernameTaken(['Username already taken']))
  assert.ok(!isUsernameTaken(['Cet email est déjà utilisé']))
})

test('fichier : caractères spéciaux, mise à jour, suppression, réenregistrement par Excel', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'guichet-'))
  try {
    const store = new AccountStore(join(dir, 'sous-dossier', 'comptes.csv'))
    assert.deepEqual(await store.list(), [])
    const first = await store.save({ site: 'a.fr', email: 'a@a.fr', username: 'élise;"1"', password: 'p;"q"\' é', status: 'non confirmé' })
    await Promise.all([1, 2, 3, 4].map((i) => store.save({ site: `${i}.fr`, email: 'b@b.fr', username: `u${i}`, password: 'x' })))
    await store.save({ id: first.id, status: 'créé' })
    const rows = await store.list()
    assert.equal(rows.length, 5)
    assert.equal(rows[0].password, 'p;"q"\' é')
    assert.equal(rows[0].username, 'élise;"1"')
    assert.equal(rows[0].status, 'créé')
    assert.deepEqual(parseCsv(toCsv(rows)), rows)
    if (process.platform !== 'win32') assert.equal((await stat(store.file)).mode & 0o777, 0o600)
    assert.equal(await store.remove(first.id), true)
    assert.equal(await store.remove('inconnu'), false)
    assert.equal((await store.list()).length, 4)
    await writeFile(store.file, Buffer.from(toCsv([rows[0]]).slice(1), 'latin1'))
    assert.equal((await store.list())[0].password, 'p;"q"\' é')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
