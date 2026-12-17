import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧的小人起初三次冲向紧锁的大门，每次都被红色大锁挡回碰壁；随后锁自动弹开、门扇彻底敞开露出外面的青绿草地与阳光，小人却依然缩在原地低头抱膝，周身笼罩着一层无形的虚线牢笼，不再尝试迈步。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawPersonActive(ctx, b, x, y, lean = 0, push = 0, stride = 0, slump = 0) {
  const { paint, box, oval } = b
  ctx.save()
  ctx.translate(x, y)

  // Ground shadow
  oval(0, 4, 24, 6, '#203f3b26')

  // Legs (grounded on floor y = 0)
  const legSpread = stride * 12
  paint(`M-5 -26L${-7 - legSpread} -3`, null, ink, 5.5)
  paint(`M5 -26L${7 + legSpread} -3`, null, ink, 5.5)

  // Torso leaning forward when pushing or slumping slightly after hits
  ctx.save()
  ctx.translate(0, -26)
  ctx.rotate(lean * 0.28 + slump * 0.14)
  box(-13, -34, 26, 36, 11, teal, ink, 2.6)

  // Arms reaching forward to push door
  const armReach = push * 18
  paint(`M6 -24L${18 + armReach} ${-22 - push * 4}`, null, ink, 4.8)
  oval(20 + armReach, -22 - push * 4, 4.5, 4.5, '#f6d2ae', ink, 2)

  // Head
  ctx.translate(lean * 4 + slump * 3, -46 + slump * 4)
  oval(0, 0, 14, 14, '#f6d2ae', ink, 2.5)
  // Eyes looking right toward the door
  oval(5, -1 + slump * 2.5, 2.1, 2.5, ink)
  // Determined brow when pushing
  if (push > 0.2) {
    paint('M2 -7L9 -5', null, ink, 2)
  }
  ctx.restore()

  ctx.restore()
}

function drawPersonCurled(ctx, b, x, y, t) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(x, y)

  // Shadow
  oval(0, 4, 28, 7, '#203f3b28')

  // Curled torso + knees hugged tight
  paint('M-22 -2Q-26 -34 -2 -36Q18 -36 22 -14Q24 -2 12 -2Z', '#5d837d', ink, 2.6)
  // Knees
  paint('M6 -2Q18 -24 22 -14Q25 -2 14 -2Z', '#3b5c58', ink, 2.4)
  // Arms hugging knees
  paint('M-4 -24Q10 -22 14 -10', null, ink, 4.2)

  // Bowed head resting low toward knees
  const headY = -36 + t * 5
  const headX = 4 + t * 3
  oval(headX, headY, 13.5, 13.5, '#f6d2ae', ink, 2.5)
  // Downcast closed/droopy eye (looking at floor, ignoring open door)
  paint(`M${headX + 2} ${headY + 2}Q${headX + 5.5} ${headY + 5} ${headX + 9} ${headY + 2}`, null, ink, 2)

  ctx.restore()
}

function drawPadlock(ctx, b, x, y, unlockT, shake = 0) {
  const { paint, box, oval } = b
  ctx.save()
  ctx.translate(x + shake, y)

  // Shackle pops upward and rotates slightly when unlocked
  ctx.save()
  ctx.translate(0, -unlockT * 10)
  ctx.rotate(-unlockT * 0.45)
  paint('M-10 -2V-14A10 10 0 0 1 10 -14V-2', null, '#c9932c', 4.5)
  paint('M-10 -2V-14A10 10 0 0 1 10 -14V-2', null, ink, 1.6)
  ctx.restore()

  // Lock body
  box(-15, -4, 30, 26, 6, red, ink, 2.5)
  // Keyhole
  oval(0, 7, 3.6, 3.6, paper)
  paint('M0 9V16', null, paper, 2.8)

  ctx.restore()
}

