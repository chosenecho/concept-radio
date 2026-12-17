import { pen, teal, red, paper, mist, peach, tau, sin, lerp } from './_pen.mjs'

export const alt = '发送端、传输线和接收端阻抗相等时，信号顺利到达。接收端失配后，一部分波向后反射。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { dot, rect, arrow, label } = pen(c, p)
  rect(52,123,121,128,mist);label(112,183,'发送端')
  rect(173,164,288,50,paper);label(319,188,'传输线')
  rect(461,123,125,128,p>.52?peach:mist);label(523,183,'接收端')
  for(let i=0;i<5;i++){
   const x=72+p*450+i*67;const u=(x-170)/291,y=189+25*sin(i*.9+p*tau)
   if(x<450)dot(x,y,8,teal)
   if(p>.55&&x>450){const q=lerp(448,183,((p-.55)*5+i/5)%1);dot(q,y,8,red)}
  }
  arrow(126,277,495,277,teal,4);if(p>.55)arrow(495,307,285,307,red,4)
}
