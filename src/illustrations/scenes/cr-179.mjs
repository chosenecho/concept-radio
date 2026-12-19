import { studio, red, gold, mint, blue, step } from '../core/studio.mjs'

export const alt = '太阳短波抵达地表，地表向上发出热辐射，一部分逸出，一部分由大气层返回地面。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { arrow, label, arc, sun } = studio(ctx)
  sun(89,76,27);arc(332,435,242,3.52,5.91,blue,14);arc(332,435,310,3.76,5.67,mint,20)
  const q=step(p,0,.35),r=step(p,.35,.7),s=step(p,.7,1)
  arrow(135,98,135+100*q,98+111*q,gold,9)
  arrow(268,211,268+120*r,211-111*r,red,8)
  if(p>.65){arrow(388,100,388+110*s,100-49*s,red,7);arrow(388,100,388+28*s,100+93*s,red,7)}
  label('短波',189,139,gold,23);label('热辐射',485,245,red,23)
}
