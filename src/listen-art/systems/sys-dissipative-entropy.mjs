import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧封闭玻璃罩内原本整齐排列的方块逐渐散乱无序，体现孤立系统熵增；右侧敞开玻璃罩持续引入外部太阳能量流并向右侧排出废热，内部方块反而维持并自发排成规则有序的晶体结构。'
export const beats = [[0, 0], [2, .25], [4, .55], [6, .80]]

function drawBlock(ctx, b, x, y, size, angle, fill, stroke = ink) {
  b.at(x, y, () => {
    b.box(-size / 2, -size / 2, size, size, 4, fill, stroke, 2)
    b.box(-size / 2 + 4, -size / 2 + 4, size - 8, 4, 1.5, '#ffffff66')
  }, angle)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Center subtle divider
  paint('M316 112V326', null, '#cfc0a6', 1.8)

  // ================= LEFT: CLOSED GLASS DOME (ENTROPY INCREASE) =================
  const lx = 158
  const baseY = 322
  oval(lx, baseY + 6, 108, 11, '#8c765833')

  // Heavy airtight wooden/metal base
  box(lx - 102, baseY - 16, 204, 18, 6, '#5c5347', ink, 2.6)
  box(lx - 92, baseY - 22, 184, 8, 3, '#8c7e6c', ink, 2)

  // Glass bell jar interior backdrop
  paint(
    `M${lx - 88} ${baseY - 22}V188C${lx - 88} 122 ${lx + 88} 122 ${lx + 88} 188V${baseY - 22}Z`,
    '#f6f2e499', '#8aa39e', 2.4
  )

  // 9 blocks starting in a neat 3x3 grid and scattering deterministically into disorder
  // Strictly bounded inside the sealed bell jar walls (x in [lx-64, lx+64], y <= baseY-42)
  const chaos = ease(0.06, 0.74, p)
  const leftTargets = [
    { x: -52, y: 274, rot: -0.68 },
    { x: -16, y: 276, rot: 0.52 },
    { x: 24, y: 274, rot: -0.82 },
    { x: 54, y: 272, rot: 0.64 },
    { x: -38, y: 248, rot: 0.76 },
    { x: -2, y: 252, rot: -0.44 },
    { x: 36, y: 248, rot: 0.58 },
    { x: -22, y: 224, rot: -0.56 },
    { x: 18, y: 226, rot: 0.86 },
  ]
  const leftCols = [teal, gold, teal, '#6b8e88', teal, '#6b8e88', gold, teal, gold]
  const mutedCols = ['#7e8d89', '#b89f6b', '#7e8d89', '#8a918e', '#7e8d89', '#8a918e', '#b89f6b', '#7e8d89', '#b89f6b']

  for (let i = 0; i < 9; i++) {
    const col = i % 3
    const row = Math.floor(i / 3)
    const startX = lx + (col - 1) * 28
    const startY = 214 + (row - 1) * 28
    const tg = leftTargets[i]
    const targetX = lx + tg.x
    const targetY = tg.y
    // Smooth tumble & drift downward into scattered heap, clamped strictly inside bell jar
    const rawX = startX + (targetX - startX) * chaos + Math.sin(chaos * Math.PI * 2 + i * 1.4) * 3.5 * chaos * (1 - chaos)
    const rawY = startY + (targetY - startY) * chaos
    const cx = Math.max(lx - 64, Math.min(lx + 64, rawX))
    const cy = Math.min(baseY - 42, rawY)
    const ang = tg.rot * chaos * 1.45
    drawBlock(ctx, b, cx, cy, 22, ang, chaos > 0.48 ? mutedCols[i] : leftCols[i])
  }

  // Sealed bell jar glass rim + airtight top knob (emphasizing NO openings!)
  paint(
    `M${lx - 88} ${baseY - 22}V188C${lx - 88} 122 ${lx + 88} 122 ${lx + 88} 188V${baseY - 22}Z`,
    null, ink, 3
  )
  // Glass specular highlight
  paint(`M${lx - 72} 260V190C${lx - 72} 152 ${lx - 42} 138 ${lx - 28} 135`, null, '#ffffffaa', 4)
  // Top glass knob
  oval(lx, 118, 12, 10, '#d8e4df', ink, 2.6)
  // Heavy airtight seal band across base
  box(lx - 94, baseY - 24, 188, 7, 3, '#c4b396', ink, 1.8)

  // ================= RIGHT: OPEN CHAMBER (DISSIPATIVE STRUCTURE) =================
  const rx = 468
  oval(rx, baseY + 6, 108, 11, '#8c765833')

  // Open chamber base
  box(rx - 96, baseY - 16, 192, 18, 6, '#5c5347', ink, 2.6)

  // Radiant sun above left of the open chamber
  const sunX = 362, sunY = 58
  const sunPulse = 1 + Math.sin(p * Math.PI * 6) * 0.06
  oval(sunX, sunY, 22 * sunPulse, 22 * sunPulse, '#f7cf6a55')
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + p * 0.9
    const x1 = sunX + Math.cos(a) * 19
    const y1 = sunY + Math.sin(a) * 19
    const x2 = sunX + Math.cos(a) * 27
    const y2 = sunY + Math.sin(a) * 27
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, gold, 3)
  }
  oval(sunX, sunY, 15, 15, gold, ink, 2.4)

  // Open chamber walls: top-left intake gap + lower-right exhaust gap
  box(rx - 86, 134, 172, 172, 14, '#f6fbf999')
  // Left wall (solid lower half, open upper intake)
  paint(`M${rx - 86} ${baseY - 16}V210`, null, ink, 3)
  // Top roof (starts after intake gap)
  paint(`M${rx - 32} 134H${rx + 74}Q${rx + 86} 134 ${rx + 86} 146V214`, null, ink, 3)
  // Bottom-right wall stub below exhaust gap
  paint(`M${rx + 86} 282V${baseY - 16}`, null, ink, 3)

  // Intake funnel lip (teal/gold)
  paint(`M${rx - 96} 146L${rx - 76} 166`, null, gold, 3.2)
  paint(`M${rx - 96} 206L${rx - 76} 206`, null, gold, 3.2)
  // Exhaust vent lip (warm red)
  paint(`M${rx + 86} 220L${rx + 102} 214`, null, red, 2.8)
  paint(`M${rx + 86} 276L${rx + 102} 282`, null, red, 2.8)

  // Golden energy stream flowing from Sun -> Open Chamber intake
  paint(`M378 76Q394 128 ${rx - 52} 164`, null, '#efae3966', 10)
  for (let i = 0; i < 5; i++) {
    const u = (p * 2.2 + i / 5) % 1
    const t1 = 1 - u
    const ex = t1 * t1 * 374 + 2 * t1 * u * 392 + u * u * (rx - 44)
    const ey = t1 * t1 * 74 + 2 * t1 * u * 130 + u * u * 168
    oval(ex, ey, 5.2, 5.2, gold, ink, 1.5)
  }

  // Red waste-heat wisps flowing OUT of the right exhaust vent
  for (let i = 0; i < 4; i++) {
    const u = (p * 1.9 + i / 4) % 1
    const wx = rx + 88 + u * 64
    const wy = 248 + Math.sin(u * Math.PI * 2 + i) * 14 - u * 18
    ctx.save()
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9
    paint(
      `M${(wx - 8).toFixed(1)} ${(wy + 5).toFixed(1)}Q${wx.toFixed(1)} ${(wy - 6).toFixed(1)} ${(wx + 10).toFixed(1)} ${(wy + 2).toFixed(1)}`,
      null, red, 3
    )
    oval(wx + 10, wy + 2, 3.2, 3.2, red)
    ctx.restore()
  }

  // 9 blocks inside Right Open Chamber: start slightly messy -> lock into crisp diamond crystal lattice!
  const order = ease(0.08, 0.72, p)
  const rightLoose = [
    { x: -46, y: 42, rot: -0.55 },
    { x: 14, y: 50, rot: 0.45 },
    { x: 48, y: 38, rot: -0.4 },
    { x: -38, y: 12, rot: 0.62 },
    { x: 4, y: 18, rot: -0.35 },
    { x: 44, y: 8, rot: 0.5 },
    { x: -24, y: -28, rot: -0.48 },
    { x: 18, y: -22, rot: 0.38 },
    { x: -4, y: -48, rot: 0.3 },
  ]
  // Target crisp 3x3 rotated diamond crystal centered at (rx, 222)
  const step = 28
  const crystalPos = []
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      // 45-degree rotated lattice coordinates
      const tx = rx + (c - r) * step * 0.76
      const ty = 222 + (c + r) * step * 0.76
      crystalPos.push({ x: tx, y: ty })
    }
  }

  // Subtle crystal lattice bonds fade in as blocks organize
  const bondA = ease(0.42, 0.72, p)
  if (bondA > 0.02) {
    ctx.save()
    ctx.globalAlpha = bondA * 0.75
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c
        const a = crystalPos[idx]
        if (c < 2) {
          const n = crystalPos[idx + 1]
          paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${n.x.toFixed(1)} ${n.y.toFixed(1)}`, null, gold, 3)
        }
        if (r < 2) {
          const n = crystalPos[idx + 3]
          paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${n.x.toFixed(1)} ${n.y.toFixed(1)}`, null, gold, 3)
        }
      }
    }
    ctx.restore()
  }

  for (let i = 0; i < 9; i++) {
    const loose = rightLoose[i]
    const target = crystalPos[i]
    const cx = (rx + loose.x) + (target.x - (rx + loose.x)) * order
    const cy = (222 + loose.y) + (target.y - (222 + loose.y)) * order
    const ang = loose.rot * (1 - order) + (Math.PI / 4) * order
    const fill = i === 4 ? gold : (i % 2 === 0 ? teal : '#58a89d')
    drawBlock(ctx, b, cx, cy, 22, ang, fill)
  }
}
