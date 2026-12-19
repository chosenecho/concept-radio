import { studio, ink, teal, gold, mint, white, clay, each } from '../core/studio.mjs'

export const alt = '亮灯街道有商铺、行人和面向街面的窗户，居民的日常注视让公共区域更容易被发现。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, person, sun } = studio(ctx)
  box(60,232,522,112,clay,ink,6);each(5,i=>box(81+i*98,260,56,47,i===2?gold:mint,ink,5));each(5,i=>{const x=105+i*98;box(x,170,39,55,white,ink,4);dot(x+20,191,3,ink);person(x+8,224,teal,.65)});line(66,349,575,349,ink,4);for(let i=0;i<3;i++){const x=191+i*121,y=319;person(x,y,teal,.84);if(p>.4)line(x,275,x<320?119:519,249,gold,2)};sun(512,80,18)
}
