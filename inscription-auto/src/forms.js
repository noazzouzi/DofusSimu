// Compréhension des formulaires : à partir du relevé d'une page (page-scan.js), dire quel champ attend quoi,
// quel formulaire est celui de l'inscription et quel bouton l'envoie. Fonctions pures, testées sans navigateur.
import { COUNTRIES, plain } from './identity.js'

/** « birthDate_day » → « birth date day », sans accents ni majuscules. */
const words = (text) =>
  plain(String(text ?? '').replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/[_\-.[\]:/]+/g, ' ')).replace(/[’'`]/g, ' ')

const AUTOCOMPLETE = {
  email: 'email', 'new-password': 'password', 'current-password': 'currentPassword', 'given-name': 'firstName',
  'family-name': 'lastName', name: 'fullName', nickname: 'username', username: 'username', bday: 'birthDate',
  'bday-day': 'birthDay', 'bday-month': 'birthMonth', 'bday-year': 'birthYear', sex: 'gender',
  'honorific-prefix': 'gender', country: 'country', 'country-name': 'country', tel: 'phone', 'tel-national': 'phone',
  'one-time-code': 'code',
}

const CONFIRM = /confirm|repeat|retype|re ?enter|again|repet|verif|resaisi|retape|encore|cpassword|password ?2|تاكيد/
const BIRTH = /birth|naissance|\bdob\b|bday|anniversaire|\bne e? ?le\b|الميلاد|الازدياد/
const DAY = /\b(days?|jours?|dd|jj)\b/
const MONTH = /\b(months?|mois|mm)\b/
const YEAR = /\b(years?|annees?|yyyy|yy|aaaa)\b/

// L'ordre compte : la première règle qui correspond l'emporte.
const TEXT_RULES = [
  ['captchaText', /captcha|anti ?(robot|spam)|code de securite|security code|recopie/],
  ['code', /\botp\b|one time|verification code|code de (verification|confirmation|validation)|confirmation code|code recu|رمز/],
  ['email', /e ?mail|courriel|البريد/],
  ['phone', /phone|\btel\b|telephone|mobile|\bgsm\b|whatsapp|الهاتف/],
  ['birthDate', BIRTH],
  ['username', /user ?(name|id)\b|pseudo|nick ?name|\blogin\b|identifiant|nom (d ?)?utilisateur|nom (de|du) compte|account name|display ?name|\buser\b|اسم المستخدم/],
  ['fullName', /full ?name|nom complet|noms? (et|&) prenoms?|prenoms? (et|&) noms?|first and last|الاسم الكامل/],
  ['firstName', /first ?name|\bprenom|given ?name|\bf ?name\b|forename|الاسم (الاول|الشخصي)/],
  ['lastName', /last ?name|sur ?name|family ?name|\bl ?name\b|nom de famille|الاسم العائلي|اسم العائلة/],
  ['other', /company|entreprise|societe|address|adresse|street|\brue\b|city|\bville\b|postal|\bzip\b|coupon|promo|parrain|referr?al|website|site web/],
  ['gender', /gender|\bsexe?\b|civilite|\bgenre\b|salutation|الجنس/],
  ['country', /country|\bpays\b|البلد|الدولة/],
  ['name', /\b(nom|name)\b|الاسم/],
]

const AGE = /\b(1[368]|21) ?(ans|years|\+)|majeur|\bage\b|years old/
const TERMS = /\bcg[uvs]\b|terms|conditions|privacy|confidentialite|reglement|i agree|j ?accepte|accept|policy|politique|الشروط/
const NEWSLETTER = /newsletter|actualites|offres|offers|marketing|promotion|partenaires|partners|updates|recevoir|receive|نشرة/

function roleOf(field) {
  const text = words([field.label, field.placeholder, field.name, field.domId].join(' '))
  const all = `${words(field.context)} ${text}`
  if (field.type === 'checkbox') {
    if (AGE.test(text)) return 'age'
    if (TERMS.test(text)) return 'terms'
    if (NEWSLETTER.test(text)) return 'newsletter'
    return 'otherBox'
  }
  if (field.type === 'radio') return genderOf(field) ? 'gender' : 'otherBox'
  if (field.type === 'search' || /\bsearch\b|recherche/.test(text)) return 'search'
  if (field.type === 'email') return CONFIRM.test(text) ? 'emailConfirm' : 'email'
  if (field.type === 'tel' && !BIRTH.test(all) && !/code/.test(text)) return 'phone'

  const auto = AUTOCOMPLETE[field.autocomplete.split(' ').at(-1)]
  if (field.type === 'password') {
    if (auto === 'currentPassword') return 'currentPassword'
    return CONFIRM.test(text) ? 'passwordConfirm' : 'password'
  }
  if (auto === 'username' && /mail/.test(text)) return 'email'
  if (auto && auto !== 'currentPassword') return auto

  if (field.tag === 'select') {
    if (/indicatif|dial|phone|\btel/.test(text)) return 'other'
    const part = datePartOfSelect(field)
    if (part && (BIRTH.test(all) || part.sure)) return part.role
  } else if (BIRTH.test(all) && field.type !== 'date') {
    if (DAY.test(text) && !MONTH.test(text)) return 'birthDay'
    if (MONTH.test(text) && !DAY.test(text)) return 'birthMonth'
    if (YEAR.test(text) && !MONTH.test(text)) return 'birthYear'
  }
  if (field.type === 'date') return BIRTH.test(all) ? 'birthDate' : 'other'

  const role = TEXT_RULES.find(([, rule]) => rule.test(text))?.[0] ?? 'other'
  if (role === 'email' && CONFIRM.test(text)) return 'emailConfirm'
  return role
}

const MONTHS = [
  ['janvier', 'january', 'jan', 'يناير'], ['fevrier', 'february', 'feb', 'fev', 'فبراير'], ['mars', 'march', 'mar', 'مارس'],
  ['avril', 'april', 'apr', 'avr', 'ابريل'], ['mai', 'may', 'ماي', 'مايو'], ['juin', 'june', 'jun', 'يونيو'],
  ['juillet', 'july', 'jul', 'juil', 'يوليوز', 'يوليو'], ['aout', 'august', 'aug', 'غشت', 'اغسطس'],
  ['septembre', 'september', 'sep', 'sept', 'شتنبر', 'سبتمبر'], ['octobre', 'october', 'oct', 'اكتوبر'],
  ['novembre', 'november', 'nov', 'نونبر', 'نوفمبر'], ['decembre', 'december', 'dec', 'دجنبر', 'ديسمبر'],
]
const monthOf = (text) => {
  const value = plain(text).replace(/\.$/, '')
  return MONTHS.findIndex((names) => names.includes(value.replace(/^\d+\s*-?\s*/, ''))) + 1
}

/** Une liste 1–31, une liste de mois ou une liste d'années se reconnaît à ses options. */
function datePartOfSelect(field) {
  const texts = field.options.filter((o) => !o.disabled).map((o) => o.text)
  const numbers = texts.map((t) => (/^\d+$/.test(t) ? Number(t) : NaN)).filter((n) => !Number.isNaN(n))
  if (texts.filter((t) => monthOf(t)).length >= 12) return { role: 'birthMonth', sure: true }
  if (numbers.length >= 40 && numbers.every((n) => n >= 1880 && n < 2100)) return { role: 'birthYear', sure: true }
  if (numbers.length === 31 && Math.max(...numbers) === 31) return { role: 'birthDay', sure: true }
  if (numbers.length === 12 && Math.max(...numbers) === 12) return { role: 'birthMonth', sure: false }
  if (numbers.length >= 15 && numbers.every((n) => n >= 1880 && n < 2100)) return { role: 'birthYear', sure: false }
  return null
}

function genderOf({ label, value, context }) {
  const text = words(label) || words(value)
  if (/^(m|mr|monsieur|homme|male|man|h|masculin|garcon|ذكر)\b|^ذكر/.test(text)) return 'homme'
  if (/^(mme|mlle|mrs|ms|madame|femme|female|woman|f|feminin|fille)\b|^انثى/.test(text)) return 'femme'
  return /gender|sexe|civilite|genre/.test(words(context)) ? 'autre' : null
}

/** Ajoute `role` à chaque champ, en tenant compte des autres champs du même formulaire. */
export function classifyFields(fields) {
  const typed = fields.map((field) => ({ ...field, role: roleOf(field) }))
  for (const group of Map.groupBy(typed.filter((f) => f.visible), (f) => f.group).values()) {
    const has = (role) => group.some((f) => f.role === role)
    // Deux mots de passe sans indication : le second est la confirmation.
    const passwords = group.filter((f) => f.role === 'password')
    if (passwords.length === 2 && !has('passwordConfirm')) passwords[1].role = 'passwordConfirm'
    const emails = group.filter((f) => f.role === 'email')
    if (emails.length === 2 && !has('emailConfirm')) emails[1].role = 'emailConfirm'
    // « Nom » seul : nom de famille s'il y a un prénom à côté, sinon nom complet.
    for (const field of group.filter((f) => f.role === 'name')) {
      field.role = has('firstName') && !has('lastName') ? 'lastName' : 'fullName'
    }
  }
  return typed
}

const SIGNUP = /s ?inscrire|inscription|\binscri(s|vez)|sign ?up|regist(er|ration)|(creer|creation|create|creating|ouvrir|new|nouveau)\b.{0,20}(compte|account|profil)|\bjoin\b|rejoindre|rejoignez|get started|انشاء حساب|حساب جديد|تسجيل جديد|registrar|crear cuenta/
const LOGIN = /se connecter|connectez|\bconnexion\b|log ?in\b|sign ?in\b|identifiez|mon compte|my account|espace client|تسجيل الدخول/
const SOCIAL = /google|facebook|apple|twitter|github|microsoft|discord|linkedin|steam|\bsso\b/
const NEXT = /continu|suivant|next|valider|validez|envoyer|submit|confirmer|confirm|terminer|finish|creer|create|go\b|متابعة|التالي|تسجيل/
const NOT_SUBMIT = /retour|\bback\b|precedent|previous|annuler|cancel|afficher|montrer|show|hide|masquer|oublie|forgot|reset|effacer|search|recherche|generer|renvoyer|resend|close|fermer|upload/

const PERSONAL = ['firstName', 'lastName', 'fullName', 'birthDate', 'birthDay', 'birthYear', 'gender', 'username']

export function pickSubmit(scan, group) {
  let candidates = scan.buttons.filter((b) => b.group === group && !b.inBanner)
  if (!candidates.some((b) => !b.link)) candidates = scan.buttons.filter((b) => !b.inBanner && !b.link)
  const scored = candidates.map((button, index) => {
    const text = words(button.text) || words(button.hint)
    let score = button.submit ? 4 : 0
    if (SIGNUP.test(text)) score += 6
    else if (NEXT.test(text)) score += 4
    if (LOGIN.test(text) && !SIGNUP.test(text)) score -= 10
    if (SOCIAL.test(text) || NOT_SUBMIT.test(text)) score -= 12
    if (button.link) score -= 5
    return { button, index, score }
  }).filter(({ score }) => score > 0)
  scored.sort((a, b) => b.score - a.score || b.index - a.index)
  return scored[0]?.button ?? null
}

/** Le formulaire d'inscription de la page, ou null : { group, fields, submit, score }. */
export function findSignupForm(scan) {
  const fields = classifyFields(scan.fields).filter((f) => f.visible && !f.disabled && f.role !== 'search')
  const page = words([scan.title, ...scan.headings, scan.url.replace(/^https?:\/\/[^/]+/, '')].join(' '))
  const forms = [...Map.groupBy(fields, (f) => f.group)].map(([group, members]) => {
    const roles = new Set(members.map((f) => f.role))
    const submit = pickSubmit(scan, group)
    const button = words(submit?.text)
    const about = words(scan.forms[group]?.about)
    let score = 0
    if (roles.has('passwordConfirm') || roles.has('emailConfirm')) score += 6
    if (roles.has('currentPassword')) score -= 6
    if (roles.has('password') && members.some((f) => f.autocomplete.includes('new-password'))) score += 4
    if (roles.has('password') && roles.has('email')) score += 1
    score += 2 * PERSONAL.filter((role) => roles.has(role) && !(role === 'username' && !roles.has('email'))).length
    if (roles.has('terms')) score += 2
    if (SIGNUP.test(button)) score += 4
    if (SIGNUP.test(about)) score += 3
    else if (LOGIN.test(about)) score -= 4
    if (SIGNUP.test(page)) score += 2
    // Première étape « email seul » d'une page d'inscription.
    if (SIGNUP.test(page) && roles.has('email') && NEXT.test(button) && !roles.has('password')) score += 2
    const loginButtons = scan.buttons.filter((b) => b.group === group && !b.link && LOGIN.test(words(b.text)) && !SIGNUP.test(words(b.text)))
    if (loginButtons.length && !roles.has('passwordConfirm')) score -= 6
    if (/newsletter|subscribe|abonne|contact/.test(`${about} ${button}`)) score -= 6
    // Sans email, mot de passe ni nom, ce n'est pas une inscription (recherche, contact…).
    if (!['email', 'password', 'username', ...PERSONAL].some((role) => roles.has(role))) score = -Infinity
    return { group, fields: members, submit, score }
  })
  forms.sort((a, b) => b.score - a.score)
  return forms[0]?.score >= 3 ? forms[0] : null
}

/** Le lien ou bouton qui mène à l'inscription ; à défaut, celui qui mène à la connexion. */
export function findSignupLink(scan, visited = new Set()) {
  // Le bouton d'envoi d'un formulaire à remplir n'est pas un lien : on ne le presse pas à vide.
  const filledForms = new Set(scan.fields.filter((f) => f.visible && scan.forms[f.group]).map((f) => f.group))
  const rank = (button) => {
    if (button.submit && filledForms.has(button.group)) return 0
    if (button.inBanner || button.disabled || visited.has(`${button.text}|${button.href}`)) return 0
    const text = words(button.text)
    const href = words(button.href)
    if (!text || text.length > 60 || SOCIAL.test(text) || /newsletter/.test(text)) return 0
    if (SIGNUP.test(text)) return 10 - text.length / 100
    if (SIGNUP.test(href)) return 6
    if (LOGIN.test(text)) return 2
    return 0
  }
  const best = scan.buttons.map((button) => ({ button, score: rank(button) })).sort((a, b) => b.score - a.score)[0]
  return best?.score > 0 ? best.button : null
}

const REFUSE = /^(tout refuser|refuser( tout)?|je refuse|refuser et continuer|continuer sans accepter|reject( all)?( cookies)?|decline( all)?|deny( all)?|(only |use )?(necessary|essential)( cookies)?( only)?)$/
const ACCEPT = /^(tout accepter|accepter( tout| et (fermer|continuer)| les cookies)?|j ?accepte|accept( all)?( cookies)?|allow( all)?( cookies)?|ok|d ?accord|got it|i agree|agree|compris|j ?ai compris|fermer|close)$/

/** Bouton qui ferme la bannière de cookies : on refuse quand c'est possible. */
export function findCookieButton(scan) {
  const banner = scan.buttons.filter((b) => b.inBanner)
  const find = (rule) => banner.find((b) => rule.test(words(b.text).replace(/[^\p{L}\d ]/gu, '').trim()))
  return find(REFUSE) ?? find(ACCEPT) ?? null
}

/** Option d'une liste à choisir pour ce rôle, ou null. */
export function chooseOption(field, identity) {
  const options = field.options.filter((o) => !o.disabled)
  const [year, month, day] = identity.birthDate.split('-').map(Number)
  const numeric = (wanted) =>
    options.find((o) => /^\d+$/.test(o.text) && Number(o.text) === wanted) ??
    options.find((o) => /^\d+$/.test(o.value) && Number(o.value) === wanted)
  switch (field.role) {
    case 'birthDay': return numeric(day) ?? null
    case 'birthYear': return numeric(year) ?? null
    case 'birthMonth': return options.find((o) => monthOf(o.text) === month) ?? numeric(month) ?? null
    case 'gender': return options.find((o) => genderOf({ label: o.text, value: o.value }) === identity.gender) ?? null
    case 'country': {
      const names = COUNTRIES[identity.country].map(plain)
      return options.find((o) => o.value.toUpperCase() === identity.country) ?? options.find((o) => names.includes(plain(o.text))) ?? null
    }
    default: return null
  }
}

/** Date de naissance au format attendu par un champ texte (déduit de l'indication du champ, sinon de la langue). */
export function formatBirthDate(field, birthDate, lang = '') {
  const [year, month, day] = birthDate.split('-')
  if (field.type === 'date') return birthDate
  const hint = `${field.placeholder} ${field.label}`.toLowerCase()
  const mask = hint.match(/\b(dd|jj|mm|yyyy|aaaa)([\/\-. ])(dd|jj|mm)\2(yyyy|aaaa|dd|jj)\b/)
  if (mask) {
    const part = { dd: day, jj: day, mm: month, yyyy: year, aaaa: year }
    return [mask[1], mask[3], mask[4]].map((key) => part[key]).join(mask[2])
  }
  return /^en-us/i.test(lang) ? `${month}/${day}/${year}` : `${day}/${month}/${year}`
}

export const radioGender = genderOf

const NEGATIVE = /\bdeja\b|already|exist(e|s|ing)?\b|erreur|error|echec|echoue|failed|failure|invalid|incorrect|n ?a pas|n ?est pas|could not|cannot|unable|impossible|refus|denied|too (short|long|weak|many)|trop (court|long|faible)|doit (contenir|etre|comporter)|must (contain|be|have)|obligatoire|required|not (available|valid|allowed|match)|indisponible|taken|ne correspond/
const NEEDS_EMAIL = /(verifie[rz]|consulte[rz]|confirme[rz]|valide[rz]|active[rz]|verify|check|confirm|activate).{0,60}(e ?mail|mails|boite|courriel|inbox)|(e ?mail|courriel|message|lien|link).{0,80}(envoye|sent)|(envoye|sent).{0,40}(e ?mail|courriel|lien|link)/
const CREATED = /(compte|inscription|enregistrement|account|registration|profil).{0,50}(cree|reussi|valide|confirme|termine|complete|created|success)|(merci|thanks?( you)?).{0,40}(inscri|regist|sign(ing|ed) up|join)|(registered|signed up|joined).{0,20}success|successfully (registered|signed|created|joined)|felicitations|congratulations|تم انشاء/
const LOGGED_IN = /^(se )?deconnexion$|^se deconnecter$|^log ?out$|^sign ?out$|^تسجيل الخروج$/

/** Lit les lignes de texte apparues depuis l'envoi : { verdict: 'verify' | 'created' | null, errors }. */
export function readOutcome(newLines) {
  const errors = []
  let created = false
  let verify = false
  for (const line of newLines) {
    const text = words(line)
    if (/(deja|already).*(compte|inscrit|membre|client|account|member|registered|user)/.test(text) && line.includes('?')) continue
    if (line.length <= 300 && NEGATIVE.test(text)) errors.push(line)
    else if (NEEDS_EMAIL.test(text)) verify = true
    else if (CREATED.test(text) || LOGGED_IN.test(text)) created = true
  }
  return { verdict: verify ? 'verify' : created ? 'created' : null, errors }
}

export const isUsernameTaken = (messages) =>
  messages.some((message) => {
    const text = words(message)
    return /pseudo|user ?name|utilisateur|nom de compte|identifiant|login|nick/.test(text) &&
      !/mail|courriel/.test(text) && /deja|already|taken|\bpris\b|exist|indisponible|not available|unavailable/.test(text)
  })

/** Refus net du pare-feu : ni vérification à passer, ni page à lire. */
export const isRefused = (scan, status) =>
  [401, 403, 429].includes(status) && !scan.fields.some((f) => f.visible) && !scan.buttons.length

export const looksBlocked = (scan, status) =>
  /just a moment|attention required|access denied|human verification|confirm you are human|request (could not be satisfied|blocked)|verification de securite|checking your browser|verify(ing)? you are (a )?human|are you a robot|pardon our interruption|acces refuse|unusual traffic|(demande|navigateur|connexion|request|browser|connection).{0,30}(en cours de verification|is being verified|being checked)/
    .test(words([scan.title, ...scan.headings, ...scan.lines.slice(0, 15)].join(' '))) ||
  ([401, 403, 429, 503].includes(status) && !scan.fields.some((f) => f.visible))
