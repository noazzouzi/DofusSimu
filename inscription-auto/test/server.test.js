// L'application garde des mots de passe : un autre site, ou un inconnu sur le réseau, ne doit rien pouvoir lire ni lancer.
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { WebSocket } from 'ws'
import { createApp } from '../src/server.js'

const dir = await mkdtemp(join(tmpdir(), 'guichet-'))
const listen = async (options) => {
  const app = createApp({ dataDir: dir, ...options })
  await new Promise((done) => app.server.listen(0, '127.0.0.1', done))
  return { ...app, port: app.server.address().port }
}
const open = await listen({})
const locked = await listen({ password: 'secret-long' })
after(async () => {
  await Promise.all([open.stop(), locked.stop()])
  await rm(dir, { recursive: true, force: true })
})

const call = ({ port }, path, { method = 'GET', headers = {}, body } = {}) => new Promise((done, fail) => {
  const req = request({ port, host: '127.0.0.1', path, method, headers: { ...(body && { 'content-type': 'application/json' }), ...headers } }, (res) => {
    let text = ''
    res.on('data', (part) => { text += part })
    res.on('end', () => done({ status: res.statusCode, headers: res.headers, text }))
  })
  req.on('error', fail)
  req.end(body && JSON.stringify(body))
})
const socketOpens = ({ port }, headers) => new Promise((done) => {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`, { headers })
  socket.on('open', () => { socket.terminate(); done(true) })
  socket.on('error', () => done(false))
})

test('usage local : même origine acceptée, autre site et faux nom d’hôte refusés', async () => {
  const own = `http://127.0.0.1:${open.port}`
  assert.equal((await call(open, '/api/accounts')).status, 200)
  assert.equal((await call(open, '/api/identity', { method: 'POST', body: {}, headers: { origin: own } })).status, 200)
  assert.equal((await call(open, '/api/identity', { method: 'POST', body: {}, headers: { origin: 'https://pirate.example' } })).status, 403)
  assert.equal((await call(open, '/api/accounts', { headers: { 'sec-fetch-site': 'cross-site' } })).status, 403)
  assert.equal((await call(open, '/api/accounts', { headers: { host: 'pirate.example' } })).status, 403)
  assert.equal(await socketOpens(open, { origin: own }), true)
  assert.equal(await socketOpens(open, { origin: 'https://pirate.example' }), false)
  assert.equal(await socketOpens(open, {}), false)
})

test('avec APP_PASSWORD : rien sans connexion, blocage après cinq erreurs', async () => {
  const origin = `http://127.0.0.1:${locked.port}`
  for (const path of ['/api/accounts', '/api/accounts.csv', '/api/config']) assert.equal((await call(locked, path)).status, 401)
  assert.equal(await socketOpens(locked, { origin }), false)
  const login = await call(locked, '/api/login', { method: 'POST', body: { password: 'secret-long' }, headers: { origin } })
  assert.equal(login.status, 200)
  const cookie = login.headers['set-cookie'][0]
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /SameSite=Strict/)
  const headers = { origin, cookie: cookie.split(';')[0] }
  assert.equal((await call(locked, '/api/accounts', { headers })).status, 200)
  assert.equal(await socketOpens(locked, headers), true)
  for (let i = 0; i < 5; i++) assert.equal((await call(locked, '/api/login', { method: 'POST', body: { password: 'non' } })).status, 401)
  assert.equal((await call(locked, '/api/login', { method: 'POST', body: { password: 'secret-long' } })).status, 429)
})

test('saisies invalides : message clair, aucune inscription lancée', async () => {
  const identity = JSON.parse((await call(open, '/api/identity', { method: 'POST', body: {} })).text)
  const start = (body) => call(open, '/api/runs', { method: 'POST', body: { site: 'exemple.fr', email: 'a@exemple.fr', identity, ...body } })
  for (const [bad, message] of [[{ site: 'file:///etc/passwd' }, /site/], [{ email: 'rien' }, /email/], [{ identity: { ...identity, password: '' } }, /Mot de passe/]]) {
    const { status, text } = await start(bad)
    assert.equal(status, 400)
    assert.match(JSON.parse(text).error, message)
  }
  assert.equal(open.run, null)
})

test('même site et même email : l’application prévient avant un doublon', async () => {
  await open.store.save({ site: 'exemple.fr', email: 'A@exemple.fr', username: 'deja', password: 'x', status: 'créé' })
  const identity = JSON.parse((await call(open, '/api/identity', { method: 'POST', body: {} })).text)
  const { status, text } = await call(open, '/api/runs', { method: 'POST', body: { site: 'https://exemple.fr/inscription', email: 'a@exemple.fr', identity } })
  assert.equal(status, 409)
  assert.equal(JSON.parse(text).duplicate, true)
})
