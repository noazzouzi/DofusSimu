// Avant le démarrage : installe le navigateur Chromium de Playwright s'il manque (une seule fois).
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { chromium } from 'playwright'

if (!process.env.CHROMIUM_PATH && !existsSync(chromium.executablePath())) {
  console.log('Premier démarrage : téléchargement du navigateur (une seule fois)…')
  const cli = join(dirname(createRequire(import.meta.url).resolve('playwright/package.json')), 'cli.js')
  const { status } = spawnSync(process.execPath, [cli, 'install', 'chromium'], { stdio: 'inherit' })
  if (status !== 0) {
    console.error("Le navigateur n'a pas pu être téléchargé. Vérifiez la connexion, puis relancez « npm start ».")
    process.exit(1)
  }
}
