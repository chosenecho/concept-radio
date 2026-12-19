import { studio, ink, teal, red, stone, step } from '../core/studio.mjs'

export const alt = '上方噪声波与中间反相波峰谷对齐。逐渐开启反相声后，下方合成波的幅度趋近零。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dash, label, wave } = studio(ctx)
  const q=step(p,.1,.88)
  for(const y of [90,202,315])dash(65,y,575,y,stone,2)
  wave(90,3,32,0,red);wave(202,3,32*q,Math.PI,teal)
  wave(315,3,32*(1-q),0,ink)
  label('噪声',589,90,red,19);label('反相',589,202,teal,19);label('叠加',589,315,ink,19)
}
