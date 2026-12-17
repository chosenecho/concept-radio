import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '取景框内前景树叶、中景小花瓶与远景山峦起初同样锐利互相抢戏；随着下方光圈放大，前景与远景柔和虚化退后，中景陶瓷花瓶与红花轮廓锐利凸显并被对焦框锁定。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function lerp(a, b, u) {
  return a + (b - a) * u
}

function drawBlurredLeafCluster(ctx, b, cx, cy, flipX, flipY, blurU) {
  const { paint } = b
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(flipX * (1 + blurU * 0.18), flipY * (1 + blurU * 0.18))

  // Leaf shapes relative to anchor
  const leaves = [
    'M0 0Q32 -46 86 -36Q56 8 0 0Z',
    'M-6 12Q46 -12 94 20Q42 44 -6 12Z',
    'M8 -10Q12 -64 56 -88Q68 -36 8 -10Z',
  ]

  if (blurU > 0.05) {
    // Soft multi-pass translucent bokeh halo (simulates foreground lens defocus cleanly)
    const layers = [
      { s: 1 + blurU * 0.22, a: blurU * 0.14 },
      { s: 1 + blurU * 0.11, a: blurU * 0.22 },
    ]
    layers.forEach(({ s, a }) => {
      ctx.save()
      ctx.scale(s, s)
      ctx.globalAlpha = a
      leaves.forEach((d) => paint(d, '#6da08f'))
      ctx.restore()
    })
  }

  // Main leaf fill (fades slightly softer as it blurs)
  ctx.save()
  ctx.globalAlpha = lerp(0.95, 0.42, blurU)
  leaves.forEach((d) => paint(d, '#4a7d6d'))
  ctx.restore()

  // Crisp ink outline & veins (strong at blurU=0, vanish completely at blurU=1)
  if (blurU < 0.92) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, 1 - blurU * 1.25)
    leaves.forEach((d) => paint(d, null, ink, 2.6))
    paint('M4 -2Q38 -22 74 -30M2 12Q44 6 82 18M12 -14Q28 -48 50 -74', null, ink, 1.8)
    ctx.restore()
  }

  ctx.restore()
}

