import { studio, ink, teal, gold, white, lerp, step, each } from '../core/studio.mjs'

export const alt = '散开的参与者经打乱分到两组，拿到外观相同的药片。评估者只见两组改善人数，分组身份隐藏。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, line, label, person, tick } = studio(ctx)
  const order=[5,2,6,0,1,4,7,3]
  each(8,i=>{
    const k=order[i],q=step(p,.03+i*.025,.43+i*.025),x=lerp(98+64*(i%4),100+61*(k%4),q),y=lerp(153+86*Math.floor(i/4),100+190*Math.floor(k/4),q)
    person(x,y,i%2?gold:teal,.93);if(p>.68&&[0,1,3,6].includes(k))tick(x,y+53)
  })
  each(2,i=>{const y=100+190*i;box(359,y-19,70,38,white,ink,20);line(394,y-17,394,y+17);label('?',461,y)})
  person(535,196,white,1.42);box(511,171,48,20,ink)
}
