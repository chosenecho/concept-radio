import { frame } from './_art.mjs'

export const alt = '日间亮光把生物钟校准到白天，夜色下褪黑素信号逐渐出现。睡前明亮屏幕把准备入睡的时间推迟。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, q, e, dot, box, at, fade, label, arrow, clock, sun, star } = frame(ctx, p)
  sun(153,110,.94)
  clock(320,223,Math.PI*2*q,1.13)
  const night=e(.45,.72)
  fade(night,()=>{
   dot(494,95,35,'#203f3b',I)
   dot(509,82,30,W,null)
   for(let i=0;i<6;i++)star(421+i*36,144+(i%2)*31,.22,G)
   label(501,211,'夜间',T,22)
  })
  const screen=box
  fade(e(.28,.6),()=>{
   at(502,283,()=>{box(-29,-47,58,94,10,I);box(-23,-37,46,69,5,G)},-.25*q)
   arrow(470,253,431,220,R,4)
  })
  label(155,227,'日光校准',I,22)
}
