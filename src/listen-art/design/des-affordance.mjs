import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '两扇并排的门：左门装了粗大拉手，人本能去拉却被门框卡死撞停；右门换成平整金属推板，手掌自然抬起一推，门立刻顺畅向内敞开并透出暖光。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawDoorFrame(ctx, b, cx, topY, openU) {
  const { paint, box, grad } = b
  const w = 152, h = 258
  const x = cx - w / 2

  // Outer door casing
  box(x - 14, topY - 12, w + 28, h + 12, 8, '#d9cbb2', ink, 3)

  // Interior doorway behind the door
  if (openU > 0.01) {
    box(x, topY, w, h, 2, grad(x, topY, x + w, topY + h, '#fff7d4', '#f2d98d'), ink, 2)
    // Warm sunlit trapezoid spilling onto the floor as the door opens
    ctx.save()
    ctx.globalAlpha = openU * 0.72
    paint(
      `M${x + w * (1 - openU * 0.72)} ${topY + h}L${x + w} ${topY + h}L${x + w + 46 * openU} ${topY + h + 52}L${x + w * (1 - openU * 0.72) - 24 * openU} ${topY + h + 52}Z`,
      grad(x, topY + h, x, topY + h + 52, '#ffefa8cc', '#ffefa800')
    )
    ctx.restore()
  } else {
    box(x, topY, w, h, 2, '#3a5450', ink, 2)
  }

  return { x, y: topY, w, h }
}

function drawPullHand(ctx, b, x, y, alpha) {
  if (alpha <= 0.01) return
  const { paint, box } = b
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  // Forearm sleeve coming from lower right
  paint('M24 22L88 46L78 78L14 52Z', '#3b6461', ink, 2.6)
  // Curled gripping hand around handle
  box(-12, -16, 36, 46, 12, '#f4c7a3', ink, 2.6)
  // Knuckle / finger lines showing pulling grip
  paint('M-10 -2H8M-10 10H8M-10 22H8', null, '#b88360', 2)
  ctx.restore()
}

