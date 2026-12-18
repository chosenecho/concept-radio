import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '三座被实体高墙隔开、窗景各异的房间里住着素未谋面的陌生人；当顶部电台同步响起同一段金色公共旋律并点亮三台屏幕里相同的旗帜徽章后，三人同步起身共鸣，头顶跨越实体高墙连起一道完整的金色共同体拱桥。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawWindow(b, x, y, type) {
  const { box, paint, oval } = b
  box(x, y, 48, 38, 6, '#d9ece6', ink, 2)
  if (type === 0) {
    // Distant mountains
    paint(`M${x + 2} ${y + 36}L${x + 18} ${y + 14}L${x + 32} ${y + 36}Z`, '#7aa89e')
    paint(`M${x + 20} ${y + 36}L${x + 34} ${y + 18}L${x + 46} ${y + 36}Z`, '#5c8c82')
  } else if (type === 1) {
    // Urban skyline
    box(x + 6, y + 18, 10, 18, 1, '#7a9e97')
    box(x + 19, y + 10, 11, 26, 1, '#587f78')
    box(x + 33, y + 20, 9, 16, 1, '#7a9e97')
  } else {
    // Coastal horizon + sun
    oval(x + 34, y + 12, 5.5, 5.5, gold)
    box(x + 2, y + 24, 44, 12, 1, '#6ea59c')
    paint(`M${x + 6} ${y + 29}Q${x + 16} ${y + 26} ${x + 26} ${y + 29}Q${x + 36} ${y + 32} ${x + 42} ${y + 29}`, null, paper, 1.6)
  }
  // Window mullion
  paint(`M${x + 24} ${y}V${y + 38}M${x} ${y + 19}H${x + 48}`, null, ink, 1.4)
}

function drawSharedTV(ctx, b, x, y, signalU) {
  const { box, oval, paint } = b
  // TV stand + frame
  box(x + 16, y + 40, 26, 6, 2, '#9e7d57', ink, 1.8)
  box(x, y, 58, 40, 7, ink, ink, 2)
  box(x + 5, y + 5, 48, 30, 4, signalU > 0.15 ? '#fff6dc' : '#4a6460')

  if (signalU > 0.1) {
    ctx.save()
    ctx.globalAlpha = signalU
    // Identical public flag / emblem on all 3 screens
    paint(`M${x + 16} ${y + 30}V${y + 10}`, null, ink, 2)
    paint(`M${x + 16} ${y + 10}H${x + 42}L${x + 36} ${y + 17}L${x + 42} ${y + 24}H${x + 16}Z`, red, ink, 1.5)
    oval(x + 26, y + 17, 3.5, 3.5, gold)
    // Sound arcs coming from TV
    paint(`M${x + 61} ${y + 12}Q${x + 67} ${y + 20} ${x + 61} ${y + 28}`, null, gold, 2.2)
    paint(`M${x + 66} ${y + 8}Q${x + 74} ${y + 20} ${x + 66} ${y + 32}`, null, gold, 1.8)
    ctx.restore()
  }
}

