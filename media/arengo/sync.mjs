// Prepara i clip di Arengo prima del check e del render:
//
// 1. scrive le versioni da telefono (<clip>-mobile/index.html) dal clip largo: stesso file,
//    con le misure del telefono e la classe `v` sulla radice, che cambia solo lo stile;
// 2. copia il kit (media/arengo/kit: carattere, colori, loghi) negli assets di ogni clip che
//    ha un index.html, tranne i telefoni scritti da media/telefono/monta.mjs.
//
//   node media/arengo/sync.mjs
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const KIT = path.join(HERE, 'kit')

// Clip larghi con la versione da telefono: misure di composizione (il render si riduce poi
// alla misura dello slot, vedi media/README.md)
const MOBILE = {
  schermo: [1080, 1350],
  domande: [1080, 1920],
}
for (const [clip, [w, h]] of Object.entries(MOBILE)) {
  const src = path.join(HERE, clip, 'index.html')
  if (!existsSync(src)) continue
  const html = readFileSync(src, 'utf8')
  const m = html.match(/data-width="(\d+)" data-height="(\d+)"/)
  if (!m) throw new Error(`${clip}: mancano data-width e data-height`)
  const [, W, H] = m
  const out = html
    .replace(/<html lang="it">/, `<html lang="it">\n<!-- Generato da media/arengo/sync.mjs da ${clip}/index.html: non modificare qui. -->`)
    .replaceAll(`width=${W}, height=${H}`, `width=${w}, height=${h}`)
    .replace(`html, body { width: ${W}px; height: ${H}px;`, `html, body { width: ${w}px; height: ${h}px;`)
    .replace(`<div id="root" data-composition-id="main"`, `<div id="root" class="v" data-composition-id="main"`)
    .replace(`data-width="${W}" data-height="${H}"`, `data-width="${w}" data-height="${h}"`)
    .replace(`const W = ${W}, H = ${H}`, `const W = ${w}, H = ${h}`)
  const dir = path.join(HERE, `${clip}-mobile`)
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'index.html'), out)
  for (const f of ['hyperframes.json']) cpSync(path.join(HERE, clip, f), path.join(dir, f))
  writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ id: `${clip}-mobile`, name: `${clip}-mobile` }) + '\n')
}

for (const name of readdirSync(HERE)) {
  const dir = path.join(HERE, name)
  const index = path.join(dir, 'index.html')
  if (name === 'kit' || !existsSync(index)) continue
  if (readFileSync(index, 'utf8').includes('media/telefono/monta.mjs')) continue
  for (const file of ['arengo.css', 'logo-bianco.svg', 'logo-inchiostro.svg', 'logo-su.svg', 'logo-giu.svg', 'logo-rengo.svg', 'fonts']) {
    cpSync(path.join(KIT, file), path.join(dir, 'assets', file), { recursive: true })
  }
  console.log(name)
}
