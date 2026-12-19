import { pen, ink, teal, gold, paper, mist, grey, lerp } from '../core/pen.mjs'

export const alt = '主存一整块相邻数据被搬进缓存。随后连续的访问命中缓存，不再每次走长线回主存。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, mark } = pen(c, p)
  rect(53,84,111,244,ink);label(109,126,'CPU',paper);rect(226,129,154,147,mist);label(302,103,'缓存')
  rect(454,62,131,275,paper);label(519,366,'主存')
  for(let i=0;i<8;i++)rect(473,79+i*29,91,23,i<4?gold:grey,ink,2,3)
  const q=t(.05,.4)
  for(let i=0;i<4;i++)rect(lerp(473,247,q),lerp(79+i*29,149+i*27,q),91,23,gold,ink,2,3)
  line(164,205,225,205,teal,7);line(380,205,454,205,grey,4)
  if(p>.4){dot(lerp(304,165,((p-.4)*6)%1),205,12,gold,ink);mark(306,308,true,17)}
}
