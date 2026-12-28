// Une inscription, du début à la fin : ouvrir le site, trouver le formulaire, le remplir, l'envoyer, vérifier.
// Dès qu'une étape demande un humain (captcha, code reçu par email, champ inconnu), l'inscription se met en pause
// et l'utilisateur prend la main dans la vue en direct. Aucun captcha n'est résolu ni contourné.
import { EventEmitter } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import { chromium } from 'playwright'
import {
  chooseOption, classifyFields, findCookieButton, findSignupForm, findSignupLink, formatBirthDate, isUsernameTaken,
  isRefused, looksBlocked, pickSubmit, radioGender, readOutcome,
} from './forms.js'
import { generatePassword, generateUsername } from './identity.js'
import { LiveView, VIEWPORT } from './live.js'
import { scanCaptcha, scanFrame } from './page-scan.js'
import { STATUS } from './store.js'

const MAX_ROUNDS = 12
const TYPING_DELAY = 22

export const LABELS = {
  email: 'Email', emailConfirm: 'Confirmation de l’email', password: 'Mot de passe', passwordConfirm: 'Confirmation du mot de passe',
  username: 'Nom de compte', firstName: 'Prénom', lastName: 'Nom', fullName: 'Nom complet', birthDate: 'Date de naissance',
  birthDay: 'Jour de naissance', birthMonth: 'Mois de naissance', birthYear: 'Année de naissance', gender: 'Civilité',
  country: 'Pays', terms: 'Conditions d’utilisation', phone: 'Téléphone', age: 'Confirmation de votre âge',
  captchaText: 'Captcha', code: 'Code reçu', currentPassword: 'Mot de passe actuel',
}

export class CancelledError extends Error {}

/** Adresse saisie par l'utilisateur → URL http(s). */
export function parseSite(input) {
  const text = String(input ?? '').trim()
  if (!text) throw new Error('Entrez l’adresse du site.')
  const local = /^(localhost|127\.|\[::1\])/i.test(text)
  let url
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `${local ? 'http' : 'https'}://${text}`)
  } catch {
    throw new Error('Cette adresse de site n’est pas valide.')
  }
  if (!['http:', 'https:'].includes(url.protocol) || !(url.hostname.includes('.') || url.hostname === 'localhost' || url.hostname.startsWith('['))) {
    throw new Error('Cette adresse de site n’est pas valide.')
  }
  return url
}

