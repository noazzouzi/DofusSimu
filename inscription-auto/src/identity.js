// Génération de l'identité et du mot de passe. Tout tirage passe par node:crypto.
import { randomInt } from 'node:crypto'

// Sans accents : certains vieux sites plantent en recevant « Leïla » ou « Chloé ».
const FIRST_NAMES = {
  homme: [
    'Lucas', 'Hugo', 'Louis', 'Gabriel', 'Arthur', 'Jules', 'Adam', 'Raphael', 'Nathan', 'Theo', 'Antoine', 'Maxime',
    'Alexandre', 'Thomas', 'Nicolas', 'Julien', 'Mathieu', 'Romain', 'Clement', 'Quentin', 'Bastien', 'Adrien',
    'Yanis', 'Mehdi', 'Karim', 'Youssef', 'Amine', 'Samir', 'Rayan', 'Ilyas', 'Simon', 'Victor', 'Benjamin', 'Damien',
  ],
  femme: [
    'Emma', 'Jade', 'Louise', 'Alice', 'Chloe', 'Lina', 'Lea', 'Manon', 'Camille', 'Sarah', 'Ines', 'Zoe', 'Juliette',
    'Clara', 'Marie', 'Pauline', 'Mathilde', 'Laura', 'Anais', 'Margaux', 'Elise', 'Charlotte', 'Sofia', 'Nora',
    'Yasmine', 'Salma', 'Imane', 'Leila', 'Amina', 'Kenza', 'Audrey', 'Celine', 'Justine', 'Marion',
  ],
}

const LAST_NAMES = [
  'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau', 'Simon',
  'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel', 'Girard', 'Mercier',
  'Dupont', 'Lambert', 'Bonnet', 'Fontaine', 'Rousseau', 'Blanchard', 'Garnier', 'Chevalier', 'Faure', 'Perrin',
  'Marchand', 'Benali', 'Alaoui', 'Bennani', 'Tazi', 'Haddad', 'Mansouri', 'Cherkaoui', 'Renard', 'Barbier', 'Colin',
]

export const COUNTRIES = {
  FR: ['France'],
  MA: ['Maroc', 'Morocco'],
  BE: ['Belgique', 'Belgium'],
  CH: ['Suisse', 'Switzerland'],
  CA: ['Canada'],
  DZ: ['Algérie', 'Algeria'],
  TN: ['Tunisie', 'Tunisia'],
  SN: ['Sénégal', 'Senegal'],
  CI: ["Côte d'Ivoire", 'Ivory Coast'],
  ES: ['Espagne', 'Spain'],
  US: ['États-Unis', 'United States', 'USA'],
}

const pick = (list) => list[randomInt(list.length)]

/** Minuscules, sans accent ni espace superflu. */
export const plain = (text) =>
  String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()

// Sans caractères ambigus à l'œil (0/O, 1/l/I). Les symboles sont ceux que presque tous les sites acceptent.
const LOWER = 'abcdefghijkmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGITS = '23456789'
const SYMBOLS = '!@#$%*-_?'

/**
 * Mot de passe aléatoire contenant au moins une minuscule, une majuscule, un chiffre et un symbole.
 * Il commence par une lettre : Excel ne le prendra pas pour une formule.
 */
export function generatePassword(length = 16) {
  const size = Math.max(4, Math.min(128, Math.floor(length)))
  const all = LOWER + UPPER + DIGITS + SYMBOLS
  const rest = [pick(DIGITS), pick(SYMBOLS)]
  const firstIsUpper = randomInt(2) === 1
  rest.push(pick(firstIsUpper ? LOWER : UPPER))
  while (rest.length < size - 1) rest.push(pick(all))
  for (let i = rest.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[rest[i], rest[j]] = [rest[j], rest[i]]
  }
  return pick(firstIsUpper ? UPPER : LOWER) + rest.join('')
}

/** Nom de compte lisible (lettres et chiffres seulement) tiré du prénom et du nom. */
export function generateUsername({ firstName, lastName }, maxLength = 16) {
  const clean = (s) => plain(s).replace(/[^a-z]/g, '')
  const digits = String(randomInt(100, 10000))
  const base = pick([
    clean(firstName) + clean(lastName),
    clean(firstName) + clean(lastName)[0],
    clean(firstName)[0] + clean(lastName),
  ])
  return base.slice(0, Math.max(1, maxLength - digits.length)) + digits
}

/** Date de naissance AAAA-MM-JJ d'un adulte de 18 à 45 ans révolus. */
export function generateBirthDate(now = new Date(), minAge = 18, maxAge = 45) {
  let latest = Date.UTC(now.getUTCFullYear() - minAge, now.getUTCMonth(), now.getUTCDate())
  // Un 29 février, « il y a 18 ans » tombe au 1er mars : la personne n'aurait pas encore 18 ans.
  if (new Date(latest).getUTCMonth() !== now.getUTCMonth()) latest -= 86400000
  const earliest = Date.UTC(now.getUTCFullYear() - maxAge - 1, now.getUTCMonth(), now.getUTCDate() + 1)
  const days = Math.round((latest - earliest) / 86400000)
  return new Date(earliest + randomInt(days + 1) * 86400000).toISOString().slice(0, 10)
}

export function generateIdentity({ passwordLength = 16, country = 'FR' } = {}) {
  const gender = pick(['homme', 'femme'])
  const person = { gender, firstName: pick(FIRST_NAMES[gender]), lastName: pick(LAST_NAMES) }
  return {
    ...person,
    birthDate: generateBirthDate(),
    username: generateUsername(person),
    password: generatePassword(passwordLength),
    country: COUNTRIES[country] ? country : 'FR',
  }
}

/** Vérifie l'identité renvoyée par l'interface (l'utilisateur peut tout modifier). Lève une erreur lisible. */
export function parseIdentity(input) {
  const text = (key, label, max = 80) => {
    const value = String(input?.[key] ?? '').trim()
    if (!value) throw new Error(`${label} : ce champ est vide.`)
    if (value.length > max || /[\r\n\0]/.test(value)) throw new Error(`${label} : valeur invalide.`)
    return value
  }
  const birthDate = text('birthDate', 'Date de naissance', 10)
  const parsed = new Date(`${birthDate}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Number.isNaN(+parsed) || parsed.toISOString().slice(0, 10) !== birthDate) {
    throw new Error('Date de naissance : date invalide.')
  }
  return {
    gender: input?.gender === 'femme' ? 'femme' : 'homme',
    firstName: text('firstName', 'Prénom'),
    lastName: text('lastName', 'Nom'),
    birthDate,
    username: text('username', 'Nom de compte'),
    password: text('password', 'Mot de passe', 128),
    country: COUNTRIES[input?.country] ? input.country : 'FR',
  }
}
