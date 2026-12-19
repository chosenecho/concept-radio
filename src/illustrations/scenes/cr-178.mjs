import { studio, ink, teal, red, mint, step, each } from '../core/studio.mjs'

export const alt = '上排患病，下排健康。向左放宽筛查门槛，更多患者被圈中，健康者中也出现更多误报。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, label } = studio(ctx)
  const x=438-216*step(p,.09,.9)
  box(x,60,594-x,278,'#f2dfb4',null);line(x,50,x,347,red,5)
  each(2,i=>{const y=128+148*i;label(i?'健康':'患病',82,y);each(8,j=>{
    const a=(i?145:229)+j*45;dot(a,y,14,i?mint:red,ink);if(a>=x)dot(a,y,21,null,i?red:teal,4)
  })});label('阳性',515,82)
}
