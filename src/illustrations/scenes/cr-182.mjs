import { studio, ink, teal, red, mint, stone, blue, clay, step, each } from '../core/studio.mjs'

export const alt = '森林与海洋持续吸收，燃烧排放逐渐增加。排放超过两处吸收后，大气中的碳点开始累积。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, arrow, label, tree } = studio(ctx)
  box(178,47,290,91,mint,ink,45);tree(140,315,1.3);box(432,251,155,68,'#c3e2e8',blue,18)
  box(61,91,72,75,stone);box(76,51,21,40,clay)
  const q=step(p,.04,.96)
  arrow(105,83,208,83,red,9);arrow(258,147,161,218,teal,7);arrow(391,149,490,233,teal,7)
  each(5+Math.floor(13*q),i=>dot(203+(i%9)*28,72+27*Math.floor(i/9),7,red))
  each(4,i=>{const t=(p*.7+i/4)%1;dot(246-83*t,157+60*t,6,teal);dot(400+87*t,155+72*t,6,teal)})
  label('排放超过吸收',326,359)
}
