import { studio, teal, gold, mint, stone, clay, each } from '../core/studio.mjs'

export const alt = '裸岩先出现先锋植物，逐步形成土壤，再长出草灌和树木。群落随环境演替。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, label, tree, bird } = studio(ctx)
  const stages=Math.floor(p*4);line(63,313,580,313,stone,8);each(9,i=>{const x=88+i*55;box(x-4,300,8,18,clay,null,4);if(stages>0)dot(x,293,11,mint);if(stages>1)line(x,293,x,250-i%3*8,teal,4);if(stages>2&&i%2===0){tree(x,300,.72);if(i%4===0)bird(x+24,201,gold)}});label(['裸岩','先锋植物','草灌','成熟群落'][stages]??'裸岩',320,355)
}
