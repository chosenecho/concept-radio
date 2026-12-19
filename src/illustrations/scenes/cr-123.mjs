import { frame } from '../core/art.mjs'

export const alt = '两边原本等重的核子合成后，产物的一点质量差从天平上显出，同时向外放出能量。画面只表现质量亏损，不把整个物体都变成光。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, M, S, z, a, b, line, dot, path, at, fade, label, arrow } = frame(ctx, p)
  line(320,153,320,300,I,10);line(220,310,420,310,I,10)
  const tilt=.075*b
  at(320,153,()=>{
    line(-200,0,200,0,I,9)
    for(const s of [-1,1]){
      line(s*200,0,s*200-52,82,S,3);line(s*200,0,s*200+52,82,S,3)
      path('M'+(s*200-60)+' 80Q'+(s*200)+' 132 '+(s*200+60)+' 80',M,I,5)
    }
    for(const s of [-1,1])dot(-200+s*20*(1-a),58+s*8*(1-a),20,T)
    dot(200,58,28,G)
  },tilt)
  fade(b,()=>{
    for(let i=0;i<6;i++){
      const t=Math.PI*2*i/6
      arrow(120+44*Math.cos(t),211+44*Math.sin(t),120+(74+44*z)*Math.cos(t),211+(74+44*z)*Math.sin(t),G,5)
    }
  })
  label(320,360,'少量质量亏损 → 释放能量',I,26)
}
