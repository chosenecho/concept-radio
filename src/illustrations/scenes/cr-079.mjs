import { pen, ink, teal, red, gold, paper, mist, grey, peach } from '../core/pen.mjs'

export const alt = '现金可以直接支付。房产需要等待买家和交易时间，市场恐慌时买方撤走，卖出速度变慢且折价增加。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, arrow, label, person, fade } = pen(c, p)
  for(let i=0;i<2;i++){
   const x=134+i*341;rect(x-68,83,136,226,i?peach:gold);label(x,113,i?'房产':'现金')
   for(let j=0;j<3;j++)dot(x-32+j*32,177,10,i?mist:paper)
   const q=i?1-t(.35,.8):.1;person(x+70+q*37,276,i?grey:teal,.75)
  }
  arrow(225,196,347,196,teal,7);fade(t(.15,.55),()=>{rect(273,158,85,76,red);label(315,195,'折价',paper)})
  rect(45,339,550,12,ink);dot(69+490*(1-p),345,13,gold,ink)
}
