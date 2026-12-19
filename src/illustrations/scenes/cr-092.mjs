import { pen, ink, teal, gold, grey, exp } from '../core/pen.mjs'

export const alt = '候选词和原始排序不变。温度上升时，最热门词的概率降低，其余词获得更多机会，所有概率之和保持为一。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label } = pen(c, p)
  const q=t(.03,.93),temp=.48+1.8*q
  const w=[2.2,1.15,.85,.48,.1].map(v=>exp(v/temp)),sum=w.reduce((a,b)=>a+b)
  label(104,58,'低温');label(537,58,'高温');line(174,58,462,58,grey,7);dot(174+288*q,58,16,gold,ink)
  line(65,312,572,312,ink,4)
  for(let i=0;i<5;i++){
   const x=91+i*99,h=w[i]*254/sum
   rect(x,312-h,67,h,i===0?teal:gold,ink,3,6);label(x+33,346,['甲','乙','丙','丁','戊'][i])
  }
}
