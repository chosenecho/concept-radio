import { studio, teal, gold, step, each } from '../core/studio.mjs'

export const alt = '相同声能小格从一格扩成十格，再扩为一百格。每次只增加十分贝，格数却按十倍增加。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, label } = studio(ctx)
  each(3,j=>{const n=[1,10,100][j],q=step(p,j*.23,j*.23+.35),x=113+j*207
    each(Math.floor(n*q),i=>{const col=j===0?1:j===1?5:10;box(x-69+(i%col)*14,228-Math.floor(i/col)*14,11,11,j?gold:teal,null,1)})
    label(['60 dB','70 dB','80 dB'][j],x,293);label(['1','10','100'][j],x,340,teal,23)
  });label('相对声能',320,55)
}
