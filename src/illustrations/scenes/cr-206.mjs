import { studio, ink, teal, red, gold, clay, step, each } from '../core/studio.mjs'

export const alt = '改造带来干净街区和新店面，房租升高后，部分旧租户与老店搬离。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, arrow, label, person, house } = studio(ctx)
  const q=step(p,.08,.88);each(5,i=>{const x=115+i*100,old=x-45*q,newx=x+45*q;house(old,252,clay,.72);if(i<2||p<.5)person(old,270,teal,.74);house(newx,174,teal,.78);if(i>2)dot(newx,157,10,gold)});line(79,322,563,322,ink,5);arrow(135,345,135+280*q,345,gold,6);label('租金上升',320,89,red)
}
