import { frame } from '../core/art.mjs'

export const alt = '昏暗中大脑先把模糊形状预测成一个人，走近后清晰感官输入让预测误差增大，知觉改成衣架上的外套。'
export const beats = []

export function draw(ctx, p) {
  const { I, G, R, M, S, q, line, dot, path, box, fade, label, mark, person } = frame(ctx, p)
  path('M83 319Q320 264 557 319',null,S,5)
  box(273,235,93,20,5,M,I,4);line(320,236,320,279,I,5);line(320,276,294,306,I,5);line(320,276,346,306,I,5)
  fade(1-q,()=>{
   person(320,190,R,1.28)
   dot(290,123,7,G,null);dot(336,122,7,G,null)
  })
  fade(q,()=>{
   path('M270 207Q320 174 370 207L361 267H279Z','#d9a27d',I,4)
   line(274,216,366,216,G,3)
   mark(404,191,false,22)
  })
  label(317,351,'走近后，预期被实物修正',I,21)
}
