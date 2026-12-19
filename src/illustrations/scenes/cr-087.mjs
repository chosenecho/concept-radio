import { pen, ink, teal, red, mist, grey, sin } from '../core/pen.mjs'

export const alt = '水平分量在偏振片前被挡住。穿过竖直偏振片后，光只剩竖直振动。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { dot, rect, line, arrow, label } = pen(c, p)
  line(58,197,588,197,grey,3);arrow(58,322,578,322,ink)
  rect(279,70,82,250,mist,teal,4)
  for(let i=0;i<4;i++)line(292+i*18,85,292+i*18,304,teal,5)
  for(let i=0;i<10;i++){
    const x=53+((i/10+p*.62)%1)*535
    if(x>266&&x<374)continue
    const h=35+19*sin(i*2+15*p)
    line(x,197-h,x,197+h,teal,7);dot(x,197-h,6,teal);dot(x,197+h,6,teal)
    if(x<279)line(x-17,178,x+17,216,red,7)
  }
  label(172,98,'多向振动');label(486,98,'竖直振动')
}
