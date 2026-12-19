import { pen, ink, teal, gold, paper, mist } from '../core/pen.mjs'

export const alt = '两个进程有独立边界，左侧进程里的两条线程共享同一块内存。左侧故障时，右侧继续运行。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, arrow, label, mark, fade } = pen(c, p)
  for(let i=0;i<2;i++){
    const x=52+i*290;rect(x,61,237,280,mist,ink,4);label(x+118,95,i?'进程乙':'进程甲')
    rect(x+41,215,155,78,paper);label(x+119,252,'内存')
    for(let j=0;j<2;j++){dot(x+65+j*105,158,23,i?gold:teal,ink);arrow(x+65+j*105,181,x+119,211,teal,3)}
    if(i)dot(x+45+(p*180)%140,315,9,teal);else fade(t(.45,.63),()=>mark(x+119,165,false,39))
  }
}
