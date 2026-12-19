// Package drawing code and cue boundaries only. PlaybackService owns all media.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { build } from 'vite'

const dir = process.argv[2]
const { tracks } = JSON.parse(readFileSync(join(dir, 'queue.json'), 'utf8'))
const clips = tracks.map(({key, durationMs, cues}) => ({
  key, duration: durationMs / 1000, cues: cues.map(({start}) => ({start})),
}))
const [bundle] = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  build: { write: false, target: 'es2020', lib: {
    entry: resolve('tools/illustrations/android-client.mjs'), name: 'ListeningArt', formats: ['iife'],
  } },
})
if (bundle.output.length !== 1) throw Error('Expected a single offline drawing bundle')
const html = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<style>*{margin:0}canvas{display:block;width:100%;height:auto;border-radius:14px}</style>
<canvas width="800" height="500" role="img"></canvas>
<script type="application/json" id="clips">${JSON.stringify(clips).replaceAll('<', '\\u003c')}</script>
<script>${bundle.output[0].code.replace(/<\/script/gi, '<\\/script')}</script>`
writeFileSync(join(dir, 'listening.html'), html, {flag: 'wx'})
