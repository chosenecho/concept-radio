import {launch} from '../series/browser.mjs'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await launch(),p=await b.newPage({viewport:{width:320,height:720},reducedMotion:'reduce'}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/概念配图预览/全库.html').href)
await p.waitForFunction(()=>window.atlas)
const rows=await p.evaluate(()=>atlas.rows),report=[]
mkdirSync('概念配图预览/静态图',{recursive:true})
for(const r of rows){if(!r.scene){report.push({...r,text:undefined,status:'待制作'});continue}const data=await p.evaluate(id=>{atlas.select(id);const frames=[0,.25,.49,.5,.51,.75,.78,1].map(v=>{atlas.paint(v);return atlas.canvas.toDataURL()});atlas.paintStill();return {frames,png:atlas.canvas.toDataURL(),overflow:document.documentElement.scrollWidth>innerWidth}},r.id);writeFileSync('概念配图预览/静态图/'+r.id+'.png',Buffer.from(data.png.split(',')[1],'base64'));report.push({id:r.id,title:r.title,scene:r.scene,distinctFrames:new Set(data.frames).size,overflow:data.overflow,status:'已渲染，独立审片待完成'})}
await p.screenshot({path:'概念配图预览/全库手机预览.png',fullPage:true})
writeFileSync('概念配图预览/检查报告.json',JSON.stringify({errors,report},null,2))
console.log(JSON.stringify({total:rows.length,rendered:report.filter(r=>r.scene).length,errors,unchanging:report.filter(r=>r.distinctFrames<2).map(r=>r.id),overflow:report.filter(r=>r.overflow).map(r=>r.id)}))
await b.close()
