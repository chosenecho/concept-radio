import { studio, ink, teal, red, gold, white, blue, step } from '../core/studio.mjs'

export const alt = '远方发出的光在扩张空间中穿行时被拉长，到达观察者时波长更长，呈现红移。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, arrow, label, star } = studio(ctx)
  box(66,73,508,241,white,ink,115);const q=step(p,.03,.95);star(128,188,20,gold);dot(527,188,25,blue,ink);for(let i=0;i<7;i++){const x=177+i*49,span=18+19*q;line(x,160,x+span,160,red,3);line(x,213,x+span,213,red,3)};arrow(150,266,481,266,teal,4);label('空间膨胀',321,298)
}
