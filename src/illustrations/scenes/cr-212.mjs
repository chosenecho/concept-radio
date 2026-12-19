import { studio, teal, gold, blue, sin, cos, tau, each } from '../core/studio.mjs'

export const alt = '外侧恒星保持高速旋转。可见物质提供的引力曲线下落，观测曲线却因额外暗物质引力维持平缓。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, oval, label, curve, axes } = studio(ctx)
  axes();curve(t=>[111+440*t,282-177*(1-Math.exp(-4*t))],gold,6,p);curve(t=>[111+440*t,282-82*t],teal,6,p);if(p>.5){ctx.globalAlpha=.3;oval(330,181,224,128,blue);ctx.globalAlpha=1};each(6,i=>{const a=i*tau/6;dot(321+154*cos(a),181+75*sin(a),8,gold)});label('观测曲线',453,72,gold,20);label('可见物质',153,347,teal,18)
}
