import { studio, ink, teal, red, gold, mint, step, each } from '../core/studio.mjs'

export const alt = '海獭减少后海胆增加，海藻变少。关键种恢复时，生态系统中的连锁变化回缓。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, arrow, label } = studio(ctx)
  const q=step(p,.08,.9);dot(133,142,27,red,ink);label('海獭',133,194);each(Math.floor(1+8*(1-q)),i=>dot(320+(i%4)*30,120+Math.floor(i/4)*31,10,gold,ink));each(Math.floor(7-5*(1-q)),i=>{const x=460+i*18;line(x,302,x,302-93*q,teal,7);dot(x,302-93*q,7,mint)});arrow(185,144,262,144,red,4);arrow(395,144,438,144,gold,4);arrow(492,240,474,201,teal,4);label('关键种',320,64)
}
