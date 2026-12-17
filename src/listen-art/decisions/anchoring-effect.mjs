import { brushes, ease, ink, teal, gold, red, paper, skin } from './_shared.mjs'

export const alt = '同一个糖罐前，两人先看到一百和五百。看到五百的人，随后猜的糖堆更大。'
export const beats = [[0, 0], [2, .12], [3, .34], [4, .55], [5, .78]]

export function draw(ctx, p) {
  const { fill, line, box, oval, at, gradient, sparkle } = brushes(ctx)
  box(gradient(0, 0, 0, 315, '#f4d697', '#fff1cd'), 0, 0, 640, 400)
  fill('#fff6d350', 'M0 0H185L327 310H179Z M217 0H277L412 310H354Z')

  function candy(x, y, rotation, i, scale = 1) {
    at(x, y, rotation, () => {
      ctx.scale(scale, scale)
      const [color, shade] = [
        ['#f56c47', '#c03d27'], ['#68cbb7', '#227e78'], ['#ffc635', '#dd801e'],
      ][i]
      fill(shade, 'M-9 0L-23 -11L-26 -5L-24 1L-26 8L-23 10Z M9 0L23 -11L26 -5L24 1L26 8L23 10Z')
      fill(color, 'M-12 0L-23 -9V-5L-19 -1L-23 6Z M12 0L23 -9V-5L19 -1L23 6Z')
      oval(shade, 0, 0, 17, 14)
      oval(color, 0, -2, 16, 12)
      line('#fff7ce', 4, 'M-3 -10Q-8 -2 -4 9M7 -9Q2 -1 6 8')
      oval('#ffffffb8', -7, -7, 6, 2, -.5)
    })
  }

  function guesser(side, reveal) {
    const right = side > 0
    const hair = right ? '#69382e' : ink
    const face = right ? '#df9065' : skin
    const answer = ease(p, .57, .72)
    const up = reveal * (1 - ease(p, .48, .57))
    const x = 320 + 207 * side
    const y = 264
    at(x, y, 0, () => {
      ctx.scale(-side, 1)
      if (right) {
        oval(hair, -55, -33, 36)
        oval(gold, -45, -43, 16, 10, .6)
      }
      oval(hair, -1, -5, 62, 61)
      box(right ? red : teal, -60, 49, 116, 113, [41, 41, 0, 0])
      box('#c77450', -14, 32, 32, 38, 14)
      line(paper, 6, 'M-22 57Q2 94 24 56')
      at(0, 2, -.18 * up, () => {
        oval(face, 3, 0, 54, 53)
        oval(face, -49, 10, 14)
        line('#b96747', 3, 'M-54 7Q-47 5 -45 14')
        if (!right) {
          for (const [u, v, r] of [[-45, -29, 19], [-22, -42, 25], [7, -49, 22], [29, -48, 18], [49, -35, 13]]) {
            oval(ink, u, v, r)
          }
        } else fill(hair, 'M-57 6Q-71 -62 -2 -64Q44 -60 56 -25Q27 -20 15 -40Q6 -17 -33 -16L-41 6Z')
        for (const u of [0, 36]) {
          const look = 6 - 8 * up
          oval(paper, u, 1, 11, 13)
          oval(ink, u + look, 2 - 9 * up, 6, 8)
          oval(paper, u + look - 2, -1 - 9 * up, 2)
          line(hair, 4, 'M' + (u - 7) + ' -17q8 -6 14 -2')
          oval('#cd563f8c', u === 0 ? -16 : 43, 18, 10, 5)
        }
        if (answer > .1) oval('#81372d', 20, 28, 9, 8)
        else line('#893d32', 4, 'M14 30Q21 26 27 29')
      })
    })
    // A cue card comes first, then a separate thought about the quantity.
    at(x, -54 + reveal * 144 - answer * 44, side * .06, () => {
      box('#97592955', -75, -32, 150, 77, 10)
      box(ink, -75, -38, 150, 77, 10)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 63px Arial, sans-serif'
      ctx.fillStyle = paper
      ctx.fillText(right ? '500' : '100', 0, 5)
    })
    if (answer > 0) {
      at(x, 142 + 10 * (1 - answer), 0, () => {
        ctx.globalAlpha *= answer
        fill(paper, right ? 'M-26 35L-47 70L-1 40Z' : 'M26 35L47 70L1 40Z')
        box(paper, -88, -48, 176, 96, 39)
        const heap = [[-50, 21, -.12], [0, 21, .12], [50, 21, -.16], [-25, -1, .17],
          [25, -1, -.13], [-51, -15, -.32], [51, -15, .26], [0, -26, .12]]
        const n = right ? 8 : 3
        for (let i = 0; i < n; i++) {
          const [u, v, a] = heap[i]
          candy(u, v - (right ? 0 : 17), a, i % 3, .9)
        }
      })
    }
  }
  guesser(-1, ease(p, .12, .27))
  guesser(1, ease(p, .34, .49))
  box('#73ac98', 0, 357, 640, 43)
  oval('#346f61aa', 326, 363, 133, 21)

  // Only one jar, with identical candy positions at every point in the story.
  const jar = new Path2D('M247 89H393V116Q433 133 433 170V321Q433 368 390 368H250Q207 368 207 321V170Q207 133 247 116Z')
  fill(gradient(207, 0, 433, 0, '#acd5bb', '#effae1', '#c6ebd1', '#85b7a9'), jar)
  ctx.save()
  ctx.clip(jar)
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      if (row === 6 && (col === 0 || col === 4)) continue
      const x = 227 + 47 * col + 6 * Math.sin(row * 5 + col * 7)
      const y = 337 - row * 29 + 6 * Math.sin(row * 7 + col * 3)
      candy(x, y, .78 * Math.sin(col * 2 + row * 3), (row + col * 2) % 3, 1.17)
    }
  }
  fill(gradient(211, 0, 435, 0, '#255a534f', '#ffffff00', '#ffffff00', '#28514955'), jar)
  ctx.restore()
  line(ink, 5, jar)
  line('#fffef1c0', 11, 'M244 138Q222 150 222 177V244M222 264V289M418 280V317Q418 353 390 353H332')
  line(paper, 4, 'M254 130Q231 134 228 164M240 354Q246 359 282 359')
  box('#983f24', 233, 66, 174, 42, 11)
  box(red, 233, 63, 174, 37, 10)
  box('#f28748', 240, 65, 160, 7, 3)
  for (let i = 0; i < 11; i++) box('#9c3922', 247 + i * 14, 78, 5, 16, 2)
  sparkle(242, 72, 8 + 4 * Math.sin(13 * p))
}
