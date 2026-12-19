import { frame } from '../core/art.mjs'

export const alt = '一份看似完整的答复，经原始账目与独立复算交叉核对。错误的数字与缺少来源的条目被标出，可信度来自证据而非语气。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, z, a, b, box, fade, label, arrow, mark, page } = frame(ctx, p)
  page(141,196,1.5,T,4)
  label(141,184,'+28%',R,22)
  page(489,113,.85,G,3)
  box(433,222,112,107,12,I)
  for(let y=0;y<3;y++)for(let x=0;x<3;x++)box(447+x*30,237+y*25,18,14,3,y===2?G:W)
  fade(a,()=>arrow(227,140,400,111,T,5))
  fade(b,()=>arrow(413,263,254,263,G,5))
  fade(z,()=>{mark(192,210,false,22);label(321,337,'查原文 · 独立复算',I,27)})
}
