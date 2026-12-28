const $ = (id) => document.getElementById(id)
const KEYS = ['gender', 'firstName', 'lastName', 'birthDate', 'country', 'username', 'password']
const STEPS = ['open', 'find', 'fill', 'submit', 'confirm']

let run = null
let socket = null

// --- Échanges avec le serveur ---------------------------------------------------------------------------------------

async function api(path, options = {}) {
  let response
  try {
    response = await fetch(`/api/${path}`, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : {},
      body: options.body && JSON.stringify(options.body),
    })
  } catch {
    throw new Error('L’application ne répond plus. Vérifiez qu’elle est toujours lancée dans le terminal.')
  }
  const data = await response.json().catch(() => ({}))
  if (response.status === 401 && path !== 'login') askLogin()
  if (!response.ok) throw Object.assign(new Error(data.error ?? 'Erreur du serveur.'), data)
  return data
}
const post = (path, body = {}) => api(path, { method: 'POST', body })
const tell = (type, extra = {}) => {
  if (run && socket?.readyState === 1) socket.send(JSON.stringify({ id: run.id, type, ...extra }))
}

function connect(delay = 500) {
  socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`)
  socket.binaryType = 'blob'
  socket.onopen = () => { delay = 500 }
  socket.onmessage = ({ data }) => {
    if (typeof data !== 'string') return drawFrame(data)
    const message = JSON.parse(data)
    if (message.type === 'run') showRun(message.run)
    if (message.type === 'accounts') loadAccounts()
  }
  socket.onclose = () => setTimeout(() => connect(Math.min(delay * 2, 8000)), delay)
}

// --- Fiche ----------------------------------------------------------------------------------------------------------

const readCard = () => Object.fromEntries(KEYS.map((key) => [key, $(key).value]))
const writeCard = (identity) => {
  for (const key of KEYS) if (identity[key] !== undefined && $(key).value !== identity[key]) $(key).value = identity[key]
}
const newIdentity = () => post('identity', { country: $('country').value })

$('shuffle').onclick = async () => writeCard(await newIdentity())
$('newPassword').onclick = async () => writeCard({ password: (await newIdentity()).password })
$('newUsername').onclick = async () => writeCard(await post('username', readCard()))

const remember = (key, value) => { try { localStorage.setItem(key, value) } catch {} }
const recall = (key) => { try { return localStorage.getItem(key) } catch { return null } }
$('country').onchange = () => remember('country', $('country').value)
$('acceptTerms').onchange = () => remember('acceptTerms', $('acceptTerms').checked)

function problem(text, action) {
  $('problem').hidden = !text
  $('problem').textContent = text ?? ''
  if (action) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = action.label
    button.onclick = action.run
    $('problem').append(button)
  }
}

async function launch(again = false) {
  problem()
  $('launch').disabled = true
  try {
    const started = await post('runs', {
      site: $('site').value, email: $('email').value, identity: readCard(), acceptTerms: $('acceptTerms').checked, again,
    })
    canvas.hidden = true
    showRun(started)
    if (matchMedia('(max-width: 1040px)').matches) $('steps').scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch (error) {
    problem(error.message, error.duplicate && { label: 'Créer un autre compte quand même', run: () => launch(true) })
  } finally {
    $('launch').disabled = false
  }
}
$('form').onsubmit = (event) => { event.preventDefault(); launch() }
$('stop').onclick = () => tell('cancel')
$('demo').onclick = () => {
  $('site').value = `${location.origin}/demo/`
  $('email').value ||= 'essai@example.com'
  launch(true)
}

// --- Déroulement ----------------------------------------------------------------------------------------------------

const PAUSE_ACTIONS = {
  default: [['resume', 'Reprendre'], ['created', 'Le compte est créé']],
  form: [['resume', 'Reprendre']],
  blocked: [['resume', 'Reprendre']],
  code: [['created', 'Le compte est créé']],
  unsure: [['created', 'Oui, le compte est créé'], ['verify', 'Oui, il reste l’email à valider'], ['resume', 'Non, réessayer']],
}
const RESULT = {
  created: ['Compte créé', 'ok'], verify: ['Compte créé, email à valider', 'ok'],
  failed: ['L’inscription n’a pas abouti', 'bad'], cancelled: ['Inscription arrêtée', ''],
}

function showRun(next) {
  const previous = run
  run = next
  const active = run?.state === 'running' || run?.state === 'paused'
  const finished = !!run?.result
  const yours = !!run?.open && run.state !== 'running'

  $('card').disabled = !!run && (active || finished)
  $('site').disabled = $('email').disabled = $('acceptTerms').disabled = active
  $('launch').hidden = active
  $('launch').textContent = finished ? 'Nouvelle inscription' : 'Lancer l’inscription'
  $('launch').type = finished ? 'button' : 'submit'
  $('launch').onclick = finished ? reset : null
  $('stop').hidden = !active

  if (run) {
    writeCard(run.identity)
    if (!previous || previous.id !== run.id) {
      if (!$('email').value) $('email').value = run.email
      if (!$('site').value) $('site').value = run.site
    }
  }
  for (const line of document.querySelectorAll('.line')) {
    const used = !!run && line.dataset.roles.split(' ').some((role) => run.filled.includes(role))
    line.classList.toggle('done', used)
    // Une valeur que le site n'a pas demandée n'existe pas chez lui : on la barre une fois l'inscription finie.
    line.classList.toggle('unused', ['created', 'verify'].includes(run?.result?.status) && !used)
  }

  const position = run ? STEPS.indexOf(run.step) : -1
  const success = ['created', 'verify'].includes(run?.result?.status)
  document.querySelectorAll('#steps li').forEach((step, i) => {
    const now = active && i === position
    step.className = success || i < position ? 'past' : now ? `now${run.state === 'paused' ? ' wait' : ''}` : ''
    now ? step.setAttribute('aria-current', 'step') : step.removeAttribute('aria-current')
  })

  showStamp(success ? ['INSCRIT', ''] : run?.result?.status === 'failed' ? ['REFUSÉ', 'bad'] : null)
  showNotice()

  $('address').textContent = run?.pageUrl ?? 'Aucune page ouverte'
  $('closeTab').hidden = !(yours && run.tabs > 1)
  $('browser').classList.toggle('yours', run?.state === 'paused')
  $('browser').classList.toggle('closed', !!run && !run.open && finished)
  $('typing').hidden = !yours
  $('screen').tabIndex = yours ? 0 : -1
  $('empty').hidden = !!run && !canvas.hidden
  $('demo').hidden = !!run

  const lines = run?.log ?? []
  if ($('log').childElementCount !== lines.length || previous?.id !== run?.id) {
    $('log').replaceChildren(...lines.map(({ text }) => Object.assign(document.createElement('li'), { textContent: text })))
    $('log').scrollTop = $('log').scrollHeight
  }
}

function showStamp(mark) {
  const stamp = $('stamp')
  if (!mark) { stamp.hidden = true; return }
  stamp.classList.toggle('bad', mark[1] === 'bad')
  stamp.querySelector('b').textContent = mark[0]
  stamp.querySelector('span').textContent = new Date().toLocaleDateString('fr-FR')
  stamp.hidden = false
}

let noticeKey = ''
function showNotice() {
  const pause = run?.pause
  const result = run?.result
  const key = JSON.stringify([run?.id, pause, result])
  if (key === noticeKey) return
  noticeKey = key
  const notice = $('notice')
  notice.hidden = !pause && !result
  if (notice.hidden) return
  const [title, tone] = pause ? [pause.title, ''] : RESULT[result.status]
  notice.className = `notice ${tone}`
  notice.querySelector('h2').textContent = title
  notice.querySelector('p').textContent = pause?.message ?? result.message
  notice.querySelector('ul').replaceChildren(...(pause?.items ?? []).map((text) => Object.assign(document.createElement('li'), { textContent: text })))
  $('codeForm').hidden = pause?.kind !== 'code'
  if (pause?.kind === 'code') { $('code').value = ''; $('code').focus() }
  const actions = pause ? PAUSE_ACTIONS[pause.kind] ?? PAUSE_ACTIONS.default : []
  $('actions').replaceChildren(...actions.map(([type, label], i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = i === 0 && pause.kind !== 'code' ? 'main' : 'soft'
    button.textContent = label
    button.onclick = () => tell(type)
    return button
  }))
}
$('codeForm').onsubmit = (event) => {
  event.preventDefault()
  if ($('code').value.trim()) tell('code', { value: $('code').value })
}
$('closeTab').onclick = () => tell('closeTab')

async function reset(event) {
  event.preventDefault() // le bouton redevient « Lancer » : ce clic ne doit pas envoyer le formulaire
  tell('cancel')
  canvas.hidden = true
  showRun(null)
  problem()
  $('site').value = ''
  $('site').focus()
  writeCard(await newIdentity())
}

// --- Vue en direct : image reçue, souris et clavier envoyés ---------------------------------------------------------

const canvas = $('canvas')
const context = canvas.getContext('2d')
async function drawFrame(blob) {
  if (!run) return
  const image = await createImageBitmap(blob)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  canvas.hidden = false
  $('empty').hidden = true
}

const interactive = () => run?.open && run.state !== 'running'
const send = (kind, extra) => { if (interactive()) tell('input', { event: { kind, ...extra } }) }
const place = (event) => {
  const box = canvas.getBoundingClientRect()
  return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }
}
let touch = null
let lastMove = 0
canvas.addEventListener('pointerdown', (event) => {
  if (!interactive()) return
  event.preventDefault()
  $('screen').focus({ preventScroll: true })
  canvas.setPointerCapture(event.pointerId)
  if (event.pointerType === 'touch') touch = { y: event.clientY, moved: false }
  else if (event.button === 0) send('down', place(event))
})
canvas.addEventListener('pointermove', (event) => {
  if (touch) { // Au doigt : glisser fait défiler la page, toucher clique.
    const dy = touch.y - event.clientY
    if (!touch.moved && Math.abs(dy) < 8) return
    touch.moved = true
    touch.y = event.clientY
    return send('wheel', { ...place(event), dy: dy * (1280 / canvas.clientWidth) })
  }
  if (Date.now() - lastMove < 30) return
  lastMove = Date.now()
  send('move', place(event))
})
canvas.addEventListener('pointerup', (event) => {
  if (touch) {
    if (!touch.moved) { send('down', place(event)); send('up', place(event)) }
    touch = null
  } else if (event.button === 0) send('up', place(event))
})
canvas.addEventListener('pointercancel', () => { touch = null })
canvas.addEventListener('wheel', (event) => {
  if (!interactive()) return
  event.preventDefault()
  send('wheel', { ...place(event), dy: event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY })
}, { passive: false })

$('screen').addEventListener('keydown', (event) => {
  if (!interactive() || event.target !== $('screen')) return
  if (event.key === 'Escape') return $('screen').blur() // Échap rend le clavier à l'application.
  const command = event.ctrlKey || event.metaKey
  if (command && event.key.toLowerCase() !== 'a' && !event.getModifierState('AltGraph')) return
  if ([...event.key].length > 1 && !/^(Enter|Tab|Backspace|Delete|Home|End|Page|Arrow)/.test(event.key)) return
  event.preventDefault()
  const typed = [...event.key].length === 1
  if (typed && !command) send('text', { text: event.key })
  else send('key', { key: event.key, shift: event.shiftKey, ctrl: command })
})
$('screen').addEventListener('paste', (event) => {
  event.preventDefault()
  send('text', { text: event.clipboardData.getData('text') })
})
$('typing').onsubmit = (event) => {
  event.preventDefault()
  if ($('typed').value) send('text', { text: $('typed').value })
  $('typed').value = ''
}
$('erase').onclick = () => send('key', { key: 'Backspace' })

// --- Comptes --------------------------------------------------------------------------------------------------------

const icon = (name) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  use.setAttribute('href', `#i-${name}`)
  svg.append(use)
  return svg
}
const iconButton = (name, label, onclick) => {
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'icon', title: label, onclick })
  button.setAttribute('aria-label', label)
  button.append(icon(name))
  return button
}

