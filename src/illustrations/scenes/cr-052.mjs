import { pen, ink, teal, gold, grey, peach } from '../core/pen.mjs'

export const alt = '三次归还钱包的行动逐渐形成稳定习惯。中间的勇敢位置介于退缩和鲁莽两个极端之间。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, mark, person, fade } = pen(c, p)
  for(let i=0;i<3;i++){
    const x=117+i*202;person(x-32,160);person(x+39,160,gold)
    const q=t(.04+i*.23,.22+i*.23);rect(x-51+87*q,204,34,25,peach);dot(x-25+87*q,217,3,ink)
    fade(q,()=>mark(x,263,true,20))
  }
  line(83,331,560,331,grey,5);dot(320,331,18,teal,ink);label(91,365,'退缩');label(320,365,'勇敢');label(550,365,'鲁莽')
}
