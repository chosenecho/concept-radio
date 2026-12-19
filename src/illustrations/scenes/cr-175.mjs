import { studio, ink, teal, red, mint, stone, each } from '../core/studio.mjs'

export const alt = '两次遇到相同标记，第一次防御反应较慢，记忆留下后，第二次反应更早更强。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, dash, label, curve, star, axes } = studio(ctx)
  axes();each(2,i=>{const x=113+241*i;star(x,292,17,red);dash(x,65,x,267,stone,2);label(i?'再遇':'初遇',x+31,355)})
  curve(t=>{const z=t*480,a=Math.max(0,(z-23)/60),b=Math.max(0,(z-264)/32);return [90+z,265-92*a*a*Math.exp(2-2*a)-163*b*Math.exp(1-b)]},teal,7,p)
  if(p>.38){dot(292,182,27,mint,ink);star(292,182,15,red)}
}
