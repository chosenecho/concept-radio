import { studio, ink, teal, gold, white, blue, sin, step } from '../core/studio.mjs'

export const alt = '背景星光经过前景质量附近弯曲并汇聚，在对齐时形成环状透镜像。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, label, curve, arc, star } = studio(ctx)
  const q=step(p,.08,.92);dot(112,192,20,blue,ink);dot(520,192,18,gold,ink);for(const d of [-1,1])curve(t=>{const x=142+340*t,y=192+d*102;return [x,y+d*36*q*sin(Math.PI*t)]},teal,5,p);dot(329,192,57,'#e8a63988',gold,4);if(p>.4)arc(519,192,38+28*q,-1.25,1.25,gold,4);star(519,192,16,white);label('背景星系',517,268,ink,19)
}
