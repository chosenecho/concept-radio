import { pen, ink, teal, red, gold, mist, grey, tau, cos, sin } from '../core/pen.mjs'

export const alt = '左侧电池向电路提供恒定方向的电流，右侧交流源让电流箭头周期性来回翻转。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { rect, line, arrow, label, trace } = pen(c, p)
  for(let i=0;i<2;i++){
   const x=72+i*286;rect(x,101,71,148,mist);label(x+35,164,i?'交流':'直流',ink,21)
   line(x+72,161,x+183,161,teal,6)
   const q=i?cos(p*tau*3):1;arrow(x+110+(i&&q<0?65:0),161,x+174-(i&&q<0?65:0),161,i?gold:teal,6)
   trace(v=>[x+82+v*160,295-(i?54*sin(v*tau*2+p*tau):0)],i?red:teal,4)
   line(x+82,235,x+82,321,grey,2);line(x+82,321,x+250,321,grey,2)
  }
}
