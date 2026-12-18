import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '中央城堡被宽阔青色护城河与沉重锁链牢牢环绕，原有客户安稳留在城内；外围左右两艘红帆竞品小船屡次试图靠近挖客，均在护城河与锁链防线前被拦回弹退。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawMiniUser(ctx, b, x, y, bobY) {
  const { oval, paint } = b
  ctx.save()
  ctx.translate(x, y + bobY)
  paint('M-7 12Q-8 2 0 2Q8 2 7 12Z', gold, ink, 1.8)
  oval(0, -4, 5.5, 5.5, '#f6cca8', ink, 1.8)
  ctx.restore()
}

function drawCompetitorBoat(ctx, b, x, y, facingDir, tiltAngle) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(facingDir, 1)
  ctx.rotate(tiltAngle)

  // Water ripple under hull
  oval(0, 12, 34, 5, '#ffffff66')

  // Red hull
  paint('M-28 -2H28L20 12H-20Z', red, ink, 2.4)
  paint('M-22 4H22', null, '#f3b7a6', 2)

  // Mast + red triangular sail
  paint('M-2 -2V-38', null, ink, 2.6)
  paint('M0 -36L24 -12L0 -8Z', '#d95b38', ink, 2.2)

  // Small dangling golden bait/lure coin at bow trying to poach customers
  paint('M24 -12L34 -4', null, ink, 1.8)
  oval(35, 0, 5.5, 5.5, gold, ink, 1.8)

  ctx.restore()
}

