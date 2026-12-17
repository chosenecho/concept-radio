import { pen, ink, teal, red, gold, grey, floor } from './_pen.mjs'

export const alt = '千人中仅一人患病。扫描后，阳性区有一个红色真阳性和约五十个青色误报，显示基数差距。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label } = pen(c, p)
  const q=t(0,.71)
  for(let i=0;i<1000;i++)dot(40+i%40*8,98+floor(i/40)*8,3.1,i===0?red:i%20===1&&i<1000*q?teal:grey)
  line(40+316*q,76,40+316*q,312,gold,6)
  rect(398,62,207,275);label(500,95,'阳性结果');dot(500,138,10,red,ink)
  for(let i=0;i<50*q;i++)dot(427+i%10*16,186+floor(i/10)*27,6,teal)
}
