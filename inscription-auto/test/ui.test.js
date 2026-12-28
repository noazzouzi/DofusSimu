// L'interface de bout en bout : un navigateur joue l'utilisateur, un autre est piloté par l'application.
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { createApp } from '../src/server.js'
import { launchBrowser } from '../src/runner.js'
import { testSites } from './sites.js'

let dir, app, sites, received, browser, page, siteUrl
const errors = []

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'guichet-'))
  app = createApp({ dataDir: dir })
  const fake = testSites()
  received = fake.received
  sites = createServer(fake.app)
  for (const server of [app.server, sites]) await new Promise((done) => server.listen(0, '127.0.0.1', done))
  siteUrl = `http://127.0.0.1:${sites.address().port}`
  browser = await launchBrowser()
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.setDefaultTimeout(20000)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto(`http://127.0.0.1:${app.server.address().port}`)
  await page.waitForFunction(() => document.getElementById('password').value)
})
after(async () => {
  await browser.close()
  await app.stop()
  sites.close()
  sites.closeAllConnections()
  await rm(dir, { recursive: true, force: true })
})

const startOver = async () => {
  await page.click('#launch')
  await page.locator('#launch', { hasText: 'Lancer' }).waitFor()
  assert.ok(await page.locator('#problem').isHidden())
}
const launch = async (path, email = 'essai@example.com') => {
  if (await page.locator('#launch').textContent() === 'Nouvelle inscription') await startOver()
  await page.fill('#site', siteUrl + path)
  await page.fill('#email', email)
  await page.click('#launch')
}
const notice = (title) => page.locator('#notice h2', { hasText: title }).waitFor()
/** Point de la page du site (1280 × 800) → clic dans la vue en direct. */
const clickInView = async (x, y) => {
  const box = await page.locator('#canvas').boundingBox()
  await page.mouse.click(box.x + (x / 1280) * box.width, box.y + (y / 800) * box.height)
}

test('champs manquants : complétés au clavier dans la vue en direct, puis reprise', async () => {
  const password = await page.inputValue('#password')
  await launch('/telephone')
  await notice('Il manque des informations')
  assert.deepEqual(await page.locator('#notice li').allTextContents(), ['Téléphone', 'Conditions d’utilisation', 'Confirmation de votre âge'])
  assert.ok(await page.locator('#canvas').isVisible())
  // Les positions viennent de la page du site elle-même, ouverte à côté dans la même taille.
  const twin = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await twin.goto(`${siteUrl}/telephone`)
  const middle = async (selector) => { const b = await twin.locator(selector).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const [phone, terms, age] = [await middle('#tel'), await middle('[name=cgu]'), await middle('[name=majeur]')]
  await twin.close()
  await clickInView(...phone)
  await page.keyboard.type('+212 600')
  await page.keyboard.press('Backspace')
  await clickInView(...terms)
  await clickInView(...age)
  await page.waitForTimeout(500)
  await page.click('#actions button:text("Reprendre")')
  await notice('Compte créé')
  assert.deepEqual({ ...received.telephone[0] }, { email: 'essai@example.com', tel: '+212 60', password, cgu: 'on', majeur: 'on' })
  await page.locator('#stamp', { hasText: 'INSCRIT' }).waitFor()
})

test('le compte est dans le tableau et dans le fichier téléchargé, mot de passe masqué', async () => {
  const row = page.locator('#rows tr').first()
  const { password } = (await app.store.list())[0]
  assert.ok(!(await row.innerText()).includes(password))
  await row.getByLabel('Afficher ou masquer').click()
  assert.ok((await row.innerText()).includes(password))
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')])
  assert.equal(download.suggestedFilename(), 'comptes.csv')
})

test('code reçu par email : saisi dans le bandeau', async () => {
  await launch('/code', 'autre@example.com')
  await notice('Entrez le code reçu')
  await page.fill('#code', '482913')
  await page.click('#codeForm button')
  await notice('Compte créé')
  assert.equal(received.codeVerifie[0].code, '482913')
})

test('doublon : prévenu, puis arrêt en cours de route', async () => {
  await startOver()
  await page.fill('#site', `${siteUrl}/captcha`)
  await page.fill('#email', 'essai@example.com')
  await page.click('#launch')
  await page.locator('#problem', { hasText: 'a déjà un compte noté' }).waitFor()
  await page.click('#problem button')
  await notice('À vous : captcha à résoudre')
  await page.click('#stop')
  await notice('Inscription arrêtée')
  assert.equal(received.captcha, undefined)
})

test('suppression d’une ligne en deux clics, aucune erreur dans la console', async () => {
  const count = await page.locator('#rows tr').count()
  await page.locator('.delete').first().click()
  await page.locator('.delete.sure').click()
  await page.waitForFunction((n) => document.querySelectorAll('#rows tr').length === n, count - 1)
  assert.deepEqual(errors.filter((text) => !/409/.test(text)), [])
})
