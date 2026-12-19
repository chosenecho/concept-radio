import { frame } from '../core/art.mjs'

export const alt = '相同周期信号上的随机起伏，在多次测量平均后逐渐缩小。下方保留了平稳曲线，上方仍有明显干扰，不把所有细节都磨平。'
export const beats = []

export function draw(ctx, p) {
  const { T, S, q, label, plot } = frame(ctx, p)
  for(let j=0;j<2;j++){
    const pts=[]
    for(let i=0;i<=100;i++){
      const x=61+i*5.18,base=130+j*155-43*Math.sin(i*.105)
      const noise=(Math.sin(i*2.3)+Math.sin(i*.8))*19
      pts.push([x,base+noise*(j?1-.9*q:1)])
    }
    plot(pts,j?T:S,4)
  }
  label(110,53,'单次');label(114,359,'多次平均')
}
