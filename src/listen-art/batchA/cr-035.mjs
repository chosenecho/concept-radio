import { pen, ink, teal, gold, mist, lerp } from './_pen.mjs'

export const alt = '工具通过统一接口进入测试目录。受控边界挡住了前往私人文件的请求，右边文件保持原样。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, mark, doc, fade } = pen(c, p)
  rect(173,55,245,290,mist,teal,5);label(292,95,'测试目录')
  doc(300,208);doc(530,208);label(527,308,'私人文件')
  rect(147,166,52,71,teal);line(64,203,146,203,ink,12)
  dot(lerp(64,398,t(.03,.58)),203,15,gold,ink);fade(t(.58,.77),()=>mark(418,202,false,20))
}
