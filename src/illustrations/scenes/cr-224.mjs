import { studio, ink, teal, stone, sin, lerp, step } from '../core/studio.mjs'

export const alt = '镜头从旷野远景推进到人物面部，环境逐渐退出视野，情绪距离拉近。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, oval, line, label, curve, person, tree } = studio(ctx)
  const q=step(p,.05,.95),r=lerp(7,53,q);line(71,302,568,302,stone,3);for(let i=0;i<5;i++)tree(91+i*109,301,.45+q*.3);person(322,252,teal,r/20);oval(320,197,r,r*1.25,'#ffd9a8',ink,4);dot(307,191,4,ink);dot(333,191,4,ink);curve(t=>[308+24*t,208+6*sin(t*Math.PI)],ink,3);label('远景 → 近景',320,355)
}