function drawStranger(ctx, b, x, y, opts) {
  const { oval, paint } = b
  const { coat, syncU } = opts
  // Transitions from slumped/facing away (syncU=0) to standing tall & raising cheering arm (syncU=1)
  const standY = y - syncU * 14

  // Legs planted firmly on room floor (floor is at y + 48)
  paint(`M${x - 7} ${standY + 26}V${y + 48}M${x + 7} ${standY + 26}V${y + 48}`, null, ink, 5.5)

  // Torso
  paint(`M${x - 16} ${standY + 28}Q${x - 15} ${standY + 2} ${x} ${standY}Q${x + 15} ${standY + 2} ${x + 16} ${standY + 28}Z`, coat, ink, 2.4)

  // Right arm: resting down -> raised upward in shared salute/cheer
  const armEndX = x + 15 + syncU * 8
  const armEndY = standY + 24 - syncU * 36
  paint(`M${x + 13} ${standY + 8}Q${x + 22} ${standY + 12 - syncU * 16} ${armEndX} ${armEndY}`, null, ink, 4.6)
  paint(`M${x + 13} ${standY + 8}Q${x + 22} ${standY + 12 - syncU * 16} ${armEndX} ${armEndY}`, null, coat, 2.2)
  oval(armEndX, armEndY, 4.2, 4.2, '#f4c79c', ink, 1.6)

  // Left arm: resting -> hand over heart
  const lEndX = x - 14 + syncU * 11
  const lEndY = standY + 22 - syncU * 10
  paint(`M${x - 13} ${standY + 8}Q${x - 20} ${standY + 18} ${lEndX} ${lEndY}`, null, ink, 4.6)
  paint(`M${x - 13} ${standY + 8}Q${x - 20} ${standY + 18} ${lEndX} ${lEndY}`, null, coat, 2.2)

  // Head
  oval(x, standY - 12, 11.5, 12.5, '#f4c79c', ink, 2.2)
  paint(`M${x - 11.5} ${standY - 14}Q${x} ${standY - 29} ${x + 11.5} ${standY - 14}Q${x + 5} ${standY - 20} ${x} ${standY - 19}Q${x - 5} ${standY - 20} ${x - 11.5} ${standY - 14}Z`, ink)

  // Identical shared gold-red heart/belonging badge glowing on chest once synced
  if (syncU > 0.25) {
    const ba = ease(0.25, 0.8, syncU)
    ctx.save()
    ctx.globalAlpha = ba
    oval(x, standY + 13, 7, 7, gold, ink, 1.6)
    oval(x, standY + 13, 3.2, 3.2, red)
    ctx.restore()
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper sky + separated ground base
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d2bf9f', 2)

  const roomW = 176, roomH = 174, roomY = 162
  const roomXs = [26, 232, 438]
  const roomCenters = roomXs.map((rx) => rx + roomW / 2)

  const broadcastU = ease(0.10, 0.30, p)
  const syncU = ease(0.30, 0.58, p)
  const bridgeU = ease(0.46, 0.74, p)

  // =========================================================================
  // TOP SKY: SHARED BROADCAST EMBLEM + IMAGINED COMMUNITY GOLDEN ARCH
  // =========================================================================
  // Expanding melody waves from top-center broadcast emblem (x=320, y=54)
  if (broadcastU > 0.05) {
    ctx.save()
    const wavePulse = p < 0.74 ? (p * 2.4) % 1 : 0.55
    for (let i = 0; i < 3; i++) {
      const r = 34 + i * 24 + wavePulse * 10
      ctx.globalAlpha = broadcastU * (0.55 - i * 0.14)
      paint(`M${320 - r} ${58 + r * 0.18}A${r} ${r * 0.55} 0 0 0 ${320 + r} ${58 + r * 0.18}`, null, gold, 2.8)
    }
    ctx.restore()
  }

  // Unified golden arch connecting all 3 rooms ABOVE the solid physical walls (p = 0.46..0.74)
  if (bridgeU > 0.01) {
    ctx.save()
    ctx.globalAlpha = bridgeU
    // Main outer golden arch spanning left center (114) -> middle center (320) -> right center (526)
    paint(`M${roomCenters[0]} 156Q217 44 320 56Q423 44 ${roomCenters[2]} 156`, null, gold, 8)
    paint(`M${roomCenters[0]} 156Q217 44 320 56Q423 44 ${roomCenters[2]} 156`, null, ink, 2)
    // Center vertical beam linking middle room up into the shared hub
    paint(`M${roomCenters[1]} 156V78`, null, gold, 6.5)
    paint(`M${roomCenters[1]} 156V78`, null, ink, 1.8)

    // 3 rising resonance dots along the arch nodes
    for (let i = 0; i < 3; i++) {
      oval(roomCenters[i], 152, 7.5, 7.5, gold, ink, 2)
    }
    ctx.restore()
  }

  // Central shared public symbol medallion (top center, x=320, y=54)
  oval(320, 54, 28, 28, broadcastU > 0.2 ? gold : '#e4decb', ink, 2.8)
  oval(320, 54, 19, 19, paper, ink, 1.8)
  // Simple graphical musical eighth-note / flag emblem inside medallion (zero text)
  paint('M316 62V45L328 42V58', null, ink, 2.6)
  oval(313, 62, 4.5, 3.5, red, ink, 1.4)
  oval(325, 58, 4.5, 3.5, red, ink, 1.4)

  // =========================================================================
  // THREE SEPARATED ROOMS WITH THICK PHYSICAL WALLS BETWEEN THEM
  // =========================================================================
  const coats = [teal, '#b87642', '#4c7c6d']
  for (let i = 0; i < 3; i++) {
    const rx = roomXs[i]
    // Room shadow
    oval(rx + roomW / 2, roomY + roomH + 10, 82, 7, '#8c76582a')
    // Room shell
    box(rx, roomY, roomW, roomH, 12, paper, ink, 2.8)
    // Warm golden ambient glow inside room when shared broadcast arrives
    if (syncU > 0.05) {
      ctx.save()
      ctx.globalAlpha = syncU * 0.14
      box(rx + 3, roomY + 3, roomW - 6, roomH - 6, 10, gold)
      ctx.restore()
    }
    // Room floor line
    box(rx + 2, roomY + roomH - 22, roomW - 4, 20, 6, '#e6d5b8')
    paint(`M${rx + 2} ${roomY + roomH - 22}H${rx + roomW - 2}`, null, ink, 2)

    // Unique local scenery window (proves they live in different places!)
    drawWindow(b, rx + 16, roomY + 18, i)

    // Shared TV showing identical public symbol
    drawSharedTV(ctx, b, rx + 16, roomY + 100, broadcastU)

    // Stranger avatar inside room
    drawStranger(ctx, b, rx + 126, roomY + 106, {
      coat: coats[i],
      syncU,
    })
  }

  // Thick solid physical barrier walls between rooms (proves no face-to-face contact!)
  const wallXs = [210, 416]
  for (const wx of wallXs) {
    box(wx, roomY + 14, 14, roomH - 14, 3, '#a89a84', ink, 2.4)
    // Brick seams
    for (let k = 0; k < 5; k++) {
      paint(`M${wx + 2} ${roomY + 38 + k * 28}H${wx + 12}`, null, '#7e715e', 1.6)
    }
  }

  // =========================================================================
  // BOTTOM GROUND: 3 SEPARATE ISLAND FOOTPRINTS (Contrasts with unified top arch)
  // =========================================================================
  for (let i = 0; i < 3; i++) {
    const cx = roomCenters[i]
    box(cx - 56, 356, 112, 22, 11, '#f5efe0', ink, 2)
    oval(cx, 367, 6, 6, bridgeU > 0.5 ? gold : '#9aa8a3', ink, 1.5)
  }
  // Explicit small "gap" slash marks on ground between islands
  paint('M217 360V374M423 360V374', null, '#a89274', 2.4)
}
