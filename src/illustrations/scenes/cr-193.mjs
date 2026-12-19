import { studio, ink, teal, gold, stone, step, each } from '../core/studio.mjs'

export const alt = '两组平均值只有很小的间隔。样本量增加时不确定范围缩小，但两组实际差值保持不变。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, dash, label } = studio(ctx)
  const q=step(p,.03,.95),w=150-123*q;each(2,i=>{
    const x=308+30*i,y=126+145*i
    line(x-w,y,x+w,y,i?gold:teal,7);line(x-w,y-15,x-w,y+15);line(x+w,y-15,x+w,y+15);dot(x,y,12,i?gold:teal,ink)
  });dash(308,78,308,326,stone,2);dash(338,78,338,326,stone,2)
  label('平均差不变',320,49);label('样本增加，范围缩小',320,358)
}
