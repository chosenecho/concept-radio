import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'vite'
import { resolve } from 'node:path'

const [bundle] = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  build: { write: false, target: 'es2020', lib: {
    entry: resolve('tools/illustrations/gallery-client.mjs'),
    name: 'IllustratedRadio', formats: ['iife'],
  } },
})
if (bundle.output.length !== 1) throw Error('Expected one self-contained review bundle')
const html = readFileSync('tools/illustrations/sample-gallery.html', 'utf8')
  .replace('/*app*/', bundle.output[0].code.replace(/<\/script/gi, '<\\/script'))
const out = '概念配图预览'
mkdirSync(out, { recursive: true })
writeFileSync(out + '/index.html', html)
console.log(resolve(out + '/index.html'))