export function parseEmail(input) {
  const email = String(input ?? '').trim()
  if (email.length > 254 || !/^[^\s@;,"<>]+@[^\s@;,"<>]+\.[^\s@;,"<>]{2,}$/.test(email)) throw new Error('Cette adresse email n’est pas valide.')
  return email
}

export async function launchBrowser() {
  return chromium.launch({
    headless: process.env.HEADED !== '1',
    executablePath: process.env.CHROMIUM_PATH || undefined,
    chromiumSandbox: process.platform !== 'linux',
  })
}

export class Run extends EventEmitter {
  #browser = null
  #context = null
  #page = null
  #action = null
  #wake = null
  #cancelled = false
  #account = null
  #notices = []
  #visitedLinks = new Set()
  #submitted = false
  #refused = false
  #wrongAddress = false
  #followed = new WeakSet()

  constructor({ id, url, email, identity, acceptTerms, store }) {
    super()
    this.id = id
    this.url = url
    this.email = email
    this.identity = { ...identity }
    this.acceptTerms = acceptTerms
    this.store = store
    this.state = 'running' // running | paused | done | failed | cancelled
    this.step = 'open' // open | find | fill | submit | confirm
    this.pause = null
    this.filled = []
    this.log = []
    this.result = null
    this.live = new LiveView((frame) => this.emit('frame', frame))
  }

  toJSON() {
    const pages = this.#context?.pages().length ?? 0
    return {
      id: this.id, site: this.url.host, email: this.email, identity: this.identity, state: this.state, step: this.step,
      pause: this.pause, filled: this.filled, log: this.log, result: this.result, tabs: pages,
      pageUrl: this.#page && !this.#page.isClosed() ? this.#page.url() : this.url.href, open: pages > 0,
    }
  }

  get active() {
    return this.state === 'running' || this.state === 'paused'
  }

  // --- Commandes de l'utilisateur ---------------------------------------------------------------------------------

  /** resume | created | verify | code (avec `value`) */
  act(type, value) {
    if (this.state !== 'paused') return
    this.#action = { type, value }
    this.#wake?.()
  }

  input(event) {
    if (this.state !== 'running') this.live.input(event)
  }

  async closeTab() {
    const pages = this.#context?.pages() ?? []
    if (this.state !== 'running' && pages.length > 1) await this.#page.close().catch(() => {})
  }

  async cancel() {
    this.#cancelled = true
    this.#wake?.()
    await this.close()
  }

  async close() {
    const browser = this.#browser
    this.#browser = null
    this.#context = null
    await browser?.close().catch(() => {})
    this.#changed()
  }

  // --- Déroulement ------------------------------------------------------------------------------------------------

  async start() {
    try {
      await this.#run()
      this.state = 'done'
    } catch (error) {
      this.pause = null
      if (this.#submitted && this.#refused) await this.#saveAccount(STATUS.failed).catch(() => {})
      if (this.#cancelled || error instanceof CancelledError) {
        this.state = 'cancelled'
        this.result = { status: 'cancelled', message: !this.#submitted
          ? 'Inscription arrêtée. Rien n’a été envoyé.'
          : this.#refused
            ? 'Inscription arrêtée. Le site avait refusé le formulaire : le compte est noté « échec ».'
            : 'Arrêtée après l’envoi du formulaire : le compte est noté « non confirmé » dans le fichier.' }
      } else {
        this.state = 'failed'
        this.result = { status: 'failed', message: explain(error) }
        if (this.result.message === UNEXPECTED) console.error(error)
      }
      await this.close()
    }
    this.#changed()
  }

  async #run() {
    this.#say('Ouverture du site…')
    this.#browser = await launchBrowser()
    this.#checkCancelled()
    this.#context = await this.#browser.newContext({ viewport: VIEWPORT, locale: 'fr-FR', acceptDownloads: false })
    this.#context.setDefaultTimeout(8000)
    this.#context.on('page', (page) => this.#follow(page).catch((error) => {
      if (this.active && !page.isClosed()) console.error('Vue en direct indisponible :', error.message)
    }))
    const page = await this.#context.newPage() // suivi par l'événement « page » ci-dessus
    const response = await page.goto(this.url.href, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await this.#settle()

    // Les pages « vérification en cours, patientez » passent souvent seules : on attend avant de solliciter l'utilisateur.
    const status = response?.status()
    const first = await this.#scan()
    let blocked = looksBlocked(first, status)
    if (isRefused(first, status) && !(await this.#captcha()).present) {
      await sleep(3000) // le temps qu'une éventuelle vérification automatique s'affiche
      if (isRefused(await this.#scan(), status) && !(await this.#captcha()).present) {
        throw expected(`Le site refuse l’accès à ce navigateur (erreur ${status}). Rien n’a été envoyé : inscrivez-vous à la main sur ce site.`)
      }
    }
    this.#wrongAddress = [404, 405].includes(status) && !blocked
    if (blocked) this.#say('Le site vérifie la connexion, patientez…')
    for (let i = 0; i < 10 && blocked; i++) {
      await sleep(1200)
      blocked = looksBlocked(await this.#scan())
    }
    if (blocked) {
      await this.#ask('blocked', {
        title: 'Le site vérifie que vous êtes humain',
        message: 'Passez la vérification dans la fenêtre, puis reprenez. Si la page reste bloquée, ce site refuse les navigateurs pilotés : inscrivez-vous à la main.',
        until: async () => !looksBlocked(await this.#scan()),
      })
    }

    let usernameRetries = 0
    let skipCaptcha = false
    for (let round = 0; round < MAX_ROUNDS; round++) {
      this.#checkCancelled()
      const form = await this.#findForm()
      if (form.verdict) return this.#finish(form.verdict)
      this.#go('fill')
      const missing = await this.#fill(form)
      if (missing.length) {
        const action = await this.#ask('fields', {
          title: 'Il manque des informations',
          message: 'Le site demande des champs que l’application ne peut pas remplir à votre place. Complétez-les dans la fenêtre, puis reprenez.',
          items: missing,
        })
        if (action.verdict) return this.#finish(action.verdict)
      }

      const captcha = await this.#captcha()
      if (!skipCaptcha && captcha.present && !captcha.solved) {
        const action = await this.#askCaptcha()
        if (action.verdict) return this.#finish(action.verdict)
      }
      skipCaptcha = false

      const before = await this.#scan()
      await this.#submit(form)
      let outcome = await this.#outcome(before, form)

      if (outcome.kind === 'captcha') {
        const action = await this.#askCaptcha(before)
        if (action.verdict) return this.#finish(action.verdict)
        skipCaptcha = true
        outcome = await this.#outcome(before, form, 5000)
        // Captcha résolu mais formulaire toujours là : il faut l'envoyer de nouveau.
        if (outcome.kind === 'unsure' && findSignupForm(await this.#scan())) continue
      }
      while (outcome.kind === 'code') {
        const action = await this.#ask('code', {
          title: 'Entrez le code reçu',
          message: `Le site a envoyé un code à ${this.email}. Collez-le ici, l’application le saisit et valide.`,
          items: outcome.messages,
          until: () => this.#verdictSince(before),
        })
        if (action.verdict) return this.#finish(action.verdict)
        const screen = await this.#scan()
        if (action.type === 'code') await this.#typeCode(String(action.value ?? ''))
        outcome = await this.#outcome(screen, null, 10000)
      }

      if (outcome.verdict) return this.#finish(outcome.verdict)
      if (outcome.kind === 'next') continue
      if (outcome.kind === 'error') {
        this.#refused = true
        if (isUsernameTaken(outcome.messages) && usernameRetries++ < 2) {
          this.identity.username = generateUsername(this.identity)
          this.#say(`Nom de compte déjà pris : nouvel essai avec « ${this.identity.username} ».`)
          await this.#clearRole('username')
          continue
        }
        const action = await this.#ask('error', {
          title: 'Le site refuse le formulaire',
          message: 'Corrigez dans la fenêtre, puis reprenez : l’application complète et renvoie le formulaire.',
          items: outcome.messages.slice(0, 5),
          until: () => this.#verdictSince(before),
        })
        if (action.verdict) return this.#finish(action.verdict)
        continue
      }
      const action = await this.#ask('unsure', {
        title: 'L’inscription a-t-elle réussi ?',
        message: 'Le formulaire est parti, mais la réponse du site n’est pas claire. Regardez la fenêtre et choisissez.',
        until: () => this.#verdictSince(before),
      })
      if (action.verdict) return this.#finish(action.verdict)
    }
    throw expected('Trop d’étapes sans aboutir. Terminez l’inscription à la main sur le site.')
  }

  async #finish(verdict) {
    this.#go('confirm')
    await this.#saveAccount(verdict === 'verify' ? STATUS.verify : STATUS.created)
    this.result = {
      status: verdict,
      message: verdict === 'verify'
        ? `Le site a écrit à ${this.email} : ouvrez cet email pour activer le compte. Le mot de passe est noté dans le fichier.`
        : 'Le nom de compte et le mot de passe sont notés dans le fichier.',
    }
    this.#say(this.result.message)
  }

  // --- Trouver le formulaire --------------------------------------------------------------------------------------

  async #findForm() {
    this.#go('find')
    for (let hop = 0; ; hop++) {
      await this.#dismissCookies()
      let scan = await this.#scan()
      let form = findSignupForm(scan)
      if (!form) { // Certaines pages dessinent leur formulaire après coup.
        await sleep(1200)
        scan = await this.#scan()
        form = findSignupForm(scan)
      }
      if (form) return { ...form, lang: scan.lang }
      const link = hop < 4 && !this.#submitted ? findSignupLink(scan, this.#visitedLinks) : null
      if (link) {
        this.#visitedLinks.add(`${link.text}|${link.href}`)
        this.#say(`Je suis « ${link.text} »…`)
        await this.#click(link)
        await this.#settle()
        continue
      }
      const action = await this.#ask('form', {
        title: 'Je ne trouve pas le formulaire d’inscription',
        message: this.#wrongAddress ? 'Cette adresse ne s’ouvre pas comme une page : c’est peut-être celle qui reçoit les données. Arrêtez, puis relancez avec l’adresse de la page où le formulaire s’affiche.' : 'Affichez-le dans la fenêtre (menu, bouton « S’inscrire »…), puis reprenez. Vous pouvez aussi relancer avec l’adresse exacte de la page d’inscription.',
      })
      if (action.verdict) return action
      hop = 0
    }
  }

  async #dismissCookies() {
    for (let i = 0; i < 2; i++) {
      const button = findCookieButton(await this.#scan())
      if (!button) return
      this.#say(`Bannière de cookies : « ${button.text} ».`)
      await this.#click(button)
      await sleep(600)
    }
  }

  // --- Remplir ----------------------------------------------------------------------------------------------------

  /** Remplit les champs vides ou refusés. Renvoie les libellés des champs obligatoires laissés à l'utilisateur. */
  async #fill(form) {
    this.#say('Remplissage du formulaire…')
    this.#adaptSecrets(form.fields)
    const missing = []
    const radiosDone = new Set()
    for (const field of form.fields) {
      this.#checkCancelled()
      const label = shortLabel(field)
      if (field.type === 'radio') {
        const key = field.name || field.context
        if (radiosDone.has(key)) continue
        const group = form.fields.filter((f) => f.type === 'radio' && (f.name || f.context) === key)
        radiosDone.add(key)
        if (group.some((f) => f.checked)) continue
        const match = field.role === 'gender' && group.find((f) => radioGender(f) === this.identity.gender)
        if (match && await this.#check(match)) this.#markFilled('gender')
        else if (group.some((f) => f.required)) missing.push(field.context || label)
        continue
      }
      if (field.type === 'checkbox') {
        if (field.checked) continue
        if (field.role === 'terms' && this.acceptTerms && await this.#check(field)) this.#markFilled('terms')
        else if (field.required || field.role === 'terms') missing.push(label)
        continue
      }
      if (field.value && !field.invalid && !this.#mustReplace(field) && !this.#isUnset(field)) {
        this.#markFilled(field.role)
        continue
      }
      let done = false
      if (field.tag === 'select') {
        const option = chooseOption(field, this.identity)
        done = !!option && await this.#select(field, option)
      } else {
        const value = this.#valueFor(field, form.lang)
        done = !!value && await this.#type(field, value)
      }
      if (done) this.#markFilled(field.role)
      else if (field.required) missing.push(label)
    }
    return [...new Set(missing)]
  }

  /** Le mot de passe et le nom de compte respectent les limites annoncées par le site. */
  #adaptSecrets(fields) {
    const limits = (roles) => fields.filter((f) => roles.includes(f.role) && f.tag === 'input')
    const adapt = (key, roles, generate) => {
      const inputs = limits(roles)
      const max = Math.min(...inputs.map((f) => f.maxLength || Infinity))
      const min = Math.max(0, ...inputs.map((f) => f.minLength))
      const patterns = inputs.map((f) => toRegExp(f.pattern)).filter(Boolean)
      const fits = (value) => value.length <= max && value.length >= min && patterns.every((p) => p.test(value))
      if (!inputs.length || fits(this.identity[key])) return
      const length = Math.min(max, Math.max(min, this.identity[key].length))
      for (let i = 0; i < 300; i++) {
        const value = generate(length)
        if (!fits(value)) continue
        this.identity[key] = value
        this.#say(`${LABELS[key]} adapté aux règles du site.`)
        return
      }
    }
    adapt('password', ['password', 'passwordConfirm'], (length) => generatePassword(length))
    adapt('username', ['username'], (length) => generateUsername(this.identity, Math.max(length, 4)))
  }

  // Un mot de passe adapté (ou corrigé à la main dans un seul des deux champs) doit être le même partout.
  #mustReplace(field) {
    return ['password', 'passwordConfirm'].includes(field.role) && field.value !== this.identity.password
  }

  /** « Jour », « -- Choisir -- »… : une liste restée sur son option de départ. */
  #isUnset(field) {
    if (field.tag !== 'select') return false
    const index = field.options.findIndex((o) => o.value === field.value)
    const option = field.options[index]
    if (!option || option.disabled || ['', '0', '-1'].includes(option.value)) return true
    const mine = ['birthDay', 'birthMonth', 'birthYear', 'gender'].includes(field.role)
    return mine && (index === 0 || !this.filled.includes(field.role))
  }

  #valueFor(field, lang) {
    const { firstName, lastName, username, password, birthDate, country } = this.identity
    const [year, month, day] = birthDate.split('-')
    switch (field.role) {
      case 'email': case 'emailConfirm': return this.email
      case 'password': case 'passwordConfirm': return password
      case 'username': return username
      case 'firstName': return firstName
      case 'lastName': return lastName
      case 'fullName': return `${firstName} ${lastName}`
      case 'birthDate': return formatBirthDate(field, birthDate, lang)
      case 'birthDay': return field.type === 'number' ? String(Number(day)) : day
      case 'birthMonth': return field.type === 'number' ? String(Number(month)) : month
      case 'birthYear': return year
      case 'country': return field.tag === 'input' ? new Intl.DisplayNames(['fr'], { type: 'region' }).of(country) : null
      default: return null
    }
  }

  async #type(field, value) {
    const input = this.#locate(field)
    try {
      await input.scrollIntoViewIfNeeded()
      await input.fill('')
      if (field.type === 'date') await input.fill(value)
      else {
        await input.pressSequentially(value, { delay: TYPING_DELAY })
        if (await input.inputValue() !== value) await input.fill(value)
      }
      await input.blur()
      return true
    } catch (error) {
      this.#checkCancelled()
      return false
    }
  }

  async #select(field, option) {
    try {
      await this.#locate(field).selectOption({ value: option.value }, { force: field.proxied })
      return true
    } catch {
      this.#checkCancelled()
      return false
    }
  }

  async #check(field) {
    const box = this.#locate(field)
    try {
      await box.check({ timeout: 1500 })
    } catch { // Case habillée : on clique son label, comme un visiteur.
      this.#checkCancelled()
      await box.evaluate((el) => (el.labels?.[0] ?? el).click()).catch(() => {})
    }
    return box.isChecked().catch(() => false)
  }

  async #clearRole(role) {
    const scan = await this.#scan()
    for (const field of classifyFields(scan.fields).filter((f) => f.role === role && f.visible)) {
      await this.#locate(field).fill('').catch(() => {})
    }
  }

  // --- Envoyer et lire la réponse ---------------------------------------------------------------------------------

  async #submit(form) {
    this.#go('submit')
    let scan = await this.#scan()
    let button = pickSubmit(scan, form.group)
    for (let i = 0; i < 8 && button?.disabled; i++) {
      await sleep(500)
      scan = await this.#scan()
      button = pickSubmit(scan, form.group)
    }
    // Le compte est noté AVANT l'envoi : même si tout s'arrête ensuite, le mot de passe n'est pas perdu.
    await this.#syncAccount()
    this.#refused = false
    if (this.filled.includes('password')) await this.#saveAccount(STATUS.pending)
    this.#checkCancelled()
    this.#say(button ? `Envoi : « ${button.text || 'Valider'} »…` : 'Envoi du formulaire…')
    this.#submitted ||= this.filled.includes('password')
    if (button) await this.#click(button)
    else {
      const last = form.fields.findLast((f) => f.tag === 'input' && !['checkbox', 'radio'].includes(f.type))
      await this.#locate(last).press('Enter')
    }
  }

  async #outcome(before, form, timeout = 15000) {
    this.#go('confirm')
    const known = new Set(before.lines)
    const oldErrors = new Set(before.errors)
    const signature = (fields) => fields.filter((f) => f.visible).map((f) => `${f.role}:${f.name || f.domId || f.label}`).sort().join('|')
    const oldSignature = signature(classifyFields(before.fields))
    const started = Date.now()
    let errorsSeen = 0
    let messages = []
    let codeShown = false
    await sleep(700)
    while (Date.now() - started < timeout) {
      this.#checkCancelled()
      const captcha = await this.#captcha()
      if (captcha.challenge && !captcha.solved) return { kind: 'captcha' }
      const scan = await this.#scan()
      const fields = classifyFields(scan.fields).filter((f) => f.visible)
      const answer = readOutcome([...scan.lines.filter((line) => !known.has(line)), ...this.#notices])
      const newErrors = scan.errors.filter((text) => !oldErrors.has(text) && !readOutcome([text]).verdict)
      const next = findSignupForm(scan)
      const changed = signature(fields) !== oldSignature

      if (fields.some((f) => f.role === 'code') && (changed || !form)) {
        if (form) return { kind: 'code' }
        messages = dedupe([...newErrors, ...answer.errors])
        if (messages.length && ++errorsSeen >= 2) return { kind: 'code', messages }
        codeShown = true
        await sleep(500)
        continue
      }
      codeShown = false
      // Le message de réussite compte si le formulaire a disparu, ou s'il a été vidé sans erreur.
      const emptied = next && !newErrors.length && next.fields.every((f) => f.role !== 'email' || !f.value)
      if (answer.verdict && (!next || changed || emptied)) return { verdict: answer.verdict }
      // Une étape suivante : d'autres champs d'inscription sont apparus.
      if (next && changed && !newErrors.length && next.fields.some((f) => !f.value)) return { kind: 'next' }

      const invalid = form && !changed ? fields.filter((f) => f.group === form.group && f.validationMessage) : []
      messages = dedupe([...newErrors, ...answer.errors, ...invalid.map((f) => `${shortLabel(f)} : ${f.validationMessage}`)])
      if (messages.length && (next || !changed) && ++errorsSeen >= 3) return { kind: 'error', messages }
      if (changed && !next && !messages.length && Date.now() - started > 6000) break
      await sleep(500)
    }
    if (codeShown) return { kind: 'code', messages }
    return messages.length ? { kind: 'error', messages } : { kind: 'unsure' }
  }

  /** Pendant une pause, repère une inscription que l'utilisateur a terminée lui-même. */
  async #verdictSince(before) {
    const scan = await this.#scan()
    const known = new Set(before.lines)
    const { verdict } = readOutcome([...scan.lines.filter((line) => !known.has(line)), ...this.#notices])
    return verdict && !findSignupForm(scan) ? verdict : null
  }

  async #typeCode(code) {
    const scan = await this.#scan()
    const field = classifyFields(scan.fields).find((f) => f.role === 'code' && f.visible)
    if (!field || !code.trim()) return
    const input = this.#locate(field)
    await input.fill('').catch(() => {})
    await input.focus()
    // Au clavier : les saisies en plusieurs cases passent seules d'une case à l'autre.
    await this.#page.keyboard.type(code.trim(), { delay: 60 })
    await sleep(600)
    const after = await this.#scan()
    const button = pickSubmit(after, field.group)
    if (button && !button.disabled) await this.#click(button).catch(() => {})
  }

  // --- Pauses -----------------------------------------------------------------------------------------------------

  /**
   * Rend la main à l'utilisateur. Se termine sur son action, ou seule quand `until` renvoie une valeur vraie.
   * Renvoie { type } et, si le compte est créé, { verdict }.
   */
  async #ask(kind, { title, message, items = [], until }) {
    this.pause = { kind, title, message, items }
    this.state = 'paused'
    this.#action = null
    this.#say(title)
    try {
      while (true) {
        if (!this.#action) {
          await new Promise((resolve) => {
            const timer = setTimeout(resolve, 1000)
            this.#wake = () => { clearTimeout(timer); resolve() }
          })
        }
        this.#checkCancelled()
        await this.#syncAccount()
        const action = this.#action
        if (action) return ['created', 'verify'].includes(action.type) ? { ...action, verdict: action.type } : action
        const reached = await until?.().catch(() => null)
        if (reached) return { type: 'auto', verdict: ['created', 'verify'].includes(reached) ? reached : undefined }
        this.#changed()
      }
    } finally {
      this.pause = null
      this.#action = null
      this.#wake = null
      this.state = 'running'
      this.#changed()
    }
  }

  #askCaptcha(before) {
    return this.#ask('captcha', {
      title: 'À vous : captcha à résoudre',
      message: 'Résolvez-le dans la fenêtre. L’application reprend toute seule dès que c’est fait.',
      until: async () => {
        const captcha = await this.#captcha()
        return captcha.solved || !captcha.present || (before && this.#verdictSince(before))
      },
    })
  }

  // --- Compte -----------------------------------------------------------------------------------------------------

  /** Relit le formulaire : si l'utilisateur a changé une valeur à la main, c'est elle qui sera notée. */
  async #syncAccount() {
    const scan = await this.#scan().catch(() => null)
    const form = scan && findSignupForm(scan)
    if (!form) return
    const read = (role) => form.fields.find((f) => f.role === role)?.value
    for (const key of ['username', 'password']) {
      const value = read(key)
      if (value && this.filled.includes(key)) this.identity[key] = value
    }
    const email = read('email')
    if (email && this.filled.includes('email')) this.email = email
  }

  async #saveAccount(status) {
    const { firstName, lastName, birthDate, username, password } = this.identity
    const used = (key, value) => (this.filled.includes(key) ? value : '')
    this.#account = await this.store.save({
      id: this.#account?.id,
      site: this.url.host,
      email: this.email,
      username: used('username', username) || this.email,
      password: used('password', password),
      firstName: this.filled.includes('fullName') ? firstName : used('firstName', firstName),
      lastName: this.filled.includes('fullName') ? lastName : used('lastName', lastName),
      birthDate: this.filled.some((role) => role.startsWith('birth')) ? birthDate : '',
      status,
    })
    this.emit('accounts')
  }

  // --- Navigateur -------------------------------------------------------------------------------------------------

  async #follow(page) {
    if (this.#followed.has(page)) return
    this.#followed.add(page)
    this.#page = page
    page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) this.#changed() })
    page.on('dialog', async (dialog) => {
      if (dialog.type() === 'alert') {
        this.#notices.push(dialog.message())
        this.#say(`Message du site : ${dialog.message().slice(0, 200)}`)
      }
      await (['alert', 'beforeunload'].includes(dialog.type()) ? dialog.accept() : dialog.dismiss()).catch(() => {})
    })
    page.on('close', () => {
      const others = this.#context?.pages().filter((p) => !p.isClosed()) ?? []
      if (this.#page !== page || !others.length) return
      this.#page = others.at(-1)
      this.live.attach(this.#page).then(() => this.#changed()).catch(() => {})
    })
    this.#changed()
    await this.live.attach(page)
  }

  /** Relevé de toute la page, cadres compris ; chaque élément garde le cadre d'où il vient. */
  async #scan() {
    for (let attempt = 0; ; attempt++) {
      this.#checkCancelled()
      try {
        const top = this.#page.mainFrame()
        const inner = this.#page.frames().filter((frame) =>
          frame !== top && !/captcha|challenges\.cloudflare|doubleclick|googletagmanager|^about:blank$/.test(frame.url()))
        const main = await top.evaluate(scanFrame)
        const tag = (scan, frame, index) => {
          const own = (item) => ({ ...item, frame, group: `${index}:${item.group}` })
          return {
            ...scan,
            fields: scan.fields.map(own),
            buttons: scan.buttons.map(own),
            forms: Object.fromEntries(Object.entries(scan.forms).map(([key, value]) => [`${index}:${key}`, value])),
          }
        }
        const all = tag(main, top, 0)
        for (const [i, frame] of inner.slice(0, 12).entries()) {
          const scan = await Promise.race([frame.evaluate(scanFrame).catch(() => null), sleep(2000, null)])
          if (!scan) continue
          const part = tag(scan, frame, i + 1)
          all.fields.push(...part.fields)
          all.buttons.push(...part.buttons)
          all.errors.push(...part.errors)
          all.lines.push(...part.lines)
          Object.assign(all.forms, part.forms)
        }
        return all
      } catch (error) { // La page navigue pendant la lecture : on recommence.
        this.#checkCancelled()
        if (attempt >= 8 || !this.#browser) throw error
        await sleep(400)
      }
    }
  }

  async #captcha() {
    return this.#page.evaluate(scanCaptcha).catch(() => ({ present: false, solved: false, challenge: false }))
  }

  #locate({ frame, ref }) {
    return frame.locator(`[data-ia-ref="${ref}"]`).first()
  }

  async #click(item) {
    const target = this.#locate(item)
    try {
      await target.click({ timeout: 5000 })
    } catch (error) { // Recouvert par un autre élément : clic direct.
      this.#checkCancelled()
      if (!await target.count().catch(() => 0)) return
      await target.evaluate((el) => el.click()).catch(() => {})
    }
  }

  async #settle() {
    await this.#page.waitForLoadState('domcontentloaded').catch(() => {})
    await this.#page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {})
    await sleep(300)
    this.#checkCancelled()
  }

  // --- État -------------------------------------------------------------------------------------------------------

  #checkCancelled() {
    if (this.#cancelled) throw new CancelledError()
    if (this.#browser && !this.#browser.isConnected()) throw expected('Le navigateur s’est fermé.')
  }

  #go(step) {
    this.step = step
    this.#changed()
  }

  #markFilled(role) {
    if (!this.filled.includes(role)) this.filled.push(role)
    this.#changed()
  }

  #say(text) {
    this.log.push({ at: Date.now(), text })
    this.#changed()
  }

  #changed() {
    this.emit('change')
  }
}

