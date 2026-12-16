import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧社区旧书交换会上，两位邻居面对面互换了青色和金色两本旧书，如愿完成显功能；随着多次见面的波纹连结延展到右侧，熟络起来的同一对邻居合力抬起一张小桌子，无意中促成潜功能。'
export const beats = [[0, 0], [2, .14], [4, .36], [6, .56], [8, .80]]

function drawBook(b, cx, cy, color, angle = 0) {
  const { box, paint, at } = b
  at(cx, cy, () => {
    box(-16, -21, 32, 42, 4, color, ink, 2.2)
    paint('M-9 -20V20', null, ink, 1.8)
    box(-4, -12, 14, 5, 2, paper)
    box(-12, 13, 25, 6, 2, paper, ink, 1.5)
  }, angle)
}

function drawNeighbor(b, cx, footY, shirt, facing, armRaise = 0, lean = 0) {
  const { oval, paint, at } = b
  // Ground shadow
  oval(cx, footY + 2, 22, 6, '#1e3c371c')

  at(cx, footY, () => {
    // Grounded legs (feet stay planted at footY, zero sliding)
    paint('M-7 -30L-9 0M7 -30L9 0', null, ink, 5.5)

    // Upper body with gentle lean
    at(0, -30, () => {
      // Torso
      paint('M-18 4Q-19 -34 0 -34Q19 -34 18 4Z', shirt, ink, 2.6)
      paint('M-7 -32Q0 -26 7 -32', null, paper, 2.2)

      // Back arm
      paint(`M${-14 * facing} -22Q${-20 * facing} -10 ${-13 * facing} -2`, null, ink, 4.4)

      // Reaching / lifting front arm (tracks table underside cleanly when lifting)
      const handX = facing * (28 + Math.max(0, armRaise) * 3)
      const handY = -18 - armRaise * 26
      paint(`M${13 * facing} -23Q${facing * 22} ${-19 - armRaise * 12} ${handX} ${handY}`, null, ink, 4.6)
      oval(handX, handY, 5, 5, '#ffdbb4', ink, 1.8)

      // Head
      oval(0, -51, 15, 15, '#ffdbb4', ink, 2.5)
      if (shirt === teal) {
        // Distinct short bob hair for left neighbor
        paint('M-16 -52Q-15 -69 0 -69Q15 -69 16 -52Q5 -58 -16 -52Z', ink, ink, 1.5)
      } else {
        // Distinct top bun for right neighbor
        paint('M-15 -53Q-14 -68 0 -68Q14 -68 15 -53Q4 -59 -15 -53Z', '#4d3228', ink, 1.5)
        oval(facing * -4, -71, 6, 5, '#4d3228', ink, 1.6)
      }
      // Friendly eye + smile facing partner
      oval(facing * 5, -51, 1.9, 2.1, ink)
      paint(`M${facing * 2} -44Q${facing * 6} -41 ${facing * 10} -44`, null, ink, 2)
    }, lean * facing)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))

  // --- LEFT CARD: Manifest Function (Old Book Exchange) ---
  box(24, 28, 276, 344, 18, paper, teal, 2.8)
  // Floor strip inside left card
  box(26, 314, 272, 56, 16, '#eadcc3')
  box(26, 314, 272, 16, 0, '#eadcc3')
  paint('M26 314H298', null, '#cbb99d', 2)

  // Top badge: Two-way exchange arrows (Manifest goal)
  oval(162, 66, 22, 22, '#e2f2ef', teal, 2.2)
  paint('M151 61H172M167 56L173 61L167 66', null, teal, 2.4)
  paint('M173 72H152M157 67L151 72L157 77', null, gold, 2.4)

  // Exchange progress
  const swapU = ease(.10, .34, p)
  const reachU = Math.sin(swapU * Math.PI)
  const leftDone = ease(.34, .42, p)

  // Same pair of neighbors facing each other
  drawNeighbor(b, 86, 326, teal, 1, 0.2 + reachU * 0.45, reachU * 0.08)
  drawNeighbor(b, 238, 326, red, -1, 0.2 + reachU * 0.45, reachU * 0.08)

  // Subtle curved exchange guide arcs
  if (swapU > 0.03) {
    ctx.save()
    ctx.strokeStyle = '#9db8b2'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    paint('M116 204Q162 150 208 204', null, '#8eb2aa', 2)
    paint('M208 258Q162 302 116 258', null, '#d9b56c', 2)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Teal book moves Left -> Right along upper arc
  const tbX = 118 + swapU * 88
  const tbY = 230 - Math.sin(swapU * Math.PI) * 54
  drawBook(b, tbX, tbY, teal, -0.1 + Math.sin(swapU * Math.PI) * 0.22)

  // Gold book moves Right -> Left along lower arc
  const gbX = 206 - swapU * 88
  const gbY = 238 + Math.sin(swapU * Math.PI) * 38
  drawBook(b, gbX, gbY, gold, 0.1 - Math.sin(swapU * Math.PI) * 0.22)

  // Manifest completion checkmark
  if (leftDone > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftDone
    oval(266, 66, 15, 15, teal, ink, 2)
    paint('M259 66L264 71L274 59', null, paper, 3)
    ctx.restore()
  }

  // --- MIDDLE BRIDGE: Repeated Meetings Ripples -> Unintended Closeness ---
  const bridgeU = ease(.38, .56, p)
  if (bridgeU > 0.01) {
    ctx.save()
    ctx.globalAlpha = bridgeU
    // Three warm meeting pulses across the gap
    for (let i = 0; i < 3; i++) {
      const dotU = ease(.38 + i * 0.05, .46 + i * 0.05, p)
      if (dotU > 0.01) {
        const dx = 307 + i * 13
        const dy = 200 - Math.sin((i / 2) * Math.PI) * 14
        oval(dx, dy, 4.5 * dotU, 4.5 * dotU, gold, ink, 1.5)
      }
    }
    // Dashed organic curve connecting left to right
    ctx.setLineDash([5, 4])
    paint('M298 200Q320 174 342 200', null, red, 2.6)
    ctx.setLineDash([])
    paint('M335 193L343 200L335 206', null, red, 2.6)
    ctx.restore()
  }

  // --- RIGHT CARD: Latent Function (Neighbors Helping Lift a Table Together) ---
  const rightReveal = ease(.48, .58, p)
  const grabU = ease(.56, .63, p)
  const liftU = ease(.63, .76, p)
  const warmGlow = ease(.74, .84, p)

  ctx.save()
  ctx.globalAlpha = 0.14 + 0.86 * rightReveal

  // Dashed warm border to visually distinguish unintended latent function from planned manifest box
  box(340, 28, 276, 344, 18, '#fdf7ea')
  ctx.save()
  ctx.strokeStyle = red
  ctx.lineWidth = 2.8
  ctx.setLineDash([8, 6])
  ctx.beginPath()
  ctx.roundRect(340, 28, 276, 344, 18)
  ctx.stroke()
  ctx.restore()

  // Floor strip inside right card (strictly aligned at y = 314!)
  box(342, 314, 272, 56, 16, '#eadcc3')
  box(342, 314, 272, 16, 0, '#eadcc3')
  paint('M342 314H614', null, '#cbb99d', 2)

  // Top badge: Warm spark / unintended bond emblem
  oval(478, 66, 22, 22, '#fcece5', red, 2.2)
  paint('M478 54L481.5 62.5L490 66L481.5 69.5L478 78L474.5 69.5L466 66L474.5 62.5Z', gold, ink, 1.6)

  // Table dimensions & lift motion (contact happens BEFORE lift!)
  const tableLift = liftU * 26
  const tableTopY = 264 - tableLift
  const tableX = 434
  const tableW = 88

  // Table ground shadow shrinks & softens as table rises off the floor
  oval(478, 326, 46 - liftU * 10, 7 - liftU * 2, `rgba(30, 60, 55, ${0.18 - liftU * 0.08})`)

  // Same two neighbors standing on either side of the table, gripping and lifting together!
  const armPos = -0.18 + grabU * 0.18 + liftU * 1.0
  const bodyLean = grabU * 0.06 - liftU * 0.08
  drawNeighbor(b, 404, 326, teal, 1, armPos, bodyLean)
  drawNeighbor(b, 552, 326, red, -1, armPos, bodyLean)

  // Wooden small table (legs + apron + tabletop) lifted cleanly by both hands
  // Legs
  box(tableX + 8, tableTopY + 12, 9, 48, 2, '#c89b68', ink, 2.2)
  box(tableX + tableW - 17, tableTopY + 12, 9, 48, 2, '#c89b68', ink, 2.2)
  // Crossbar
  box(tableX + 16, tableTopY + 34, tableW - 32, 7, 2, '#b88a58', ink, 1.8)
  // Tabletop
  box(tableX - 4, tableTopY, tableW + 8, 15, 4, '#dca96e', ink, 2.4)
  paint(`M${tableX + 4} ${tableTopY + 5}H${tableX + tableW - 4}`, null, '#f5d7a8', 2.4)

  // Upward lift motion cues beneath table once lifted
  if (liftU > 0.25) {
    ctx.save()
    ctx.globalAlpha = (liftU - 0.25) / 0.75 * 0.75
    paint('M466 322V304M461 310L466 303L471 310', null, teal, 2.4)
    paint('M490 322V304M485 310L490 303L495 310', null, teal, 2.4)
    ctx.restore()
  }

  // Warm neighborhood bond arc glowing softly above the two helpers
  if (warmGlow > 0.01) {
    ctx.save()
    ctx.globalAlpha = warmGlow
    paint('M426 196Q478 156 530 196', null, gold, 3.6)
    paint('M438 206Q478 176 518 206', null, red, 2.4)
    // Tiny warm sparkle dots along the arc
    oval(478, 166, 5, 5, gold, ink, 1.6)
    ctx.restore()
  }

  ctx.restore()
}
