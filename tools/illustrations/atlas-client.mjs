import { allTerms } from '../../src/data/terms.ts'
import { conceptScenes } from '../../src/components/conceptScenes.ts'
const files=import.meta.glob(['../../src/listen-art/*/*.mjs','!../../src/listen-art/*/_*.mjs','!../../src/listen-art/next/*.mjs'],{eager:true})
const scenes=Object.fromEntries(Object.entries(files).map(([path,scene])=>[path.slice(path.lastIndexOf('/')+1,-4),scene]))
const rows=allTerms.map(t=>({id:t.id,title:t.term,scene:conceptScenes(t.id)[0],text:t.stages.map(s=>s.spoken).join('')}))
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d')
let current,p=.78,live=false,raf=0,start=0
function paint(v,staticMode=false){p=v;ctx.save();ctx.setTransform(1.25,0,0,1.25,0,0);ctx.fillStyle='#f9f3e6';ctx.fillRect(0,0,640,400);if(current?.scene){const s=scenes[current.scene];if(!s)throw Error('Scene missing '+current.scene);if(s.drawStill&&(staticMode||v===1))s.drawStill(ctx);else s.draw(ctx,v)}ctx.restore();$('#seek').value=String(v*1000)}
function paintStill(){paint(scenes[current?.scene]?.drawStill?1:.78,true)}
function stop(){live=false;cancelAnimationFrame(raf);$('#play').textContent='播放动画'}
function select(id){stop();document.querySelector("#list").value=id;current=rows.find(r=>r.id===id);$('#title').textContent=current.id.toUpperCase()+' · '+current.title;$('#script').textContent=current.text;const s=scenes[current.scene];canvas.setAttribute('aria-label',s?.alt??'尚未制作');$('#alt').textContent=s?.alt??'待制作，尚未列为已完成';paintStill()}
function filter(){
 const q=$('#search').value.toLowerCase(),list=rows.filter(r=>(r.id+r.title).toLowerCase().includes(q))
 $('#list').replaceChildren(...list.map(r=>new Option(r.id.toUpperCase()+' '+r.title,r.id)))
 for(const el of document.querySelectorAll('button,canvas,#seek'))el.hidden=!list.length
 if(list.length)select(list[0].id)
 else {stop();$('#title').textContent='没有匹配的概念';$('#script').textContent='';$('#alt').textContent=''}
}
$('#search').oninput=filter;$('#list').onchange=()=>select($('#list').value)
$('#still').onclick=()=>{stop();paintStill()}
$('#seek').oninput=()=>{stop();paint(Number($('#seek').value)/1000)}
$('#play').onclick=()=>{if(live){stop();return}if(p>=1||p===.78)p=0;start=performance.now()-p*10000;live=true;$('#play').textContent='暂停动画';const tick=now=>{paint(Math.min(1,(now-start)/10000));if(p<1&&live)raf=requestAnimationFrame(tick);else stop()};raf=requestAnimationFrame(tick)}
$('#save').onclick=()=>{stop();paintStill();const a=document.createElement('a');a.download=current.id+'.png';a.href=canvas.toDataURL();a.click()}
$('#status').textContent='全库 '+rows.length+' 篇，当前已有场景 '+rows.filter(r=>r.scene).length+' 篇。静态图可单独查看或保存PNG，动画状态请人工审片后确认。'
window.atlas={rows,select,paint,paintStill,canvas}
filter()



