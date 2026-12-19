import { studio, ink, teal, gold, stone, white, sin, cos, tau, step, each } from '../core/studio.mjs'

export const alt = '房东希望售出更高价格，中介更在乎成交速度。同一套房分出两条选择，高价多等几轮，低价迅速成交。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, arrow, label, person, house, coin } = studio(ctx)
  house(113,220,teal,1.2)
  for(const i of [0,1]){
    const y=100+193*i,q=step(p,0,i?.35:.96)
    arrow(180,208,303,y,stone);person(316,y,i?gold:teal);label(i?'中介':'房东',317,y+57)
    dot(426,y,35,white,ink);line(426,y,426+25*sin(q*tau*(i?.23:.9)),y-25*cos(q*tau*(i?.23:.9)),ink,5)
    each(i?2:4,j=>{if(q>(j+1)*.18)coin(535,y+35-j*24,.91)})
  }
}
