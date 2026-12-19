import { frame } from '../core/art.mjs'

export const alt = '当前任务托盘只留需要的卡片，其他可靠资料放进长期档案，作废日期进入废纸篓。分层减少旧要求挤占眼前信息。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, M, S, e, line, path, box, label, page } = frame(ctx, p)
  const target=[[176,178],[470,129],[467,291]]
  box(80,179,191,60,10,M,I,5)
  box(382,82,175,107,12,W,I,5)
  for(let i=0;i<3;i++)line(401,105+i*29,538,105+i*29,S,4)
  path('M415 253L428 329H512L526 253Z',M,I,4)
  line(408,252,533,252,I,7)
  for(let i=0;i<3;i++){
    const t=e(.03+i*.15,.55+i*.15),[tx,ty]=target[i]
    page(102+i*89+(tx-102-i*89)*t,92+(ty-92)*t,.58,[T,G,R][i],1)
  }
  label(176,274,'当前');label(470,213,'长期');label(470,360,'作废')
}
