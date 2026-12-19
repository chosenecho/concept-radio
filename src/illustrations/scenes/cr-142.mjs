import { frame } from '../core/art.mjs'

export const alt = '铁丝在反复小幅弯折中，缺口上的裂纹逐渐扩展。最后剩余截面断开，表现累积损伤导致的疲劳失效。'
export const beats = []

export function draw(ctx, p) {
  const { I, R, M, q, e, path, at, label, arrow } = frame(ctx, p)
  const crack=110*q,split=e(.84,.94),ang=.035*Math.sin(p*50)*(1-split)
  at(320-34*split,201,()=>{
    path('M-235 -37H-10V37H-235Z',M,I,5)
  },-ang)
  at(320+34*split,201+37*split,()=>{
    path('M0 -37H235V37H0Z',M,I,5)
  },ang)
  path('M301 164L312 '+(164+crack*.3)+'L300 '+(164+crack*.6)+'L312 '+(164+crack),null,R,6)
  arrow(113,98,113,140+12*Math.sin(p*50),R,5)
  arrow(527,300,527,259-12*Math.sin(p*50),R,5)
  label(320,348,'反复小载荷 · 裂纹累积',I,27)
}
