import { studio, ink, red, mint, white, step, each } from '../core/studio.mjs'

export const alt = '一百个方格逐个接受检验，绝大多数没有标记，但仍有五格因随机误差亮起。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, label } = studio(ctx)
  const n=Math.floor(step(p,.01,.95)*100),hits=[9,28,47,68,91]
  each(100,i=>{const x=113+(i%10)*46,y=57+Math.floor(i/10)*29;box(x,y,36,21,i>=n?white:hits.includes(i)?red:mint,ink,3,1.5)})
  label('一百次无效比较',320,364)
  if(p>.95)label('5',579,186,red,30)
}
