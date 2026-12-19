import {launch} from '../series/browser.mjs'
import {pathToFileURL} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
const b=await launch(),page=await b.newPage({viewport:{width:320,height:720},reducedMotion:'reduce'}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(pathToFileURL(process.cwd()+'/概念配图预览/batchC-review.html').href)
const rows=await page.evaluate(()=>qa.rows.map(({id,title,text})=>({id,title,text})))
mkdirSync('概念配图预览/静态图',{recursive:true})
const report=[]
for(const r of rows){const data=await page.evaluate(id=>{const c=qa.rows.find(x=>x.id===id);const frames=[0,.25,.49,.5,.51,.75,1].map(p=>{qa.render(id,p);return document.querySelector('canvas').toDataURL()});return {png:document.querySelector('canvas').toDataURL(),distinct:new Set(frames).size,width:document.documentElement.scrollWidth}},r.id);writeFileSync('概念配图预览/静态图/'+r.id+'.png',Buffer.from(data.png.split(',')[1],'base64'));report.push({...r,text:undefined,distinctFrames:data.distinct,overflow:data.width>320})}
await page.screenshot({path:'概念配图预览/batchC-phone.png',fullPage:true})
writeFileSync('概念配图预览/batchC-report.json',JSON.stringify({errors,report},null,2))
console.log(JSON.stringify({count:rows.length,errors,staticPng:report.length,noMotion:report.filter(r=>r.distinctFrames<2).map(r=>r.id),overflow:report.filter(r=>r.overflow).map(r=>r.id)}))
await b.close()
