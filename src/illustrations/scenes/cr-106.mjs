import { frame } from '../core/art.mjs'

export const alt = '一人切蛋糕，另一人先挑。切的人把偏到一侧的刀移到中间，再把两份分开，避免别人挑走大块。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, z, a, b, line, dot, path, box, at, fade, label, arrow, person } = frame(ctx, p)
  person(98,182,T,1.1,1); person(542,182,G,1.1,-1)
  for(const s of [-1,1]) at(320+s*25*z,195,()=>{
    path(s===1?'M0 -105A105 105 0 0 1 0 105Z':'M0 -105A105 105 0 0 0 0 105Z','#f3c593',I,4)
    for(const y of [-48,0,48])dot(s*54,y,11,R)
  })
  at(265+55*a,197,()=>{
    fade(1-z,()=>{line(0,-100,0,100,I,8);box(-12,-152,24,58,8,T,I)})
  })
  fade(b,()=>arrow(490,236,423,249,T))
  label(100,290,'切分'); label(540,290,'先挑')
}
