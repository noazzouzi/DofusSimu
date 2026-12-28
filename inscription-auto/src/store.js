// Fichier des comptes : un CSV (séparateur « ; », UTF-8 avec BOM) qui s'ouvre directement dans Excel.
// Le fichier est relu avant chaque écriture : une ligne supprimée ou annotée à la main est respectée.
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

/** [clé, en-tête du fichier] */
export const COLUMNS = [
  ['createdAt', 'Date'],
  ['site', 'Site'],
  ['email', 'Email'],
  ['username', 'Nom de compte'],
  ['password', 'Mot de passe'],
  ['firstName', 'Prénom'],
  ['lastName', 'Nom'],
  ['birthDate', 'Date de naissance'],
  ['status', 'Statut'],
  ['id', 'Réf'],
]

export const STATUS = {
  pending: 'non confirmé',
  created: 'créé',
  verify: 'créé, email à valider',
  failed: 'échec',
}

const quote = (value) => {
  const text = String(value ?? '')
  return /[";\r\n]|^\s|\s$/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const toCsv = (rows) =>
  '\uFEFF' + [COLUMNS.map(([, title]) => title), ...rows.map((row) => COLUMNS.map(([key]) => row[key]))]
    .map((cells) => cells.map(quote).join(';') + '\r\n')
    .join('')

export function parseCsv(text) {
  const lines = [['']]
  let quoted = false
  const source = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < source.length; i++) {
    const char = source[i]
    const line = lines.at(-1)
    if (quoted) {
      if (char !== '"') line[line.length - 1] += char
      else if (source[i + 1] === '"') line[line.length - 1] += source[++i]
      else quoted = false
    } else if (char === '"' && line.at(-1) === '') quoted = true
    else if (char === ';') line.push('')
    else if (char === '\n') lines.push([''])
    else if (char !== '\r') line[line.length - 1] += char
  }
  const [header, ...body] = lines.filter((cells) => cells.some((cell) => cell !== ''))
  if (!header) return []
  const keys = header.map((title) => COLUMNS.find(([, name]) => name === title.trim())?.[0])
  if (!keys.includes('password')) throw new Error("Le fichier des comptes n'a plus ses en-têtes d'origine.")
  return body.map((cells) => {
    const row = Object.fromEntries(COLUMNS.map(([key]) => [key, '']))
    cells.forEach((cell, i) => { if (keys[i]) row[keys[i]] = cell })
    return row
  })
}

/** Excel réenregistre souvent les CSV en Windows-1252 : on accepte les deux encodages. */
function decode(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    return new TextDecoder('windows-1252').decode(buffer)
  }
}

export class AccountStore {
  #queue = Promise.resolve()

  constructor(file) {
    this.file = file
  }

  async list() {
    try {
      return parseCsv(decode(await readFile(this.file)))
    } catch (error) {
      if (error.code === 'ENOENT') return []
      throw error
    }
  }

  /** Ajoute la ligne, ou la met à jour si `row.id` existe déjà. Renvoie la ligne écrite. */
  save(row) {
    const now = new Date()
    const local = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace('T', ' ')
    const entry = { createdAt: local, ...row, id: row.id ?? randomUUID().slice(0, 8) }
    return this.#serial(async () => {
      const rows = await this.list()
      const index = rows.findIndex((r) => r.id === entry.id)
      if (index >= 0) rows[index] = { ...rows[index], ...entry, createdAt: rows[index].createdAt }
      else rows.push(entry)
      await this.#write(rows)
      return index >= 0 ? rows[index] : entry
    })
  }

  remove(id) {
    return this.#serial(async () => {
      const rows = await this.list()
      const kept = rows.filter((r) => r.id !== id)
      if (kept.length !== rows.length) await this.#write(kept)
      return kept.length !== rows.length
    })
  }

  #serial(task) {
    const result = this.#queue.then(task)
    this.#queue = result.catch(() => {})
    return result
  }

  // Écriture dans un fichier temporaire puis renommage : jamais de fichier à moitié écrit.
  async #write(rows) {
    await mkdir(dirname(this.file), { recursive: true, mode: 0o700 })
    const temp = `${this.file}.tmp`
    try {
      await writeFile(temp, toCsv(rows), { mode: 0o600 })
      await rename(temp, this.file)
    } catch (error) {
      await rm(temp, { force: true }).catch(() => {})
      if (['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) {
        throw new Error("Impossible d'écrire le fichier des comptes : fermez-le s'il est ouvert dans Excel.")
      }
      throw error
    }
  }
}
