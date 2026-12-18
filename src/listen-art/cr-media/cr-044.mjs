import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '外围世界存在大量青色与金色异见信号，但中央封闭茧壳逐层合拢后将青金异见全部弹开；壳内四位红方同好反复互相传声反弹，使圆心人物头顶的红色立场光球越胀越大，底部对比显示外界多元与室内单一回声。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function drawDissentToken(b, x, y, isTeal) {
  const { box, paint } = b
  if (isTeal) {
    box(x - 10, y - 10, 20, 20, 4, teal, ink, 2)
    box(x - 4, y - 4, 8, 8, 2, paper)
  } else {
    paint(`M${x} ${y - 12}L${x + 12} ${y}L${x} ${y + 12}L${x - 12} ${y}Z`, gold, ink, 2)
    paint(`M${x} ${y - 5}L${x + 5} ${y}L${x} ${y + 5}L${x - 5} ${y}Z`, paper)
  }
}

function drawPeer(b, x, y, scale = 1) {
  const { oval, paint, at } = b
  at(x, y, () => {
    paint('M-13 18Q-12 2 0 1Q12 2 13 18Z', red, ink, 2.2)
    oval(0, -8, 9.5, 10, '#f4c79c', ink, 2)
    paint('M-9.5 -10Q0 -22 9.5 -10Q4 -15 0 -14Q-4 -15 -9.5 -10Z', ink)
  }, 0, scale)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop + desk strip
  box(0, 0, 640, 344, 0, grad(0, 0, 0, 344, '#ddeae2', '#f2efe0'))
  box(0, 344, 640, 56, 0, '#eadcc3')
  paint('M0 344H640', null, '#d2bf9f', 2)

  const cx = 320, cy = 180
  const shellR = 126

  const closeU = ease(0.10, 0.36, p)
  const echoU = ease(0.32, 0.72, p)
  const deflectU = ease(0.20, 0.64, p)

  // =========================================================================
  // CENTRAL ECHO CHAMBER / COCOON SHELL
  // =========================================================================
  // Chamber floor shadow
  oval(cx, cy + shellR + 12, 118, 9, '#8c76582a')

  // Chamber interior warm blush (gets slightly richer red tint as echoes amplify)
  oval(cx, cy, shellR, shellR, '#fff7ec')
  if (echoU > 0.02) {
    ctx.save()
    ctx.globalAlpha = echoU * 0.18
    oval(cx, cy, shellR - 4, shellR - 4, red)
    ctx.restore()
  }

  // Cocoon wall: starts dashed/open, seals into a thick double acoustic wall
  if (closeU < 0.95) {
    ctx.save()
    ctx.setLineDash([12, 10])
    oval(cx, cy, shellR, shellR, null, ink, 3.2)
    ctx.restore()
  }
  if (closeU > 0.02) {
    // 4 closing curved shell segments that lock together into a complete 360-degree cocoon
    const sweep = closeU * (Math.PI / 2)
    ctx.save()
    ctx.strokeStyle = ink
    ctx.lineWidth = 10
    for (let k = 0; k < 4; k++) {
      const a0 = k * (Math.PI / 2) + 0.12
      ctx.beginPath()
      ctx.arc(cx, cy, shellR, a0, a0 + sweep)
      ctx.stroke()
    }
    ctx.strokeStyle = '#d98a73'
    ctx.lineWidth = 5
    for (let k = 0; k < 4; k++) {
      const a0 = k * (Math.PI / 2) + 0.12
      ctx.beginPath()
      ctx.arc(cx, cy, shellR, a0, a0 + sweep)
      ctx.stroke()
    }
    ctx.restore()
  }

  // Inner concave acoustic reflector rings (solid at p=0.78)
  if (echoU > 0.05) {
    ctx.save()
    ctx.globalAlpha = echoU
    const ringR1 = 96
    const ringR2 = 66
    oval(cx, cy, ringR1, ringR1, null, '#e8a895', 2.4)
    oval(cx, cy, ringR2, ringR2, null, red, 2.8)
    ctx.restore()
  }

  // =========================================================================
  // OUTSIDE WORLD: DIVERSE TEAL & GOLD SIGNALS BOUNCING OFF THE COCOON
  // =========================================================================
  const outsiders = [
    // [startX, startY, hitX, hitY, bounceX, bounceY, isTeal]
    [66, 94, 186, 134, 104, 72, true],
    [76, 258, 188, 224, 102, 286, false],
    [574, 96, 454, 136, 536, 74, false],
    [564, 258, 452, 224, 538, 286, true],
    [122, 178, 178, 178, 128, 178, true],
    [518, 178, 462, 178, 512, 178, false],
  ]

  for (let i = 0; i < outsiders.length; i++) {
    const [sx, sy, hx, hy, bx, by, isTeal] = outsiders[i]
    const phase = ease(0.08 + (i % 3) * 0.06, 0.56 + (i % 3) * 0.06, p)
    let tx, ty
    if (phase < 0.45) {
      const u = phase / 0.45
      tx = sx + (hx - sx) * u
      ty = sy + (hy - sy) * u
    } else {
      const u = (phase - 0.45) / 0.55
      tx = hx + (bx - hx) * u
      ty = hy + (by - hy) * u
    }

    // Deflection trail showing the bounce off the shell wall
    if (deflectU > 0.15) {
      ctx.save()
      ctx.globalAlpha = Math.min(1, deflectU)
      ctx.strokeStyle = isTeal ? teal : gold
      ctx.lineWidth = 2.4
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(hx, hy)
      ctx.lineTo(tx, ty)
      ctx.stroke()
      ctx.setLineDash([])
      // Small bounce chevron at hit point
      oval(hx, hy, 5, 5, paper, isTeal ? teal : gold, 2)
      ctx.restore()
    }

    drawDissentToken(b, tx, ty, isTeal)
  }

  // =========================================================================
  // INSIDE CHAMBER: 4 LIKE-MINDED RED PEERS + AMPLIFYING RED ECHOES
  // =========================================================================
  const peerAngles = [-2.45, -0.69, 0.69, 2.45]
  const peerDist = 86
  for (let i = 0; i < peerAngles.length; i++) {
    const a = peerAngles[i]
    const px = cx + Math.cos(a) * peerDist
    const py = cy + Math.sin(a) * peerDist
    drawPeer(b, px, py, 0.85)

    // Red echo arcs bouncing from each peer straight back to the center person
    if (echoU > 0.1) {
      ctx.save()
      ctx.globalAlpha = echoU
      const mx = cx + Math.cos(a) * 52
      const my = cy + Math.sin(a) * 52
      paint(`M${px - Math.cos(a) * 16} ${py - Math.sin(a) * 16}L${mx} ${my}`, null, red, 3.2)
      oval(mx, my, 4.5, 4.5, red)
      ctx.restore()
    }
  }

  // Central person + Growing Red Conviction Orb directly above head
  drawPeer(b, cx, cy + 28, 1.15)

  // Growing conviction orb: starts modest (r=12) -> inflates huge & solid (r=32)
  const orbR = 12 + echoU * 20
  const orbY = cy - 22
  if (echoU > 0.25) {
    oval(cx, orbY, orbR + 7, orbR + 7, '#c04b2b28')
  }
  oval(cx, orbY, orbR, orbR, red, ink, 2.6)
  // Crisp inner highlight ring inside conviction orb
  oval(cx - orbR * 0.24, orbY - orbR * 0.24, orbR * 0.28, orbR * 0.28, '#f5a58c')

  // =========================================================================
  // BOTTOM DESK CONTRAST: OUTSIDE DIVERSE vs INSIDE ALL-RED ECHO
  // =========================================================================
  // Left badge: Outside world (Teal + Gold + Red mixed)
  box(54, 355, 192, 32, 10, paper, ink, 2.2)
  oval(88, 371, 8, 8, teal, ink, 1.6)
  oval(122, 371, 8, 8, gold, ink, 1.6)
  oval(156, 371, 8, 8, red, ink, 1.6)
  oval(190, 371, 8, 8, teal, ink, 1.6)
  oval(220, 371, 8, 8, gold, ink, 1.6)

  // Center arrow
  paint('M276 371H364', null, ink, 2.8)
  paint('M356 364L366 371L356 378', null, ink, 2.8)

  // Right badge: Inside echo chamber (Oversized all-Red unanimous cluster)
  box(394, 355, 192, 32, 10, '#fbe9e3', red, 2.4)
  for (let i = 0; i < 5; i++) {
    const r = i === 2 ? 10 : 7.5
    oval(426 + i * 32, 371, r, r, red, ink, 1.6)
  }
}
