import { studio, ink, teal, red, gold, stone, step } from '../core/studio.mjs'

export const alt = '摄影机固定在视线轴线一侧时人物左右不变。越轴后左右位置翻转，引发空间混淆。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, dash, label, person } = studio(ctx)
  line(122,201,518,201,stone,4);person(179,144,teal,1.22);person(458,144,gold,1.22);dash(122,201,518,201,red,2);const q=step(p,.05,.8);for(let i=0;i<2;i++){const y=281+i*68;dot(160+319*(i?1-q:q),y,17,i?gold:teal,ink);label(i?'越轴后':'轴线此侧',355,y,ink,20)};label('视线轴线',320,365)
}
