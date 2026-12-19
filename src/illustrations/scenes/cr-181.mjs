import { studio, ink, teal, gold, stone, each } from '../core/studio.mjs'

export const alt = '同样向前发出的两股流，在北半球向运动方向右侧偏转，在南半球向左侧偏转。灰虚线保持直行参照。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, arrow, dash, label, curve } = studio(ctx)
  each(2,i=>{
    const x=172+295*i,d=i?-1:1
    dash(x,304,x,82,stone);label(i?'南半球':'北半球',x,352)
    curve(t=>[x+d*103*t*t,304-220*t],i?gold:teal,8,p)
    const t=p,a=x+d*103*t*t,y=304-220*t;dot(a,y,15,i?gold:teal,ink)
    if(p>.3)arrow(a,y,a+d*14*p,y-27,ink,4,10)
  })
}
