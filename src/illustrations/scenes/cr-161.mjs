import { frame } from '../core/art.mjs'

export const alt = '左右两种脑连接图同步开始重复练习。练过的通路逐渐变粗，闲置通路逐渐变淡，练得越多连接变化越明显。'
export const beats = []

export function draw(ctx, p) {
  const { T, R, M, S, e, line, dot, fade, label } = frame(ctx, p)
  for(let i=0;i<5;i++){
   const x=109+i*105
   dot(x,121,23,M);dot(x,295,23,M)
  }
  for(let i=0;i<4;i++){
   const x1=109+i*105,x2=214+i*105
   line(x1,121,x2,295,R,4)
   const t=e(.04+i*.12,.35+i*.12)
   line(x1,295,x2,121,T,3+7*t)
   fade(.8*(1-t),()=>{line(x1,121,x2,121,S,3);line(x1,295,x2,295,S,3)})
  }
  label(320,62,'重复练习');label(320,357,'使用频率改变连接强弱')
}
