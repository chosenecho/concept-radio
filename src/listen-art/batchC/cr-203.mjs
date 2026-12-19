import { studio, ink, teal, gold, stone, white, sin, cos, tau, step, each } from './_studio.mjs'

export const alt = '紧密圈反复传递相同消息，少有新内容。弱连接把新信息带进圈内。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, arrow, label, star } = studio(ctx)
  each(2,g=>{
    const x=g?437:207,n=g?7:6
    each(n,i=>{const a=i*tau/n,x2=x+88*cos(a),y2=188+72*sin(a);line(x,188,x2,y2,g?gold:teal,3);dot(x2,y2,13,g?gold:teal,ink);if(!g&&i>2)dot(x2,188+72*sin(a),5,white)})
    dot(x,188,23,ink,white)
  });const q=step(p,.14,.76);line(295,188,344,188,gold,6);star(320,188,18,q>.6?gold:stone);if(p>.72)arrow(345,188,397,188,gold,5);label('重复消息',207,315);label('新消息',437,315)
}
