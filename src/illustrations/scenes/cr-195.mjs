import { studio, teal, red, gold, stone } from '../core/studio.mjs'

export const alt = '两组先沿平行趋势变化。政策后实验组额外下降，虚线延伸原有趋势，显出扣除共同变化后的差。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { arrow, dash, label, curve, axes } = studio(ctx)
  axes();dash(320,64,320,321,stone,3)
  const f=t=>t<.5?248-85*t:205-85*(t-.5),g=t=>t<.5?171-85*t:128.5-219*(t-.5)
  curve(t=>[90+470*t,f(t)],gold,6,p);curve(t=>[90+470*t,g(t)],teal,6,p)
  if(p>.5){dash(325,128,560,86,teal,3);const x=90+470*p;arrow(x,g(p),x,f(p)-76.5,red,4,9)}
  label('共同趋势已扣除',341,361)
}
