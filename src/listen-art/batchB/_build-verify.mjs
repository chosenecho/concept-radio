import {build} from 'vite'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const [out]=await build({configFile:false,publicDir:false,logLevel:'error',build:{write:false,target:'es2020',lib:{entry:resolve('src/listen-art/batchB/_verify.mjs'),name:'BatchB',formats:['iife']}}})
mkdirSync('.vitest/batchB',{recursive:true});writeFileSync('.vitest/batchB/bundle.js',out.output[0].code)

