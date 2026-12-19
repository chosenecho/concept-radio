import { frame } from '../core/art.mjs'

export const alt = '当事人想象所有目光都聚集在自己的咖啡渍上。镜头不变，旁人的视线纷纷转向自己的事情，只有少数人留意到污渍。'
export const beats = []

export function draw(ctx, p) {
  const { T, R, q, e, line, dot, path, fade, person, eye } = frame(ctx, p)
  fade(1-.87*q,()=>path('M279 38H361L454 328H186Z','#fae2a8'))
  person(320,205,T,1.7)
  dot(357,257,14,'#713e26');dot(376,237,6,'#713e26')
  for(const s of [-1,1])for(let i=0;i<3;i++) {
    const x=320+s*(i===1?184:138),y=76+i*127
    const t=s<0&&i===1?0:e(.12+i*.09,.6+i*.09)
    fade(.6*(1-t),()=>line(x,y,357,257,R,3))
    eye(x,y,s*(21*t-10),1.02)
  }
}
