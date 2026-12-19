import { pen, teal, gold, mist, blue, peach } from '../core/pen.mjs'

export const alt = '水中同一块物体上表面受向下的压强较小，下表面更深，向上的压强更大，合力把它托起。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, arrow } = pen(c, p)
  rect(70,71,500,261,mist);line(70,97,570,97,blue,4)
  const y=210-58*t(.34,.84);rect(245,y-40,150,80,peach)
  for(let i=0;i<3;i++){const x=270+49*i;arrow(x,y-78,x,y-45,blue,5);arrow(x,y+115,x,y+45,teal,8)}
  arrow(177,y+53,177,y-14,gold,9)
}
