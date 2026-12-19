import { frame } from '../core/art.mjs'

export const alt = '两种形状不同的接口里，方插头能进入方孔，圆插头进不了方孔。护罩盖住危险按键，让无心的错误操作物理上走不通。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, M, q, line, box, oval, label } = frame(ctx, p)
  for(let i=0;i<2;i++){
    const x=170+302*i
    box(x-70,110,140,140,14,M,I,5)
    if(!i){box(x-26,154,52,52,5,T,I,3);box(x-20,149+45*q,40,40,5,G,I,4)}
    else {oval(x,180,27,27,T,I,3);box(x-20,120+132*q,40,42,6,G,I,4);line(x-30,117+132*q,x+30,117+132*q,I,4)}
    const move=q
    if(i===0)box(x-20,147+45*(1-move),40,40,4,G,I,4)
  }
  label(170,296,'匹配插入');label(472,296,'错误被挡')
}
