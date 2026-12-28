// Serveur local : interface web, API et vue en direct (WebSocket).
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import express from 'express'
import { WebSocketServer } from 'ws'
import { demoSite } from './demo.js'
import { COUNTRIES, generateIdentity, generateUsername, parseIdentity } from './identity.js'
import { parseEmail, parseSite, Run } from './runner.js'
import { AccountStore } from './store.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOOPBACK = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/i
const KEEP_OPEN_MS = 10 * 60 * 1000

export function createApp({ dataDir, password = '' }) {
  const store = new AccountStore(join(dataDir, 'comptes.csv'))
  const sessions = new Set()
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)
  const server = createServer(app)
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 })
  let run = null
  let closeTimer = null

  // --- Accès : un autre site ouvert dans votre navigateur ne doit pas pouvoir lire ni piloter l'application --------

  const hostname = (host) => {
    try { return new URL(`http://${host}`).hostname } catch { return '' }
  }
  const hostAllowed = (req) => !!password || LOOPBACK.test(hostname(req.headers.host))
  const sameOrigin = (req) => {
    const { origin, host } = req.headers
    if (!origin) return req.headers['sec-fetch-site'] === undefined || ['same-origin', 'none'].includes(req.headers['sec-fetch-site'])
    try { return new URL(origin).host === host } catch { return false }
  }
  const sessionOf = (req) => /(?:^|;\s*)session=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1]
  const loggedIn = (req) => !password || sessions.has(sessionOf(req))

  app.use((req, res, next) => {
    if (!hostAllowed(req)) return res.status(403).send('Accès refusé.')
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
    })
    next()
  })

  app.use('/demo', demoSite())

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (!sameOrigin(req)) return res.status(403).json({ error: 'Requête refusée.' })
    next()
  }, express.json({ limit: '16kb' }))

  let failures = 0
  let lockedUntil = 0
  app.post('/api/login', (req, res) => {
    if (Date.now() < lockedUntil) return res.status(429).json({ error: 'Trop d’essais. Réessayez dans une minute.' })
    const digest = (text) => createHash('sha256').update(String(text ?? '')).digest()
    if (!password || !timingSafeEqual(digest(req.body?.password), digest(password))) {
      if (++failures >= 5) { failures = 0; lockedUntil = Date.now() + 60000 }
      return res.status(401).json({ error: 'Mot de passe incorrect.' })
    }
    failures = 0
    const session = randomUUID()
    sessions.add(session)
    res.cookie('session', session, { httpOnly: true, sameSite: 'strict', secure: req.secure, maxAge: 30 * 86400000 })
    res.json({ ok: true })
  })

  app.use('/api', (req, res, next) => (loggedIn(req) ? next() : res.status(401).json({ error: 'Connexion requise.' })))

  // --- API --------------------------------------------------------------------------------------------------------

  app.get('/api/config', (req, res) => res.json({
    file: store.file,
    countries: Object.fromEntries(Object.entries(COUNTRIES).map(([code, [name]]) => [code, name])),
  }))

  app.post('/api/identity', (req, res) => res.json(generateIdentity({ country: req.body?.country })))

  app.post('/api/username', (req, res) => {
    const person = { firstName: String(req.body?.firstName ?? ''), lastName: String(req.body?.lastName ?? '') }
    const usable = /[a-z]/i.test(person.firstName) && /[a-z]/i.test(person.lastName)
    res.json({ username: generateUsername(usable ? person : generateIdentity()) })
  })

  app.get('/api/accounts', async (req, res) => res.json((await store.list()).reverse()))

  app.get('/api/accounts.csv', (req, res) => res.download(store.file, 'comptes.csv', { dotfiles: 'allow' }, (error) => {
    if (error && !res.headersSent) res.status(404).json({ error: 'Aucun compte enregistré pour le moment.' })
  }))

  app.delete('/api/accounts/:id', async (req, res) => {
    const removed = await store.remove(req.params.id)
    broadcast({ type: 'accounts' })
    res.status(removed ? 200 : 404).json({ ok: removed })
  })

  app.post('/api/runs', async (req, res) => {
    if (run?.active) return res.status(409).json({ error: 'Une inscription est déjà en cours.' })
    let input
    try {
      input = { url: parseSite(req.body?.site), email: parseEmail(req.body?.email), identity: parseIdentity(req.body?.identity) }
    } catch (error) {
      return res.status(400).json({ error: error.message })
    }
    const known = (await store.list()).find((account) =>
      account.site === input.url.host && account.email.toLowerCase() === input.email.toLowerCase() && account.status !== 'échec')
    if (known && !req.body?.again) {
      return res.status(409).json({ duplicate: true, error: `Cet email a déjà un compte noté pour ${known.site} (${known.username}).` })
    }
    if (run?.active) return res.status(409).json({ error: 'Une inscription est déjà en cours.' })

    clearTimeout(closeTimer)
    const previous = run
    const current = new Run({ id: randomUUID(), ...input, acceptTerms: req.body?.acceptTerms === true, store })
    run = current
    let sent = ''
    current.on('change', () => {
      if (run !== current) return
      const message = JSON.stringify({ type: 'run', run: current })
      if (message !== sent) broadcastRaw(sent = message)
    })
    current.on('accounts', () => broadcast({ type: 'accounts' }))
    current.on('frame', (frame) => { if (run === current) broadcastRaw(frame) })
    await previous?.close()
    current.start().then(() => {
      // La page reste consultable un moment, puis le navigateur se ferme.
      if (run === current) closeTimer = setTimeout(() => current.close(), KEEP_OPEN_MS).unref()
    })
    res.status(201).json(current)
  })

  // --- Vue en direct ----------------------------------------------------------------------------------------------

  const broadcastRaw = (data) => {
    for (const socket of sockets.clients) {
      // Un client lent saute des images plutôt que de prendre du retard.
      if (socket.readyState === 1 && (typeof data === 'string' || socket.bufferedAmount < 1e6)) socket.send(data)
    }
  }
  const broadcast = (message) => broadcastRaw(JSON.stringify(message))

  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/ws' || !hostAllowed(req) || !req.headers.origin || !sameOrigin(req) || !loggedIn(req)) return socket.destroy()
    sockets.handleUpgrade(req, socket, head, (client) => sockets.emit('connection', client))
  })

  sockets.on('connection', (client) => {
    client.send(JSON.stringify({ type: 'run', run }))
    if (run?.live.lastFrame) client.send(run.live.lastFrame)
    client.on('error', () => {})
    client.on('message', (data) => {
      let message
      try { message = JSON.parse(data) } catch { return }
      if (!run || message?.id !== run.id) return
      if (message.type === 'input' && message.event) run.input(message.event)
      else if (message.type === 'cancel') {
        if (run.active) return void run.cancel()
        const finished = run // « Nouvelle inscription » : on oublie la précédente.
        run = null
        clearTimeout(closeTimer)
        finished.close()
        broadcast({ type: 'run', run: null })
      }
      else if (message.type === 'closeTab') run.closeTab()
      else if (['resume', 'created', 'verify', 'code'].includes(message.type)) run.act(message.type, message.value)
    })
  })

  // --- Fichiers de l'interface ------------------------------------------------------------------------------------

  const require = createRequire(import.meta.url)
  const font = (name, file) => join(dirname(require.resolve(`${name}/package.json`)), 'files', file)
  const fonts = {
    'bricolage.woff2': font('@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2'),
    'mono-400.woff2': font('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff2'),
    'mono-500.woff2': font('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff2'),
  }
  app.get('/fonts/:name', (req, res) => (fonts[req.params.name]
    ? res.sendFile(fonts[req.params.name], { maxAge: '30d', dotfiles: 'allow' })
    : res.sendStatus(404)))
  app.use((req, res, next) => {
    res.set('Content-Security-Policy', "default-src 'self'; img-src 'self' blob: data:; connect-src 'self' ws: wss:; style-src 'self'; frame-ancestors 'none'")
    next()
  }, express.static(join(root, 'public')))

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    const status = error.status ?? 500
    if (status >= 500) console.error(error)
    res.status(status).json({ error: status < 500 ? 'Requête invalide.' : error.message })
  })

  return {
    server,
    store,
    get run() { return run },
    async stop() {
      clearTimeout(closeTimer)
      if (run?.active) await run.cancel()
      else await run?.close()
      for (const socket of sockets.clients) socket.terminate()
      await new Promise((done) => { server.close(done); server.closeAllConnections() })
    },
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3000)
  const host = process.env.HOST || '127.0.0.1'
  const password = process.env.APP_PASSWORD || ''
  if (!password && !LOOPBACK.test(host)) {
    console.error('HOST rend l’application accessible depuis le réseau : définissez APP_PASSWORD pour la protéger.')
    process.exit(1)
  }
  const app = createApp({ dataDir: resolve(root, process.env.DATA_DIR || 'donnees'), password })
  app.server.on('error', (error) => {
    console.error(error.code === 'EADDRINUSE' ? `Le port ${port} est déjà pris. Essayez : PORT=${port + 1} npm start` : error)
    process.exit(1)
  })
  app.server.listen(port, host, () => {
    console.log(`\n  Guichet est prêt : http://${LOOPBACK.test(host) ? 'localhost' : host}:${port}\n  Comptes notés dans : ${app.store.file}\n  Pour arrêter : Ctrl+C\n`)
  })
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => app.stop().finally(() => process.exit(0)))
}
