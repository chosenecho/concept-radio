import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '左侧十六个原本均匀排布的圆点微微靠拢并换色后，立刻被看成清晰的两组；右侧三个原本朝向杂乱的缺口圆盘转向对齐中心后，中间凭空浮现出一个完整的闭合三角形。'
export const beats = [[0, 0], [2, .22], [4, .54], [6, .78]]

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Two side-by-side artboard cards on the desk
  // Left card: Proximity & Similarity (4x4 uniform dots -> two clear clusters)
  // Right card: Closure (3 chaotic notched discs -> emergent Kanizsa triangle)
  const cardY = 38, cardW = 266, cardH = 268
  const leftX = 38, rightX = 336

  // Ground shadows
  oval(leftX + cardW / 2, cardY + cardH + 14, 122, 10, '#8c765830')
  oval(rightX + cardW / 2, cardY + cardH + 14, 122, 10, '#8c765830')

  // Card bodies
  box(leftX, cardY, cardW, cardH, 16, paper, ink, 3)
  box(rightX, cardY, cardW, cardH, 16, paper, ink, 3)

  // Subtle decorative header strips (color-coded indicators, zero text)
  box(leftX + 18, cardY + 16, 42, 7, 3.5, teal)
  box(leftX + 66, cardY + 16, 22, 7, 3.5, gold)
  box(rightX + 18, cardY + 16, 42, 7, 3.5, red)
  box(rightX + 66, cardY + 16, 22, 7, 3.5, '#d2c7b2')

  // --- LEFT CARD: PROXIMITY + SIMILARITY ---
  const proxU = ease(.14, .42, p)
  const haloU = ease(.36, .50, p)

  const lcx = leftX + cardW / 2
  const lcy = cardY + 148
  const uniformCols = [-69, -23, 23, 69]
  const groupedCols = [-76, -42, 42, 76]
  const rows = [-69, -23, 23, 69]
  const groupedRows = [-60, -20, 20, 60]

  // Faint ghost markers of the original uniform grid so the viewer sees how tiny the shift was
  if (proxU > 0.05) {
    ctx.save()
    ctx.globalAlpha = proxU * 0.28
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        oval(lcx + uniformCols[c], lcy + rows[r], 5, 5, null, '#8f9e98', 1.4)
      }
    }
    ctx.restore()
  }

  // Perceptual group enclosures appear once dots gather
  if (haloU > 0.01) {
    ctx.save()
    ctx.globalAlpha = haloU
    box(lcx - 98, lcy - 84, 78, 168, 16, '#32877c1a', teal, 2.4)
    box(lcx + 20, lcy - 84, 78, 168, 16, '#efae3922', '#c88d1c', 2.4)
    ctx.restore()
  }

  // Draw the 16 dots
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const dx = uniformCols[c] + (groupedCols[c] - uniformCols[c]) * proxU
      const dy = rows[r] + (groupedRows[r] - rows[r]) * proxU
      const isLeftGroup = c < 2
      // Smoothly transition from uniform ink to teal (left) / gold (right)
      const dotFill = proxU < 0.35 ? ink : (isLeftGroup ? teal : gold)
      oval(lcx + dx, lcy + dy, 9.5, 9.5, dotFill, ink, 2)
      // Subtle specular dot
      oval(lcx + dx - 2.5, lcy + dy - 2.5, 2.2, 2.2, '#ffffff77')
    }
  }

  // Small bottom-strip visual cue under left card: 2 grouped pills
  if (haloU > 0.05) {
    ctx.save()
    ctx.globalAlpha = haloU
    box(lcx - 56, 348, 44, 14, 7, teal, ink, 2)
    box(lcx + 12, 348, 44, 14, 7, gold, ink, 2)
    ctx.restore()
  }

  // --- RIGHT CARD: CLOSURE (KANIZSA TRIANGLE) ---
  const rotU = ease(.44, .66, p)
  const triU = ease(.62, .76, p)

  const rcx = rightX + cardW / 2
  const rcy = cardY + 158
  const triR = 72

  // 3 vertices of an equilateral triangle (top, bottom-right, bottom-left)
  const verts = [
    { x: rcx, y: rcy - triR, targetAngle: Math.PI / 2, startAngle: Math.PI / 2 - 2.15 },
    { x: rcx + triR * Math.cos(Math.PI / 6), y: rcy + triR * Math.sin(Math.PI / 6), targetAngle: -Math.PI * 5 / 6, startAngle: -Math.PI * 5 / 6 + 1.95 },
    { x: rcx - triR * Math.cos(Math.PI / 6), y: rcy + triR * Math.sin(Math.PI / 6), targetAngle: -Math.PI / 6, startAngle: -Math.PI / 6 - 2.3 },
  ]

  const discR = 30
  const notchHalf = Math.PI / 6 // 60-degree interior angle of equilateral triangle

  // Draw the 3 notched Pac-Man discs
  verts.forEach((v) => {
    const ang = v.startAngle + (v.targetAngle - v.startAngle) * rotU
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(v.x, v.y)
    ctx.arc(v.x, v.y, discR, ang + notchHalf, ang + Math.PI * 2 - notchHalf)
    ctx.closePath()
    ctx.fillStyle = ink
    ctx.fill()
    ctx.restore()
  })

  // Emergent illusory Kanizsa triangle rises cleanly once notches align
  if (triU > 0.01) {
    const v0 = verts[0], v1 = verts[1], v2 = verts[2]
    ctx.save()
    ctx.globalAlpha = triU

    // Soft lifted drop shadow under the illusory white triangle
    const shadowPath = `M${v0.x} ${v0.y + 6}L${v1.x} ${v1.y + 6}L${v2.x} ${v2.y + 6}Z`
    paint(shadowPath, '#8c765826')

    // Bright paper-white triangle surface (slightly brighter than card background)
    const triPath = `M${v0.x} ${v0.y}L${v1.x} ${v1.y}L${v2.x} ${v2.y}Z`
    paint(triPath, '#fffef7')

    // Crisp dashed perceptual contour in warm red so the brain's closure is unmistakable
    ctx.setLineDash([7, 5])
    paint(triPath, null, red, 2.8)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Small bottom-strip visual cue under right card: crisp mini triangle icon
  if (triU > 0.05) {
    ctx.save()
    ctx.globalAlpha = triU
    paint(`M${rcx} 342L${rcx + 16} 366L${rcx - 16} 366Z`, '#fffef7', red, 2.6)
    ctx.restore()
  }
}
