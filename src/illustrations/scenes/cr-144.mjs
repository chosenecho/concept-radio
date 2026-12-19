import { frame } from '../core/art.mjs'

export const alt = '可调高度的桌面从太低位置升高，直到站立者手肘自然弯曲。人保持稳定，变化的是设备尺寸，适配减少了耸肩和弯腰。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, M, q, line, box, label, person } = frame(ctx, p)
  person(142,236,T,1.62,1)
  box(284,122,61,211,9,M,I,5)
  const h=90+126*q
  line(230,118+h,427,118+h,I,6)
  box(273,115+h,202,24,9,G,I,4)
  box(314,139+h,25,180,6,T,I)
  box(444,139+h,25,180,6,T,I)
  label(382,351,'高度可调',I,26)
}
