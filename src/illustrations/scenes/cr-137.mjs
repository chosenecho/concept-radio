import { frame } from '../core/art.mjs'

export const alt = '左边碳原子排成可相对滑动的层，右边同样原子连成立体网架，受同样剪切时整体更稳。区别来自键合与排列。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, R, q, line, dot, label, arrow } = frame(ctx, p)
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
    const x=75+col*45+row*18+(row===1?46*q:0),y=137+row*64
    if(col<3)line(x,y,x+45,y,T,5)
    dot(x,y,12,T)
  }
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
    const x=367+col*48+(row%2)*18,y=136+row*64
    if(col<3)line(x,y,x+48,y,T,5)
    if(row<2)line(x,y,x+(row%2?-18:18),y+64,T,5)
    if(row<2&&col>0)line(x,y,x-48+(row%2?-18:18),y+64,T,4)
    dot(x,y,11,T)
  }
  arrow(110,83,204+46*q,83,R,5);arrow(413,83,506,83,R,5)
  label(161,339,'层间可滑动',I,26);label(460,339,'立体网架',I,26)
}
