import { frame } from '../core/art.mjs'

export const alt = '上面几乎总是太阳，下一项很容易猜。下面四种天气等可能出现，必须揭开每张卡才知道结果，平均不确定性更高。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, S, e, line, box, oval, label, sun } = frame(ctx, p)
  const colors=[G,S,T,R]
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
    const x=91+i*92,y=130+j*157,t=e(.06+i*.11,.2+i*.11)
    box(x-35,y-44,70,88,11,W,I,4)
    if(!j)sun(x,y,.45)
    else if(t>.5){
      const k=[1,0,3,2,1,3][i]
      if(k===0)sun(x,y,.45)
      else {oval(x,y,24,14,colors[k],I,3); if(k>1)for(let n=-1;n<=1;n++)line(x+n*14,y+21,x+n*14-5,y+32,colors[k],4)}
    }else label(x,y,'?',I,32)
  }
  label(320,61,'容易预料',I,27);label(320,355,'等可能，难以猜中',I,27)
}