function drawApertureIcon(ctx, b, cx, cy, r, openU) {
  const { oval } = b
  oval(cx, cy, r, r, ink, ink, 2)
  // Inner opening radius grows as aperture opens (shallow depth of field)
  const innerR = lerp(r * 0.26, r * 0.72, openU)
  oval(cx, cy, innerR, innerR, paper)

  // 6 mechanical iris blade lines tangent to inner opening
  ctx.save()
  ctx.strokeStyle = '#6f9c95'
  ctx.lineWidth = 1.6
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + openU * 0.45
    const x1 = cx + Math.cos(a) * innerR
    const y1 = cy + Math.sin(a) * innerR
    const x2 = cx + Math.cos(a + 0.95) * (r - 2)
    const y2 = cy + Math.sin(a + 0.95) * (r - 2)
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Outer warm paper canvas
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))

  const fx = 42, fy = 24, fw = 556, fh = 304
  const focusU = ease(.24, .68, p)
  const lockU = ease(.56, .74, p)

  // Viewfinder drop shadow
  box(fx + 4, fy + 6, fw, fh, 16, '#8c765828')

  // Clipped scene inside the camera viewfinder
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(fx, fy, fw, fh, 16)
  ctx.clip()

  // Sky gradient
  box(fx, fy, fw, fh, 0, grad(fx, fy, fx, fy + 240, '#cfe3da', '#f7f1de'))

  // --- 1. FAR BACKGROUND: SUN, MOUNTAINS, DISTANT PINES ---
  // Sun softens into a large glowing golden bokeh disc
  const sunX = 468, sunY = 92
  if (focusU > 0.05) {
    ctx.save()
    ctx.globalAlpha = focusU * 0.25
    oval(sunX, sunY, lerp(22, 54, focusU), lerp(22, 54, focusU), '#f8d377')
    ctx.restore()
  }
  oval(sunX, sunY, lerp(20, 32, focusU), lerp(20, 32, focusU), '#f4c760', focusU < 0.8 ? ink : null, lerp(2.2, 0, focusU))

  // Far mountain ridge
  const mtnBack = `M${fx - 10} 236L146 116L252 178L374 96L492 172L${fx + fw + 10} 130L${fx + fw + 10} 250L${fx - 10} 250Z`
  const mtnFront = `M${fx - 10} 248L108 168L222 214L336 154L452 212L${fx + fw + 10} 166L${fx + fw + 10} 258L${fx - 10} 258Z`

  // Soft wash expansion when blurred
  if (focusU > 0.05) {
    ctx.save()
    ctx.globalAlpha = focusU * 0.35
    ctx.translate(0, -focusU * 5)
    paint(mtnBack, '#a8c2ba')
    paint(mtnFront, '#8eb0a6')
    ctx.restore()
  }

  ctx.save()
  ctx.globalAlpha = lerp(1, 0.52, focusU)
  paint(mtnBack, '#9bb6ae')
  paint(mtnFront, '#7fa398')
  ctx.restore()

  // Crisp background outlines & tiny ridge trees ONLY when everything is sharp (focusU near 0)
  if (focusU < 0.85) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, 1 - focusU * 1.35)
    paint(mtnBack, null, ink, 2.4)
    paint(mtnFront, null, ink, 2.4)
    // Distracting tiny sharp pine trees on ridge
    const pines = [[120, 162], [138, 172], [202, 198], [412, 184], [430, 194], [526, 174]]
    pines.forEach(([px, py]) => {
      paint(`M${px} ${py - 20}L${px + 9} ${py}L${px - 9} ${py}Z`, '#3c6e62', ink, 1.8)
    })
    ctx.restore()
  }

  // Dreamy soft background bokeh circles bloom as aperture opens
  if (focusU > 0.15) {
    const bokehA = ease(.28, .68, p)
    const discs = [
      [148, 118, 22, '#fff9de'],
      [226, 146, 16, '#f6d680'],
      [428, 134, 24, '#fff9de'],
      [512, 144, 18, '#f6d680'],
      [182, 184, 14, '#cde3dc'],
    ]
    ctx.save()
    discs.forEach(([bx, by, br, col]) => {
      ctx.globalAlpha = bokehA * 0.42
      oval(bx, by, br * (0.6 + bokehA * 0.55), br * (0.6 + bokehA * 0.55), col)
    })
    ctx.restore()
  }

  // Wooden windowsill / tabletop surface
  box(fx, 244, fw, 90, 0, grad(fx, 244, fx, 330, '#eadcc3', '#dcc8a6'))
  paint(`M${fx} 244H${fx + fw}`, null, '#c7b391', 2)

  // --- 2. MIDGROUND SUBJECT: CERAMIC VASE + RED FLOWER (RAZOR SHARP FOCAL PLANE!) ---
  const vcx = 320, vBaseY = 286
  const strokeW = lerp(2.2, 3.4, focusU)

  // Ground shadow under vase
  oval(vcx, vBaseY + 4, 44, 9, '#8c765848')

  // Stem & crisp leaves
  paint(`M${vcx} 198Q${vcx - 4} 162 ${vcx + 2} 126`, null, '#2e6b5e', strokeW + 0.8)
  paint(`M${vcx - 2} 174Q${vcx - 36} 162 ${vcx - 38} 138Q${vcx - 10} 144 ${vcx - 2} 174Z`, '#3c8575', ink, strokeW * 0.85)
  paint(`M${vcx} 164Q${vcx + 34} 152 ${vcx + 36} 128Q${vcx + 10} 136 ${vcx} 164Z`, '#4b9685', ink, strokeW * 0.85)

  // Vivid red tulip/blossom
  paint(
    `M${vcx} 136Q${vcx - 28} 128 ${vcx - 24} 96Q${vcx - 8} 106 ${vcx} 84Q${vcx + 10} 106 ${vcx + 24} 96Q${vcx + 28} 128 ${vcx} 136Z`,
    red, ink, strokeW
  )
  // Warm gold center petal highlight
  oval(vcx - 4, 112, 6, 9, '#f28a6b')

  // Ceramic vase body
  const vasePath = `M${vcx - 22} 196H${vcx + 22}L${vcx + 16} 214Q${vcx + 42} 236 ${vcx + 34} 274Q${vcx + 26} ${vBaseY} ${vcx} ${vBaseY}Q${vcx - 26} ${vBaseY} ${vcx - 34} 274Q${vcx - 42} 236 ${vcx - 16} 214Z`
  paint(vasePath, grad(vcx - 36, 200, vcx + 36, 286, '#50a69b', teal), ink, strokeW)
  // Vase rim & decorative warm band
  box(vcx - 24, 190, 48, 9, 4.5, '#68b8ae', ink, strokeW * 0.85)
  paint(`M${vcx - 32} 248Q${vcx} 256 ${vcx + 32} 248`, null, gold, 4.5)
  // Specular highlight on ceramic belly
  paint(`M${vcx - 18} 224Q${vcx - 22} 246 ${vcx - 14} 264`, null, '#ffffffaa', 4)

  // Camera focus-lock corner brackets around the midground vase
  if (lockU > 0.01) {
    const pad = lerp(24, 0, lockU)
    const lx = vcx - 64 - pad, rx = vcx + 64 + pad
    const ty = 74 - pad, by = 298 + pad
    const cl = 18
    ctx.save()
    ctx.globalAlpha = lockU
    paint(`M${lx} ${ty + cl}V${ty}H${lx + cl}`, null, gold, 3.4)
    paint(`M${rx - cl} ${ty}H${rx}V${ty + cl}`, null, gold, 3.4)
    paint(`M${lx} ${by - cl}V${by}H${lx + cl}`, null, gold, 3.4)
    paint(`M${rx - cl} ${by}H${rx}V${by - cl}`, null, gold, 3.4)
    ctx.restore()
  }

  // --- 3. FOREGROUND: HANGING LEAVES (SHARP & CLUTTERED -> SOFT FRAME BOKEH) ---
  drawBlurredLeafCluster(ctx, b, fx + 8, fy + 272, 1.15, 1.15, focusU)
  drawBlurredLeafCluster(ctx, b, fx + fw - 6, fy + 64, -1.1, -1.05, focusU)

  ctx.restore() // end viewfinder clip

  // Crisp outer viewfinder border
  box(fx, fy, fw, fh, 16, null, ink, 3)

  // --- BOTTOM APERTURE CONTROL BAR (explains WHY depth of field narrowed) ---
  const barY = 362
  // Small aperture icon (left = narrow pinhole, deep DoF)
  drawApertureIcon(ctx, b, 198, barY, 16, 0)
  // Wide aperture icon (right = wide open iris, shallow DoF)
  drawApertureIcon(ctx, b, 442, barY, 16, 1)

  // Slider track
  box(228, barY - 4, 184, 8, 4, '#d9cdb6', ink, 1.8)
  box(228, barY - 4, 184 * focusU, 8, 4, teal)
  // Active thumb with live iris opening
  const thumbX = 228 + 184 * focusU
  oval(thumbX, barY, 13, 13, paper, ink, 2.6)
  oval(thumbX, barY, lerp(3, 8, focusU), lerp(3, 8, focusU), gold, ink, 1.6)
}