function drawImpactBurst(ctx, b, x, y, u) {
  if (u <= 0.01 || u >= 0.99) return
  const { paint } = b
  ctx.save()
  ctx.globalAlpha = (1 - u) * 0.95
  ctx.translate(x, y)
  const r0 = 8 + u * 10
  const r1 = 20 + u * 26
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.65 + (i / 5) * Math.PI * 1.3
    const x1 = Math.cos(a) * r0, y1 = Math.sin(a) * r0
    const x2 = Math.cos(a) * r1, y2 = Math.sin(a) * r1
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, red, 3.2)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial room backdrop + floor
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#c9b695', 2.2)

  // Subtle wall seam on right side framing the exit
  const doorX = 418
  const doorY = 98
  const doorW = 136
  const doorH = 228
  box(doorX - 18, 0, 640 - (doorX - 18), 326, 0, '#e5dec9')
  paint(`M${doorX - 18} 0V326`, null, '#cfc2a7', 2)

  // --- Phase timing ---
  // Attempt 1: 0.04..0.17 (hit at 0.11)
  // Attempt 2: 0.19..0.32 (hit at 0.26)
  // Attempt 3: 0.34..0.46 (hit at 0.40)
  // Curl up & give up: 0.45..0.56
  // Unlock & door swings wide open: 0.50..0.68
  // Invisible shell & bright open contrast held clearly through 0.78..1.00
  const openT = ease(.54, .68, p)
  const unlockT = ease(.48, .56, p)
  const lockDropT = ease(.56, .66, p)
  const curlT = ease(.45, .56, p)
  const shellT = ease(.62, .75, p)

  // Sunlight carpet spilling across the floor once door opens
  if (openT > 0.02) {
    ctx.save()
    ctx.globalAlpha = openT * 0.42
    paint(
      `M${doorX} 326L${doorX + doorW} 326L${doorX + doorW - 60} 396L${doorX - 175 * openT} 396Z`,
      grad(doorX + 60, 326, doorX - 160, 396, '#ffe58f', '#ffe58f00')
    )
    // Soft sunbeams entering room
    paint(
      `M${doorX} ${doorY}L${doorX + doorW} ${doorY}L${doorX - 90 * openT} 326L${doorX - 175 * openT} 326Z`,
      grad(doorX + 40, doorY, doorX - 120, 326, '#fff5cc88', '#fff5cc00')
    )
    ctx.restore()
  }

  // --- Doorway Exterior (Bright sky, warm sun, green meadow visible inside frame) ---
  box(doorX - 10, doorY - 10, doorW + 20, doorH + 10, [14, 14, 0, 0], '#b99364', ink, 2.8)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(doorX, doorY, doorW, doorH, [8, 8, 0, 0])
  ctx.clip()

  // Outside sunlit sky
  box(doorX, doorY, doorW, doorH, 0, grad(doorX, doorY, doorX, doorY + doorH, '#b8e3da', '#fff8d6'))
  // Warm sun
  oval(doorX + 96, doorY + 48, 22, 22, gold)
  oval(doorX + 96, doorY + 48, 30, 30, '#efae3933')
  // Rolling green hills outside
  oval(doorX + 34, doorY + 216, 86, 56, '#7dc28c', ink, 2)
  oval(doorX + 112, doorY + 224, 82, 54, '#56a678', ink, 2)
  // Winding inviting path leading out
  paint(`M${doorX + 54} ${doorY + 228}Q${doorX + 68} ${doorY + 190} ${doorX + 86} ${doorY + 174}L${doorX + 100} ${doorY + 174}Q${doorX + 86} ${doorY + 194} ${doorX + 84} ${doorY + 228}Z`, '#f3e5c3')

  // Door leaf swinging open to the right (perspective foreshortening)
  const leafW = Math.max(14, doorW * (1 - openT * 0.86))
  const leafX = doorX + doorW - leafW
  const skewY = openT * 18
  paint(
    `M${leafX} ${doorY + skewY}L${doorX + doorW} ${doorY}L${doorX + doorW} ${doorY + doorH}L${leafX} ${doorY + doorH - skewY * 0.5}Z`,
    grad(leafX, doorY, doorX + doorW, doorY, '#c99763', '#a67545'),
    ink,
    2.6
  )
  // Door panel detail when mostly closed
  if (openT < 0.75) {
    ctx.save()
    ctx.globalAlpha = 1 - openT / 0.75
    box(leafX + 16, doorY + 22, Math.max(6, leafW - 32), 78, 5, '#b6834e', ink, 1.8)
    box(leafX + 16, doorY + 118, Math.max(6, leafW - 32), 84, 5, '#b6834e', ink, 1.8)
    // Door knob
    oval(leafX + 20, doorY + 116, 6, 6, gold, ink, 2)
    ctx.restore()
  }
  ctx.restore()

  // Re-stroke doorway frame cleanly
  paint(`M${doorX} ${doorY + doorH}V${doorY + 8}Q${doorX} ${doorY} ${doorX + 8} ${doorY}H${doorX + doorW - 8}Q${doorX + doorW} ${doorY} ${doorX + doorW} ${doorY + 8}V${doorY + doorH}`, null, ink, 2.8)

  // --- Attempt bounces & shockwaves ---
  const attempts = [
    { start: .04, hit: .11, end: .17, reach: 1.0, slump: 0.0 },
    { start: .19, hit: .26, end: .32, reach: 0.96, slump: 0.25 },
    { start: .34, hit: .40, end: .45, reach: 0.88, slump: 0.55 },
  ]

  // Past failed-attempt recoil marks on floor (monotonic accumulation, never reset!)
  attempts.forEach((att, idx) => {
    const markA = ease(att.hit, att.hit + 0.04, p)
    if (markA > 0.01) {
      ctx.save()
      ctx.globalAlpha = markA * (0.55 - idx * 0.08)
      const my = 342 + idx * 12
      paint(`M${doorX - 30} ${my}Q${286} ${my - 10} ${178} ${my}`, null, red, 2.2)
      paint(`M185 ${my - 5}L177 ${my}L185 ${my + 5}`, null, red, 2.2)
      ctx.restore()
    }
  })

  // Padlock: hangs on door while locked, shakes on impact, then unlocks and drops onto floor
  let lockShake = 0
  attempts.forEach(att => {
    if (p > att.hit && p < att.hit + 0.05) {
      const u = (p - att.hit) / 0.05
      lockShake = Math.sin(u * Math.PI * 3) * (1 - u) * 5
    }
  })

  // Smooth continuous drop from door (y=214) to floor (y=332) with gentle landing bounce (never clipped or jumping)
  const lx = doorX + 26 + lockDropT * 10
  const startY = doorY + 116
  const floorRestY = 332
  let ly
  if (lockDropT <= 0.78) {
    const u = lockDropT / 0.78
    ly = startY + (floorRestY - startY) * u * u
  } else {
    const v = (lockDropT - 0.78) / 0.22
    ly = floorRestY - Math.sin(v * Math.PI) * 10
  }
  ctx.save()
  ctx.translate(lx, ly)
  ctx.rotate(lockDropT * 0.65)
  ctx.globalAlpha = 1 - lockDropT * 0.15
  drawPadlock(ctx, b, 0, 0, unlockT, lockShake)
  ctx.restore()

  // Inviting open-path arrow on the floor once door is open
  if (openT > 0.4) {
    const arrowA = ease(.62, .74, p)
    ctx.save()
    ctx.globalAlpha = arrowA * 0.85
    paint('M302 352H396M386 343L398 352L386 361', null, teal, 3.6)
    ctx.restore()
  }

  // --- Person movement & posture ---
  const baseX = 166
  const floorY = 326
  if (curlT < 0.5) {
    let px = baseX
    let lean = 0
    let push = 0
    let stride = 0
    let slump = 0

    for (const att of attempts) {
      if (p >= att.start && p <= att.end) {
        if (p < att.hit) {
          const u = ease(att.start, att.hit, p)
          px = baseX + u * (doorX - 40 - baseX) * att.reach
          lean = Math.sin(u * Math.PI * 0.8)
          push = ease(att.hit - 0.03, att.hit, p)
          stride = Math.sin(u * Math.PI * 3) * 0.8
          slump = att.slump
        } else {
          const u = ease(att.hit, att.end, p)
          px = baseX + (1 - u) * (doorX - 40 - baseX) * att.reach
          lean = -Math.sin(u * Math.PI) * 0.7
          push = 0
          stride = -Math.sin(u * Math.PI) * 0.4
          slump = att.slump + u * 0.25
        }
      } else if (p > att.end) {
        slump = att.slump + 0.25
      }
    }

    drawPersonActive(ctx, b, px, floorY, lean, push, stride, slump)

    // Impact burst right at the door
    for (const att of attempts) {
      if (p >= att.hit && p <= att.hit + 0.07) {
        drawImpactBurst(ctx, b, doorX - 4, floorY - 52, (p - att.hit) / 0.07)
      }
    }
  } else {
    // Person curls up on the left floor and stays motionless even though door is wide open
    const settle = ease(.50, .62, p)
    drawPersonCurled(ctx, b, baseX - 10, floorY, settle)
  }

  // --- Invisible Helplessness Shell around the curled person (clear at p = 0.78) ---
  if (shellT > 0.01) {
    ctx.save()
    ctx.globalAlpha = shellT
    const sx = baseX - 10, sy = floorY - 28
    // Muted translucent dome
    ctx.fillStyle = '#738c8824'
    ctx.beginPath()
    ctx.arc(sx, floorY, 64, Math.PI, 0)
    ctx.closePath()
    ctx.fill()

    // Dashed self-imposed barrier arc
    ctx.strokeStyle = '#5c7571'
    ctx.lineWidth = 3
    ctx.setLineDash([8, 7])
    ctx.beginPath()
    ctx.arc(sx, floorY, 64, Math.PI, 0)
    ctx.stroke()
    ctx.setLineDash([])

    // Small gloomy cloud hovering above the curled person
    const cy = sy - 66
    oval(sx - 14, cy + 4, 15, 11, '#9fb1ad', ink, 2)
    oval(sx + 14, cy + 4, 14, 10, '#9fb1ad', ink, 2)
    oval(sx, cy - 2, 18, 13, '#b4c4c0', ink, 2)
    ctx.restore()
  }
}