async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text)
  } catch { // Presse-papiers indisponible hors HTTPS : copie par sélection.
    const area = Object.assign(document.createElement('textarea'), { value: text })
    document.body.append(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }
  const [before] = button.children
  button.replaceChildren(icon('check'))
  setTimeout(() => button.replaceChildren(before), 1200)
}

function accountRow(account) {
  const row = document.createElement('tr')
  const cell = (label, content, className = '') => {
    const td = document.createElement('td')
    td.dataset.label = label
    td.className = className
    td.append(content)
    row.append(td)
    return td
  }
  const value = (text, ...buttons) => {
    const box = Object.assign(document.createElement('span'), { className: 'value' })
    const label = Object.assign(document.createElement('span'), { textContent: text })
    box.append(label, ...buttons)
    return [box, label]
  }
  cell('Site', account.site)
  cell('Email', account.email)
  cell('Compte', value(account.username, iconButton('copy', 'Copier le nom de compte', (e) => copy(account.username, e.currentTarget)))[0], 'mono')
  if (account.password) {
    const hidden = '••••••••••••'
    const [box, label] = value(hidden,
      iconButton('eye', 'Afficher ou masquer le mot de passe', () => { label.textContent = label.textContent === hidden ? account.password : hidden }),
      iconButton('copy', 'Copier le mot de passe', (e) => copy(account.password, e.currentTarget)))
    cell('Mot de passe', box, 'mono')
  } else cell('Mot de passe', 'aucun')
  const tone = account.status.startsWith('créé') ? 'ok' : account.status === 'échec' ? 'bad' : ''
  cell('Statut', Object.assign(document.createElement('span'), { className: `status ${tone}`, textContent: account.status }))
  cell('Date', account.createdAt, 'date')
  const remove = Object.assign(document.createElement('button'), { type: 'button', className: 'delete', title: 'Retirer du fichier' })
  remove.setAttribute('aria-label', `Retirer ${account.username} du fichier`)
  remove.append(icon('trash'))
  remove.onclick = async () => {
    if (!remove.classList.contains('sure')) {
      remove.classList.add('sure')
      remove.textContent = 'Retirer ?'
      setTimeout(() => { remove.classList.remove('sure'); remove.replaceChildren(icon('trash')) }, 3000)
      return
    }
    await api(`accounts/${encodeURIComponent(account.id)}`, { method: 'DELETE' }).catch((error) => problem(error.message))
  }
  cell('', remove)
  return row
}

