import { studio, ink, teal, gold, stone, white, sin, tau, range, each } from '../core/studio.mjs'

export const alt = '声脉冲从房间内发出并反射，每轮强度减弱。下方脉冲尾迹逐步衰减。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, curve, arc } = studio(ctx)
  box(98,48,443,201,white,ink,8)
  const t=range(p,0,.9);each(6,i=>{const r=Math.max(0,t*600-i*72);if(r>0&&r<400){ctx.save();ctx.beginPath();ctx.rect(103,53,433,191);ctx.clip();arc(204,158,r,0,tau,'#397bb1'+Math.round(Math.max(.08,1-r/420)*255).toString(16).padStart(2,'0'),5);ctx.restore()}})
  dot(204,158,15,gold,ink);line(65,333,576,333,stone,2)
  curve(t=>[66+510*t,333-54*Math.exp(-4*t)*sin(t*tau*17)],teal,5,p)
}
