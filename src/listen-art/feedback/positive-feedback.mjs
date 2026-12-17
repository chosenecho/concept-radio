import { brushes, milk, step, tau } from './_shared.mjs'

export const alt = '三束阳光照在雪坡上，雪面把亮光弹回去。深色泥土露出后留住热量，周围的积雪越融越快。'
export const beats = [[0,0],[1,.17],[2,.30],[3,.44],[4,.55],[5,.69],[6,.87]]

const {sin,cos} = Math
// Fixed ripples on the outline keep every newly exposed point bare on later frames.
function edge(angle) {
  return 1+.065*sin(5*angle)+.039*sin(9*angle)+.021*cos(16*angle)
}
function thaw(r) {
  const border = new Path2D()
  for(let i=0;i<180;i++) {
    const a = i*tau/180, size = r*edge(a)
    border.lineTo(cos(a)*size,sin(a)*size*.435)
  }
  border.closePath()
  return border
}

export function draw(ctx,p) {
  const {oval,box,grad,shape,local} = brushes(ctx)
  const snow = '#fffef4'
  box(0,0,640,400,0,grad(0,0,10,226,'#7acacc','#ffedc2'))
  shape('M0 169L128 99L201 139L310 39Q317 32 323 37L405 94L493 10L640 96V277H0Z','#69a0a4')
  shape('M128 99L201 139L150 124L142 132L120 116L88 121Z M247 97L310 39Q317 32 323 37L405 94L352 76L347 89L313 63L279 93L289 75Z M450 51L493 10L584 63L545 56L534 68L495 37L480 55L475 44Z','#fffce5')
  shape('M0 172Q160 204 315 133Q490 85 640 49V249H0Z','#4b8985')
  shape('M0 171Q212 180 394 138Q570 118 640 76V244H0Z','#37736d')
  function fir(x,y,k) {
    local(x,y,0,()=>{
      ctx.scale(k,k)
      box(-5,-51,10,58,2,'#5e4437')
      for(let i=0;i<3;i++) {
        local(0,-111+i*26,0,()=>{
          ctx.scale(.65+i*.26,1)
          shape('M0 0Q-11 24 -30 44Q0 55 30 44Q12 28 0 0','#215452')
          shape('M0 -3Q-8 14 -23 33Q-7 34 4 26Q9 30 21 30Z','#b5dcd9')
          shape('M0 -3Q-7 12 -17 21Q-4 20 2 16L10 18Z',snow)
        })
      }
    })
  }
  fir(585,142,1.08)
  fir(633,152,.84)
  fir(55,226,.69)
  fir(7,216,.93)
  shape('M-2 203Q125 168 183 182C292 195 488 102 642 117V410H-2Z',
    grad(310,172,357,420,'#fffef4','#effbfc','#b2d8df'))
  shape('M0 253Q94 208 177 214Q78 221 0 297Z M474 347Q510 316 640 300V316Q543 320 474 347Z','#a0cdd35c')
  shape('M-3 379C65 346 89 374 185 360Q65 373 14 403H-3Z M422 365Q549 309 640 346V400H216Z','#fcfff4')
  shape('M0 395Q49 377 105 378M559 365Q590 352 627 356',null,'#bbdbda',5)

  const sun = ctx.createRadialGradient(83,70,39,83,70,138)
  sun.addColorStop(0,'#ffe77bde')
  sun.addColorStop(1,'#ffdb7300')
  oval(83,70,138,138,sun)
  oval(83,70,42,42,grad(53,40,98,105,'#fff063','#ffbb27','#f78416'),milk,4)
  shape('M57 55Q64 38 86 39',null,'#fffbbe',6)
  for(let i=0;i<12;i++) local(83,70,i*tau/12,()=>shape('M0 -53V-63',null,'#ffb619',7))

  const radius = 19 + 21*step(p,.01,.2) + 50*step(p,.44,.55)
    + 181*Math.pow(step(p,.57,1),1.9)
  const slope = -.196
  local(322,263,slope,()=>{
    const border = thaw(radius)
    shape(border,'#92c5ce',snow,8)
    ctx.clip(border)
    local(0,Math.min(16,radius*.16),0,()=>{
      shape(border,grad(0,-90,10,90,'#432e2c','#815036','#59362c'),'#6c9eae',4)
      ctx.clip(border)
      for (let i=0;i<94;i++) {
        const x = i*109%557-279, y=i*83%207-119
        const r = 3+i*59%11
        oval(x,y,r,r*.45,'#452d29')
        oval(x-1,y-3,r*.78,r*.35,i%3?'#9a6041':'#c18853')
      }
      for (const [x,y] of [[41,11],[-64,-8],[164,46],[-145,24],[-92,-61],[76,63]]) {
        local(x,y,0,()=>{
          shape('M0 0Q-4 -14 -20 -15Q-16 -3 0 0Q1 -19 15 -24Q20 -12 0 0','#abbb57')
          shape('M0 0L-4 -19',null,'#79963b',4)
        })
      }
    })
  })

  // The same three shafts keep striking the same spots.
  // Where the snow has gone, the returning glint gives way to a pool of heat.
  for(const [i,offset] of [-121,50,185].entries()) {
    const x = 322+offset*cos(slope), y = 263+offset*sin(slope)
    const margin = radius*edge(offset<0 ? Math.PI : 0)-Math.abs(offset)
    const warm = step(margin,-5,15)
    local(x,y,0,()=>{
      const reach = y-42
      const beam = grad(-119,-reach,0,0,'#fff9b300','#fff192ad','#ffcc3d')
      shape(`M-14 6L${-.61*reach-11} ${-reach}h24L14 -6Z`,beam)
      shape(`M${-.61*reach} ${-reach}L0 0`,null,grad(-123,-reach,0,0,'#ffd12b00','#f7af17','#f29a15'),6)
      const pos = (p*8+i*.32)%1
      const h = reach*(1-pos)
      ctx.save()
      ctx.globalAlpha = step(pos,0,.24)
      shape(`M${-.61*h} ${-h}l-12 -20`,null,'#fffde7',8)
      ctx.restore()
      ctx.save()
      ctx.globalAlpha = 1-warm
      shape('M0 0L43 -99',null,grad(0,0,43,-99,'#2b979d','#58b7c4','#88d7dc00'),15)
      const k = (p*8+i*.32)%1
      local(43*k,-99*k,.41,()=>{
        ctx.globalAlpha *= step(k,0,.25)*(1-step(k,.8,1))
        shape('M-11 12L0 0L11 12M0 4V29',null,'#fffef2',6)
      })
      local(0,0,0,()=>{
        const r = .86+.2*cos(k*tau)
        ctx.scale(r,r)
        shape('M0 -32Q4 -4 34 0Q3 4 0 32Q-4 4 -34 0Q-4 -4 0 -32',snow,'#f6af26',3)
      })
      ctx.restore()
      ctx.save()
      ctx.globalAlpha = warm
      const glow = ctx.createRadialGradient(0,2,8,0,2,62)
      glow.addColorStop(0,'#ffcf33')
      glow.addColorStop(.36,'#ff621bba')
      glow.addColorStop(1,'#ec390000')
      oval(0,2,62,62,glow)
      local(0,0,slope,()=>{
        oval(0,1,18,8,'#ffe765')
        const spread = (p*9+.3*i)%1
        ctx.globalAlpha = warm*(1-spread)
        oval(0,1,24+53*spread,10+25*spread,null,'#ffc34e',6)
      })
      local(22,-6,0,()=>{
        const dx = 9*sin(p*57)
        shape(`M0 -4C-6 -22 18 -25 ${dx} -44M19 -11C14 -23 34 -27 ${dx+22} -58`,null,'#ffe187',9)
        shape(`M0 -4C-6 -22 18 -25 ${dx} -44M19 -11C14 -23 34 -27 ${dx+22} -58`,null,'#de5321',5)
      })
      ctx.restore()
    })
  }
}