const expected = (message) => Object.assign(new Error(message), { expected: true })

/** Sans doublons ni messages déjà contenus dans un autre. */
const dedupe = (messages) => messages.filter((text, i) => !messages.some((other, j) => j !== i && text.includes(other) && (text.length > other.length || j < i)))

const shortLabel = (field) =>
  (LABELS[field.role] ?? (field.label || field.placeholder || field.context || field.name || 'Champ sans nom')).replace(/\s*\*\s*/g, ' ').trim().slice(0, 90)

function toRegExp(pattern) {
  if (!pattern) return null
  try {
    return new RegExp(`^(?:${pattern})$`, 'v')
  } catch {
    return null
  }
}

const UNEXPECTED = 'Erreur inattendue pendant l’inscription. Le détail est dans le terminal.'

function explain(error) {
  if (error.expected) return error.message
  const text = String(error.message ?? error)
  if (/ERR_NAME_NOT_RESOLVED|ERR_ADDRESS_UNREACHABLE/.test(text)) return 'Site introuvable : vérifiez l’adresse.'
  if (/ERR_INTERNET_DISCONNECTED|ERR_CONNECTION|ERR_EMPTY_RESPONSE|ERR_TUNNEL/.test(text)) return 'Le site ne répond pas. Vérifiez l’adresse et la connexion.'
  if (/ERR_CERT|ERR_SSL/.test(text)) return 'Le certificat de sécurité de ce site n’est pas valide.'
  if (/net::ERR_/.test(text)) return 'Ce site ne s’ouvre pas. Vérifiez l’adresse.'
  if (/Timeout.*exceeded/i.test(text)) return 'Le site met trop de temps à répondre. Réessayez.'
  if (/Executable doesn't exist|Failed to launch|error while loading shared libraries/i.test(text)) return 'Le navigateur ne démarre pas. Lancez « npx playwright install --with-deps chromium », puis réessayez.'
  if (/fichier des comptes/.test(text)) return text
  return UNEXPECTED
}
