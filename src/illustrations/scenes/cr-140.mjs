import { frame } from '../core/art.mjs'

export const alt = '同样一份酸加入两只烧杯。清水里的游离氢离子明显增多，缓冲液中的成分接住大部分新增氢离子，仍有容量边界。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, R, W, M, e, dot, path, fade, label } = frame(ctx, p)
  for(let j=0;j<2;j++){
    const x=168+304*j
    path('M'+(x-103)+' 105V296Q'+(x-103)+' 313 '+(x-86)+' 313H'+(x+86)+'Q'+(x+103)+' 313 '+(x+103)+' 296V105',M,I,5)
    for(let i=0;i<6;i++){
      const px=x-63+(i%3)*63,py=190+Math.floor(i/3)*76
      if(j)dot(px,py,18,T)
      const t=e(.05+i*.09,.36+i*.09)
      const yy=55+(py-55)*t
      fade(j?1-.68*e(.38+i*.07,.59+i*.07):1,()=>{dot(px,yy,9,R);label(px,yy,'+',W,15)})
      if(j)fade(e(.38+i*.07,.59+i*.07),()=>dot(px+6,py-6,9,R))
    }
    label(x,354,j?'缓冲液':'清水')
  }
}
