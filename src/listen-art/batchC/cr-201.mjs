import { studio, ink, teal, red, gold, stone, blue, step, each } from './_studio.mjs'

export const alt = '同一路面接受固定保守制动和实时载重估计两种方案。货重增加后，实时调整制动力，固定方案保持不变。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, line, arrow, label } = studio(ctx)
  const q=step(p,.04,.95);box(74,221,479,36,stone,ink,17);const load=125+180*q
  box(433,119,54,91,blue,ink,11);each(Math.floor(2+5*q),i=>box(441+(i%2)*19,135+Math.floor(i/2)*21,12,14,gold,null,3))
  arrow(486,155,486+54*q,155,red,8);line(124,305,124+185*(.3+.62*q),305,teal,8);line(124,338,124+185*.58,338,stone,8)
  label('估载后调整',363,346,teal);label('固定参数',177,378,stone,18)
}
