import { frame } from '../core/art.mjs'

export const alt = '同一个古代抉择被放进通往今天的单一轨道。视角拉开后，能看见当时两条都合理的岔路，其中一条偶然通往当前结果。'
export const beats = []

export function draw(ctx, p) {
  const { T, G, R, S, b, dot, fade, label, plot } = frame(ctx, p)
  plot([[69,297],[234,297],[315,216],[394,134],[560,134]],S,8)
  fade(1-b,()=>label(480,103,'今天',T,26))
  plot([[226,297],[315,216],[394,297],[552,297]],R,8)
  dot(315,216,13,G)
  fade(b,()=>{dot(394,134,18,T);label(470,102,'当前结果',T,25);label(454,342,'另一条路径',R,24)})
}
