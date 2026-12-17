import { brushes, ink, milk, step } from './_shared.mjs'

export const alt = '旋钮连拧两次，管里的冷水还在往外流。暖水、烫水先后从花洒喷出，往回拧也要等一会儿才凉。'
export const beats = [[0,0],[1,.15],[2,.24],[3,.31],[4,.42],[5,.475],[6,.61],[7,.744]]

// Valve motion and the resulting bands of water share one history.
// The head samples it one pipe length late. A falling drop keeps its original temperature.
const turns = [[.006,2],[.133,-2],[.43,1],[.541,1],[.748,-1],[.787,-1]]
function temperature(p) {
  let value = 0
  for (const [at,delta] of turns) value += delta*step(p,at,at+.032)
  return value
}
function tint(t) {
  const cool = [26,156,200], warm = [255,186,57], hot = [237,79,42]
  const [a,b,k] = t<1 ? [cool,warm,t] : [warm,hot,t-1]
  return 'rgb('+a.map((c,i)=>Math.round(c+(b[i]-c)*k)).join(',')+')'
}
const travel = .134, fall = .06
export function draw(ctx,p) {
  const {shape,box,grad,oval,local} = brushes(ctx)
  const metal = grad(0,88,0,165,'#f8eed1','#6eac9f','#356961')
  box(0,0,640,400,0,grad(0,0,580,400,'#e2f5ed','#b9e1d9','#94c9bc'))
  for(let x=-52; x<640; x+=110) {
    for(let y=-37; y<400; y+=110) {
      box(x,y,110,110,7,null,'#f8ffec80',4)
      shape(`M${x+9} ${y+37}v-27h29`,null,'#ffffff60',4)
    }
  }
  shape('M0 0H252L0 321Z M296 0H344L26 400H0V376Z','#fffbd53b')
  const pipe = 'M146 270V106a45 45 0 0 1 45 -45H400a45 45 0 0 1 45 45V115'
  const length = 164+209+Math.PI*45+9
  local(8,12,0,()=>{
    shape(pipe,null,'#28676033',51)
    oval(146,270,100,100,'#28676033')
    shape('M435 94H455L534 166H356Z','#28676033')
  })
  for(const [w,c] of [[50,ink],[42,'#83b7ab'],[36,milk],[29,tint(0)]]) shape(pipe,null,c,w)
  ctx.save()
  ctx.lineCap = 'butt'
  for (const [at] of turns) {
    if (p<at) break
    // Build the transition from the leading edge back towards the valve.
    for (let j=1; j<=10; j++) {
      const edge = at+.032*(j-.5)/10
      if (p<=edge) break
      ctx.setLineDash([length*(p-edge)/travel, length+1])
      shape(pipe,null,tint(temperature(edge+.0016)),29)
    }
  }
  ctx.restore()
  local(-7,-7,0,()=>shape(pipe,null,'#ffffff80',5))
  ctx.save()
  ctx.lineDashOffset = -length*p/travel
  ctx.setLineDash([12,46,3,52])
  shape(pipe,null,'#ffffffbb',5)
  ctx.restore()

  for (const [x,color] of [[106,tint(0)],[186,tint(2)]]) {
    box(x-18,315,36,106,6,'#90b7a6',ink,4)
    box(x-10,315,20,106,3,color)
    box(x-7,316,4,90,2,'#ffffff80')
    box(x-22,365,44,15,5,metal,ink,3)
  }
  local(146,270,0,()=>{
    oval(0,0,99,99,'#548980',ink,5)
    oval(0,-4,94,94,milk,ink,3)
    shape('M-81 -15A82 82 0 0 1 -8 -82',null,tint(0),15)
    shape('M8 -82A82 82 0 0 1 81 -15',null,tint(2),15)
    oval(0,5,64,64,'#c2c8ad')
    oval(0,-2,62,62,grad(-45,-51,20,68,'#ecf6ea','#91c1af','#487f77'),ink,5)
    oval(0,-5,51,51,'#fff6da',ink,3)
    local(0,0,(temperature(p)-1)*1.19,()=>{
      shape('M-29 0Q-29 -18 -14 -68Q0 -87 14 -68Q29 -18 29 0A29 29 0 1 1 -29 0Z',ink)
      box(-7,-67,14,38,7,milk)
    })
    oval(0,0,18,18,tint(temperature(p)),milk,3)
  })
  const head = temperature(p-travel)
  for(let i=-4; i<=4; i++){
    const nozzle = 445+i*17
    for(let j=0; j<6; j++){
      const k = (p/fall+(j+i*i*.81)/6)%1
      const drop = temperature(p-travel-k*fall)
      const x = nozzle+i*10*k, y = 163 + k*(124+90*k)
      const dy = 13+14*k
      const d = `M${x} ${y}l${i*10*dy/(124+180*k)} ${dy}`
      shape(d,null,'#ffffefb0',12)
      shape(d,null,tint(drop),8)
    }
  }
  local(445,0,0,()=>{
    box(-29,91,58,25,8,metal,ink,5)
    shape('M-19 113C-57 114 -75 125 -89 153H89C73 125 57 114 19 113Z',metal,ink,5)
    shape('M-65 141Q-52 124 -20 122',null,milk,7)
    box(-96,147,192,23,10,'#386461',ink,4)
    box(-87,153,174,10,5,tint(head))
  })

  // Soft steam appears only when the hot front has reached the shower.
  ctx.save()
  ctx.globalAlpha = step(head,1.3,2)
  for (let i=0;i<3;i++) {
    const h = (p*9+i/3)%1
    ctx.globalAlpha = step(head,1.3,2)*Math.sin(h*Math.PI)
    local(566+i*19,288-h*63,0,()=>shape('M0 0C25 -29 -24 -27 0 -58',null,'#fffdf3',10))
  }
  ctx.restore()

  const hot = step(temperature(p-travel-.69*fall),1.12,1.85)
  const cold = 1-step(temperature(p-travel-.69*fall),.08,.68)
  local(443+2*cold*Math.sin(98*p),337+3*Math.sin(42*p)-10*hot,-.14*hot,()=>{
    shape('M-83 -16Q-75 5 -56 1L-37 -6C-58 -78 32 -87 28 -17Q68 -12 85 -31Q91 33 22 34H-46Q-75 34 -83 -16Z',
      grad(0,-65,0,33,'#ffe16a','#ffbe24','#e98d23'),ink,4)
    shape('M-43 -33Q-60 -29 -66 -36Q-68 -13 -40 -16Z','#e6602a',ink,3)
    shape('M0 4Q22 6 51 -4Q43 24 8 21Q-1 16 0 4','#ef9424')
    if(hot>.5) shape('M-26 -43l10 6 -10 5',null,ink,5)
    else oval(-22,-39,5,6,ink)
    oval(-6,-25,10,6,'#fc8941')
    shape('M-34 -53Q-28 -59 -17 -59',null,'#fff8cf',5)
  })
  for(const [x,y,r] of [[292,381,31],[324,365,23],[347,378,29],[384,389,25],[437,394,28],[501,382,24],[531,367,23],[568,385,31],[618,379,39]]) {
    oval(x,y,r,r,'#f6fff5','#9ccfc0',3)
    oval(x-5,y-5,r*.62,r*.62,'#d3f2e8')
  }
  box(267,371,405,55,24,'#fffbed',ink,4)
  shape('M283 394H640',null,'#b4d9cd',10)
}