async function loadAccounts() {
  try {
    const accounts = await api('accounts')
    $('rows').replaceChildren(...accounts.map(accountRow))
    $('count').textContent = accounts.length || ''
    $('tableBox').hidden = $('download').hidden = !accounts.length
    $('none').hidden = !!accounts.length
  } catch (error) {
    $('none').hidden = false
    $('none').textContent = error.message
  }
}

// --- Démarrage ------------------------------------------------------------------------------------------------------

function askLogin() {
  if (!$('login').open) $('login').showModal()
}
$('login').addEventListener('cancel', (event) => event.preventDefault())
$('loginForm').onsubmit = async (event) => {
  event.preventDefault()
  try {
    await post('login', { password: $('appPassword').value })
    location.reload()
  } catch (error) {
    $('loginProblem').hidden = false
    $('loginProblem').textContent = error.message
  }
}

async function start() {
  const config = await api('config')
  $('file').textContent = config.file
  $('country').replaceChildren(...Object.entries(config.countries).map(([code, name]) => new Option(name, code)))
  // Pays proposé d'après le fuseau horaire, modifiable et mémorisé.
  const zones = { Casablanca: 'MA', Brussels: 'BE', Zurich: 'CH', Toronto: 'CA', Algiers: 'DZ', Tunis: 'TN', Dakar: 'SN', Abidjan: 'CI', Madrid: 'ES' }
  const city = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').at(-1)
  $('country').value = [recall('country'), zones[city], 'FR'].find((code) => code in config.countries)
  $('acceptTerms').checked = recall('acceptTerms') === 'true'
  writeCard(await newIdentity())
  connect()
  loadAccounts()
}
start().catch((error) => problem(error.message))
