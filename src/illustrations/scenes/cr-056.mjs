import { pen, ink, teal } from '../core/pen.mjs'

export const alt = '同高的管道中间变窄，水点在窄段间距变大、速度加快。测压管液柱在窄段更低。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { dot, rect, path } = pen(c, p)
  path([[47,115],[232,115],[287,169],[371,169],[426,115],[592,115]],ink,6)
  path([[47,293],[232,293],[287,239],[371,239],[426,293],[592,293]],ink,6)
  for(let i=0;i<11;i++){
    const u=(i/11+p*.42)%1,v=u<.42?u*.85:u<.58?.357+(u-.42)*1.78:.642+(u-.58)*.85
    dot(51+535*v,204,8,teal)
  }
  for(const [x,h] of [[166,70],[330,25],[508,70]]){path([[x-12,115],[x-12,36],[x+12,36],[x+12,115]],ink,3);rect(x-8,115-h,16,h,teal,null,0,0)}
}
