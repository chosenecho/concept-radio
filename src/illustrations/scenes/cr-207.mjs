import { studio, ink, teal, red, gold, stone, white, step, each } from '../core/studio.mjs'

export const alt = '道路拓宽初期空出新车道，通畅后原先选择地铁或错峰的人群逐渐转为开车，车流重新填满道路。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, arrow, label } = studio(ctx)
  box(71,79,499,216,'#536f70',ink,20);each(3,i=>line(234+i*63,89,234+i*63,284,white,2));const n=Math.floor(9+19*step(p,.12,.9));each(n,i=>{const x=91+(i*67)%447,y=111+Math.floor(i/7)*60;box(x,y,38,20,i<9?gold:teal,white,7);dot(x+8,y+20,5,ink);dot(x+30,y+20,5,ink)});for(let i=0;i<7;i++){const x=80+i*72;box(x,323,40,25,stone,ink,5);if(i<Math.floor(7*(1-step(p,.08,.9)))){const a=96+i*67;arrow(a,309,a,288,red,4,8)}};label('道路容量再次被占满',320,367)
}
