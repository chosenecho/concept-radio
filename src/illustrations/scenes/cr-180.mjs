import { studio, ink, red, mint, clay, step, each } from '../core/studio.mjs'

export const alt = '两块大陆岩层持续向中间挤压，接触处岩层隆起为山脉。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { line, path, arrow } = studio(ctx)
  const q=step(p,.03,.95)
  line(58,307,582,307,clay,16)
  path([[60,221],[250,221],[290,221-61*q],[320,221-132*q],[354,221-66*q],[389,221],[580,221],[580,300],[60,300]],ink,4,mint)
  for(const d of [-1,1]){arrow(320+d*240,337,320+d*130,337,red,7);each(3,i=>{const x=320+d*(180-i*37);line(x,244,x+21*d,280,clay,4)})}
  line(281,224,320,223-80*q,clay,7);line(320,223-80*q,357,224,clay,7)
}
