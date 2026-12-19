import { frame } from '../core/art.mjs'

export const alt = '正式新规在墙上迅速贴出，团队成员仍按旧习惯各自操作。规则张贴到行为之间出现明显脱节，说明非正式规范变化较慢。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, q, path, fade, label, person, page } = frame(ctx, p)
  page(145,143,1.11,G,4)
  label(145,153,'新规',I,25)
  for(let i=0;i<3;i++)person(374+i*90,228,[T,R,G][i],.95,i%2?1:-1)
  fade(1-.8*q,()=>path('M309 86L345 86M333 74L345 86L333 98',null,R,6))
  label(320,343,'纸面变化快 · 习惯变化慢',I,23)
}
