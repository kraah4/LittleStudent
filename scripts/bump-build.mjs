// Zvýší číslo buildu ve formátu RRRRMMDD-### (### = pořadí buildu v daném dni).
// Spouští se před vydáním: `npm run bump-build`. Výsledek se commituje, aby build na
// GitHub Actions nesl stejné číslo, jaké vidí vývojář lokálně.
import { readFileSync, writeFileSync } from 'node:fs'

const BUILD_INFO_PATH = new URL('../build-info.json', import.meta.url)

function todayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}${month}${day}`
}

let previousBuild = ''
try {
  previousBuild = JSON.parse(readFileSync(BUILD_INFO_PATH, 'utf8')).build ?? ''
} catch {
  // První build v historii projektu.
}

const today = todayKey()
const [previousDay, previousSequence] = previousBuild.split('-')
const sequence = previousDay === today ? Number(previousSequence) + 1 : 1
const build = `${today}-${String(sequence).padStart(3, '0')}`

writeFileSync(BUILD_INFO_PATH, `${JSON.stringify({ build }, null, 2)}\n`)
console.log(`Build: ${previousBuild || '(žádný)'} → ${build}`)
