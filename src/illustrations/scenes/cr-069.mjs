import { pen, ink, teal, red, gold, mist } from '../core/pen.mjs'

export const alt = '两条相同的基因序列上，不同位置被盖住。能读出的片段不同，皮肤与肝细胞就各自启用不同的功能。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, label, mark } = pen(c, p)
  for(let i=0;i<2;i++){
    const y=111+i*166,off=i?0:1
    label(97,y,i?'肝细胞':'皮肤细胞')
    for(let j=0;j<2;j++){
      const x=190+j*210,col=j?gold:teal
      line(x,y-14,x+174,y-14,ink,3);line(x,y+14,x+174,y+14,ink,3)
      for(let k=0;k<6;k++)rect(x+4+k*29,y-19,21,38,col,ink,2,4)
      if(j===off){
        const z=y-54+54*t(.02,.4);rect(x-3,z-27,181,54,mist);mark(x+87,z,false,15)
      }else{
        const q=t(.31,.87);line(x+174*q,y-33,x+174*q,y+33,red,5)
        for(let k=0;k<6;k++)if(q>(k+.5)/6)rect(x+4+k*29,y+48,21,22,col,ink,2,4)
      }
    }
  }
}
