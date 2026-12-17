import { pen, ink, teal, red, gold, paper, mist } from './_pen.mjs'

export const alt = '电梯载重上升到额定值，钢缆的承载极限仍高得多。两条刻线之间是为冲击和老化预留的余量。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, path, line, label, person, fade } = pen(c, p)
  line(169,40,169,106,ink,10);rect(69,106,200,215,mist);line(70,105,268,105,ink,13)
  for(let i=0;i<3;i++)fade(t(.19*i,.19*i+.19),()=>person(106+i*60,267))
  rect(343,60,67,262,paper);rect(351,309-76*t(),51,1+76*t(),teal,null)
  for(const [y,txt,col] of [[60,'承载极限',red],[233,'额定载荷',ink]]){line(325,y,431,y,col,5);label(512,y,txt,col)}
  path([[437,75],[451,75],[451,218],[437,218]],gold,5);label(524,147,'余量')
}
