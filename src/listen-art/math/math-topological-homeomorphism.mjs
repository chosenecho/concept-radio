import { brushes, ease, ink, teal, red, gold } from '../design/_shared.mjs'

export const alt = '左侧静置一枚带金色贯通圆孔的暖陶甜甜圈；右侧同款陶土连续平滑揉捏变形，左侧压出深色浅凹杯口、右侧拉成圆润杯把，全程不撕裂不粘合变形成咖啡杯，两者始终共享同一个金色高亮贯通孔洞。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

// Draws a clay torus smoothly morphing into a clay coffee mug for m ∈ [0, 1]
function drawClayMorph(ctx, b, cx, cy, m) {
  const { paint, oval, grad } = b

  // Ground contact shadow
  oval(cx - m * 6, cy + 78, 88 - m * 12, 14, '#8c765838')

  // Key morphed dimensions
  // Body moves slightly left as handle extends to the right
  const bodyX = cx - 78 + m * 6
  const bodyW = 156 - m * 48 // 156 (donut) -> 108 (mug body)
  const bodyH = 114 + m * 30 // 114 (donut) -> 144 (mug body)
  const bodyTop = cy - bodyH / 2
  const cornerR = 57 * (1 - m) + 18 * m

  // The single invariant topological hole (shifts from center to right ear handle)
  const holeX = cx + m * 56
  const holeY = cy + m * 4
  const holeRx = 26 - m * 7  // 26 -> 19
  const holeRy = 20 + m * 8  // 20 -> 28

  // 1. Clay handle loop emerging continuously from right side of clay body
  if (m > 0.08) {
    const hOuterRx = holeRx + 18
    const hOuterRy = holeRy + 16
    ctx.save()
    const outerLoop = new Path2D()
    outerLoop.ellipse(holeX, holeY, hOuterRx, hOuterRy, 0, -Math.PI * 0.62, Math.PI * 0.62)
    ctx.strokeStyle = ink
    ctx.lineWidth = 24
    ctx.stroke(outerLoop)
    ctx.strokeStyle = grad(holeX, holeY - hOuterRy, holeX + hOuterRx, holeY + hOuterRy, '#e28862', '#b85334')
    ctx.lineWidth = 18
    ctx.stroke(outerLoop)
    ctx.restore()
  }

  // 2. Main clay body (donut ring -> cylindrical mug body)
  const bodyPath = new Path2D()
  bodyPath.roundRect(bodyX, bodyTop, bodyW, bodyH, cornerR)
  paint(
    bodyPath,
    grad(bodyX, bodyTop, bodyX + bodyW, bodyTop + bodyH, '#e99972', red),
    ink,
    3
  )

  // Soft warm specular highlight along left shoulder of clay
  ctx.save()
  ctx.globalAlpha = 0.35
  const hiPath = new Path2D()
  hiPath.roundRect(bodyX + 12, bodyTop + 14, 18, bodyH - 36, 9)
  paint(hiPath, '#ffecd4')
  ctx.restore()

  // 3. Mug rim indentation (a dimple, NOT a through-hole! Filled with dark clay interior, never background)
  const rimU = ease(0.28, 0.86, m)
  if (rimU > 0.01) {
    const rimCx = bodyX + bodyW * 0.5
    const rimCy = bodyTop + 12
    const rimRx = (bodyW * 0.43) * rimU
    const rimRy = 14 * rimU
    // Rim lip
    oval(rimCx, rimCy, rimRx + 4, rimRy + 3, '#f0ae8a', ink, 2.2)
    // Deep recessed coffee/clay dimple interior (dark terracotta, clearly closed bottom)
    oval(rimCx, rimCy + 1, rimRx, rimRy, grad(rimCx, rimCy - rimRy, rimCx, rimCy + rimRy, '#4e271d', '#7d3d2b'), ink, 2)
  }

  // 4. THE ONE INVARIANT THROUGH-HOLE (always shows warm paper sky through it + bright golden ring!)
  // Background-colored window proving it is a true through-hole
  oval(holeX, holeY, holeRx, holeRy, '#eaece1', ink, 2.6)
  // Inner golden topological invariant highlight ring
  oval(holeX, holeY, holeRx + 4.5, holeRy + 4.5, null, gold, 4.2)
  // Subtle inner rim highlight
  oval(holeX, holeY, holeRx - 1, holeRy - 1, null, '#fff3c4', 1.6)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm studio backdrop + potter's bench tabletop
  box(0, 0, 640, 322, 0, grad(0, 0, 0, 322, '#ddeae2', '#f2efe0'))
  box(0, 322, 640, 78, 0, '#eadcc3')
  paint('M0 322H640', null, '#d4c3a4', 2)

  // Left reference: untouched clay donut (m = 0)
  drawClayMorph(ctx, b, 152, 204, 0)

  // Center continuous-deformation bridge arrow + 3 smooth morph dots
  const flowU = ease(0.12, 0.72, p)
  const midY = 204
  paint('M264 204Q312 184 360 204', null, '#c9b896', 4)
  if (flowU > 0.01) {
    ctx.save()
    ctx.globalAlpha = ease(0.10, 0.24, p)
    paint('M264 204Q312 184 360 204', null, teal, 3.8)
    paint('M351 196L362 204L350 211', null, teal, 3.6)
    ctx.restore()
  }
  // 3 progressive beads above the arrow showing smooth uninterrupted molding
  const beadXs = [286, 312, 338]
  beadXs.forEach((bx, idx) => {
    const lit = flowU >= (idx + 1) * 0.28
    oval(bx, midY - 26, lit ? 5.5 : 4, lit ? 5.5 : 4, lit ? gold : '#d7cbb2', ink, 1.6)
  })

  // Right hero: continuously kneaded clay morphing donut -> coffee mug (solidly complete at p=0.74!)
  const morphU = ease(0.14, 0.74, p)
  drawClayMorph(ctx, b, 474, 204, morphU)

  // Bottom tabletop invariant proof: two identical golden through-hole rings linked by teal equivalence bar
  const ringA = ease(0.06, 0.20, p)
  const linkA = ease(0.62, 0.74, p)
  if (ringA > 0.01) {
    ctx.save()
    ctx.globalAlpha = ringA
    oval(152, 360, 16, 16, '#eaece1', ink, 2.2)
    oval(152, 360, 19.5, 19.5, null, gold, 4)
    ctx.restore()
  }
  if (linkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = linkA
    oval(474, 360, 16, 16, '#eaece1', ink, 2.2)
    oval(474, 360, 19.5, 19.5, null, gold, 4)
    // Pure geometric equivalence bridge connecting both identical hole rings
    paint('M186 360H440', null, teal, 3.2)
    oval(313, 360, 14, 14, '#e8f6f3', teal, 2.6)
    paint('M305 356H321M305 364H321', null, teal, 3)
    ctx.restore()
  }
}
