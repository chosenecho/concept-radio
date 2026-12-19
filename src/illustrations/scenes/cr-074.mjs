import { pen, ink, red, gold, paper, mist, lerp } from '../core/pen.mjs'

export const alt = '按市价付钱并完成交付的手表买家受保护。卖家来历可疑时，门槛没有满足，买家无法穿过保护界线。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, mark, person, fade } = pen(c, p)
  rect(67,75,185,237,mist);person(157,263)
  rect(393,75,183,237,mist);person(484,263,red)
  const x=lerp(190,402,t(.08,.72));rect(x-48,145,96,73,gold);dot(x,180,20,ink);line(x,180,x+10,167,paper,4)
  fade(t(.2,.43),()=>{for(let i=0;i<3;i++)dot(294+i*28,179,9,gold)})
  rect(285,96,70,165,paper);label(320,120,'条件')
  for(let i=0;i<3;i++)fade(t(.5+i*.1,.7+i*.1),()=>mark(320,161+i*33,p<.8||i<2,12))
}
