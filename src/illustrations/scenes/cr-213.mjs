import { studio, ink, teal, red, gold, blue, sin, cos, tau, step, each } from '../core/studio.mjs'

export const alt = '早期热宇宙中的光频繁散射，冷却后释放传播。空间膨胀拉长光波，留下均匀微波背景。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, label, arc } = studio(ctx)
  dot(320,195,step(p,0,.24)*110+18,red,ink);const q=step(p,.3,.72);if(p>.15)arc(320,195,62+200*q,0,tau,teal,3);if(p>.38)each(8,i=>{const a=i*tau/8,x=320+228*cos(a),y=195+128*sin(a);dot(x,y,6,gold)});for(let i=0;i<5;i++){const x=95+i*100,span=19+30*step(p,.4,.95);line(x,347,x+span,347,blue,3)};label('宇宙微波背景',320,75)
}
