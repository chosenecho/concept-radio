import { studio, ink, teal, red, gold, stone, range, each } from '../core/studio.mjs'

export const alt = '上下两份相同报告有不同截止线。短工期很快交卷，长工期插入多轮调整，直到更晚的截止日才交卷。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, tick } = studio(ctx)
  each(2,i=>{
    const y=118+163*i,end=i?548:259,q=range(p,0,i?.94:.32),x=90+(end-90)*q
    line(90,y,end,y,stone,6);line(end,y-62,end,y+62,red,5)
    line(90,y,x,y,teal,14)
    if(i)each(4,j=>{const a=225+j*78;if(a<x)dot(a,y,11,gold,ink)})
    box(x-32,y-45,64,85);each(3,j=>line(x-18,y-25+j*11,x+16,y-25+j*11,stone,3));if(q===1)tick(x,y+22)
  })
}
