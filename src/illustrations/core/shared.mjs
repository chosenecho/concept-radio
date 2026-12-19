export const ink = '#203f3b', teal = '#32877c', red = '#c04b2b', gold = '#efae39', paper = '#fffae9'

export function ease(a, b, p) {
  const t = Math.max(0, Math.min(1, (p-a)/(b-a)))
  return t*t*(3-2*t)
}

export function brushes(ctx) {
  ctx.lineCap = ctx.lineJoin = 'round'
  function paint(shape, fill, stroke, width = 3) {
    const path = typeof shape === 'string' ? new Path2D(shape) : shape
    if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path) }
  }
  function box(x, y, w, h, r, ...colors) {
    const path = new Path2D()
    path.roundRect(x, y, w, h, r)
    paint(path, ...colors)
  }
  function oval(x, y, rx, ry, ...colors) {
    const path = new Path2D()
    path.ellipse(x, y, rx, ry, 0, 0, Math.PI*2)
    paint(path, ...colors)
  }
  function grad(x, y, u, v, ...colors) {
    const g = ctx.createLinearGradient(x,y,u,v)
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1), color))
    return g
  }
  function at(x, y, render, angle = 0, scale = 1) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(scale, scale)
    render()
    ctx.restore()
  }
  return { paint, box, oval, grad, at }
}
