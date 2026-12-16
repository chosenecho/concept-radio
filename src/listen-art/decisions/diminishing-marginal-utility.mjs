import { brushes, ease, ink, teal, gold, red, skin, paper } from './_shared.mjs'

export const alt = '登山客喝完两杯同样多的水，第一杯让爱心填满大半，第二杯只添了一小截。'
export const beats = [[0, 0], [3, .1], [4, .49], [5, .72], [6, .91]]

export function draw(ctx, p) {
  const { fill, box, line, oval, at, gradient, sparkle } = brushes(ctx)
  const { cos, sin, sqrt, hypot, PI } = Math
  box(gradient(0, 0, 0, 310, '#f7dda8', paper), 0, 0, 640, 400)
  oval('#ffcb60', 306, 65, 31)
  fill(paper, 'M280 76Q290 61 308 70C327 46 350 53 356 67Q376 62 388 76Z')
  fill('#acc7ae', 'M0 190L100 120L248 206L367 89L475 190L565 130L640 206V400H0Z')
  fill('#fff7da', 'M317 138L367 89L419 138L375 121L360 136L347 126Z')
  fill('#7ea992', 'M0 220L153 128L372 256L524 175L640 127V400H0Z')
  fill('#4f8978', 'M0 255Q239 183 407 278Q517 219 640 211V400H0Z')
  for (const [x, y] of [[15, 160], [57, 204], [552, 199], [605, 150], [650, 176]]) {
    at(x, y, 0, () => fill('#366959', 'M0 0L-24 60H-13L-37 104H-24L-47 149H47L24 104H37L13 60H24Z'))
  }

  const sips = [0, .44].map(start => {
    const s = p - start
    const lift = ease(s, .12, .21) - ease(s, .37, .46)
    const tilt = ease(s, .21, .31) - ease(s, .31, .37)
    return { lift, tilt, empty: ease(s, .24, .31) }
  })
  const index = p < .51 ? 0 : 1
  const { tilt } = sips[index]
  const relief = ease(p, .29, .39)
  const joy = .73 * ease(p, .25, .36) + .27 * ease(p, .69, .8)
  // Keep the heart fixed; the second drink only fills the remaining cap.
  at(496, 105, 0, () => {
    const heart = new Path2D('M0 79C-20 66 -91 18 -91 -25C-91 -76 -33 -92 0 -52C33 -92 91 -76 91 -25C91 18 20 66 0 79')
    line('#476e60', 17, heart)
    fill('#ffecd2', heart)
    ctx.save()
    ctx.clip(heart)
    box(gradient(0, -80, 0, 79, '#fa6652', '#ce3222'), -95, 79 - 157 * joy, 190, 165)
    ctx.restore()
    line(paper, 10, heart)
    line('#ffffffb8', 8, 'M-67 -27Q-64 -48 -45 -49')
  })
  for (const [start, size] of [[.33, 24], [.77, 10]]) {
    const pulse = sin(PI * ease(p, start, start + .15))
    if (pulse > 0) {
      sparkle(598, 77, size * pulse)
      sparkle(416, 149, size * pulse * .65)
    }
  }

  // The mouth is the pivot for the glass rim throughout each swallow.
  const angle = -.18 * tilt + .09 * (1 - relief)
  const hx = 185 - 10 * relief - 9 * tilt
  const hy = 143 - 8 * relief - 6 * tilt
  const mx = hx + 57 * cos(angle) - 31 * sin(angle)
  const my = hy + 57 * sin(angle) + 31 * cos(angle)
  box(ink, 23, 178, 114, 228, 39)
  box('#bb4729', 15, 186, 102, 208, 31)
  box('#ec6f39', 16, 187, 97, 54, 21)
  box(ink, 39, 190, 15, 164, 5)
  box(gold, 34, 229, 25, 21, 4)
  fill(gold, 'M88 380Q83 210 144 211Q201 199 226 255L256 380Z')
  line('#de8854', 51, 'M158 224L' + (hx - 14) + ' ' + (hy + 35))
  fill(teal, 'M94 240Q145 258 211 205L200 243L222 289L164 266L128 274Z')
  line('#184942', 23, 'M100 213Q156 237 128 352')
  at(hx, hy, angle, () => {
    oval(ink, -14, -6, 73, 71)
    fill(skin, 'M-45 -48Q29 -88 58 -44L61 -3L73 9Q75 15 60 17Q61 63 25 63Q-32 65 -51 17Z')
    fill(ink, 'M-62 36Q-115 -46 -37 -75L22 -58Q16 -30 -18 -24Q-19 -8 -34 8L-50 7Z')
    oval(skin, -42, 16, 17, 19)
    line('#de8056', 4, 'M-49 14Q-42 7 -37 17')
    oval('#f38a60', 15, 22, 16, 9)
    line(ink, 5, 'M21 -19Q30 -26 42 -23')
    if (tilt > .08 || (relief && p < .5)) line(ink, 5, 'M22 2Q31 -8 41 2')
    else oval(ink, 35, 2, 6, 9)
    if (tilt || !relief) oval('#833f2b', 54, 31, 6, 7)
    else line('#943d2a', 5, 'M35 32Q48 47 57 31')
    fill(red, 'M-85 -22Q-89 -98 -10 -98Q39 -97 59 -49Z')
    fill('#ec6c34', 'M-31 -95Q30 -115 59 -49L-22 -35Q-6 -74 -31 -95')
    line('#963b24', 12, 'M-82 -20L95 -51')
    line('#ed7544', 8, 'M-82 -25L95 -56')
    oval(red, -22, -97, 11, 6)
    if (relief < 1) {
      ctx.globalAlpha *= 1 - relief
      at(-21, -18 + 21 * ease(p, 0, .26), 0, () => {
        fill('#5ad2e4', 'M0 -12C-35 29 28 27 0 -12')
        line(paper, 3, 'M-4 4V9')
      })
    }
  })
  box('#e9b572', 0, 330, 640, 70)
  box('#facd8c', 0, 330, 640, 45)
  box('#b67a44', 0, 376, 640, 6)
  line('#c38c51', 2, 'M501 331L565 375M63 331L15 375')

  let wx, wy
  for (const i of [0, 1]) {
    const sip = sips[i]
    const a = -1.59 * sip.tilt
    // Lift the far glass over the empty one before bringing it to the lips.
    const across = i ? ease(sip.lift, .32, 1) : sip.lift
    const x = (1 - across) * (284 + 107 * i) + across * mx
    const y = (1 - sip.lift) * 257 + sip.lift * my - (i ? 64 : 20) * sin(PI * sip.lift)
    oval('#af793f88', 319 + 107 * i, 355, 45 - 14 * sip.lift, 8)
    at(x, y, a, () => {
      const glass = new Path2D('M0 0H70L65 92Q65 98 57 98H13Q5 98 5 92Z')
      fill('#f7fff991', glass)
      if (sip.empty < 1) {
        ctx.save()
        ctx.clip(glass)
        ctx.rotate(-a)
        // Horizontal surface reaches the lip before any water leaves the cup.
        const level = Math.max(0, 19 * cos(a) + 35 * sin(a))
        box(gradient(0, level, 0, 98, '#62daf0', '#159ec7'), -10, level, 150, 120)
        box('#c6fffe', -10, level, 150, 5)
        ctx.restore()
      }
      line(ink, 4, glass)
      line(paper, 5, 'M9 11L13 77M16 89H54')
      if (i === index) {
        wx = x + 26 * cos(a) - 60 * sin(a)
        wy = y + 26 * sin(a) + 60 * cos(a)
      }
    })
  }
  // Reach between the two cups with the fingers clear of the rims.
  const grip = ease(p, .46, .56)
  if (p > .46 && p < .56) {
    wx = 310 + 107 * grip
    wy = 317 - 81 * sin(PI * grip)
  }
  const dx = wx - 160, dy = wy - 264
  // The elbow comes towards the viewer for the closer grip.
  const arm = 105 + 30 * ease(wx, 324, 416)
  const h = sqrt(Math.max(0, arm ** 2 - (dx * dx + dy * dy) / 4)) / hypot(dx, dy)
  const ex = 160 + dx / 2 - h * dy, ey = 264 + dy / 2 + h * dx
  line(skin, 35, 'M' + ex + ' ' + ey + 'L' + wx + ' ' + wy)
  line('#e59628', 57, 'M160 264L' + ex + ' ' + ey)
  line(gold, 48, 'M159 257L' + ex + ' ' + (ey - 6))
  at(wx, wy, -1.59 * tilt, () => {
    oval(skin, -6, 0, 26, 23)
    for (let j = 0; j < 3; j++) {
      box('#d67e55', -4, -19 + 12 * j, 32, 14, 7)
      box(skin, -6, -20 + 12 * j, 32, 12, 6)
    }
    line(skin, 14, 'M-23 -4Q-26 -22 -16 -27')
  })
}
