import { pen, ink, teal, red, gold, mist, floor } from '../core/pen.mjs'

export const alt = '三段传送带依次形成文字知识底子、学会回答指令、按偏好调整表达。前面形成的大量知识块保留到后续阶段。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, arrow, label, fade } = pen(c, p)
  const names=['预训练','微调','对齐']
  for(let i=0;i<3;i++){
   const x=44+i*188;rect(x,91,156,222,mist);label(x+78,69,names[i])
   for(let j=0;j<7;j++){const q=t(.1*i+j*.055,.27+.1*i+j*.055);fade(q,()=>rect(x+17+j%3*39,119+floor(j/3)*64,31,35,j%2?teal:gold,ink,2,4))}
   if(i<2)arrow(x+158,204,x+185,204,red,4)
  }
}
