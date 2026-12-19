// Produce a portable offline listening review. Never put private audio in public/.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { build } from 'vite'

const [run, option] = process.argv.slice(2)
const json = file => JSON.parse(readFileSync(file, 'utf8'))
const list = json(join(run, 'chapter-order.json'))
assert.equal(list.length, 36)
const groups = [
  ['选择与判断', 7], ['市场与交易', 14], ['变化与反馈', 18], ['身边的物理', 24],
  ['设计与协作', 28], ['人与社会', 34], ['思考习惯', 36], ['新作试听', 40],
]
if (option === '--next') {
  for (const id of ['volume', 'detour', 'dumplings', 'choir']) {
    const row = json('.vitest/art-next/' + id + '.json')
    assert.equal(row.episodeId, id)
    list.push(row)
  }
}
const data = list.map(({episodeId, title, duration, cues, audioUrl, sha256}, i) => {
  const bytes = readFileSync(i < 36 ? join(run, 'site', audioUrl) : '.vitest/art-next/' + episodeId + '.mp3')
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, episodeId)
  return { episodeId, title, duration, group: groups.find(([, end]) => i < end)[0],
    cues: cues.map(({start, text}) => ({ start, text })), audio: bytes.toString('base64') }
})
const [bundle] = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  build: { write: false, target: 'es2020', lib: {entry: resolve('tools/illustrations/gallery-client.mjs'),
    name: 'IllustratedRadio', formats: ['iife'] } },
})
assert.equal(bundle.output.length, 1)
const html = readFileSync('tools/illustrations/gallery.html', 'utf8')
  .replace('/*chapters*/', () => JSON.stringify(data).replaceAll('<', '\\u003c'))
  .replace('/*app*/', () => bundle.output[0].code.replace(/<\/script/gi, '<\\/script'))
const dir = '.vitest/listen-art'
mkdirSync(dir, { recursive: true })
const file = join(mkdtempSync(join(dir, 'collection-')), 'index.html')
writeFileSync(file, html)
console.log(resolve(file))
