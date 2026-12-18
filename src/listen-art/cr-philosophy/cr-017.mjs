import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右对照：左边剪刀在制造前就有蓝图模具定死形状与用途，落到工作台后完全复制模具；右边人先以素白剪影站在现实地面上，随后在安稳办公桌与主动探索的岔路口做出选择，走过抉择节点后逐渐填满鲜明色彩与行囊，塑造出自己是谁。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawScissorsShape(b, cx, cy, scale, isBlueprint) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    const bladeFill = isBlueprint ? null : '#cfd8d6'
    const handleFill = isBlueprint ? null : red
    const strokeCol = isBlueprint ? '#5d7f7c' : ink
    const sw = isBlueprint ? 2.2 : 2.6

    // Two crossed blades pointing up-right / down-right
    paint('M-6 -2L52 -18L46 -6L4 6Z', bladeFill, strokeCol, sw)
    paint('M-6 2L52 18L46 6L4 -6Z', bladeFill, strokeCol, sw)
    // Pivot screw
    oval(2, 0, 4, 4, isBlueprint ? '#5d7f7c' : gold, strokeCol, 1.8)
    // Handle loops on left
    oval(-28, -16, 16, 11, handleFill, strokeCol, sw)
    oval(-28, -16, 8, 5, isBlueprint ? '#e6efed' : paper, strokeCol, 1.8)
    oval(-28, 16, 16, 11, handleFill, strokeCol, sw)
    oval(-28, 16, 8, 5, isBlueprint ? '#e6efed' : paper, strokeCol, 1.8)
  }, 0, scale)
}

