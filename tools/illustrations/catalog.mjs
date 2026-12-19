import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const dir='概念配图预览/'
const {report,errors}=JSON.parse(readFileSync(dir+'检查报告.json','utf8'))
const {topics}=JSON.parse(readFileSync('content/scripts/index.json','utf8'))
const rows=report.map(r=>({...r,topic:topics.find(t=>t.episodeIds.includes(r.id.toUpperCase()))?.title,png:existsSync(dir+'静态图/'+r.id+'.png'),automatic:!!r.scene&&r.distinctFrames>1&&!r.overflow&&!errors.length,humanReviewed:false}))
const summary={total:rows.length,scenes:rows.filter(r=>r.scene).length,png:rows.filter(r=>r.png).length,automatic:rows.filter(r=>r.automatic).length,pending:rows.filter(r=>!r.scene).length,reviewed:0}
const lines=['稿号,概念,专题,独立静态图,动画,减少动态效果,场景,独立审片',...rows.map(r=>[r.id.toUpperCase(),r.title,r.topic,r.png?'PNG 已导出':'待导出',r.automatic?'抽帧变化通过':'待复核',r.png?'静态图可用':'待补',r.scene??'','待审'].map(x=>JSON.stringify(x)).join(','))]
writeFileSync('概念配图清单.csv','﻿'+lines.join(String.fromCharCode(13,10)))
writeFileSync(dir+'全库状态.json',JSON.stringify({...summary,rows},null,2))
console.log(summary)
if(summary.automatic!==224||summary.png!==224||new Set(rows.map(r=>r.id)).size!==224)process.exitCode=1
