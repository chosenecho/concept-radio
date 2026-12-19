import { studio, ink, teal, red, gold, stone, step, each } from '../core/studio.mjs'

export const alt = '销售冠军佩戴星章升到主管位。同样的人站到团队上方后，团队表现跌破原先的虚线。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, line, path, dash, label, person, star } = studio(ctx)
  const q=step(p,.04,.5),r=step(p,.5,.95)
  path([[80,305],[80,245],[210,245],[210,160],[340,160]],ink,5)
  const x=128+162*q,y=213-85*q
  person(x,y,teal,1.2);star(x+15,y+17,14)
  label('销售',128,275);label('主管',275,190)
  each(3,i=>{const a=392+69*i;line(460,73,a,115,stone);person(a,140,gold,.9);const h=(112+18*(i%2))*(1-r*.56);box(a-23,335-h,46,h,teal)})
  dash(355,216,566,216,red)
}
