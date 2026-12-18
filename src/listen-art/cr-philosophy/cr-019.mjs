import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '画面底部一条平稳的事实基准线上立着圆、方、三角、菱形四种不同形态。起初一个红金色唯一标准方框从上方压下，只框住方形并把其他形态排斥在外；随后上方幕布掀起，露出唯一方框背后连着机械支架与齿轮并非天然；方框退到一旁后，四种形态各自获得契合的取景框并稳立于基准线上。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawGear(b, cx, cy, r, teeth, fill) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    for (let i = 0; i < teeth; i++) {
      const a = (i * Math.PI * 2) / teeth
      const x1 = Math.cos(a) * (r - 2)
      const y1 = Math.sin(a) * (r - 2)
      const x2 = Math.cos(a) * (r + 6)
      const y2 = Math.sin(a) * (r + 6)
      paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, ink, 5.5)
      paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, fill, 2.6)
    }
    oval(0, 0, r, r, fill, ink, 2.4)
    oval(0, 0, r * 0.38, r * 0.38, '#e8e2d2', ink, 2)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Backdrop & warm ground
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#c9b694', 2.4)

  // Timeline:
  // 0.00..0.24: Single rigid square standard frame dominates center (only Square fits; Circle/Triangle/Diamond excluded with red X)
  // 0.24..0.50: Top curtain peels open, revealing the rigid frame is held by mechanical rods & gears (constructed power, not natural)
  // 0.44..0.72: Rigid square frame shifts up-right as just ONE perspective; all 4 shapes gain their own fitting frames on the solid ground baseline
  const revealU = ease(.22, .48, p)
  const pluralU = ease(.44, .72, p)
  const excludeAlpha = 1 - ease(.44, .62, p)

  // =========================================================================
  // 1. BACKSTAGE MECHANISM (revealed behind top curtain)
  // =========================================================================
  // Backstage recessed ceiling bay (y=18..116)
  box(36, 18, 568, 98, 12, '#d3dedb', '#8fa3a0', 2)

  // Mechanical track spanning between left and right drive gears (x=102..548)
  paint('M102 56H548', null, '#6f8582', 4)
  // Left drive gear cluster (x=80..157, strictly left of carriage min-x=212)
  drawGear(b, 102, 56, 16, 8, '#b8c8c5')
  drawGear(b, 140, 72, 11, 6, gold)
  // Right drive gear cluster (x=526..594, strictly right of carriage max-x=500.5)
  drawGear(b, 548, 56, 16, 8, '#b8c8c5')
  drawGear(b, 578, 74, 10, 6, red)

  // =========================================================================
  // 2. MOVING "SINGLE STANDARD" SQUARE FRAME + ITS SUPPORT RODS
  // =========================================================================
  // Starts centered over the Square shape (x=256, y=268), retracts up-right to (x=468, y=148)
  // Carriage & rods travel strictly within x=[212, 500.5], well clear of both gear clusters
  const stdX = 256 + (468 - 256) * pluralU
  const stdY = 268 + (148 - 268) * pluralU
  const stdScale = 1 - 0.34 * pluralU

  // Support rods connecting standard frame up to the mechanical rail (always attached!)
  const rodHalf = 34 * stdScale
  paint(`M${stdX - rodHalf} 56V${stdY - 46 * stdScale}`, null, ink, 3)
  paint(`M${stdX + rodHalf} 56V${stdY - 46 * stdScale}`, null, ink, 3)
  // Rail carriage slider
  box(stdX - rodHalf - 10, 46, rodHalf * 2 + 20, 18, 5, '#6f8582', ink, 2.2)

  // Top curtain / paper flap that hides the backstage initially, then peels upward smoothly
  const curtainH = 104 * (1 - revealU)
  if (curtainH > 2) {
    box(34, 16, 572, curtainH, 10, '#e5eee9', '#b8c7c1', 2)
    // Curled paper hem along bottom of rising curtain
    box(34, 16 + curtainH - 10, 572, 10, 4, '#f5f2e4', '#b8c7c1', 1.8)
  }

  // The rigid Red-Gold "Unique Standard" Square Frame
  at(stdX, stdY, () => {
    box(-48, -48, 96, 96, 8, '#fdf2e944', red, 5.5)
    box(-42, -42, 84, 84, 5, null, gold, 2.4)
  }, 0, stdScale)

  // =========================================================================
  // 3. FOUR DIVERSE FORMS ON THE SHARED GROUND BASELINE (y=316)
  // =========================================================================
  // Solid ground baseline inside stage (represents verifiable reality floor — guards against extreme relativism)
  paint('M48 318H592', null, ink, 4)

  const activeCol = (col) => (pluralU > 0.35 ? col : '#9da8a4')

  // --- Form 1: Circle (x=122) ---
  if (pluralU > 0.04) {
    ctx.save()
    ctx.globalAlpha = pluralU
    oval(122, 274, 42, 42, '#e6f5f1', teal, 3.2)
    ctx.restore()
  }
  oval(122, 274, 28, 28, activeCol(teal), ink, 2.6)

  // --- Form 2: Square (x=256) ---
  if (pluralU > 0.04) {
    ctx.save()
    ctx.globalAlpha = pluralU
    box(214, 232, 84, 84, 10, '#fcf3d9', gold, 3.2)
    ctx.restore()
  }
  box(228, 246, 56, 56, 5, gold, ink, 2.6)

  // --- Form 3: Triangle (x=390) ---
  if (pluralU > 0.04) {
    ctx.save()
    ctx.globalAlpha = pluralU
    paint('M390 222L440 312H340Z', '#f9ece6', red, 3.2)
    ctx.restore()
  }
  paint('M390 242L424 302H356Z', activeCol(red), ink, 2.6)

  // --- Form 4: Diamond (x=524) ---
  if (pluralU > 0.04) {
    ctx.save()
    ctx.globalAlpha = pluralU
    paint('M524 224L568 274L524 314L480 274Z', '#e4eff0', '#3d7d8a', 3.2)
    ctx.restore()
  }
  paint('M524 242L554 274L524 304L494 274Z', activeCol('#3d7d8a'), ink, 2.6)

  // Initial exclusion red X badges on Circle, Triangle, Diamond (fade out once unique standard lifts)
  if (excludeAlpha > 0.02) {
    ctx.save()
    ctx.globalAlpha = excludeAlpha
    ;[122, 390, 524].forEach((ex) => {
      oval(ex, 214, 13, 13, '#fdf0ec', red, 2.2)
      paint(`M${ex - 5} 209L${ex + 5} 219M${ex + 5} 209L${ex - 5} 219`, null, red, 2.6)
    })
    ctx.restore()
  }

  // =========================================================================
  // 4. BOTTOM REALITY LEVEL BAR (spirit level bubble centered on floor)
  // =========================================================================
  // Visual cue: questioning single standards does NOT dissolve the shared ground of facts
  box(248, 354, 144, 24, 12, paper, ink, 2.4)
  box(254, 358, 132, 16, 8, '#d7ebe6')
  // Centered level bubble
  oval(320, 366, 16, 6, teal, ink, 1.6)
  paint('M300 356V376M340 356V376', null, ink, 2)
}
