import { frame } from '../core/art.mjs'

export const alt = '两排完全相同的蓝色色块，上方只用一个词概括，下方又被划为深浅两组。分类习惯改变注意边界，颜色本身没有改变。'
export const beats = []

export function draw(ctx, p) {
  const { I, R, q, line, path, box, fade, label } = frame(ctx, p)
  for(const y of [142,250])for(let i=0;i<8;i++)box(83+60*i,y-34,54,68,6,'hsl(207 59% '+(81-i*6)+'%)')
  path('M82 97V79H558V97',null,I,5);label(320,47,'蓝')
  fade(q,()=>{
    path('M82 298V316H304V298 M331 298V316H558V298',null,I,5)
    label(193,349,'浅蓝');label(445,349,'深蓝')
    line(319,209,319,208+103*q,R,6)
  })
}
