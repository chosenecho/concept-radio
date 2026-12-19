import { allTerms } from '../../src/data/terms.ts'
const files=import.meta.glob('../../src/listen-art/batchC/cr-*.mjs',{eager:true})
const scenes=Object.fromEntries(Object.entries(files).map(([path,scene])=>[path.split('/').pop().slice(0,-4),scene]))
const rows=allTerms.filter(t=>scenes[t.id]).map(t=>({id:t.id,title:t.term,scene:scenes[t.id],text:t.stages.map(s=>s.spoken).join('')}))
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
window.qa={rows,render(id,p){const scene=scenes[id];ctx.save();ctx.setTransform(1.25,0,0,1.25,0,0);scene.draw(ctx,p);ctx.restore()}}
