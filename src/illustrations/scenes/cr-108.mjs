import { frame } from '../core/art.mjs'

export const alt = '整顿饭的情绪曲线经过一处强烈峰值，又在结账时跌落。回想时普通片段淡去，峰值和结尾仍然突出。'
export const beats = []

export function draw(ctx, p) {
  const { T, G, R, W, M, S, z, b, e, line, dot, fade, label, plot } = frame(ctx, p)
  const pts=[[72,207],[135,180],[205,205],[271,78],[340,185],[410,161],[490,170],[561,284]]
  line(70,241,566,241,S,3)
  fade(1-.67*b,()=>plot(pts,T,7))
  pts.forEach(([x,y],i)=>{
    const key=i===3||i===7
    dot(x,y,key?10+10*b:8,key?(i===3?G:R):M)
    if(key)fade(b,()=>label(x,y+(i===3?-42:47),i===3?'峰值':'结尾'))
  })
  const t=7*e(.03,.57),i=Math.min(6,Math.floor(t))
  fade(1-z,()=>dot(pts[i][0]+(t-i)*(pts[i+1][0]-pts[i][0]),pts[i][1]+(t-i)*(pts[i+1][1]-pts[i][1]),12,W))
}
