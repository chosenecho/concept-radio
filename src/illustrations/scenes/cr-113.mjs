import { frame } from '../core/art.mjs'

export const alt = '猫、cat 两个写法经由不同路径，指向同一只猫的形象。不同社群可以用不同符号指代同一个概念。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, a, b, line, dot, path, box, at, fade, label, arrow } = frame(ctx, p)
  for(const j of [0,1]) {
    const y=122+156*j,t=j?b:a
    box(66,y-46,150,92,28,W,I,4)
    label(141,y,j?'cat':'猫',I,45)
    fade(.2+.8*t,()=>arrow(233,y,370,200+(j?36:-36),j?T:R,6))
    dot(233+137*t,y+(j?-42:42)*t,9,j?T:R)
  }
  at(478,194,()=>{
    path('M-80 -20L-84 -95L-30 -59Q0 -68 30 -59L84 -95L80 -20Q113 78 0 79Q-113 78 -80 -20Z',G,I,5)
    for(const s of [-1,1]){dot(s*36,-7,7,I);for(const y of [16,34])line(s*48,y,s*106,y+(y-25),I,4)}
    path('M-10 9H10L0 20Z',R,I);path('M-23 27Q-10 43 0 19Q10 43 23 27',null,I,4)
  })
}
