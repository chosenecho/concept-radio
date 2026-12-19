import { build } from "vite"
import { writeFileSync, mkdirSync } from "node:fs"
import { resolve } from "node:path"
const [bundle] = await build({configFile:false,publicDir:false,logLevel:"error",build:{write:false,target:"es2020",lib:{entry:resolve("tools/illustrations/atlas-client.mjs"),name:"ConceptAtlas",formats:["iife"]}}})
mkdirSync("概念配图预览",{recursive:true})
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>概念配图全库</title><style>*{box-sizing:border-box}body{margin:0 auto;padding:16px;max-width:900px;background:#faf6ec;color:#193e38;font:16px/1.6 system-ui}[hidden]{display:none!important}canvas{width:100%;max-width:480px;display:block;background:#f9f3e6;border-radius:18px}button,select,input{font:inherit;padding:9px;margin:4px;max-width:100%}select,input[type=search]{width:100%;margin:4px 0}#status{padding:10px;background:#e5ede6}a{color:#12685e}</style><h1>概念配图全库</h1><p>选篇后点「播放动画」，拖动进度可逐帧查看。<a href="index.html">三组原样片</a></p><p id="status">正在加载本地画面…</p><input id="search" type="search" placeholder="搜索稿号或概念"><select id="list" aria-label="选择概念"></select><h2 id="title"></h2><canvas width="800" height="500" role="img"></canvas><button id="still">静态图</button><button id="play">播放动画</button><button id="save">保存静态PNG</button><input id="seek" type="range" min="0" max="1000" value="780" aria-label="动画进度"><p id="alt"></p><details><summary>审定原文</summary><p id="script"></p></details><script>${bundle.output[0].code.replace(/<\/script/gi,"<\\/script")}</script></html>`
writeFileSync("概念配图预览/全库.html",html)
console.log("Built offline atlas")

