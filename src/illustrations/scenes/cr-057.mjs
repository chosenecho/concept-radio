import { pen, ink, teal, mist, blue, sin, max } from '../core/pen.mjs'

export const alt = '左侧流线平行，向右进入扰动区后上下混合，原本各自分层的水点不再沿平行直线前进。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, trace } = pen(c, p)
  rect(45,86,550,231,mist)
  for(let i=0;i<6;i++){
    trace(v=>{const x=60+520*v,a=max(0,v-.43)*45*t(.1,.7);return[x,121+34*i+a*sin(17*v+3*i+6*p)]},i%2?teal:blue,4)
    const x=65+(p*1.4+i*.16)%1*510,a=max(0,(x-65)/510-.43)*45*t(.1,.7)
    dot(x,121+34*i+a*sin(17*(x-65)/510+3*i+6*p),8,i%2?teal:blue,ink)
  }
}
