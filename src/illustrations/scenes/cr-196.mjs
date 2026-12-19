import { studio, teal, red, gold, stone, step, each } from '../core/studio.mjs'

export const alt = '整幅散点覆盖二维空间。按两项合计过线筛选后，只剩右上方三角中的点，呈现相互补偿的形状。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, path, arrow, label, axes } = studio(ctx)
  axes();const q=step(p,.05,.87)
  each(64,i=>{const x=113+(i%8)*59,y=288-Math.floor(i/8)*29,pass=(i%8)+Math.floor(i/8)>=9
    ctx.globalAlpha=pass?1:1-q*.9;dot(x,y,8,pass?teal:stone);ctx.globalAlpha=1
  });path([[231,85],[545,240]],red,4);label('入选子集',436,73,teal)
  if(p>.45){arrow(325,284,505,100,gold,5);label('彼此补偿',339,357)}
}
