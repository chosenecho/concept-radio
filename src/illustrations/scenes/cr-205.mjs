import { studio, ink, teal, gold, stone, clay, step, each } from '../core/studio.mjs'

export const alt = '邻居只需少数相似便满意，居民依此温和规则搬家，最终街区逐渐分色。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, label } = studio(ctx)
  const movers=step(p,.03,.94);each(64,i=>{const col=i%8,row=Math.floor(i/8),x=138+col*52,y=77+row*40,kind=(col<4)?0:1,early=(col===3&&row%2===0)||(col===4&&row%2===1),migrated=early&&movers>.35,final=(col+row)%2;dot(x+(migrated?(kind?-7:7)*movers*3:0),y,14,kind===final&&movers>.8?gold:kind?teal:clay,ink)});line(320,57,320,344,stone,2);label('微小偏好',180,365);label('隔离放大',459,365)
}
