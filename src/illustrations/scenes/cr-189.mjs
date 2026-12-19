import { studio, teal, gold, stone, step, each } from '../core/studio.mjs'

export const alt = '灰色底拍始终等间距。上方重音落在拍点，下方重音移至拍点之间，底层参照保持不变。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, label } = studio(ctx)
  const shift=step(p,.15,.8)*.5
  for(const y of [133,268]){each(9,i=>{const x=67+i*63;line(x,y-49,x,y+43,stone,i%2===0?5:2);dot(x,y,5,stone)})}
  each(4,i=>{const x=67+(i*2+1)*63;dot(x,133,17,teal);const a=67+(i*2+1+shift)*63;dot(a,268,17,gold);line(a,268,a,230,gold,5)})
  label('稳定拍点',320,64);label('重音错开',320,347)
}
