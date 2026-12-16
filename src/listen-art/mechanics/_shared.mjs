export const ink = '#1a403d', cream = '#fff9e7', gold = '#feb937'
export const tau = 2 * Math.PI
export const clamp = t => Math.min(1, Math.max(0, t))
export function ease(t) {
  const k = clamp(t)
  return k * k * (3 - 2 * k)
}

export function tools(ctx) {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  function fill(color, path) {
    ctx.fillStyle = color
    if (path) ctx.fill(path)
    else ctx.fill()
  }
  function stroke(color, width, path) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    if (path) ctx.stroke(path)
    else ctx.stroke()
  }
  function oval(color, x, y, rx, ry = rx) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, 0, 0, tau)
    fill(color)
  }
  function box(color, x, y, w, h, r = 0) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    fill(color)
  }
  function line(color, width, ...points) {
    ctx.beginPath()
    ctx.moveTo(...points[0])
    for (const q of points.slice(1)) ctx.lineTo(...q)
    stroke(color, width)
  }
  function at(x, y, theta, draw) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(theta)
    draw()
    ctx.restore()
  }
  return { oval, box, stroke, fill, line, at }
}
