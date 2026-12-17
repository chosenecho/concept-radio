import { pen, ink, teal, red, gold, paper, mist, grey, peach } from './_pen.mjs'

export const alt = '一盘普通餐点被手机镜头拍摄并加上亮色包装。屏幕中的展示图越来越显眼，餐点实体没有改变。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { oval, t, dot, rect, line, arrow, fade } = pen(c, p)
  oval(147,239,98,35,mist,ink);oval(147,219,65,27,peach,ink);dot(136,208,18,red);dot(177,214,15,teal)
  const q=t(.1,.74);rect(316,48,245,300,ink);rect(334,68,209,249,mist)
  fade(q,()=>{oval(437,215,85,35,paper,ink);oval(437,197,63,28,gold,ink);dot(426,183,18,red);dot(467,192,15,teal);for(const [x,y] of [[355,102],[519,265],[508,100]]){line(x-8,y,x+8,y,gold);line(x,y-8,x,y+8,gold)}})
  arrow(240,195,301,195,grey);dot(438,333,7,grey)
}
