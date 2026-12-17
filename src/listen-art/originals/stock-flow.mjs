// The widths distinguish the streams qualitatively. Height follows the
// integral of the net flow, including the turn of the tap.
export const alt = '水龙头关小后，进水仍比细排水管的出水多。小黄鸭跟着水面继续升高，速度慢了下来。'
export const beats = [[0, 0], [4, 17.756 / 34.37], [5, 21.317 / 34.37]]

export function draw(c, p) {
  const t = p * 34.37
  const u = Math.min(1, Math.max(0, (t - 18.7) / 1.6))
  const turn = u * u * (3 - 2 * u)
  const slower = t >= 20.3 ? t - 19.5 : 1.6 * (u ** 3 - .5 * u ** 4)
  const y = 168 - 2.2 * (t - .5 * slower)
  const wave = x => y + .95 * Math.sin(.083 * x - 1.6 * t) * Math.exp(-Math.abs(x - 92) / 100)
  c.scale(400 / 244, 400 / 244)
  c.translate(15, 0)
  const ink = '#294d4b'
  function path(d, fill, stroke, width) {
    const shape = new Path2D(d)
    if (fill) { c.fillStyle = fill; c.fill(shape) }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(shape) }
  }
  function oval(x, top, w, h, color) {
    c.beginPath()
    c.ellipse(x, top, w, h, 0, 0, 2 * Math.PI)
    c.fillStyle = color
    c.fill()
  }
  function grad(a, b, top, bottom) {
    const g = c.createLinearGradient(0, a, 0, b)
    g.addColorStop(0, top)
    g.addColorStop(1, bottom)
    return g
  }
  c.fillStyle = grad(0, 192, '#d7e7de', '#eff0df')
  c.fillRect(-16, 0, 392, 193)
  c.fillStyle = '#eee1c8'
  c.fillRect(-16, 192, 392, 52)
  oval(177, 219, 134, 8, '#94745628')
  c.lineCap = 'round'
  oval(31, 207, 18, 4, '#94745644')
  path('M31 203V56Q31 41 45 41H78Q92 41 92 54V64', null, ink, 14)
  path('M29 203V56Q29 39 45 39H78Q90 39 90 53V64', null, '#759589', 6)
  oval(31, 204, 13, 4, ink)
  path('M56 40V23', null, ink, 8)
  c.save()
  c.translate(56, 22)
  c.rotate(turn * .94)
  path('M-14 0H14', null, '#b94423', 8)
  c.restore()
  c.lineCap = 'butt'
  path('M87 180L76 218H92L104 183M255 183L266 218H282L271 177', '#365651')
  oval(329, 222, 12, 2.8, '#776b5588')
  path('M282 178H320Q329 178 329 187V191', null, '#385956', 6)
  path('M325 191H333', null, '#b57036', 3)
  path('M40 93H320L302 175Q297 196 270 196H96Q69 196 62 175Z', '#fffbee', '#3e615b', 2)
  path('M41 89H320Q332 95 320 102H41Q29 95 41 89Z', '#fffcee', '#3e615b', 2)
  for (const [d, w] of [['M329 192V222', 3.5], ['M92 66V' + (y + 2), 16 - 8 * turn]]) {
    path(d, null, '#279e9d', w)
    c.save()
    c.setLineDash([8, 6])
    c.lineDashOffset = -t * 75
    path(d, null, '#bff7e8', w < 5 ? 1 : 2)
    c.restore()
  }
  path('M82 63H102', null, '#cb7731', 10)
  c.save()
  c.clip(new Path2D('M46 97H313L296 173Q291 190 270 190H96Q75 190 68 173Z'))
  let surface = 'M46 ' + wave(46)
  for (let x = 48; x <= 315; x += 3) surface += 'L' + x + ' ' + wave(x)
  path(surface + 'V198H46Z', grad(y, 192, '#52c4ba', '#0a767b'))
  path(surface, null, '#86d8c5', 3)
  oval(92, y + 1, 19 - turn * 8 + Math.sin(t * 4), 2, '#d7fff1')
  c.restore()
  c.translate(211, wave(211))
  c.rotate(.021 * Math.sin(t * 1.3))
  path('M-18 -23C-36 -45 -3 -58 2 -34Q4 -26 -3 -21Q11 -14 27 -23Q31 -7 17 -2Q0 5 -20 -2Q-31 -11 -18 -23', '#ffba28', '#bc6717', 1.4)
  path('M-21 -34L-35 -30Q-32 -23 -20 -26', '#d84d23')
  oval(-14, -36, 2.5, 2.5, '#253635')
  path('M-9 -15Q1 -11 15 -16Q9 -4 -4 -7Q-10 -9 -9 -15', '#e59011')
  path('M-31 1Q-12 -2 0 1T31 1', null, '#b8f5dd', 3)
}
