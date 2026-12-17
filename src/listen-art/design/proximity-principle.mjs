import { brushes, ease, ink, teal, gold, paper } from './_shared.mjs'

export const alt = '同一只手先两下两下敲门，再三下三下敲门。两排敲击印记都各有六个，停顿处留了空。'
export const beats = [[0,0],[3,.09],[4,.14],[5,.46],[6,.53],[7,.85],[8,.91]]

// Equal intervals within each cluster. Both phrases have the same duration.
const knocks = [.15,.194,.282,.326,.414,.458, .54,.584,.628,.76,.804,.848]

export function draw(ctx,p) {
  const {paint, box, oval, grad, at} = brushes(ctx)
  box(0,0,640,400,0,grad(300,0,520,400,'#fff6d9','#f4deb5'))
  paint('M265 82L515 400H640V346L365 0H265Z','#fffbea66')
  // Panel, recessed moulding, and brass knob seen from the side.
  box(0,0,242,400,0,grad(0,0,210,350,'#4a9888','#21655e'))
  box(-55,-22,219,457,28,0,ink,10)
  box(-55,-22,214,457,28,0,'#81bc9f',6)
  box(-55,-22,198,457,26,'#28796e','#205a50',6)
  box(222,0,28,400,0,'#174841')
  box(217,0,9,400,0,'#93c2a1')
  box(248,0,7,400,0,'#4c8574')
  oval(75,284,74,68,'#14342d66')
  oval(64,260,68,68,'#8a4c29',ink,4)
  oval(64,254,67,67,grad(0,180,92,313,'#fff3a4',gold,'#a25022'))
  oval(64,254,56,56,null,'#995726')
  oval(83,257,54,55,'#6a351eaa')
  oval(89,248,53,53,grad(78,198,99,299,'#ffed94',gold,'#b76322','#e89c2f'), '#90521f',3)
  paint('M51 234Q59 210 86 209',null,paper,7)
  oval(48,246,4,4,paper)

  let reach = 0, flash = 0
  for (const t of knocks) {
    const dt = p-t
    reach = Math.max(reach, ease(-.023,0,dt)*(1-ease(.002,.021,dt)))
    if (dt>=0) flash = Math.max(flash,1-ease(.006,.034,dt))
  }
  // The middle joint of the index finger meets the stationary door at x=255.
  const wind = 1-ease(.045,.11,p)
  const x = 255 + (1-reach)*(61-52*wind)
  const y = 197 + (1-reach)*13
  oval(226,212,20+reach*10,55,'#103e3329')
  at(x,y,()=>{
    const shade = '#ba613f', skin = grad(54,-60,75,95,'#ffcd95','#ffa96f')
    paint('M157 -11L252 -3L239 105L153 83Q120 78 90 89Q58 100 41 72L11 18Q-1 -10 33 -33L104 -40Z','#e68a5b',shade)
    paint('M71 28L49 44Q34 58 54 77L76 94Q91 104 102 90Q108 81 99 71L79 52','#f5a26a',shade)
    paint('M52 6L29 21Q12 34 27 53L55 80Q70 92 81 80Q90 70 80 59L60 36','#ffb579',shade)
    paint('M140 29Q115 -1 93 -6L57 -17L40 -2L65 24Q81 38 69 53Q57 66 43 57L5 19Q-7 3 8 -13L61 -59Q77 -73 98 -61L153 -24Q163 -17 189 -13L239 -6L226 64L164 59',skin)
    paint('M66 23Q81 38 69 53Q57 66 43 57L5 19Q-7 3 8 -13L61 -59Q77 -73 98 -61L153 -24Q163 -17 189 -13',null,shade)
    paint('M145 47Q128 34 110 38L88 45Q58 57 53 36Q50 23 67 15L94 1Q111 -6 140 9',skin,shade)
    paint('M59 33Q65 23 76 21L82 34Q62 45 59 33','#ffdaa7')
    paint('M15 -7L52 -38',null,'#ffe3b0',6)
    paint('M22 7l8 -5M87 -51l10 8',null,'#df8b57',3)
    paint('M209 -30L485 -8L485 165L190 116Z',teal)
    paint('M206 67L470 96V165L190 116Z','#22665e')
    at(189,-33,()=>{
      box(-8,0,58,151,13,ink)
      box(-8,0,58,114,13,'#28665e')
      box(1,0,6,151,3,'#89bca0')
      oval(28,90,8,8,gold)
    },.12)
  },-.1*(1-reach))
  if (flash) at(245,197,()=>{
    ctx.globalAlpha *= flash
    paint('M-19 -4l-37 -12M-13 -24l-20 -27M-18 18l-32 14',null,'#ffdd71',9)
  })

  // Two rows keep the two audible rhythms available for direct comparison.
  knocks.forEach((t,i)=>{
    if (p<t) return
    const second = i>=6
    const cx = 298 + ((t-(second?.54:.15))/.044)*42
    const ripple = 1-ease(t,t+.032,p)
    at(cx,second?349:58,()=>{
      oval(0,0,15,15,ink)
      oval(0,-2,14,14,gold,ink,2)
      oval(-4,-6,4,3,paper)
      ctx.globalAlpha *= ripple
      oval(0,0,23+10*(1-ripple),23+10*(1-ripple),null,'#d17724',4)
    })
  })
}
