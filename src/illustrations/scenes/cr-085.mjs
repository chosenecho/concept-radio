import { pen, ink, teal, gold, paper, mist, blue, tau, sin, abs } from '../core/pen.mjs'

export const alt = '两列波在屏幕上的波峰同相相遇处更亮，波峰和波谷相遇处抵消变暗。旁边小缝后的声波向角落扩散。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, fade } = pen(c, p)
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){
   const x=72+i*58,y=85+j*28,phase=sin(i*.72+p*tau)+sin(i*.72-p*tau+j*.45)
   dot(x,y,3+abs(phase)*2,phase>1.2?gold:phase<-.6?blue:mist)
  }
  rect(44,339,225,22,ink);rect(44,338,26,23,paper)
  for(let i=0;i<5;i++){const r=26+i*27;fade(t(.1+i*.08,.35+i*.08),()=>{c.beginPath();c.arc(180,350,r,-Math.PI/2,Math.PI/2);c.strokeStyle=teal;c.lineWidth=3;c.stroke()})}
}