function drawPushPalm(ctx, b, x, y, alpha, scale = 1) {
  if (alpha <= 0.01) return
  const { paint, box } = b
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  // Forearm sleeve coming from lower right
  paint('M18 32L76 66L60 94L2 58Z', '#3b6461', ink, 2.6)
  // Flat open palm pressing forward
  paint(
    'M-18 14L-18 -16Q-18 -24 -10 -24Q-2 -24 -2 -16L-2 -22Q-2 -30 6 -30Q14 -30 14 -22L14 -16Q14 -24 22 -24Q30 -24 30 -16L30 20Q30 40 12 42L-4 42Q-22 38 -18 14Z',
    '#f4c7a3', ink, 2.6
  )
  box(-6, 4, 22, 18, 8, '#f9d7bb')
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + wooden floor
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // --- LEFT DOOR: NORMAN DOOR (Big pull handle on a push-only door -> jammed!) ---
  const pullApproach = ease(.05, .15, p)
  const pullEffort = ease(.16, .36, p)
  const pullRelease = ease(.38, .44, p)
  const rattle = p > .18 && p < .36 ? Math.sin((p - .18) * Math.PI * 16) * 2.8 : 0
  const pullArrowA = ease(.14, .20, p)
  const leftBlockedA = ease(.19, .24, p)

  const ld = drawDoorFrame(ctx, b, 174, 68, 0)
  // Left door leaf (stays closed, rattles slightly when pulled)
  const ldx = ld.x + rattle
  box(ldx, ld.y, ld.w, ld.h, 3, grad(ldx, ld.y, ldx + ld.w, ld.y, '#f8f0dc', '#ebdcb9'), ink, 2.8)
  // Decorative recessed door panels
  box(ldx + 18, ld.y + 20, ld.w - 36, 86, 4, '#f2e6cb', '#c9b896', 2)
  box(ldx + 18, ld.y + 124, ld.w - 36, 112, 4, '#f2e6cb', '#c9b896', 2)

  // Big protruding U-shaped brass PULL HANDLE (strongly signals pulling!)
  const hx = ldx + ld.w - 26
  const hy = ld.y + 114
  // Handle shadow on door
  box(hx + 6, hy + 4, 14, 64, 6, '#8c765844')
  // Mounting posts
  box(hx - 2, hy + 4, 16, 10, 3, '#c78c24', ink, 2)
  box(hx - 2, hy + 48, 16, 10, 3, '#c78c24', ink, 2)
  // Thick vertical grab bar
  box(hx + 4, hy, 12, 62, 6, gold, ink, 2.6)

  // Hand gripping and tugging the pull handle (drawn beneath the pull-arrow cue so arrow stays 100% legible)
  const leftHandA = ease(.05, .11, p) * (1 - pullRelease)
  const tugDx = p > .18 && p < .36 ? Math.sin(pullEffort * Math.PI * 3) * 5 + 4 : 0
  drawPullHand(
    ctx, b,
    hx + 22 + (1 - pullApproach) * 46 + tugDx,
    hy + 22 + (1 - pullApproach) * 34,
    leftHandA
  )

  // Persistent outward-pull arrow + stop-wall rebound cue (clearly visible at p=0.25 AND p=0.78!)
  if (pullArrowA > 0.01) {
    ctx.save()
    ctx.globalAlpha = pullArrowA
    const ax0 = ld.x + ld.w - 4
    const ay = hy - 14
    // Bold red outward-pull arrow emerging from the brass handle area toward the right
    paint(`M${ax0} ${ay}H${ax0 + 44}M${ax0 + 34} ${ay - 9}L${ax0 + 45} ${ay}L${ax0 + 34} ${ay + 9}`, null, red, 4)

    // Rigid door-stop blocker bar + rebound impact ripples where the pull hits a dead stop
    if (leftBlockedA > 0.01) {
      ctx.globalAlpha = leftBlockedA
      // Thick vertical stop bar right in front of the arrow tip
      paint(`M${ax0 + 52} ${ay - 17}V${ay + 17}`, null, ink, 4.2)
      // Rebound / bump shock arcs radiating from the blocked stop
      paint(`M${ax0 + 59} ${ay - 11}Q${ax0 + 66} ${ay} ${ax0 + 59} ${ay + 11}`, null, red, 2.8)
      paint(`M${ax0 + 66} ${ay - 16}Q${ax0 + 75} ${ay} ${ax0 + 66} ${ay + 16}`, null, red, 2.2)

      // Red X badge on floor below left door
      oval(174, 360, 17, 17, '#fdf2ee', red, 2.8)
      paint('M166 352L182 368M182 352L166 368', null, red, 3.2)
    }
    ctx.restore()
  }

  // --- RIGHT DOOR: GOOD AFFORDANCE (Flat metal push plate -> effortless push open!) ---
  const pushApproach = ease(.46, .54, p)
  const openU = ease(.54, .72, p)
  const rightDoneA = ease(.68, .76, p)

  const rd = drawDoorFrame(ctx, b, 464, 68, openU)

  // Perspective inward-swinging door leaf (hinged on the LEFT edge rd.x)
  const leafW = rd.w * (1 - openU * 0.68)
  const foreshortenY = openU * 18
  const rEdgeX = rd.x + leafW
  const doorPoly = `M${rd.x} ${rd.y}L${rEdgeX} ${rd.y + foreshortenY}L${rEdgeX} ${rd.y + rd.h - foreshortenY * 0.7}L${rd.x} ${rd.y + rd.h}Z`
  paint(doorPoly, grad(rd.x, rd.y, rEdgeX, rd.y, '#f8f0dc', '#dfcea8'), ink, 2.8)

  // Flat brushed-metal PUSH PLATE (flush with door, impossible to grip, invites palm!)
  const plateX = rd.x + leafW * 0.64
  const plateW = Math.max(10, 32 * (1 - openU * 0.68))
  const plateY = rd.y + 106 + foreshortenY * 0.35
  const plateH = 74 - foreshortenY * 0.3
  const platePoly = `M${plateX} ${plateY}L${plateX + plateW} ${plateY + foreshortenY * 0.2}L${plateX + plateW} ${plateY + plateH - foreshortenY * 0.15}L${plateX} ${plateY + plateH}Z`
  paint(platePoly, grad(plateX, plateY, plateX + plateW, plateY + plateH, '#dce7e4', '#9cb4af'), ink, 2.2)

  // Subtle corner rivets on the flat push plate (when facing front)
  if (openU < 0.7) {
    ctx.save()
    ctx.globalAlpha = 1 - openU
    oval(plateX + 6, plateY + 8, 2, 2, ink)
    oval(plateX + plateW - 6, plateY + 8, 2, 2, ink)
    oval(plateX + 6, plateY + plateH - 8, 2, 2, ink)
    oval(plateX + plateW - 6, plateY + plateH - 8, 2, 2, ink)
    ctx.restore()
  }

  // Bold curved teal inward-push arc inside doorway as it opens (remains crisp at p=0.78)
  if (openU > 0.12) {
    ctx.save()
    ctx.globalAlpha = ease(.56, .68, p)
    paint(`M${rd.x + rd.w - 10} ${rd.y + 148}Q${rd.x + rd.w - 42} ${rd.y + 120} ${rEdgeX + 12} ${rd.y + 134}`, null, teal, 4)
    paint(`M${rEdgeX + 23} ${rd.y + 125}L${rEdgeX + 10} ${rd.y + 134}L${rEdgeX + 22} ${rd.y + 145}`, null, teal, 4)
    ctx.restore()
  }

  // Flat open palm pushing the metal plate smoothly inward, exiting cleanly by p=0.71 (zero ghost hand at p=0.78!)
  const rightHandA = ease(.46, .52, p) * (1 - ease(.64, .71, p))
  const palmX = plateX + plateW * 0.5 + (1 - pushApproach) * 52
  const palmY = plateY + plateH * 0.52 + (1 - pushApproach) * 32
  drawPushPalm(ctx, b, palmX, palmY, rightHandA, 1 - openU * 0.18)

  // Teal checkmark badge on floor below right door
  if (rightDoneA > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightDoneA
    oval(464, 360, 17, 17, '#eaf7f4', teal, 2.8)
    paint('M455 360L462 367L475 352', null, teal, 3.4)
    ctx.restore()
  }
}
