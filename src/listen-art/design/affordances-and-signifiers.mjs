import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '同一个抽屉，底边凹槽本来就容得下手指能拉开，这是可供性；贴上醒目的下拉箭头贴纸后，手立刻直接伸向凹槽顺畅拉开，这是意符。'
export const beats = [[0, 0], [2, .22], [4, .52], [6, .82]]

function drawDrawerCabinet(ctx, b, cx, cy, pull, hasSignifier, signifierAlpha) {
  const { paint, box, oval, grad } = b
  const w = 186, h = 166
  const x = cx - w / 2, y = cy - h / 2

  // Ground shadow
  oval(cx, y + h + 10, 102, 11, '#8c765833')

  // Outer cabinet frame
  box(x, y, w, h, 14, '#e6d8be', ink, 3)
  box(x + 12, y + 14, w - 24, h - 28, 8, '#3b5753', ink, 2)

  // Drawer interior (visible as drawer slides down/out toward viewer)
  const slide = pull * 42
  if (slide > 1) {
    box(x + 20, y + 22, w - 40, 26 + slide, 4, '#d9c8aa', ink, 2)
    // Simple folded items inside drawer so pulling open is unmistakably rewarding
    box(x + 30, y + 28, 56, 16 + slide * 0.4, 3, teal, ink, 1.8)
    box(x + 96, y + 28, 60, 16 + slide * 0.4, 3, gold, ink, 1.8)
  }

  // Drawer front panel sliding downward
  const fy = y + 20 + slide
  const fh = 104
  // Subtle underside shadow revealing the recessed finger groove along the bottom edge
  box(x + 16, fy + fh - 2, w - 32, 16, 4, '#243c39')
  // Finger groove cutout highlight (the affordance — always present on BOTH drawers!)
  box(cx - 38, fy + fh + 2, 76, 9, 4, '#56807a', ink, 1.6)

  // Front face
  box(x + 14, fy, w - 28, fh, 8, grad(x, fy, x, fy + fh, '#fffdf5', '#f3e7cf'), ink, 2.8)
  // Top lip highlight
  box(x + 22, fy + 6, w - 44, 5, 2.5, '#ffffffaa')

  // Signifier: bright sticky note with bold downward arrow pointing straight at the bottom groove!
  if (hasSignifier && signifierAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = signifierAlpha
    const ny = fy + 20
    // Slight tilt for authentic sticky-note feel
    ctx.translate(cx, ny + 26)
    ctx.rotate(-0.04)
    box(-34, -24, 68, 50, 5, '#ffeb99', '#c9932c', 2)
    // Tape at top
    box(-14, -29, 28, 10, 2, '#f2c96b99')
    // Bold downward arrow pointing to bottom finger groove (zero text!)
    paint('M0 -11V14M-11 4L0 15L11 4', null, red, 4.5)
    ctx.restore()
  }
}

function drawHand(ctx, b, tipX, tipY, alpha, curl = 0) {
  if (alpha <= 0.01) return
  const { paint, box } = b
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(tipX, tipY)
  // Sleeve
  paint('M-15 58L22 58L28 118L-20 118Z', '#3b6461', ink, 2.6)
  // Palm & index finger
  paint(
    `M-10 26L-10 ${6 + curl * 6}Q-10 ${-4 + curl * 6} 0 ${-4 + curl * 6}Q10 ${-4 + curl * 6} 10 ${6 + curl * 6}L10 24Q21 22 23 32Q29 35 28 46Q26 56 20 60L-12 60Q-23 50 -22 38Q-20 27 -10 26Z`,
    '#f4c7a3', ink, 2.6
  )
  box(-5, -1 + curl * 6, 10, 8, 3, '#fae1cc', '#c99774', 1.2)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, grad, paint } = b

  // Backdrop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Left cabinet: same bottom groove (affordance), NO signifier.
  // Hand hesitates/taps flat front (0.12..0.28), searches down to groove, then pulls open (0.30..0.44).
  const leftSearch = ease(.08, .20, p)
  const leftTap = Math.sin(ease(.18, .28, p) * Math.PI)
  const leftFindGroove = ease(.28, .36, p)
  const leftPull = ease(.36, .48, p)

  // Right cabinet: identical cabinet + sticky-note signifier appears (0.50..0.58),
  // hand goes straight to groove without hesitation and pulls open cleanly (0.60..0.82).
  const sigAlpha = ease(.50, .58, p)
  const rightApproach = ease(.58, .66, p)
  const rightPull = ease(.68, .82, p)

  drawDrawerCabinet(ctx, b, 178, 178, leftPull, false, 0)
  drawDrawerCabinet(ctx, b, 462, 178, rightPull, true, sigAlpha)

  // Subtle "?" hesitation ripples on flat front of left drawer when hand taps wrong spot
  if (p > .19 && p < .30) {
    const u = ease(.19, .30, p)
    ctx.save()
    ctx.globalAlpha = (1 - u) * 0.85
    ctx.strokeStyle = red
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.arc(178, 166, 10 + u * 20, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  // Single hand moves from Left to Right
  let hx = 80, hy = 350, hAlpha = 0, curl = 0
  if (p >= .06 && p < .52) {
    hAlpha = ease(.06, .11, p) * (1 - ease(.48, .52, p))
    if (p < .28) {
      hx = 100 + leftSearch * 78 + leftTap * 6
      hy = 310 - leftSearch * 144 + leftTap * 4
    } else {
      hx = 178
      hy = 166 + leftFindGroove * 58 + leftPull * 42
      curl = leftFindGroove * 0.7
    }
  } else if (p >= .56 && p <= .90) {
    hAlpha = ease(.56, .61, p) * (1 - ease(.84, .90, p))
    hx = 390 + rightApproach * 72
    hy = 310 - rightApproach * 86 + rightPull * 42
    curl = rightApproach * 0.7
  }
  drawHand(ctx, b, hx, hy, hAlpha, curl)

  // Subtle visual checkmarks below both drawers at end: both open identically, right was found directly!
  const endAlpha = ease(.84, .92, p)
  if (endAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = endAlpha
    // Left: curved detour arrow -> groove
    paint('M138 354Q158 338 178 354Q198 370 218 354', null, '#7e9692', 2.8)
    paint('M212 348L220 354L212 360', null, '#7e9692', 2.8)
    // Right: direct straight arrow -> groove
    paint('M422 354H500M492 347L501 354L492 361', null, teal, 3.2)
    ctx.restore()
  }
}
