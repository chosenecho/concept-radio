import { pen, ink, teal, gold, grey, sin, floor } from './_pen.mjs'

export const alt = '开头五次正面使比例偏高，随着投掷继续，累计正面比例上下波动，逐渐接近一半的虚线。下一次仍不受之前结果影响。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { at, dot, path, line, label, dash } = pen(c, p)
  const n=5+floor(p*295),pts=[]
  let heads=0
  for(let i=1;i<=n;i++){
    if(i<=5||sin(i*771.3)*9573-floor(sin(i*771.3)*9573)<.5)heads++
    pts.push([94+475*(i-1)/299,336-260*heads/i])
  }
  path([[85,54],[85,337],[582,337]])
  dash(()=>line(85,206,578,206,grey));label(48,206,'½',ink,32)
  path(pts,teal,5);dot(...pts.at(-1),10,gold,ink);label(400,83,n+' 次')
}
