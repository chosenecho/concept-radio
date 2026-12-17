import { pen, ink, teal, red, gold, peach, sin } from './_pen.mjs'

export const alt = '長花管花朵和有長口器的天蛾互相匹配。天蛾吸蜜時帶走花粉，再傳到另一朵花。較合適的花與蛾都較容易繁殖，雙方特徵彼此影響。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, arrow, paint, at, oval, label } = pen(c, p)
  const q=t(.06,.86)
  // Trumpet-shaped flower with a visible nectar tube and pollen-bearing anther.
  paint('M66 206 Q111 176 165 192 Q211 204 258 198 L258 230 Q209 224 165 239 Q112 254 66 225Z',peach,ink,3);oval(89,216,26,19,gold,ink,2);line(145,198,151,230,teal,4);dot(154,199,7,gold)
  // Hawk moth anatomy: antennae, thorax, four wings, segmented abdomen, proboscis.
  at(411,194,()=>{oval(0,0,29,17,teal,ink,2);oval(36,-7,15,13,teal,ink,2);paint('M-13 -5 Q-51 -68 -71 -34 Q-67 -6 -22 5Z','#93b9a5',ink,2);paint('M-9 6 Q-47 58 -65 36 Q-56 8 -19 -5Z','#93b9a5',ink,2);for(let i=0;i<4;i++)line(-5+i*11,-5,-4+i*11,7,ink,1);line(43,-18,54,-32,ink,2);line(43,-17,58,-25,ink,2);line(49,0,49+107*q,20,red,3)},0,1)
  for(let i=0;i<6;i++){const x=269+i*16+sin(i*5+p*18)*4;dot(x,207,5,gold)}
  arrow(261,169,359,169,teal,4);arrow(378,251,258,277,gold,4);label(142,320,'花粉黏在天蛾身上，再傳到另一朵花')
}
