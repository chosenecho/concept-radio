import { studio, ink, red, gold, mint, white, step, each } from '../core/studio.mjs'

export const alt = '开始时少数带星标的细菌就有差异。敏感细菌消退后，留有星标的同类个体增多。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, oval, star } = studio(ctx)
  box(54,56,532,285,white,ink,65)
  each(24,i=>{
    const x=119+79*(i%6),y=103+63*Math.floor(i/6),special=i===8||i===16
    const r=special?1:1-step(p,.13+i*.007,.39+i*.005),q=special?1:step(p,.52+i*.013,.68+i*.013)
    if(r>.01&&!special)oval(x,y,23*r,14*r,mint,ink,3,.42)
    if(q>.01){oval(x,y,23*q,15*q,gold,ink,3,-.4);star(x,y,11*q,red)}
  })
}
