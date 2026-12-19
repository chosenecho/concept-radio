import { progressAt } from '../../src/listen-art/scene.ts'
const files = import.meta.glob(['../../src/listen-art/*/*.mjs', '!../../src/listen-art/*/_*.mjs', '!../../src/listen-art/next/*.mjs'], { eager: true })
const scenes = Object.fromEntries(Object.entries(files).map(([file, scene]) => [file.split('/').pop().slice(0, -4), scene]))
const clips = JSON.parse(document.querySelector('#clips')?.textContent ?? '[]')
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
let frame
window.syncArt = (index, ms, running, reduced) => {
  cancelAnimationFrame(frame)
  const clip = clips[index]
  const scene = scenes[clip?.key]
  if (!scene || !ctx) return false
  canvas.setAttribute('aria-label', scene.alt)
  const start = performance.now()
  function paint(now) {
    // Android publishes a new playhead approximately once per second.
    const elapsed = running ? Math.min(1300, now - start) : 0
    ctx.save()
    try {
      ctx.scale(1.25, 1.25)
      ctx.fillStyle = '#f9f3e6'
      ctx.fillRect(0, 0, 640, 400)
      scene.draw(ctx, reduced ? .78 : progressAt(scene, clip, (ms + elapsed) / 1000))
    } finally { ctx.restore() }
    if (running && !reduced && elapsed < 1300) frame = requestAnimationFrame(paint)
  }
  paint(start)
  return true
}
window.drawSample = (key, progress) => {
  const scene = scenes[key]
  if (!scene || !ctx) return false
  ctx.save()
  try {
    ctx.scale(1.25, 1.25)
    ctx.fillStyle = '#f9f3e6'
    ctx.fillRect(0, 0, 640, 400)
    scene.draw(ctx, progress)
    canvas.setAttribute('aria-label', scene.alt)
  } finally { ctx.restore() }
  return true
}
