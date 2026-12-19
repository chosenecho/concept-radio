import { pen, ink, teal, paper, mist, peach, lerp } from '../core/pen.mjs'

export const alt = '一段文字先分成常用片段，再为每个片段分配一个示意编号。词元长度可以不同。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, arrow, label, fade } = pen(c, p)
  label(320,70,'今天下雨了',ink,40)
  const q=t(.01,.47)
  for(let i=0;i<3;i++){
    const x=lerp([260,340,400][i],130+i*190,q),y=141+q*45
    rect(x-(i===2?39:67),y-34,i===2?78:134,68,[mist,peach,paper][i]);label(x,y,['今天','下雨','了'][i],ink,31)
    const r=t(.34+i*.12,.61+i*.12)
    fade(r,()=>{arrow(x,234,x,268,teal,4);label(x,310,['605','8312','74'][i],teal,34)})
  }
}
