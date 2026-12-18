import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '三个海岛状态圆圈分别画着太阳、白云和雨滴，岛屿之间架着粗细迥异的单向弧形转移箭桥；一艘小帆船依次从晴岛经粗桥驶向云岛、再经粗桥驶向雨岛，每到一站旧航迹立即消散，仅当前岛屿出发的粗箭桥亮起，直观体现只看当下不记过去。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

// Three state islands in a spacious triangle
const ISLANDS = [
  { x: 162, y: 112, kind: 'sun' },   // 0: Sunny
  { x: 478, y: 112, kind: 'cloud' }, // 1: Cloudy
  { x: 320, y: 266, kind: 'rain' },  // 2: Rainy
]
const ISLAND_R = 46

// Quadratic Bezier point & tangent
function quadPt(p0, cp, p1, t) {
  const mt = 1 - t
  return {
    x: mt * mt * p0.x + 2 * mt * t * cp.x + t * t * p1.x,
    y: mt * mt * p0.y + 2 * mt * t * cp.y + t * t * p1.y,
    tx: 2 * mt * (cp.x - p0.x) + 2 * t * (p1.x - cp.x),
    ty: 2 * mt * (cp.y - p0.y) + 2 * t * (p1.y - cp.y),
  }
}

// Compute curved directed bridge endpoints clipped cleanly outside island rims
function bridgeGeom(fromIdx, toIdx, bowOffset) {
  const a = ISLANDS[fromIdx]
  const c = ISLANDS[toIdx]
  const dx = c.x - a.x
  const dy = c.y - a.y
  const len = Math.hypot(dx, dy)
  const ux = dx / len, uy = dy / len
  // Left-hand perpendicular
  const px = -uy, py = ux
  const mx = (a.x + c.x) * 0.5 + px * bowOffset
  const my = (a.y + c.y) * 0.5 + py * bowOffset

  // Start & end points stepped cleanly outside the active island halo (ISLAND_R + 10 = 56)
  const sdx = mx - a.x, sdy = my - a.y
  const sl = Math.hypot(sdx, sdy)
  const p0 = { x: a.x + (sdx / sl) * (ISLAND_R + 13), y: a.y + (sdy / sl) * (ISLAND_R + 13) }

  const edx = mx - c.x, edy = my - c.y
  const el = Math.hypot(edx, edy)
  const p1 = { x: c.x + (edx / el) * (ISLAND_R + 13), y: c.y + (edy / el) * (ISLAND_R + 13) }

  return { p0, cp: { x: mx, y: my }, p1 }
}

// 6 directed bridges: 3 thick high-probability clockwise routes, 3 thin low-probability counter routes
const BRIDGES = [
  { from: 0, to: 1, thick: true,  bow: -42 }, // Sun -> Cloud (thick)
  { from: 1, to: 0, thick: false, bow: -34 }, // Cloud -> Sun (thin)
  { from: 1, to: 2, thick: true,  bow: -46 }, // Cloud -> Rain (thick)
  { from: 2, to: 1, thick: false, bow: -36 }, // Rain -> Cloud (thin)
  { from: 2, to: 0, thick: true,  bow: -46 }, // Rain -> Sun (thick)
  { from: 0, to: 2, thick: false, bow: -36 }, // Sun -> Rain (thin)
]

function drawBridge(ctx, b, br, state) {
  // state: 'active' (current island's chosen thick bridge), 'option' (current island's thin alt), 'idle'
  const { paint } = b
  const { p0, cp, p1 } = bridgeGeom(br.from, br.to, br.bow)
  const w = br.thick ? 8 : 2.6
  const col = state === 'active' ? gold : state === 'option' ? '#8ca8a2' : '#9bb3ad'
  const alpha = state === 'active' ? 1 : state === 'option' ? 0.78 : 0.45

  // Truncate Bezier shaft at the arrowhead base so line ends never protrude past the tip
  const head = br.thick ? 15 : 9
  const endTan = quadPt(p0, cp, p1, 1)
  const endSpeed = Math.hypot(endTan.tx, endTan.ty) || 1
  const tCut = Math.max(0.75, 1 - (head * 0.72) / endSpeed)
  const cpCut = { x: p0.x + (cp.x - p0.x) * tCut, y: p0.y + (cp.y - p0.y) * tCut }
  const pEnd = quadPt(p0, cp, p1, tCut)
  const shaftD = `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)}Q${cpCut.x.toFixed(1)} ${cpCut.y.toFixed(1)} ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)}`

  // Arrowhead triangle: tip strictly at p1, base overlapping pEnd seamlessly
  const ang = Math.atan2(endTan.ty, endTan.tx)
  const halfSpread = br.thick ? 0.56 : 0.52
  const hx1 = p1.x - Math.cos(ang - halfSpread) * head
  const hy1 = p1.y - Math.sin(ang - halfSpread) * head
  const hx2 = p1.x - Math.cos(ang + halfSpread) * head
  const hy2 = p1.y - Math.sin(ang + halfSpread) * head
  const headD = `M${hx1.toFixed(1)} ${hy1.toFixed(1)}L${p1.x.toFixed(1)} ${p1.y.toFixed(1)}L${hx2.toFixed(1)} ${hy2.toFixed(1)}Z`

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'round'

  if (state === 'active') {
    // Pass 1: unified ink casing behind shaft and arrowhead
    paint(shaftD, null, ink, w + 3.6)
    paint(headD, ink, ink, 3.6)
  }
  // Pass 2: clean inner fill with zero round-cap bleed
  paint(shaftD, null, col, w)
  paint(headD, col, state === 'active' ? null : col, state === 'active' ? 0 : 1.2)
  ctx.restore()
}

