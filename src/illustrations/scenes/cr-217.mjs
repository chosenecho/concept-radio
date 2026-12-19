import { studio, teal, gold, stone, step, each } from '../core/studio.mjs'

export const alt = '两类鸟起初争用相同树梢，随后分别在树顶与树干中段觅食，错开生态位。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, label, tree, bird } = studio(ctx)
  tree(320,350,1.2);const q=step(p,.08,.93);each(7,i=>bird(267+i*17,126+(i%2)*24-69*q,i%2?gold:teal));each(6,i=>dot(225+i*38,151+q*120,4,stone));label('树顶',512,93,teal);label('下层',512,286,gold)
}
