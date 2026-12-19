import { studio, teal, gold, stone, step, each } from '../core/studio.mjs'

export const alt = '一个八度始终保持两倍关系，中间十二个半音沿等比阶梯排列。相同形状的音程跨调移动，步数保持相同。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, path, label } = studio(ctx)
  const q=step(p,.05,.92);each(13,i=>{const x=58+i*43,y=301-120*(2**(i/12)-1);dot(x,y,8,i===0||i===12?teal:stone);if(i<12)line(x,y,x+43,301-120*(2**((i+1)/12)-1),stone,3)})
  const i=1+5*q;path([[58+i*43,285],[58+i*43,251],[58+(i+4)*43,251],[58+(i+4)*43,285]],gold,6)
  label('1',58,341);label('2',574,221);label('十二个等比半音',320,74)
}
