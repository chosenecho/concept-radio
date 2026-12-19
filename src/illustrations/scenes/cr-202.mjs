import { studio, ink, teal, red, gold, stone, white, blue, step } from '../core/studio.mjs'

export const alt = '管道入口温度下降时，传感器先触发加热。用箭头显示较晚的冷水抵达出口前，热源已提前补偿。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, arrow, label } = studio(ctx)
  box(83,142,417,50,blue,ink,19);box(224,217,214,46,gold,ink,16);label('水箱',329,241,ink,20)
  const q=step(p,.05,.55),r=step(p,.45,.9);box(79,143,99,48,q? '#397bb1':blue,ink,18)
  dot(102+220*q,167,10,stone);if(q>.25)arrow(263,240,329,240,gold,8)
  box(504,149,62,37,r?red:blue,ink,9);dot(536,168,8,white)
  label('入口检测',138,119,teal);label('火力先升',329,292,gold);label('出口',535,220)
}
