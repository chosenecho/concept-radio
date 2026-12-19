import { studio, ink, teal, red, gold, blue, step, each } from '../core/studio.mjs'

export const alt = '微量持久污染物进入小生物后，捕食链越高，体内残留浓度越高。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, label, star } = studio(ctx)
  box(91,53,458,277,'#cbe4e7',blue,85);each(34,i=>{const x=106+(i*71)%420,y=100+((i*47)%203);dot(x,y,5,i%6===0?red:teal)});each(3,i=>{const n=Math.floor((2+2*i)*step(p,.18+i*.2,.54+i*.2)),x=161+i*155,y=237-i*55;dot(x,y,15+i*8,gold,ink);each(n,j=>star(x-11+(j%3)*11,y-7+Math.floor(j/3)*11,4,red))});label('难降解物质逐级浓缩',320,363,red)
}
