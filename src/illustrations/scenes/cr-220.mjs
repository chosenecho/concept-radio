import { studio, ink, teal, gold, stone, white, clay, step, each } from '../core/studio.mjs'

export const alt = '豆科轮作将空气中的氮补入土壤，后一季玉米利用养分，土壤仍需补回收获带走的部分。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, path, label } = studio(ctx)
  box(78,194,485,142,clay,ink,10);const q=step(p,.04,.95);line(320,194,320,336,ink,3);each(5,i=>{const x=121+i*91,bean=i%2===0;line(x,211,x,282,bean?teal:gold,9);each(3,j=>{if(bean)dot(x-11+22*j,261+8*(j%2),5,gold)});path([[x,283],[x-15,310],[x+7,326]],white,3)});for(let i=0;i<8;i++)dot(116+i*58,305,5,i<Math.floor(8*q)?gold:stone);label('轮作',431,108,gold)
}
