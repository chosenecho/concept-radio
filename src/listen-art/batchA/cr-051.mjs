import { pen, ink, teal, red, paper, mist, grey, PI, lerp } from './_pen.mjs'

export const alt = '两条路线上的车辆在红灯前依次排队，绿灯时同一路线的车逐辆通过。重复出现的车辆显示每一轮双方都守约、轮流获得通行机会。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { at, t, dot, rect, line, label } = pen(c, p)
  rect(48,164,545,76,mist,null);rect(280,49,77,301,mist,null)
  const q=t(.22,.5),car=(x,y,a,col)=>at(x,y,()=>{rect(-27,-15,54,30,col,ink,2,5);rect(-10,-12,20,15,paper);dot(-16,17,5,ink);dot(16,17,5,ink)},a)
  // Queue repeated vehicles on both routes while each light is red.
  for(let i=0;i<4;i++){car(93+i*56,200,0,teal);car(319,97+i*48,PI/2,red)}
  rect(393,69,40,100,ink);dot(413,93,11,p<.5?red:grey);dot(413,144,11,p<.5?grey:teal)
  const pass=t(.5,.93);for(let i=0;i<4;i++){car(lerp(261,560,Math.max(0,pass-i*.2)),200,0,teal);car(319,lerp(194,42,Math.max(0,pass-i*.2)),PI/2,red)}
  line(68,268,574,268,grey,2);label(321,310,'紅燈排隊 · 綠燈依序通過')
}
