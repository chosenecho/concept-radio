import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧天空里只有几只零散的小鸟，各自朝不同方向随机飞散，看不出任何整体图案。右侧众多完全同样的小鸟按近邻对齐聚集，自然涌现出整齐流畅的 V 字大编队与宏观气流形态。'
export const beats = [[0, 0], [2, .28], [4, .58], [6, .78]]

// Draw a crisp, unmistakable silhouette bird (same shape on both left and right sides!)
function drawBird(ctx, b, x, y, angle, wingPhase, fillColor, scale = 1) {
  const { paint, at } = b
  const flap = Math.sin(wingPhase) * 4.2
  at(x, y, () => {
    // Sleek V-wing gull/goose silhouette facing +X
    paint(
      `M11 0L-6 ${-10 + flap}L-2 0L-6 ${10 - flap}Z`,
      fillColor,
      ink,
      1.8
    )
    // Tiny beak tip
    paint('M11 0L14 0', null, ink, 1.8)
  }, angle, scale)
}

// 5 isolated scattered birds on the left side (never align, always wander independently)
const leftBirds = [
  { bx: 68, by: 96, rx: 22, ry: 18, spd: 2.1, ph: 0.4, dir: 1 },
  { bx: 158, by: 122, rx: 26, ry: 20, spd: 1.8, ph: 2.3, dir: -1 },
  { bx: 94, by: 196, rx: 28, ry: 22, spd: 2.3, ph: 4.1, dir: 1 },
  { bx: 162, by: 256, rx: 20, ry: 24, spd: 1.9, ph: 1.5, dir: -1 },
  { bx: 78, by: 294, rx: 24, ry: 16, spd: 2.0, ph: 5.2, dir: 1 },
]

