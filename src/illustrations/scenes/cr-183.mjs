import { studio, ink, stone, white, blue, sin, cos, tau } from '../core/studio.mjs'

export const alt = '轨道椭圆与地轴倾斜缓慢改变。下方冰盖在夏季能量较弱时扩大，强时缩小，时间标为万年尺度。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, oval, line, label, sun } = studio(ctx)
  sun(191,147,27);const q=(1-cos(p*tau))/2
  oval(245,147,142,84+20*q,null,stone,3)
  const a=p*tau,x=245+142*cos(a),y=147+(84+20*q)*sin(a)
  dot(x,y,22,blue,ink);line(x-14+8*q,y+37,x+14-8*q,y-37,ink,4)
  box(75,287,491,52,blue,ink,18);box(75,287,491*(.15+.5*q),52,white,ink,18)
  label('万年至十万年',320,365);label('冰盖',320,313,ink,22)
}
