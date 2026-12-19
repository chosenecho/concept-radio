import { frame } from '../core/art.mjs'

export const alt = '同一句“窗子开着呢”，冬日寒风中让人关窗，刚刷完漆时却让人保持通风。字面一样，现场提供的线索不同。'
export const beats = []

export function draw(ctx, p) {
  const { I, M, S, q, line, box, fade, label, arrow } = frame(ctx, p)
  label(320,55,'“窗子开着呢”',I,34)
  for(const j of [0,1]) {
    const x=171+j*293,t=j?0:q
    box(x-97,108,194,154,6,M,I,6)
    for(let i=0;i<3;i++)fade(1-t,()=>arrow(x-69+24*q,139+i*44,x+55+24*q,139+i*44,S,4))
    box(x-97,108,35+159*t,154,5,'#fffdf0cc',I,5)
    line(x-81+159*t,173,x-81+159*t,197,I,6)
    label(x,320,j?'新漆通风':'冬天怕冷')
  }
}
