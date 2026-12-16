import { brushes, cream, ease, gold, ink, mix, red, teal } from './_shared.mjs'

export const alt = '分成雪山和海边两册的照片传过去后混在一起。原相册保持不变，右边时钟转动，照片得一张张重新归类。'
export const beats = [[0, 0], [2, .09], [3, .18], [4, .45], [5, .64], [6, .69], [7, .75]]

export function draw(ctx, p) {
  const { at, fill, line, oval, box, grad } = brushes(ctx)
  const upload = ease(p, .18, .27)
  const scattered = ease(p, .31, .422)
  const sorting = ease(p, .45, .52)
  box(grad(0, 0, 650, 320, '#f6e2bc', '#fff5d9', '#f0d2a0'), 0, 0, 640, 400)
  fill('#fff8e051', 'M0 0H116L511 400H388Z M158 0H207L610 400H561Z')
  const cloud = 'M-81 63C-149 60 -139 -35 -74 -35C-59 -110 54 -111 67 -35C137 -46 159 60 79 63Z'
  at(491, 199, 0, () => {
    ctx.globalAlpha *= 1 - .92 * scattered
    fill('#c9dfd1', cloud)
    line(cream, 9, cloud)
    line(teal, 12, 'M0 24V-43M-27 -16L0 -43L27 -16')
  })
  at(7 * Math.sin(72 * p) * (1 - upload), 0, 0, () => {
    line(teal, 13, 'M258 152H347M319 125L347 152L319 179')
  })

  function folder(x, y, sea, front) {
    at(x, y, 0, () => {
      if (!front) {
        box('#975c2638', -99, -37, 207, 111, 18)
        box(sea ? '#246559' : '#b55b2d', -101, -55, 99, 70, 14)
        box(sea ? '#246559' : '#b55b2d', -101, -38, 202, 103, 12)
      } else {
        fill(sea ? teal : '#e58929', 'M-111 0Q-113 -9 -101 -9H101Q113 -9 111 0L101 55Q98 67 86 67H-86Q-98 67 -101 55Z')
        fill(sea ? '#58ac97' : '#ffba45', 'M-111 0Q-113 -9 -101 -9H101Q113 -9 111 0L101 48Q98 60 86 60H-86Q-98 60 -101 48Z')
        line('#fffee686', 4, 'M-101 -3H101')
        if (sea) {
          line(cream, 6, 'M-33 18q11 -9 22 0t22 0t22 0M-33 35q11 -9 22 0t22 0t22 0')
        } else fill(cream, 'M-35 41L-6 3L8 23L17 12L37 41Z')
      }
    })
  }

  function photo(index, x, y, angle) {
    at(x, y, angle, () => {
      box('#7049214a', -55, -42, 115, 97, 6)
      box(cream, -57, -46, 114, 96, 6)
      if (index < 2) {
        box('#ffd487', -49, -38, 98, 73)
        oval('#f57739', index ? 29 : -27, -19, 13)
        fill('#d66538', 'M-49 15L-25 -6L-5 15L27 -9L49 12V35H-49Z')
        fill('#9e462b', 'M-46 35L1 -29L45 35Z')
        fill(cream, 'M-20 0L1 -29L21 0L8 -5L2 2L-8 -6Z')
      } else {
        box('#9cdad5', -49, -38, 98, 73)
        box('#248989', -49, 4, 98, 31)
        oval(gold, index === 2 ? -28 : 28, -18, 12)
        fill(cream, 'M-21 1L5 -33V1Z M10 -25L29 1H10Z')
        fill(ink, 'M-32 6H31L21 17H-17Z')
        line('#9ce6d6', 4, 'M-38 24H-15M6 25H28M-45 12H-35')
      }
    })
  }
  const albums = [[-35, -33, -.16], [37, -35, .14]]
  for (const i of [0, 1]) {
    const y = 116 + 177 * i
    folder(133, y, i, false)
    albums.forEach(([u, v, angle], j) => photo(i * 2 + j, 133 + u, y + v, angle))
    folder(133, y, i, true)
  }

  // The originals never move. Their copies arrive together, then lose their grouping.
  const loose = [[423, 141, -.25], [540, 282, .22], [551, 114, .13], [436, 248, -.12]]
  const starts = [.494, .765, .85, .915]
  const order = [1, 2, 0, 3]
  const destinations = [116, 293]
  if (sorting) {
    for (const i of [0, 1]) {
      at(0, 0, 0, () => {
        ctx.globalAlpha *= sorting
        folder(491, destinations[i], i, false)
        folder(491, destinations[i], i, true)
      })
    }
  }
  const elapsed = ease(p, .48, .64) + ease(p, .752, .999) * 2
  if (sorting) {
    at(309, 263, 0, () => {
      oval('#a66c3842', 2, 5, 51)
      oval(ink, 0, 0, 50)
      oval(cream, 0, 0, 43)
      for (let i = 0; i < 4; i++) {
        at(0, 0, i * Math.PI / 2, () => line(ink, 4, 'M0 -36V-32'))
      }
      at(0, 0, (elapsed + 1) * Math.PI / 6, () => line(ink, 7, 'M0 1V-21'))
      at(0, 0, elapsed * 2 * Math.PI, () => line(red, 5, 'M0 1V-34'))
      oval(red, 0, 0, 6)
    }, sorting)
  }

  if (!upload) return
  let pointer
  const stack = []
  order.forEach((i, k) => {
    const start = starts[k]
    const end = start + (k === 0 ? .114 : .06)
    const t = ease(p, start, end)
    const [u, v, a] = albums[i % 2]
    const [lx, ly, la] = loose[i]
    const row = Math.floor(i / 2)
    const y = destinations[row] + v
    const x0 = mix(133 + u, 491 + u, upload)
    const y0 = y - 14 * Math.sin(upload * Math.PI)
    const x1 = mix(x0, lx, scattered)
    const y1 = mix(y0, ly, scattered)
    const x = mix(x1, 491 + u, t) + (i === 1 ? 42 : -32) * Math.sin(t * Math.PI)
    const top = mix(y1, y, t) - 12 * Math.sin(t * Math.PI)
    const angle = mix(a, la, scattered * (1 - t))
    stack.push({ i, x, top, angle, t, row })
    if (p >= start - .017 && p < end + .014) pointer = [x + 8, top + 3, ease(p, start - .017, start) - ease(p, end, end + .014)]
  })
  at(0, 0, 0, () => {
    ctx.globalAlpha *= ease(upload, .07, .22)
    for (const { i, x, top, angle, t, row } of [...stack].sort((a, b) => a.i - b.i)) {
      if (t < 1) continue
      photo(i, x, top, angle)
      folder(491, destinations[row], row, true)
    }
    for (const { i, x, top, angle, t } of [...stack].reverse()) {
      if (t === 0) photo(i, x, top, angle)
    }
    for (const { i, x, top, angle, t } of stack) {
      if (t > 0 && t < 1) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, 640, top + 63 - 38 * ease(t, .68, 1))
        ctx.clip()
        photo(i, x, top, angle)
        ctx.restore()
      }
    }
  })
  if (pointer) {
    at(pointer[0], pointer[1], -.35, () => {
      const cursor = 'M0 0V51L14 40L21 60L34 54L26 35L43 34Z'
      line(cream, 8, cursor)
      fill(ink, cursor)
    }, pointer[2])
  }
}
