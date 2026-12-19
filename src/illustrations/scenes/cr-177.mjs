import { studio, ink, teal, red, mint, stone, white, range, each } from '../core/studio.mjs'

export const alt = '相同起点的两条传播链，上排持续传递。下排有免疫屏障，传播在中途停止，后方的人受到间接保护。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { line, path, person, tick } = studio(ctx)
  each(2,j=>{
    const y=117+165*j;line(93,y,551,y,stone,4)
    line(93,y,93+Math.min(j?155:458,458*range(p,0,.85)),y,red,7)
    each(6,i=>{const x=93+91*i;person(x,y,i<=5*range(p,0,.85)&&(!j||i<2)?red:mint,1.05)
      if(j&&(i===2||i===4)){path([[x-34,y-33],[x+34,y-33],[x+30,y+17],[x,y+41],[x-30,y+17]],ink,3,teal);tick(x,y,white)}
    })
  })
}