function drawPerson(b, x, y, fillU, facingRight = true) {
  const { oval, paint, box, at } = b
  at(x, y, () => {
    const dir = facingRight ? 1 : -1
    const coat = fillU > 0.5 ? teal : paper
    const headFill = fillU > 0.5 ? '#f4c79c' : paper

    // Legs planted firmly on y=0 ground line
    paint(`M${-5 * dir} -24L${-8 * dir} 0M${5 * dir} -24L${8 * dir} 0`, null, ink, 4.2)
    // Torso
    paint('M-13 -22Q-13 -52 0 -54Q13 -52 13 -22Z', coat, ink, 2.6)

    // Backpack & golden scarf appear as choices shape identity
    if (fillU > 0.3) {
      box(-22 * dir - (dir < 0 ? 11 : 0), -50, 11, 22, 4, gold, ink, 2)
      paint(`M-11 -52Q0 -46 11 -52L13 -45Q0 -39 -13 -45Z`, gold, ink, 1.8)
    }

    // Head
    oval(0, -68, 11, 11.5, headFill, ink, 2.4)
    if (fillU > 0.5) {
      paint('M-11 -70Q0 -83 11 -70Q5 -75 0 -75Q-5 -75 -11 -70Z', ink)
    }
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & solid editorial ground (reality boundary)
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#c9b694', 2.4)

  // Vertical divider separating Essence-first (left) vs Existence-first (right)
  ctx.save()
  ctx.setLineDash([6, 6])
  paint('M228 24V330', null, '#b2b8ae', 2.2)
  ctx.restore()

  // =========================================================================
  // LEFT PANEL (x=24..210): SCISSORS — Essence precedes existence
  // =========================================================================
  const scissorDrop = ease(.10, .34, p)

  // Blueprint mold card on top
  box(32, 34, 172, 116, 12, '#e3eeec', '#5d7f7c', 2.6)
  // Subtle blueprint corner ticks
  paint('M42 44H56M42 44V58M194 44H180M194 44V58', null, '#8ba8a5', 1.8)
  ctx.save()
  ctx.setLineDash([5, 4])
  drawScissorsShape(b, 112, 92, 0.92, true)
  ctx.restore()

  // Downward deterministic stamp arrow
  paint('M118 158V198M110 190L118 200L126 190', null, '#5d7f7c', 3)

  // Workbench card at bottom
  box(32, 212, 172, 112, 12, paper, ink, 2.6)
  // Real scissors stamping down into exact preset shape
  const scY = 236 + scissorDrop * 32
  ctx.save()
  ctx.globalAlpha = Math.max(0.25, scissorDrop)
  drawScissorsShape(b, 112, scY, 0.92, false)
  ctx.restore()

  // =========================================================================
  // RIGHT PANEL (x=248..616): HUMAN — Existence precedes essence
  // =========================================================================
  // Reality boundary frame (thick stone-like ground & low side boundary walls)
  box(248, 30, 368, 294, 14, '#f8f4e6', '#c9baa0', 2.4)
  // Grounded reality ledge inside panel (y=302)
  box(252, 302, 360, 20, 6, '#e0d1b5', '#b8a586', 1.8)

  const walkToFork = ease(.24, .46, p)
  const chooseStep = ease(.46, .72, p)
  const identityU = ease(.48, .72, p)

  // 1. Origin ghost marker (blank existence at start, x=292, y=302)
  ctx.save()
  ctx.setLineDash([4, 4])
  oval(292, 234, 10, 10.5, null, '#8c9c99', 2)
  paint('M280 280Q280 250 292 248Q304 250 304 280Z', null, '#8c9c99', 2)
  paint('M287 280L285 302M297 280L299 302', null, '#8c9c99', 2.4)
  ctx.restore()

  // 2. Forking paths starting from x=302 -> fork node at x=382
  // Main trunk from origin to fork
  paint('M292 302H382', null, ink, 4)

  // Upper path (safe & repetitive cubicle desk): curves up to (520, 134)
  ctx.save()
  ctx.setLineDash([7, 5])
  paint('M382 302Q416 146 476 138H510', null, '#8c9c99', 3.2)
  ctx.restore()

  // Safe routine desk scene on upper right (x=512..598, y=72..154)
  box(512, 72, 86, 82, 8, '#ebe7db', '#9ba8a5', 2)
  // Cubicle desk + monochrome monitor + stacked inbox trays
  box(524, 122, 62, 8, 2, '#c5bfb0', '#6d7e7c', 1.8)
  paint('M530 130V148M580 130V148', null, '#6d7e7c', 2.4)
  box(534, 96, 28, 22, 3, '#d7dfdd', '#6d7e7c', 1.8)
  paint('M548 118V122', null, '#6d7e7c', 2.2)
  // Small repetitive gray clock icon above desk
  oval(576, 94, 10, 10, '#e3e8e6', '#6d7e7c', 1.8)
  paint('M576 94V88M576 94H581', null, '#6d7e7c', 1.8)

  // Lower / chosen path (active self-shaping path): continues horizontally across ground to x=552
  paint('M382 302H556', null, teal, 4.8)

  // Choice nodes along the path
  // Fork decision diamond (x=382, y=302)
  paint('M382 290L394 302L382 314L370 302Z', gold, ink, 2.4)
  // Second commitment node (x=468, y=302)
  if (chooseStep > 0.2) {
    oval(468, 302, 8, 8, teal, ink, 2.2)
  }

  // Destination symbol on lower-right: golden compass / open horizon star (x=576, y=224)
  if (identityU > 0.05) {
    ctx.save()
    ctx.globalAlpha = identityU
    oval(574, 212, 22, 22, '#fff5d1', gold, 2.4)
    paint('M574 194L579 207L592 212L579 217L574 230L569 217L556 212L569 207Z', gold, ink, 1.8)
    ctx.restore()
  }

  // Footprints left behind along chosen path
  if (chooseStep > 0.1) {
    const steps = [332, 356, 412, 438, 492]
    steps.forEach((sx, idx) => {
      const thresh = idx * 0.18
      if (walkToFork * 0.5 + chooseStep * 0.5 > thresh) {
        oval(sx, 297, 4, 2.2, teal)
      }
    })
  }

  // 3. The moving person: starts blank at x=292, walks to fork (382), then advances to x=524 while filling with vivid identity
  const px = 292 + walkToFork * 90 + chooseStep * 142
  drawPerson(b, px, 302, identityU, true)

  // Bottom badges on editorial floor (zero text)
  // Left badge: locked mold square
  box(102, 354, 32, 28, 6, '#e3eeec', '#5d7f7c', 2.4)
  paint('M111 368H125M118 361V375', null, '#5d7f7c', 2.4)

  // Right badge: branching choice fork icon
  if (identityU > 0.05) {
    ctx.save()
    ctx.globalAlpha = identityU
    oval(432, 368, 17, 17, '#e6f5f1', teal, 2.4)
    paint('M422 368H432L440 360M432 368L440 376', null, teal, 2.8)
    ctx.restore()
  }
}
