import { frame } from '../core/art.mjs'

export const alt = '起草者把成品送给独立核验者。核验者用单独的检查尺对照，发现文稿上一处越界行，红圈标出后返回修正。'
export const beats = []

export function draw(ctx, p) {
  const { T, G, R, z, a, b, line, dot, box, fade, label, arrow, mark, person, page } = frame(ctx, p)
  person(105,105,T,1.25,1);person(528,105,G,1.25,-1)
  page(177+240*a,235,1.1,T,3)
  fade(b,()=>{
    box(365,163,155,155,9,null,R,5)
    line(388,176,508,176,R,3)
    dot(462,254,24,null,R,5)
    mark(511,317,false,20)
  })
  fade(z,()=>arrow(338,332,170,332,R,5))
  label(108,349,'起草');label(532,349,'复核')
}
