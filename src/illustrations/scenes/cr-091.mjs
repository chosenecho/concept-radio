import { pen, ink, teal, red, gold, mist, grey, abs } from '../core/pen.mjs'

export const alt = '句中詞語共同指向「它」。逐一比較後，「杯」是被打碎的事物，關聯最高，權重最強的箭頭由杯指向它，其他詞語連線較弱。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, arrow, label, fade, line } = pen(c, p)
  for(let i=0;i<6;i++){const x=83+i*92;rect(x,260,58,53,i===5?gold:mist);label(x+29,288,['杯','掉','地','碎','了','它'][i],ink,19)}
  const weights=[.28,.19,.12,.42,.16,.9],focus=t(.18,.62)
  for(let i=0;i<6;i++){const x=112+i*92,y=232-16*abs(i-3),w=2+weights[i]*5;fade(i===0?.2+focus*.8:.45,()=>arrow(x,y,548,248,i===0?red:teal,i===0?w:Math.max(2,w*.45)))}
  dot(548,236,19,gold,ink);label(319,111,'關聯比較',ink,20);line(111,145,548,145,grey,2);arrow(112,145,196,145,red,4);label(151,178,'物件與代詞的關聯最強',ink,16)
}
