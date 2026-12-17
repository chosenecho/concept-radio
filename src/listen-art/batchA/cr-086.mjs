import { pen, ink, teal, red, gold, mist, grey, cos, sin } from './_pen.mjs'

export const alt = '光由空氣進入玻璃時向法線折射。玻璃內的入射角逐漸增大，折射角增至臨界方向後，光線不再射出，而沿玻璃內反射。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, arrow } = pen(c, p)
  rect(43,198,554,156,mist);line(43,198,597,198,ink,5);line(320,50,320,354,grey,3);label(124,236,'空氣');label(123,326,'玻璃')
  const x=138,y=75,critical=t(.48,.78),incident=critical*.7;line(x,y,320,198,gold,7);dot(x,y,9,gold);label(199,111,'入射光',ink,18)
  if(p<.78){const refractAngle=.18+critical*.58;const ex=320+Math.sin(refractAngle)*190,ey=198+Math.cos(refractAngle)*190;line(320,198,ex,ey,red,7);dot(ex,ey,8,red);label(424,285,'折射光',ink,18);line(320,198,320,90,grey,2);label(335,110,'法線',grey,16);if(p>.45){line(320,198,320+Math.sin(.84)*185,198+Math.cos(.84)*185,gold,4);label(448,344,'角度增大仍可折射',ink,16)}}
  else{line(320,198,320-Math.sin(.68)*208,198+Math.cos(.68)*208,teal,7);arrow(165,333,260,333,teal,3);label(422,287,'全反射回玻璃內',ink,18)}
}
