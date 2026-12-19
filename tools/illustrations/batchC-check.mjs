import { build } from 'vite'
import { resolve } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
const [bundle]=await build({configFile:false,publicDir:false,logLevel:'error',build:{write:false,target:'es2020',lib:{entry:resolve('tools/illustrations/batchC-client.mjs'),name:'BatchC',formats:['iife']}}})
mkdirSync('概念配图预览',{recursive:true})
const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}canvas{width:100vw;height:auto;display:block}</style><canvas width="800" height="500"></canvas><script>' + bundle.output[0].code.replaceAll('<' + '/script','<' + '\\' + '/script') + '</script>'
writeFileSync('概念配图预览/batchC-review.html',html)
