import { studio, ink, gold, blue, clay, step, each } from '../core/studio.mjs'

export const alt = '太阳变强后，冰淇淋和游泳人数同时增长。两条箭头都从高温出发，两种结果之间没有因果箭头。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, path, arrow, arc, sun } = studio(ctx)
  const q=step(p,.05,.95);sun(320,92,30+18*q)
  arrow(273,143,168,220,gold,7);arrow(367,143,472,220,gold,7)
  path([[100,255],[191,255],[146,336]],ink,3,clay);each(1+Math.floor(4*q),i=>dot(128+(i%3)*18,248-22*Math.floor(i/3),18,'#e79ca1',ink))
  box(398,247,163,75,'#a6d8e6',ink,16);each(1+Math.floor(4*q),i=>{dot(422+i*27,268,9,gold,ink);arc(422+i*27,293,13,3.3,5.9,blue,3)})
}
