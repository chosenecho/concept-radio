import { frame } from '../core/art.mjs'

export const alt = '原子能级用固定台阶表示。小份光能碰到原子后消退，匹配能级差的光能才使电子从下一级跃迁到上一级，终态停留在新能级。'
export const beats = []

export function draw(ctx, p) {
  const { T, G, R, e, line, dot, fade, label, arrow, star } = frame(ctx, p)
  for(let i=0;i<3;i++)line(315,304-94*i,535,304-94*i,T,6)
  const bad=e(.08,.32),good=e(.4,.65),jump=e(.58,.75)
  dot(424,304-94*jump,15,R)
  fade(1-e(.28,.4),()=>{
    star(90+330*bad,304,.42,G)
    label(141,344,'能量不足',R,24)
  })
  fade(e(.36,.4)*(1-jump),()=>star(90+330*good,304,.85,G))
  fade(jump,()=>arrow(460,295,460,220,G))
}
