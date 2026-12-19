import { studio, ink, teal, red, gold, stone, sin, step } from '../core/studio.mjs'

export const alt = '巡航车逐步爬坡，偏差、累计纠偏和提前收力三条轨迹先后配合。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, path, label, curve } = studio(ctx)
  const q=step(p,.04,.92);path([[75,307],[243,307],[344,174],[563,174]],stone,9);const x=91+450*q,y=x<243?307:307-(x-243)*133/101
  box(x-27,y-42,54,34,teal,ink,11);dot(x-16,y-6,9,ink);dot(x+16,y-6,9,ink)
  curve(t=>[92+450*t,262+34*sin(2*Math.PI*t)],red,5,p);curve(t=>[92+450*t,300-96*step(t,.22,.7)+30*step(t,.7,1)],teal,5,p);curve(t=>[92+450*t,295-117*step(t,.25,.8)],gold,5,p)
  label('当前位置',112,73,red);label('累计纠偏',323,73,teal);label('提前收力',508,73,gold)
}
