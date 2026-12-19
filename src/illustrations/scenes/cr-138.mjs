import { frame } from '../core/art.mjs'

export const alt = '两条反应路径从相同起点走向相同终点。上方门槛高，下方催化路径门槛低，产物形成后催化剂仍留在原处。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, S, q, dot, label, plot, star } = frame(ctx, p)
  const high=[[74,280],[130,260],[220,77],[285,82],[375,256],[560,280]],low=[[74,280],[137,259],[230,195],[300,195],[378,266],[560,280]]
  plot(high,S,6);plot(low,T,7)
  label(253,41,'高门槛',I,24)
  const i=Math.min(4,Math.floor(q*5)),v=q*5-i
  const x=low[i][0]+(low[i+1][0]-low[i][0])*v,y=low[i][1]+(low[i+1][1]-low[i][1])*v
  star(277,249,.76,G);dot(x,y-13,14,R)
  label(277,335,'催化剂',I,26)
}