// 19 identical birds on the right side: start scattered, then align with neighbors into a crisp V-formation!
// V-formation target offsets relative to formation apex (vx, vy)
const rightSpecs = []
// Apex leader (index 0) + 9 pairs along upper and lower V-wings = 19 birds
rightSpecs.push({
  // Scattered start position & random-looking deterministic heading
  sx: 468, sy: 184, sang: -0.9,
  // Target V-formation slot
  ox: 0, oy: 0, arm: 0, rank: 0,
})
for (let k = 1; k <= 9; k++) {
  const spreadX = -k * 22
  const spreadY = k * 14.5
  // Upper wing bird
  const seedA = k * 2.39996
  rightSpecs.push({
    sx: 274 + ((k * 73) % 290),
    sy: 66 + ((k * 47) % 240),
    sang: Math.sin(seedA) * Math.PI,
    ox: spreadX,
    oy: -spreadY,
    arm: -1,
    rank: k,
  })
  // Lower wing bird
  const seedB = k * 3.71234 + 1.1
  rightSpecs.push({
    sx: 284 + ((k * 97 + 41) % 280),
    sy: 76 + ((k * 61 + 29) % 230),
    sang: Math.cos(seedB) * Math.PI,
    ox: spreadX,
    oy: spreadY,
    arm: 1,
    rank: k,
  })
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI
  return a + diff * t
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, grad, paint } = b

  // Warm paper sky backdrop
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  // Gentle distant horizon hills so sky feels grounded
  paint('M0 352V304Q120 278 240 308T480 294T640 310V352Z', '#d6e3da')
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Soft vertical dashed divider separating Left (isolated individuals) vs Right (emergent flock)
  ctx.save()
  ctx.setLineDash([7, 6])
  paint('M224 26V334', null, '#a9b5ae', 2.2)
  ctx.setLineDash([])
  ctx.restore()

  // --- LEFT SIDE: 5 Scattered Independent Birds (Zero Alignment) ---
  leftBirds.forEach((lb, idx) => {
    const theta = p * Math.PI * 2 * lb.spd * 0.45 * lb.dir + lb.ph
    const x = lb.bx + Math.cos(theta) * lb.rx
    const y = lb.by + Math.sin(theta) * lb.ry
    const vx = -Math.sin(theta) * lb.rx * lb.dir
    const vy = Math.cos(theta) * lb.ry * lb.dir
    const ang = Math.atan2(vy, vx)
    drawBird(ctx, b, x, y, ang, p * 14 + idx * 1.3, '#6e8c87', 0.95)
  })

  // --- RIGHT SIDE: 19 Identical Birds -> Local Neighbor Alignment -> Emergent V-Formation ---
  // Global alignment factor: starts scattering (0..0.22), aligns smoothly (0.22..0.60), glides in crisp V (0.60..1.0)
  const alignGlobal = ease(.20, .62, p)
  const glideU = ease(.55, 1.0, p)

  // Formation apex glides gently forward and undulates like a coherent wave
  const apexX = 532 + glideU * 42
  const apexY = 186 + Math.sin(p * Math.PI * 3.2) * 14

  // Compute every right-side bird's current deterministic position & heading
  const rPositions = rightSpecs.map((sp, idx) => {
    // Slightly staggered per-rank alignment so waves of local consensus ripple through the flock
    const localT = ease(.18 + sp.rank * 0.018, .54 + sp.rank * 0.018, p)

    // Unaligned wandering position
    const wanderX = sp.sx + Math.cos(p * 4.5 + idx * 1.7) * 18
    const wanderY = sp.sy + Math.sin(p * 4.2 + idx * 2.1) * 16
    const wanderAng = sp.sang + Math.sin(p * 3.5 + idx) * 0.65

    // Target V-formation slot with subtle traveling wave ripple along the wings
    const wingWave = Math.sin(p * 9 - sp.rank * 0.55) * 4.5
    const tx = apexX + sp.ox
    const ty = apexY + sp.oy + wingWave
    const targetAng = Math.cos(p * 9 - sp.rank * 0.55) * 0.07

    const x = wanderX + (tx - wanderX) * localT
    const y = wanderY + (ty - wanderY) * localT
    const ang = lerpAngle(wanderAng, targetAng, localT)
    return { x, y, ang, localT, arm: sp.arm, rank: sp.rank }
  })

  // 1. Emergent Macro V-Wave Flow Ribbon (appears once flock organizes, unmistakable at p=0.78!)
  const ribbonA = ease(.48, .66, p)
  if (ribbonA > 0.01) {
    ctx.save()
    ctx.globalAlpha = ribbonA * 0.42
    // Soft translucent V-wake highlighting the emergent macro shape
    const topTail = rPositions[17] // rank 9 upper
    const botTail = rPositions[18] // rank 9 lower
    const apex = rPositions[0]
    paint(
      `M${topTail.x - 16} ${topTail.y}Q${(topTail.x + apex.x) * 0.5 + 10} ${(topTail.y + apex.y) * 0.5 - 6} ${apex.x + 20} ${apex.y}Q${(botTail.x + apex.x) * 0.5 + 10} ${(botTail.y + apex.y) * 0.5 + 6} ${botTail.x - 16} ${botTail.y}L${botTail.x + 12} ${botTail.y - 6}Q${(botTail.x + apex.x) * 0.5 + 8} ${(botTail.y + apex.y) * 0.5} ${apex.x - 10} ${apex.y}Q${(topTail.x + apex.x) * 0.5 + 8} ${(topTail.y + apex.y) * 0.5} ${topTail.x + 12} ${topTail.y + 6}Z`,
      gold
    )
    ctx.restore()

    // Subtle crisp leading-edge airflow contour arcs ahead of V
    ctx.save()
    ctx.globalAlpha = ribbonA * 0.65
    ctx.strokeStyle = teal
    ctx.lineWidth = 2.4
    ctx.setLineDash([8, 6])
    paint(
      `M${topTail.x - 10} ${topTail.y - 12}L${apex.x + 22} ${apex.y}L${botTail.x - 10} ${botTail.y + 12}`,
      null,
      teal,
      2.4
    )
    ctx.setLineDash([])
    ctx.restore()
  }

  // 2. Local Neighbor Alignment Links (visible during alignment & formation, showing local-only rules!)
  const linkA = ease(.24, .40, p) * (1 - ease(.82, .96, p) * 0.35)
  if (linkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = linkA * 0.55
    ctx.strokeStyle = gold
    ctx.lineWidth = 1.8
    ctx.beginPath()
    for (let i = 0; i < rPositions.length; i++) {
      for (let j = i + 1; j < rPositions.length; j++) {
        const dx = rPositions[i].x - rPositions[j].x
        const dy = rPositions[i].y - rPositions[j].y
        if (dx * dx + dy * dy < 1550) {
          ctx.moveTo(rPositions[i].x, rPositions[i].y)
          ctx.lineTo(rPositions[j].x, rPositions[j].y)
        }
      }
    }
    ctx.stroke()
    ctx.restore()
  }

  // 3. Draw All 19 Right-Side Birds (same size & silhouette as left side!)
  rPositions.forEach((bp, idx) => {
    // Color transitions gently from muted slate-teal (scattered) to vivid teal/gold-accented (aligned)
    const fill = idx === 0 && alignGlobal > 0.45 ? red : (bp.localT > 0.5 ? teal : '#6e8c87')
    drawBird(ctx, b, bp.x, bp.y, bp.ang, p * 14 + idx * 0.45, fill, 0.95)
  })
}
