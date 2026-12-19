import { pen, ink, teal, red, gold, mist, peach, lerp } from './_pen.mjs'

export const alt = '圈内三个人反复交换同样的圆形信息，圈外三角形观点被边界挡住。群体的意见趋于同形。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { oval, dot, path, arrow, mark, person } = pen(c, p)
  oval(318,205,185,145,mist,ink,4)
  const pts=[[320,117],[213,267],[428,267]]
  for(let i=0;i<3;i++){
    const [x,y]=pts[i];person(x,y);const [a,b]=pts[(i+1)%3]
    arrow(x,y-27,a,b-27,teal,3);dot(lerp(x,a,(p*2+i/3)%1),lerp(y-27,b-27,(p*2+i/3)%1),13,gold,ink)
  }
  path([[40,190],[65,150],[90,190],[40,190]],red,4,peach);arrow(96,173,130,173,red);mark(138,173,false,15)
}