function drawChainLink(ctx, b, x, y, angle) {
  const { box, at } = b
  at(x, y, () => {
    box(-7, -3.5, 14, 7, 3.5, '#d5cab4', ink, 2.2)
  }, angle)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial sky backdrop + sandy ground band
  box(0, 0, 640, 266, 0, grad(0, 0, 0, 266, '#ddeae2', '#f2efe0'))
  box(0, 266, 640, 134, 0, '#eadcc3')
  paint('M0 266H640', null, '#d4c3a4', 2)

  // --- WIDE TEAL MOAT CHANNEL (cx=320, cy=288) ---
  // Outer stone embankment
  oval(320, 290, 266, 86, '#d9cbb2', ink, 2.8)
  // Deep teal moat water
  oval(320, 290, 252, 76, grad(320, 214, 320, 366, '#4da599', teal), ink, 2.6)

  // Subtle animated concentric water ripples inside the moat
  const ripShift = Math.sin(p * Math.PI * 6) * 4
  ctx.save()
  ctx.globalAlpha = 0.42
  oval(320, 290, 218 + ripShift, 62 + ripShift * 0.3, null, '#e5f6f2', 2)
  oval(320, 290, 178 - ripShift * 0.7, 48 - ripShift * 0.2, null, '#e5f6f2', 1.8)
  ctx.restore()

  // --- CENTRAL ISLAND & STONE FORTRESS ---
  // Island landmass rising from the center of the moat
  oval(320, 264, 122, 38, '#d9cbb2', ink, 2.8)
  oval(320, 258, 114, 32, '#efe3c8', '#c8b898', 1.8)

  // Castle shadow on island
  oval(320, 252, 92, 14, '#8c765830')

  // Left & Right Castle Towers
  const leftTx = 242, rightTx = 362, towW = 36, towTop = 122, towH = 124
  box(leftTx, towTop, towW, towH, 4, '#f5ebd4', ink, 2.8)
  box(rightTx, towTop, towW, towH, 4, '#f5ebd4', ink, 2.8)
  // Pointed teal tower roofs
  paint(`M${leftTx - 6} ${towTop + 2}L${leftTx + towW / 2} ${towTop - 36}L${leftTx + towW + 6} ${towTop + 2}Z`, teal, ink, 2.8)
  paint(`M${rightTx - 6} ${towTop + 2}L${rightTx + towW / 2} ${towTop - 36}L${rightTx + towW + 6} ${towTop + 2}Z`, teal, ink, 2.8)
  // Little golden pennants on tower tips
  paint(`M${leftTx + towW / 2} ${towTop - 36}V${towTop - 52}L${leftTx + towW / 2 + 16} ${towTop - 46}L${leftTx + towW / 2} ${towTop - 40}`, gold, ink, 2)
  paint(`M${rightTx + towW / 2} ${towTop - 36}V${towTop - 52}L${rightTx + towW / 2 + 16} ${towTop - 46}L${rightTx + towW / 2} ${towTop - 40}`, gold, ink, 2)

  // Main Center Keep Wall
  box(274, 148, 92, 100, 4, paper, ink, 2.8)
  // Battlement crenels along center keep top
  for (let i = 0; i < 4; i++) {
    box(276 + i * 24, 136, 16, 14, 2, paper, ink, 2.4)
  }

  // Arched castle gate
  paint('M302 248V212Q302 194 320 194Q338 194 338 212V248Z', '#5a4a3a', ink, 2.6)
  paint('M320 194V248M302 222H338', null, '#8c7658', 2)

  // --- LOYAL CUSTOMERS STAYING SAFELY INSIDE THE CASTLE ---
  const bob = Math.sin(p * Math.PI * 4) * 1.8
  // Two standing on the upper battlement walkway, two on the tower balconies
  drawMiniUser(ctx, b, 298, 174, bob)
  drawMiniUser(ctx, b, 342, 174, -bob)
  drawMiniUser(ctx, b, 260, 178, -bob * 0.8)
  drawMiniUser(ctx, b, 380, 178, bob * 0.8)

  // --- HEAVY LOCK CHAIN RING + GOLDEN PADLOCK (Switching Cost Barrier!) ---
  const chainRx = 148, chainRy = 44, chainCy = 270
  for (let i = 0; i < 16; i++) {
    const a = 0.08 * Math.PI + (i / 15) * (0.84 * Math.PI)
    const lx = 320 + Math.cos(a) * chainRx
    const ly = chainCy + Math.sin(a) * chainRy
    const tangent = Math.atan2(Math.cos(a) * chainRy, -Math.sin(a) * chainRx)
    drawChainLink(ctx, b, lx, ly, tangent)
  }

  // Prominent golden padlock clasped right at the front of the chain ring (320, 314)
  const lockPulse = 1 + 0.06 * ease(.30, .42, p) * (1 - ease(.46, .58, p))
  ctx.save()
  ctx.translate(320, 314)
  ctx.scale(lockPulse, lockPulse)
  // Shackle
  paint('M-9 -6V-14Q-9 -23 0 -23Q9 -23 9 -14V-6', null, ink, 4)
  paint('M-9 -6V-14Q-9 -23 0 -23Q9 -23 9 -14V-6', null, '#d5cab4', 1.8)
  // Padlock body
  box(-15, -7, 30, 24, 5, gold, ink, 2.6)
  // Keyhole
  oval(0, 3, 3.2, 3.2, ink)
  paint('M0 5V11', null, ink, 2.8)
  ctx.restore()

  // --- OUTER COMPETITOR BOATS TRYING TO APPROACH & BEING REPELLED ---
  // Left boat: approaches -> bounces off moat barrier -> approaches again -> deflected back
  const lApp1 = ease(.06, .24, p)
  const lRep1 = ease(.24, .38, p)
  const lApp2 = ease(.44, .58, p)
  const lRep2 = ease(.58, .72, p)
  const leftBoatX = 104 + 46 * lApp1 - 44 * lRep1 + 42 * lApp2 - 48 * lRep2
  const leftBoatY = 294 + Math.sin(p * Math.PI * 8) * 2.5
  const leftTilt = (lRep1 > 0.05 && lRep1 < 0.95) || (lRep2 > 0.05 && lRep2 < 0.95) ? -0.14 : 0.04
  drawCompetitorBoat(ctx, b, leftBoatX, leftBoatY, 1, leftTilt)

  // Right boat: approaches -> hits moat/chain -> deflected back
  const rApp1 = ease(.14, .32, p)
  const rRep1 = ease(.32, .48, p)
  const rApp2 = ease(.52, .64, p)
  const rRep2 = ease(.64, .75, p)
  const rightBoatX = 536 - 46 * rApp1 + 44 * rRep1 - 40 * rRep2 + 46 * rRep2
  const rightBoatY = 294 - Math.sin(p * Math.PI * 8) * 2.5
  const rightTilt = (rRep1 > 0.05 && rRep1 < 0.95) || (rRep2 > 0.05 && rRep2 < 0.95) ? -0.14 : 0.04
  drawCompetitorBoat(ctx, b, rightBoatX, rightBoatY, -1, rightTilt)

  // --- PERSISTENT REPULSE / U-TURN CUES (100% crisp at p=0.78!) ---
  const leftBounceA = ease(.22, .30, p)
  if (leftBounceA > 0.02) {
    ctx.save()
    ctx.globalAlpha = leftBounceA
    // Teal shield-wave barrier arcs on left edge of chain
    paint('M170 250Q158 274 170 298', null, '#e5f6f2', 4)
    paint('M162 256Q152 274 162 292', null, gold, 2.8)
    // Red U-turn deflection arrow showing left boat bounced back
    paint('M148 232Q116 210 88 232', null, red, 3.4)
    paint('M99 236L86 233L94 221', null, red, 3.4)
    ctx.restore()
  }

  const rightBounceA = ease(.30, .38, p)
  if (rightBounceA > 0.02) {
    ctx.save()
    ctx.globalAlpha = rightBounceA
    // Teal shield-wave barrier arcs on right edge of chain
    paint('M470 250Q482 274 470 298', null, '#e5f6f2', 4)
    paint('M478 256Q488 274 478 292', null, gold, 2.8)
    // Red U-turn deflection arrow showing right boat bounced back
    paint('M492 232Q524 210 552 232', null, red, 3.4)
    paint('M541 236L554 233L546 221', null, red, 3.4)
    ctx.restore()
  }
}
