import { pen, ink, teal, red, gold, mist, peach, floor } from '../core/pen.mjs'

export const alt = '公司欠款由公司资产支付。红色股东个人住宅隔在公司边界之外，通常不进入债务追索。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, path, line, label, fade } = pen(c, p)
  rect(71,65,333,275,mist,teal,5);label(237,99,'公司资产')
  for(let i=0;i<4;i++){rect(105+i%2*126,132+floor(i/2)*81,91,61,i===3&&p>.72?red:gold);label(150+i%2*126,161+floor(i/2)*81,'资产')}
  rect(463,94,116,196,peach);path([[453,110],[521,52],[590,110]],ink,5);label(520,191,'个人住房')
  for(let i=0;i<5;i++)fade(t(.12+i*.12,.25+i*.12),()=>dot(422,122+i*34,7,red))
  line(412,104,412,310,teal,8);label(435,328,'责任边界')
}
