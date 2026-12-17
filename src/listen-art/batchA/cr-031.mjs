import { pen, ink, teal, gold } from './_pen.mjs'

export const alt = '每期新增长的金色部分与此前积累的青色部分等高。每次翻倍，后期一次新增就抵得上前面累积的全部。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, dash } = pen(c, p)
  line(46,330,594,330)
  for(let i=0;i<6;i++){
    const q=i?t((i-1)*.15,i*.15):1,x=64+i*90,h=8*2**i
    if(q){rect(x,330-h*q,64,h*q,i?gold:teal,ink,2,3);if(i)rect(x,330-h*q/2,64,h*q/2,teal,ink,2,3)}
  }
  dash(()=>line(423,202,571,202,ink,2))
}
