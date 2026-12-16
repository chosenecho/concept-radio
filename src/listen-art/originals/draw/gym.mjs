const ink = '#203f3b', green = '#32877c', red = '#c04b2b', gold = '#efae39', paper = '#fff8e7'
const people = [
  { x: 250, skin: '#eda273', shirt: red, hair: '#663527', band: gold },
  { x: 350, skin: '#bb714a', shirt: gold, hair: ink, band: paper },
  { x: 454, skin: '#f5b27e', shirt: green, hair: '#643529', band: red },
  { x: 562, skin: '#c77a50', shirt: red, hair: ink, band: gold },
]
const mix = (a, b, t) => a + (b - a) * t
function ease(t) {
  const k = Math.max(0, Math.min(1, t))
  return k * k * (3 - 2 * k)
}

export function draw(ctx, p) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function box(color, x, y, w, h, r = 0) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = color
    ctx.fill()
  }
  function oval(color, x, y, a, b = a, tilt = 0) {
    ctx.beginPath()
    ctx.ellipse(x, y, a, b, tilt, 0, 2 * Math.PI)
    ctx.fillStyle = color
    ctx.fill()
  }
  function line(color, width, ...pts) {
    ctx.beginPath()
    ctx.moveTo(...pts[0])
    for (const pt of pts.slice(1)) ctx.lineTo(...pt)
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  }
  function place(x, y, rotation, fn) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rotation)
    fn()
    ctx.restore()
  }
  function weight(x, y, tilt, scale = 1, color = ink, light = '#5a7770') {
    place(x, y, tilt, () => {
      ctx.scale(scale, scale)
      box(color, -22, -3, 44, 6, 3)
      for (const s of [-1, 1]) {
        box(color, 13 * s - 5, -12, 10, 24, 3)
        box(light, 13 * s - 3, -10, 6, 3, 1.5)
      }
    })
  }

  // The sill and the empty mats stay visible even while the interview is in progress.
  box('#f9eed6', 0, 0, 640, 400)
  box('#e6d7b8', 0, 238, 640, 30)
  box('#edcd99', 0, 268, 640, 132)
  for (const y of [286, 325, 379]) box('#e3bb85', 0, y, 640, 2)
  box('#a1bdae', -15, 33, 212, 247, [0, 98, 0, 0])
  box('#d6e6d9', -15, 45, 198, 223, [0, 88, 0, 0])
  oval('#ffe19a', 62, 99, 28)
  box(paper, -19, 104, 84, 12, 6)
  oval(paper, 22, 103, 18, 11)
  for (const [x, y] of [[0, 173], [45, 202], [113, 194], [153, 168]]) {
    box('#bcd4c6', x, y, Math.min(46, 183 - x), 268 - y, 4)
  }
  oval('#79ab91', 11, 241, 48, 50)
  oval('#79ab91', 64, 260, 36, 36)
  box('#d6d4b4', 0, 268, 187, 132)
  box('#b6bc9f', 0, 352, 187, 3)
  box('#839e8b', 180, 148, 8, 137, 3)
  box('#f7e6c0', 188, 138, 7, 145, 3)
  box('#d7bd8b', 322, 39, 172, 56, 28)
  box(ink, 322, 34, 172, 56, 28)
  weight(408, 62, -0.17, 1.58, paper, '#fbe5ae')
  for (const s of [-1, 1]) {
    line(gold, 4, [408 + s * 48, 61], [408 + s * 63, 61])
    line(gold, 3, [408 + s * 47, 53], [408 + s * 53, 50])
    line(gold, 3, [408 + s * 47, 69], [408 + s * 53, 72])
  }
  for (const { x } of people) {
    box('#729f8c', x - 46, 289, 92, 42, 9)
    box('#a9cbb3', x - 46, 285, 92, 42, 9)
  }

  const interview = ease((p - 0.68) / 0.1)
  function member(i) {
    const { x: start, skin, shirt, hair, band } = people[i]
    const t = i < 2 ? p - 0.09 - 0.23 * i : -1
    const lower = ease(t / 0.066)
    const release = ease((t - 0.073) / 0.046)
    const squat = lower - release
    const stride = 7 * Math.max(0, Math.min(1, (t - 0.117) / 0.224))
    const walk = (stride < 1 ? stride ** 2 / 2 :
      stride > 6 ? 6 - (7 - stride) ** 2 / 2 : stride - 0.5) / 6
    const distance = 200
    const moving = Math.sin(Math.PI * (stride % 1))
    const profile = ease((t - 0.095) / 0.052)
    const x = start - walk * distance
    const base = 311 - 6 * walk
    const curl = (1 - Math.cos(2 * Math.PI * (p * 3.1 + 0.18 * i))) / 2
    const effort = (1 - lower) * mix(curl, i === 2 ? 0.8 : 0.98, interview)
    const hip = base - 67 + 48 * squat - 3 * moving - 2 * effort
    const top = hip - 57
    const hx = x - 7 * profile - 9 * squat
    const hy = top - 30 + 6 * squat
    oval('#203f3b21', x, base - 1, 41, 7)
    // Each foot has a fixed world-space contact for the other foot's full swing.
    for (const s of [-1, 1]) {
      const beat = 2 * Math.floor((stride + (s === 1 ? 1 : 0)) / 2) - (s === 1 ? 1 : 0)
      const swing = Math.min(1, stride - beat)
      const foot = k => k <= 0 ? 16 * s : k >= 6 ? 16 * s - distance : -k * distance / 6
      const fx = start + mix(foot(beat - 1), foot(beat + 1), ease(swing))
      const step = mix(Math.max(0, beat - 1), Math.min(6, beat + 1), ease(swing))
      const fy = 301 - step - 11 * Math.sin(Math.PI * swing)
      const knee = [(x + 13 * s + fx) / 2 + 20 * s * squat - 11 * profile * Math.sin(Math.PI * swing), (hip + fy) / 2]
      line(skin, 14, [x + 12 * s, hip], knee, [fx, fy])
      line(ink, 22, [x + 12 * s, hip - 3], [mix(x + 12 * s, knee[0], 0.6), mix(hip, knee[1], 0.6)])
      line(paper, 15, [fx, fy - 6], [fx, fy])
      const shoe = fx + mix(4 * s, -5, Math.min(1, step))
      box(ink, shoe - 14, fy - 3, 28, 13, 5)
      box(paper, shoe - 14, fy + 6, 28, 4, 2)
    }

    box(ink, x - 24, hip - 10, 48, 20, 9)
    const swing = -21 * Math.sin(stride * Math.PI)
    function arm(s) {
      const ax = x + 18 * s
      const elbow = [x + s * (32 - 13 * profile + swing * 0.48), top + 28 + 7 * squat]
      const wx = x + s * (32 - 16 * profile + swing)
      const wy = top + 51 - (s > 0 ? 54 * effort - 14 * squat : 7) - Math.abs(swing) / 4
      line(skin, 13, [ax, top + 8], elbow, [wx, wy])
      line(shirt, 19, [ax, top + 8], [mix(ax, elbow[0], 0.52), top + 19])
      if (s > 0 && t < 0.073) weight(wx, wy, -0.14 * effort)
      oval(skin, wx, wy, 8)
    }
    arm(-1)
    box(shirt, x - 25, top, 50, 59, [17, 17, 8, 8])
    oval(skin, x, top + 1, 10, 8)
    line(paper, 4, [x + 4, top + 23], [x + 14, top + 20])
    arm(1)
    if (t >= 0.073) weight(start + 32, 300, 0)
    // Distinct hairstyles and headbands keep the departing members recognisable.
    place(hx, hy, -0.14 * (squat + profile), () => {
      if (i === 0 || i === 2) {
        oval(hair, 17, -26, 16)
        if (i === 0) oval(hair, 26, -6, 13, 26, -0.38)
      }
      oval(hair, 0, -5, 32, 31)
      if (i === 1) {
        for (let j = -2; j <= 2; j++) oval(hair, j * 11, -30 + j * j * 3, 13)
      }
      if (i === 3) oval(hair, -10, -27, 24, 12, -0.17)
      oval(skin, -27, 5, 7)
      oval(skin, 27, 5, 7)
      oval(skin, 0, 3, 28, 27)
      const look = -11 * profile - 4 * interview * (i === 3 ? 1 : 0)
      box(band, -32, -20, 64, 10, 4)
      for (const s of [-1, 1]) {
        const ex = look + s * 10
        if (interview > 0.6 && i >= 2) line(ink, 3, [ex - 4, 4], [ex, 1], [ex + 4, 4])
        else oval(ink, ex, 3, 2.5, 3.7)
        oval('#b3422a55', look + s * 15, 11, 5, 3)
      }
      if (lower > 0.15) oval(ink, look, 14, 3, 3.8)
      else line(ink, 2.7, [look - 5, 13], [look, 16], [look + 5, 13])
    })
  }
  for (let i = 0; i < people.length; i++) member(i)

  if (interview > 0) {
    const left = mix(13, 400, interview)
    const right = mix(627, 620, interview)
    const top = mix(15, 103, interview)
    const bottom = mix(385, 335, interview)
    ctx.save()
    ctx.globalAlpha *= interview
    ctx.beginPath()
    ctx.rect(0, 0, 640, 400)
    ctx.roundRect(left, top, right - left, bottom - top, 8)
    ctx.fillStyle = '#203f3b50'
    ctx.fill('evenodd')
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        const x = dx === 1 ? left : right
        const y = dy === 1 ? top : bottom
        line(paper, 6, [x + 26 * dx, y], [x, y], [x, y + dy * 26])
      }
    }
    ctx.restore()
  }
  const mic = ease((p - 0.77) / 0.1)
  place(494, 430 - 192 * mic, 0.25, () => {
    box(ink, -9, 9, 18, 129, 8)
    box(red, -18, 15, 36, 27, 5)
    oval(paper, 0, 28, 7)
    oval(ink, 0, 0, 21, 21)
    oval('#54736a', 1, -4, 17, 15)
    line('#99afa1', 3, [-10, -5], [-8, -10], [-3, -12])
    line('#e39865', 34, [-4, 94], [-35, 199])
    box('#eda273', -21, 63, 41, 42, 15)
    for (let j = 0; j < 3; j++) box('#f7b983', -11, 61 + 12 * j, 32, 11, 6)
    line('#f7b983', 13, [-15, 85], [-16, 62], [-8, 54])
    line(green, 45, [-16, 128], [-40, 200])
  })
}
