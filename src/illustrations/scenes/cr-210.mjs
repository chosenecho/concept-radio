import { studio, ink, teal, red, gold, stone, white, blue, sin, cos, tau, step, each } from '../core/studio.mjs'

export const alt = '恒星引力向内、聚变压力向外抵消，燃料消耗后外推力逐渐下降。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, arrow, label, star } = studio(ctx)
  dot(322,181,112,gold,ink);each(18,i=>{const a=i*tau/18;arrow(322+135*cos(a),181+135*sin(a),322+88*cos(a),181+88*sin(a),blue,5,12);arrow(322+91*cos(a),181+91*sin(a),322+147*cos(a),181+147*sin(a),red,5,12)});star(295,174,32,white);star(349,183,18,red);line(116,326,527,326,stone,3);box(126,316,314,18,teal,null,6);box(126,316,314*(1-.65*step(p)),18,red,null,6);label('核心燃料',312,367)
}
