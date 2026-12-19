import {launch} from '../series/browser.mjs'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const b=await launch(),p=await b.newPage({viewport:{width:320,height:720},reducedMotion:'reduce'}),issues=[]
p.on('pageerror',e=>issues.push(e.message));await p.goto(pathToFileURL(process.cwd()+'/概念配图预览/全库.html').href);await p.waitForFunction(()=>window.atlas)
for(const r of await p.evaluate(()=>atlas.rows)){if(!r.scene)continue;try{const x=await p.evaluate(id=>{atlas.select(id);const s=window.atlas.rows.find(x=>x.id===id),m=window.atlas; const a=[];for(const v of [0,.25,.5,.75,1]){m.paint(v);a.push(m.canvas.toDataURL())};m.paint(.78);return {n:new Set(a).size,alt:m.canvas.getAttribute('aria-label')}},r.id);if(x.n<2)issues.push(r.id+' 静态无运动');if(!x.alt)issues.push(r.id+' 缺少画面说明')}catch(e){issues.push(r.id+' '+e.message)}}
writeFileSync('概念配图预览/独立自动验收.json',JSON.stringify({checked:(await p.evaluate(()=>atlas.rows.filter(r=>r.scene).length)),issues},null,2));console.log(JSON.stringify({checked:await p.evaluate(()=>atlas.rows.filter(r=>r.scene).length),issues}));await b.close()
