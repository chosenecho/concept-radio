import { pen, ink, teal, red, gold, paper, mist, peach } from '../core/pen.mjs'

export const alt = '人们先藏起自己的阶层身份，再共同选择规则。最弱者的一份也得到保障，不按原本身份分配特权。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, person, doc, fade } = pen(c, p)
  for(let i=0;i<4;i++){
    const x=100+i*146;person(x,278,i===3?red:teal);doc(x,105,.55,i===3?peach:paper)
    fade(t(.1,.36),()=>{rect(x-43,59,86,93,mist);label(x,106,'？',ink,39)})
    rect(x-31,212,62,24,gold)
    fade(t(.39+i*.08,.61+i*.08),()=>dot(x,195,15,teal,ink))
  }
  line(55,322,587,322,ink,4)
}
