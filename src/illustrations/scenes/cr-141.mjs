import { frame } from '../core/art.mjs'

export const alt = '同样的长分子链，左边交联稀疏，可以相对滑动与拉长。右边交联密集，链条互相锁住，受力后的形状变化小。'
export const beats = []

export function draw(ctx, p) {
  const { T, G, R, q, line, dot, label, arrow, plot } = frame(ctx, p)
  for(let j=0;j<2;j++){
    const x=74+j*310,stretch=j?0:22*q
    for(let row=0;row<3;row++){
      const pts=[]
      for(let i=0;i<7;i++)pts.push([x+i*(29+stretch/6),130+row*67+15*Math.sin(i*1.4+row)])
      plot(pts,T,5);pts.forEach(([xx,yy])=>dot(xx,yy,7,T))
    }
    for(let i=0;i<(j?5:1);i++){
      const cx=x+28+i*35
      for(let row=0;row<2;row++)line(cx,140+row*67,cx+6,192+row*67,G,6)
    }
    arrow(x-12,86,x-38-12*q,86,R,5);arrow(x+200,86,x+227+12*q,86,R,5)
  }
  label(175,349,'稀疏交联');label(485,349,'密集交联')
}
