import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '左侧平光下的圆球均匀平涂，像一张扁平圆纸片；右侧一束暖色斜射光打下后，亮部高光、明暗交界线、底部反光与地面长投影同时浮现，圆球立刻立体鼓起。'
export const beats = [[0, 0], [2, .22], [4, .50], [6, .78]]

function lerp(a, b, u) {
  return a + (b - a) * u
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  const lightU = ease(.20, .68, p)
  const lampU = ease(.14, .34, p)
  const sparkU = ease(.62, .76, p)

  // Split studio backdrop: Left stays bright flat ambient; Right deepens into dramatic chiaroscuro backdrop
  box(0, 0, 320, 312, 0, grad(0, 0, 0, 312, '#ddeae2', '#f2efe0'))
  box(320, 0, 320, 312, 0, grad(320, 0, 320, 312, '#ddeae2', '#f2efe0'))
  if (lightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = lightU * 0.68
    box(320, 0, 320, 312, 0, grad(320, 0, 640, 312, '#2d4b47', '#1a2f2c'))
    ctx.restore()
  }

  // Tabletop surface across both halves
  box(0, 312, 640, 88, 0, '#eadcc3')
  if (lightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = lightU * 0.32
    box(320, 312, 320, 88, 0, grad(320, 312, 640, 312, '#cbb792', '#8c7658'))
    ctx.restore()
  }
  paint('M0 312H640', null, '#d4c3a4', 2)
  // Subtle vertical studio divider line
  paint('M320 20V380', null, '#c7b89c', 2)

  // --- LEFT SIDE: FLAT DIFFUSE LIGHT (2D PAPER DISC) ---
  const lcx = 160, cy = 236, r = 74

  // Flat ambient bar overhead (signals even, directionless flat lighting)
  box(96, 44, 128, 10, 5, '#fffdf5', '#b9c7c2', 2)
  for (let i = 0; i < 4; i++) {
    const rx = 114 + i * 30
    paint(`M${rx} 62V84`, null, '#b9c7c2', 2)
  }

  // Tiny flat hairline contact (no cast shadow)
  paint(`M${lcx - 28} ${cy + r}H${lcx + 28}`, null, '#a3917566', 2)

  // Completely flat uniform disc
  oval(lcx, cy, r, r, '#9fb6b0', ink, 3)

  // --- RIGHT SIDE: DIRECTIONAL CHIAROSCURO LIGHTING (3D VOLUME!) ---
  const rcx = 466

  // Diagonal warm golden light cone from upper-left spotlight
  if (lightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = lightU * 0.52
    paint(
      `M352 68L374 52L632 286L428 314Z`,
      grad(358, 60, 540, 290, '#ffe394aa', '#ffe39400')
    )
    ctx.restore()
  }

  // Long grounded cast shadow stretching to the right along the tabletop
  if (lightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = lightU
    const shW = lerp(18, 92, lightU)
    const shX = rcx + lerp(8, 54, lightU)
    // Soft outer penumbra
    oval(shX + 4, cy + r + 2, shW + 10, 17, '#192b2833')
    // Dark umbra core shadow
    oval(shX, cy + r + 1, shW, 12, '#182b28b8')
    ctx.restore()
  } else {
    paint(`M${rcx - 28} ${cy + r}H${rcx + 28}`, null, '#a3917566', 2)
  }

  // Base flat disc underneath (crossfades cleanly into 3D shaded sphere)
  oval(rcx, cy, r, r, '#9fb6b0')

  // 3D Sculpted Chiaroscuro Sphere overlay
  if (lightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = lightU

    // Primary radial gradient: bright warm highlight -> lit midtone -> deep terminator -> warm bounce rim
    const hx = rcx - 28, hy = cy - 28
    const sg = ctx.createRadialGradient(hx, hy, 5, rcx - 4, cy - 4, r * 1.18)
    sg.addColorStop(0.0, '#fffef2')
    sg.addColorStop(0.24, '#f5dea4')
    sg.addColorStop(0.54, '#7aa097')
    sg.addColorStop(0.76, '#23403c')
    sg.addColorStop(0.90, '#162b28')
    sg.addColorStop(1.0, '#5a7d75') // subtle reflected tabletop bounce light on bottom-right rim

    ctx.beginPath()
    ctx.arc(rcx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = sg
    ctx.fill()

    // Subtle crisp crescent highlight on upper-left lit face
    oval(rcx - 28, cy - 28, 16, 11, '#ffffff88')
    ctx.restore()
  }

  // Sphere outer outline (softens slightly on lit edge as 3D lighting takes over)
  oval(rcx, cy, r, r, null, ink, lerp(3, 2.2, lightU))

  // Studio spotlight lamp fixture at upper-left of right half
  if (lampU > 0.01) {
    ctx.save()
    ctx.globalAlpha = lampU
    ctx.translate(356, 56)
    ctx.rotate(0.72)
    // Lamp mounting rod
    paint('M0 -28V-8', null, ink, 3)
    // Lamp hood
    paint('M-16 -10H16L24 14H-24Z', ink, ink, 2.4)
    // Glowing warm bulb rim
    oval(0, 14, 20, 6, gold, ink, 1.8)
    ctx.restore()
  }

  // Subtle 4-point highlight sparkle once 3D form is fully established
  if (sparkU > 0.01) {
    ctx.save()
    ctx.globalAlpha = sparkU
    const sx = rcx - 32, sy = cy - 32
    const sr = 8 * sparkU
    paint(`M${sx} ${sy - sr}Q${sx} ${sy} ${sx + sr} ${sy}Q${sx} ${sy} ${sx} ${sy + sr}Q${sx} ${sy} ${sx - sr} ${sy}Q${sx} ${sy} ${sx} ${sy - sr}Z`, '#fffef5')
    ctx.restore()
  }

  // Bottom desk visual comparison icons: Left = flat paper circle; Right = shaded crescent moon/sphere
  const iconA = ease(.56, .72, p)
  if (iconA > 0.01) {
    ctx.save()
    ctx.globalAlpha = iconA
    // Left flat icon
    oval(160, 356, 14, 14, '#9fb6b0', ink, 2.2)
    // Right shaded icon (two-tone light/dark)
    oval(466, 356, 14, 14, '#23403c', ink, 2.2)
    ctx.save()
    ctx.beginPath()
    ctx.arc(466, 356, 13, Math.PI * 0.75, Math.PI * 1.75)
    ctx.fillStyle = '#f5dea4'
    ctx.fill()
    ctx.restore()
    oval(466, 356, 14, 14, null, ink, 2.2)
    ctx.restore()
  }
}
