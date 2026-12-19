import { frame } from '../core/art.mjs'

export const alt = '危险请求先被护栏挡在入口。允许的配置更新仍可能出错，错误版本出现后切回保存的稳定版本，体现预防和恢复两种作用。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, z, a, b, line, fade, label, arrow, mark, page } = frame(ctx, p)
  page(83,168,.68,R,2)
  const x=104+100*a
  arrow(128,210,x,210,R,5)
  line(231,83,231,294,I,11)
  for(let i=0;i<5;i++)line(215,100+i*39,246,123+i*39,G,7)
  mark(203,221,false,21)
  page(396,186,1.04,T,3)
  fade(b,()=>{page(504,196,1.04,R,3);mark(537,255,false,22)})
  fade(z,()=>{arrow(500,325,373,325,T,5);mark(404,250,true,22)})
  label(231,346,'护栏',I,26);label(459,346,'回滚',I,26)
}
