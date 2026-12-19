import { frame } from '../core/art.mjs'

export const alt = '同一条入口坡道同时让轮椅、小推车和行李箱通过。无台阶的连续路径对多种出行者都实用，不依赖额外绕路。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, q, line, dot, path, box, oval, label } = frame(ctx, p)
  const base=288
  line(70,base,218,base,I,8)
  path('M218 '+base+'L337 158H568V'+base,null,T,12)
  for(let i=0;i<3;i++){
   const x=91+i*61+202*q,y=base-((x-218)/119)*130
   if(i===0){dot(x,y-17,7,G);line(x,y-10,x,y+21,G,5);line(x,y+21,x+13,y+32,G,5);oval(x-8,y+26,23,19,null,T,4);dot(x+15,y+30,4,T,null)}
   else if(i===1){dot(x,y-20,8,R);line(x,y-12,x,y+13,R,5);dot(x,y+28,15,R,null);line(x,y+11,x+13,y+16,R,5)}
   else {box(x-10,y-3,30,24,4,T,I,3);line(x,y+22,x-2,y+38,I,3)}
  }
  label(320,359,'连续入口 · 多种使用者',I,25)
}
