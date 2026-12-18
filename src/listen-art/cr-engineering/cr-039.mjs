import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '两台并排的台式主机：左侧内部零件焊死并用乱线缠绕，一个小模块故障迅速波及整机报废；右侧采用标准插槽模块化设计，故障被隔绝在单块插卡内，拔出坏卡换上新卡即立刻恢复正常。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawModuleCard(ctx, b, x, y, w, h, color, broken = false) {
  const { paint, box } = b
  // PCB card body
  box(x, y, w, h, 5, color, ink, 2.4)
  // Chip rectangles on card
  box(x + 7, y + 12, w - 14, 18, 2, '#284541', ink, 1.4)
  box(x + 7, y + 38, w - 14, 18, 2, '#284541', ink, 1.4)
  // Standardized gold connector pins at bottom
  for (let i = 0; i < 4; i++) {
    box(x + 6 + i * 8, y + h - 8, 5, 8, 1, gold, ink, 1.2)
  }
  // Fault crack if broken
  if (broken) {
    paint(`M${x + 6} ${y + 18}L${x + w * 0.52} ${y + 34}L${x + w * 0.36} ${y + 44}L${x + w - 6} ${y + 60}`, null, paper, 2.8)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall & workbench
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Phases
  const faultU = ease(.20, .30, p)      // One small part fails in BOTH machines
  const spreadU = ease(.30, .46, p)     // Left machine: fault spreads through tangled wires -> whole board dies
  const unplugU = ease(.42, .56, p)     // Right machine: faulty card slides UP and OUT to discard spot
  const insertU = ease(.56, .70, p)     // Right machine: fresh teal card slides DOWN into the same slot
  const doneU = ease(.68, .75, p)       // Final badges fully solid before p=0.78!

  // =========================================================================
  // LEFT MACHINE: TIGHTLY COUPLED / MONOLITHIC (x = 56..272, y = 96..304)
  // =========================================================================
  const lx = 56, ly = 96, mw = 216, mh = 208
  oval(lx + mw / 2, 336, 114, 9, '#8c76582a')

  // Chassis shell
  box(lx, ly, mw, mh, 14, '#d9cbb2', ink, 3)
  // Inner motherboard cavity (turns dark muted gray-red as fault spreads!)
  const leftDead = spreadU > 0.55
  box(lx + 14, ly + 26, mw - 28, mh - 40, 8, leftDead ? '#5a4440' : '#35524e', ink, 2.2)
  // Top chassis status LED
  oval(lx + mw - 24, ly + 13, 5.5, 5.5, leftDead ? red : (faultU > 0.3 ? gold : teal), ink, 1.8)

  // Tangled cross-wired dependencies between all 3 fused parts
  const wireCol = spreadU > 0.25 ? red : '#9db8b3'
  const wireW = spreadU > 0.25 ? 3.2 : 2.2
  paint(`M${lx + 62} ${ly + 98}C${lx + 96} ${ly + 66}, ${lx + 124} ${ly + 150}, ${lx + 156} ${ly + 110}`, null, wireCol, wireW)
  paint(`M${lx + 66} ${ly + 146}C${lx + 110} ${ly + 114}, ${lx + 116} ${ly + 178}, ${lx + 162} ${ly + 152}`, null, wireCol, wireW)
  paint(`M${lx + 108} ${ly + 82}C${lx + 130} ${ly + 118}, ${lx + 84} ${ly + 140}, ${lx + 154} ${ly + 90}`, null, wireCol, wireW)
  paint(`M${lx + 58} ${ly + 120}Q${lx + 108} ${ly + 190} ${lx + 164} ${ly + 134}`, null, wireCol, wireW)

  // Three fused non-removable blocks soldered straight onto the board
  const b1Col = spreadU > 0.45 ? '#b3553e' : '#57998f'
  const b2Col = faultU > 0.35 ? red : '#57998f'   // Center part fails first
  const b3Col = spreadU > 0.55 ? '#b3553e' : '#57998f'

  // Soldered rivets (cannot be unplugged)
  box(lx + 30, ly + 72, 46, 98, 6, b1Col, ink, 2.4)
  box(lx + 86, ly + 72, 46, 98, 6, b2Col, ink, 2.4)
  box(lx + 142, ly + 72, 46, 98, 6, b3Col, ink, 2.4)

  // Solder blobs fusing them permanently to the board
  for (const bx of [lx + 30, lx + 86, lx + 142]) {
    oval(bx + 6, ly + 78, 3, 3, '#c8b99e', ink, 1.2)
    oval(bx + 40, ly + 164, 3, 3, '#c8b99e', ink, 1.2)
  }

  // Crack on center failing block + cascading cracks on neighbors
  if (faultU > 0.3) {
    paint(`M${lx + 96} ${ly + 92}L${lx + 116} ${ly + 118}L${lx + 102} ${ly + 132}L${lx + 122} ${ly + 154}`, null, paper, 2.8)
  }
  if (spreadU > 0.55) {
    paint(`M${lx + 40} ${ly + 104}L${lx + 62} ${ly + 136}`, null, '#f5d4ca', 2.4)
    paint(`M${lx + 154} ${ly + 100}L${lx + 174} ${ly + 138}`, null, '#f5d4ca', 2.4)
  }

  // =========================================================================
  // RIGHT MACHINE: MODULAR & DECOUPLED (x = 344..560, y = 96..304)
  // =========================================================================
  const rx = 344, ry = 96
  oval(rx + mw / 2, 336, 114, 9, '#8c76582a')

  // Chassis shell
  box(rx, ry, mw, mh, 14, '#d9cbb2', ink, 3)
  // Clean organized motherboard cavity (ALWAYS stays healthy dark teal!)
  box(rx + 14, ry + 26, mw - 28, mh - 40, 8, '#35524e', ink, 2.2)
  // Top chassis status LED (stays healthy teal!)
  oval(rx + mw - 24, ry + 13, 5.5, 5.5, teal, ink, 1.8)

  // Clean horizontal bus rail at bottom of cavity connecting 3 standardized sockets
  box(rx + 26, ry + 176, mw - 52, 12, 4, '#243c39', ink, 1.8)
  paint(`M${rx + 36} ${ry + 182}H${rx + mw - 36}`, null, gold, 2.4)

  // 3 Standardized socket bases (clear mechanical interface!)
  const slotXs = [rx + 34, rx + 88, rx + 142]
  const slotY = ry + 166
  for (const sx of slotXs) {
    box(sx - 3, slotY, 46, 14, 3, '#e8dbc2', ink, 2)
    box(sx + 4, slotY + 3, 32, 6, 2, '#243c39')
  }

  // Slot 1 & Slot 3 healthy cards: NEVER affected by Slot 2's fault!
  drawModuleCard(ctx, b, slotXs[0], ry + 84, 40, 86, teal, false)
  drawModuleCard(ctx, b, slotXs[2], ry + 84, 40, 86, teal, false)

  // Slot 2: Faulty card lifts OUT and parks cleanly on the right workbench (x=578, y=240)
  // while a fresh healthy teal card slides DOWN into Slot 2!
  const cardW = 40, cardH = 86
  const slot2X = slotXs[1]
  const slot2Y = ry + 84

  if (unplugU < 0.01) {
    // Still seated in slot 2 (turns red when fault hits)
    drawModuleCard(ctx, b, slot2X, slot2Y, cardW, cardH, faultU > 0.35 ? red : teal, faultU > 0.35)
  } else {
    // Faulty red card moves along a clean two-part path: lift straight up out of slot, then rest on right bench
    const lift = ease(.42, .50, p)
    const park = ease(.50, .62, p)
    const fx = slot2X + park * (578 - slot2X)
    const fy = slot2Y - lift * 62 + park * (238 - (slot2Y - 62))
    drawModuleCard(ctx, b, fx, fy, cardW, cardH, red, true)
    // Subtle resting shadow under discarded faulty card once parked
    if (park > 0.8) {
      oval(598, 332, 22, 5, '#8c76582a')
    }
  }

  // Fresh replacement teal card sliding cleanly DOWN into Slot 2 (fully seated by p=0.70!)
  if (insertU > 0.01) {
    const ny = (slot2Y - 68) + insertU * 68
    ctx.save()
    ctx.globalAlpha = ease(.56, .61, p)
    drawModuleCard(ctx, b, slot2X, ny, cardW, cardH, '#41a89a', false)
    ctx.restore()
  }

  // Crisp swap arrow above Slot 2 showing clean modular replacement (solid by p=0.74)
  if (doneU > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneU
    // Downward teal plug-in arrow above slot 2
    paint(`M${slot2X + 20} 44V74M${slot2X + 12} 66L${slot2X + 20} 75L${slot2X + 28} 66`, null, teal, 3.4)
    // Curved thin arrow from slot 2 toward discarded red card on far right
    paint(`M${slot2X + 36} 56Q572 48 598 220`, null, '#c06b54', 2.4)
    paint('M591 213L598 223L605 212', null, '#c06b54', 2.4)

    // Floor verdict badges
    // Left: whole machine scrapped (Red X)
    oval(lx + mw / 2, 362, 16, 16, '#fdf2ee', red, 2.8)
    paint(`M${lx + mw / 2 - 8} 354L${lx + mw / 2 + 8} 370M${lx + mw / 2 + 8} 354L${lx + mw / 2 - 8} 370`, null, red, 3.2)

    // Right: machine restored & healthy (Teal checkmark)
    oval(rx + mw / 2, 362, 16, 16, '#eaf7f4', teal, 2.8)
    paint(`M${rx + mw / 2 - 8} 362L${rx + mw / 2 - 2} 368L${rx + mw / 2 + 9} 355`, null, teal, 3.2)
    ctx.restore()
  }
}
