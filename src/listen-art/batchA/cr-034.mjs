import { pen, ink, teal, red, paper, mist, grey } from './_pen.mjs'

export const alt = '左侧先列出验收清单，右侧登录页补上错误提示，检查项逐条打勾，原按钮留在原位。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, mark, fade } = pen(c, p)
  rect(55,71,219,253);rect(102,50,125,42,mist);rect(327,64,255,267,mist)
  for(let i=0;i<3;i++){
    const y=135+i*67;rect(78,y-13,26,26);line(131,y,238,y,grey,8)
    fade(t(.2+.24*i,.4+.24*i),()=>mark(91,y,true,13))
  }
  rect(354,105,202,56);for(let i=0;i<6;i++)dot(380+i*27,132,6,ink)
  rect(354,236,202,58,teal);label(455,265,'登录',paper)
  fade(t(.34,.55),()=>label(455,195,'密码错误',red))
}