function drawWeatherIcon(ctx, b, x, y, kind) {
  const { paint, oval } = b
  if (kind === 'sun') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      const x0 = x + Math.cos(a) * 16
      const y0 = y + Math.sin(a) * 16
      const x1 = x + Math.cos(a) * 23
      const y1 = y + Math.sin(a) * 23
      paint(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`, null, '#d98a1c', 3.2)
    }
    oval(x, y, 12.5, 12.5, gold, ink, 2.4)
  } else if (kind === 'cloud') {
    oval(x - 11, y + 4, 11, 9, '#d6e3e0', ink, 2.2)
    oval(x + 11, y + 5, 10, 8.5, '#d6e3e0', ink, 2.2)
    oval(x, y - 3, 14, 12, '#edf4f2', ink, 2.2)
    // Seamless interior cloud fill to hide internal strokes
    oval(x - 10, y + 4, 9.5, 7.5, '#edf4f2')
    oval(x + 10, y + 5, 8.5, 7, '#edf4f2')
    oval(x, y - 2, 12.5, 10.5, '#edf4f2')
  } else {
    // Rain cloud + 3 teal drops
    oval(x - 9, y - 5, 9, 7.5, '#c2d6d2', ink, 2)
    oval(x + 9, y - 4, 8.5, 7, '#c2d6d2', ink, 2)
    oval(x, y - 10, 11.5, 9.5, '#d8e6e3', ink, 2)
    oval(x - 8, y - 5, 7.8, 6.2, '#d8e6e3')
    oval(x + 8, y - 4, 7.2, 5.8, '#d8e6e3')
    oval(x, y - 9, 10, 8, '#d8e6e3')
    const drops = [-11, 0, 11]
    drops.forEach((dx, i) => {
      const dy = i === 1 ? 14 : 11
      paint(`M${x + dx} ${y + dy - 5}Q${x + dx + 4} ${y + dy + 2} ${x + dx} ${y + dy + 5}Q${x + dx - 4} ${y + dy + 2} ${x + dx} ${y + dy - 5}Z`, teal, ink, 1.6)
    })
  }
}

function drawIsland(ctx, b, isl, isCurrent) {
  const { oval } = b
  // Water ripple ring around active island
  if (isCurrent) {
    oval(isl.x, isl.y, ISLAND_R + 10, ISLAND_R + 10, '#efae3928', gold, 3)
  }
  // Island sandy drop shadow & paper disc
  oval(isl.x + 3, isl.y + 5, ISLAND_R, ISLAND_R, '#8c765833')
  oval(isl.x, isl.y, ISLAND_R, ISLAND_R, isCurrent ? '#fffdf2' : paper, isCurrent ? ink : '#496863', isCurrent ? 3.2 : 2.4)
  oval(isl.x, isl.y, ISLAND_R - 7, ISLAND_R - 7, isCurrent ? '#fbf2d6' : '#f4eedc')
  drawWeatherIcon(ctx, b, isl.x, isl.y, isl.kind)
}

function drawBoat(ctx, b, x, y, facingLeft) {
  const { paint, at } = b
  at(x, y, () => {
    const dir = facingLeft ? -1 : 1
    ctx.scale(dir, 1)
    // Hull
    paint('M-16 4H16L11 13H-11Z', red, ink, 2.2)
    // Mast & sail
    paint('M0 4V-16', null, ink, 2.4)
    paint('M0 -15L13 1H0Z', paper, ink, 2)
    paint('M-1 -12L-10 1H-1Z', gold, ink, 1.8)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Calm sea-tint warm paper backdrop + sandy shore strip
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#d4c3a4', 2)

  // Subtle decorative wave arcs on water
  paint('M56 226Q74 220 92 226M528 242Q546 236 564 242M284 48Q302 42 320 48', null, '#32877c28', 2.2)

  // Timeline (every moored/sailing position stays in open water clear of all island halos!):
  // p 0.00..0.08: moored in open water along Sun->Cloud thick bridge
  // p 0.08..0.32: boat sails Sun (0) -> Cloud (1)
  // p 0.32..0.38: moored in open water along Cloud->Rain thick bridge, old wake gone
  // p 0.38..0.60: boat sails Cloud (1) -> Rain (2)
  // p 0.60..1.00: moored/gliding in open water along Rain->Sun thick bridge (holds cleanly at p=0.78!)
  let currentIsland = 0
  let boatX = ISLANDS[0].x
  let boatY = ISLANDS[0].y - ISLAND_R - 28
  let facingLeft = false
  let wakeBridge = null
  let wakeT = 0

  if (p < 0.08) {
    currentIsland = 0
    const g0 = bridgeGeom(0, 1, -42)
    const pt = quadPt(g0.p0, g0.cp, g0.p1, 0.20)
    boatX = pt.x
    boatY = pt.y
    facingLeft = pt.tx < 0
  } else if (p < 0.32) {
    currentIsland = 0
    const u = 0.20 + 0.60 * ease(0.08, 0.32, p)
    const g0 = bridgeGeom(0, 1, -42)
    const pt = quadPt(g0.p0, g0.cp, g0.p1, u)
    boatX = pt.x
    boatY = pt.y
    facingLeft = pt.tx < 0
    wakeBridge = g0
    wakeT = u
  } else if (p < 0.38) {
    currentIsland = 1
    const g1 = bridgeGeom(1, 2, -46)
    const pt = quadPt(g1.p0, g1.cp, g1.p1, 0.24)
    boatX = pt.x
    boatY = pt.y
    facingLeft = pt.tx < 0
  } else if (p < 0.60) {
    currentIsland = 1
    const u = 0.24 + 0.52 * ease(0.38, 0.60, p)
    const g1 = bridgeGeom(1, 2, -46)
    const pt = quadPt(g1.p0, g1.cp, g1.p1, u)
    boatX = pt.x
    boatY = pt.y
    facingLeft = pt.tx < 0
    wakeBridge = g1
    wakeT = u
  } else {
    currentIsland = 2
    const g2 = bridgeGeom(2, 0, -46)
    const u = 0.28 + 0.10 * ease(0.60, 0.74, p)
    const pt = quadPt(g2.p0, g2.cp, g2.p1, u)
    boatX = pt.x
    boatY = pt.y
    facingLeft = pt.tx < 0
  }

  // Draw all 6 bridges (only bridges outgoing from currentIsland are active/option; past bridges fade!)
  BRIDGES.forEach((br) => {
    let state = 'idle'
    if (br.from === currentIsland) {
      state = br.thick ? 'active' : 'option'
    }
    drawBridge(ctx, b, br, state)
  })

  // Short fading wake trail behind boat ONLY on the current leg (forgets previous leg immediately)
  if (wakeBridge && wakeT > 0.05) {
    ctx.save()
    for (let k = 1; k <= 3; k++) {
      const wt = Math.max(0, wakeT - k * 0.08)
      const pt = quadPt(wakeBridge.p0, wakeBridge.cp, wakeBridge.p1, wt)
      ctx.globalAlpha = (1 - k * 0.28) * 0.7
      oval(pt.x, pt.y, 4.5 - k * 0.8, 4.5 - k * 0.8, paper, teal, 1.5)
    }
    ctx.restore()
  }

  // Draw the three weather islands
  ISLANDS.forEach((isl, idx) => {
    drawIsland(ctx, b, isl, idx === currentIsland)
  })

  // Draw the sailing boat on top
  drawBoat(ctx, b, boatX, boatY, facingLeft)

  // Bottom memoryless indicator strip: 3 stepping stones; visited past stones fade grey, ONLY current glows!
  const stepXs = [230, 320, 410]
  paint('M230 364H410', null, '#c9b896', 3)
  stepXs.forEach((sx, idx) => {
    const isNow = idx === currentIsland
    const isPast = idx < currentIsland
    if (isNow) {
      oval(sx, 364, 15, 15, '#efae3933', gold, 2.4)
      oval(sx, 364, 9, 9, gold, ink, 2.2)
    } else if (isPast) {
      // Faded hollow past stone = forgotten history
      ctx.save()
      ctx.setLineDash([3, 3])
      oval(sx, 364, 8, 8, '#e3d7be', '#9b8d72', 1.8)
      ctx.setLineDash([])
      ctx.restore()
    } else {
      oval(sx, 364, 7, 7, '#d9cbb2', '#8c7d63', 1.8)
    }
  })
}
