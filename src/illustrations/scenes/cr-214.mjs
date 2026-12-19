import { studio, ink, gold, stone, blue, sin, cos, tau } from '../core/studio.mjs'

export const alt = '月球公转同时自转，保持同一面朝向地球。同步锁定来自潮汐作用逐步拖慢旋转。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, arrow, label } = studio(ctx)
  dot(320,207,49,blue,ink);const a=p*tau;dot(320+158*cos(a),207+90*sin(a),38,stone,ink);const mx=320+158*cos(a),my=207+90*sin(a);dot(mx+38*cos(a+Math.PI),my+38*sin(a+Math.PI),8,gold);arrow(mx-20,my-55,mx+25,my-48,gold,3,9);label('始终朝向地球',320,360)
}
