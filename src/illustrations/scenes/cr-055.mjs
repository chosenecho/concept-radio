import { pen, red, gold, paper, mist, blue, lerp } from '../core/pen.mjs'

export const alt = '同样大小的热量流入热机，分成较窄的做功支路与仍可见的排热支路。排热不能完全消失。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { dot, rect, arrow, label } = pen(c, p)
  rect(55,62,145,91,red);label(127,106,'高温',paper)
  rect(259,137,131,117,mist);label(325,194,'热机')
  rect(55,286,145,68,blue);label(127,319,'低温',paper)
  arrow(199,105,324,151,red,20);arrow(324,247,199,318,blue,13);arrow(390,193,563,193,gold,10)
  for(const [x,y,a,b,col] of [[199,105,320,151,red],[324,247,199,318,blue],[390,193,563,193,gold]])dot(lerp(x,a,p),lerp(y,b,p),8,paper,col)
  label(505,149,'做功')
}
