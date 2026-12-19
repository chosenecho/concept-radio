import { progressAt } from '../../src/listen-art/scene.ts'

const files = import.meta.glob(['../../src/listen-art/*/*.mjs', '!../../src/listen-art/*/_*.mjs'], { eager: true })
const scenes = Object.fromEntries(Object.entries(files).map(([file, scene]) => [file.split('/').pop().slice(0, -4), scene]))
const $ = selector => document.querySelector(selector)
const rows = JSON.parse($('#chapters')?.textContent ?? '[]')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const audio = $('audio'), stage = $('#stage'), range = $('#stage-range')
const preview = 10
let current, index, voice = false, moving = false, progress = 0, frame, epoch

function paint(canvas, scene, p) {
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.scale(canvas.width / 640, canvas.height / 400)
  ctx.fillStyle = '#f9f3e6'
  ctx.fillRect(0, 0, 640, 400)
  scene.draw(ctx, p)
  ctx.restore()
}
const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
function show() {
  cancelAnimationFrame(frame)
  const scene = scenes[current.episodeId]
  const t = audio.currentTime
  if (moving) {
    progress = Math.min(1, (performance.now() - epoch) / (preview * 1000))
    if (progress >= 1) moving = false
  }
  const pos = voice ? progressAt(scene, current, Math.min(t, current.duration)) : progress
  paint(stage, scene, voice && reduced.matches ? .78 : pos)
  const line = voice ? current.cues.findLast(c => c.start <= t)?.text : scene.alt
  if ($('#text').textContent !== line) $('#text').textContent = line
  range.value = voice ? t / current.duration : progress
  $('#time').textContent = clock(voice ? t : progress * preview)
  $('#voice').textContent = voice ? audio.ended ? '重听' : audio.paused ? '继续听' : '暂停' : '听节目'
  $('#motion').textContent = moving ? '暂停动图' : voice || progress >= 1 ? '只看动图' : '播放动图'
  if (moving || (voice && !audio.paused)) frame = requestAnimationFrame(show)
}
function start(p) {
  audio.pause()
  voice = false
  moving = true
  epoch = performance.now() - p * preview * 1000
  show()
}
function select(i) {
  audio.pause()
  current = rows[i]
  index = i
  voice = moving = false
  const scene = scenes[current.episodeId]
  $('#prev').disabled = !i
  $('#next').disabled = i === rows.length - 1
  $('h1').textContent = current.title
  $('#count').textContent = (i + 1) + ' / ' + rows.length + '　' + clock(current.duration)
  $('#group').textContent = current.group
  stage.setAttribute('aria-label', scene.alt)
  audio.src = 'data:audio/mpeg;base64,' + current.audio
  choices.forEach((button, j) => button.setAttribute('aria-current', String(j === i)))
  if (reduced.matches) { progress = .78; show() }
  else start(0)
}

let shelf
const choices = rows.map((row, i) => {
  if (rows[i - 1]?.group !== row.group) {
    const title = document.createElement('h2')
    title.textContent = row.group
    shelf = document.createElement('div')
    shelf.className = 'shelf'
    $('nav').append(title, shelf)
  }
  const b = document.createElement('button')
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 200
  c.setAttribute('aria-hidden', 'true')
  paint(c, scenes[row.episodeId], .78)
  b.append(c, row.title)
  b.onclick = () => { select(i); scrollTo(0, 0); $('#voice').focus({ preventScroll: true }) }
  shelf.append(b)
  return b
})
if (rows.length) {
$('#prev').onclick = () => select(index - 1)
$('#next').onclick = () => select(index + 1)
$('#shelf').onclick = () => { choices[index].scrollIntoView({block: 'center'}); choices[index].focus() }
$('#motion').onclick = () => {
  if (moving) { moving = false; show() }
  else start(voice || progress >= 1 ? 0 : progress)
}
$('#reset').onclick = () => start(0)
$('#voice').onclick = async () => {
  if (!audio.paused) { audio.pause(); return }
  if (!voice || audio.ended) audio.currentTime = 0
  moving = false
  voice = true
  try { await audio.play() } catch (e) {
    if (e.name !== 'AbortError') $('#text').textContent = '未能播放录音，请换用系统浏览器打开合辑。'
  }
}
range.oninput = () => {
  if (voice) audio.currentTime = current.duration * range.valueAsNumber
  else if (moving) epoch = performance.now() - range.valueAsNumber * preview * 1000
  else progress = range.valueAsNumber
  show()
}
reduced.onchange = () => { if (reduced.matches) moving = false; show() }
audio.onseeked = audio.onplay = audio.onpause = audio.onended = show
}
if (rows.length) select(0)

// Curated pilot assets remain available in the same offline review on Android and Web.
for (const [id, title] of [['weak-ties','弱关系的力量'], ['algo-compression-huffman','压缩与冗余'], ['sys-delay-oscillation','滞后与系统振荡']]) {
  const load = files['../../src/listen-art/' + (id.startsWith('weak') ? 'society' : id.startsWith('algo') ? 'algorithms' : 'systems') + '/' + id + '.mjs']
  if (!load) continue
  const scene = load
  const card = document.createElement('article')
  const heading = document.createElement('h2'); heading.textContent = title
  const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 400; canvas.setAttribute('role','img'); canvas.setAttribute('aria-label', scene.alt)
  const still = document.createElement('button'); still.textContent = '静态图'
  const motion = document.createElement('button'); motion.textContent = '播放动画'
  const seek = document.createElement('input'); seek.type='range'; seek.min='0'; seek.max='1000'; seek.value='0'; seek.setAttribute('aria-label','动画进度')
  let p = null, live = false, raf = 0, started = 0
  const frame = value => { p=value; paint(canvas, scene, value === null ? .78 : value); seek.value=String(Math.round((value ?? .78)*1000)) }
  const tick = now => { if (!live) return; frame(Math.min(1, (now-started)/9000)); if (Number(seek.value) < 1000) raf=requestAnimationFrame(tick); else { live=false; motion.textContent='重新播放' } }
  still.onclick=()=>{ live=false; cancelAnimationFrame(raf); motion.textContent='播放动画'; frame(null) }
  motion.onclick=()=>{ if (live) { live=false; cancelAnimationFrame(raf); motion.textContent='继续播放' } else { if (p===null || p>=1) p=0; started=performance.now()-p*9000; live=true; motion.textContent='暂停'; raf=requestAnimationFrame(tick) } }
  seek.oninput=()=>{ live=false; cancelAnimationFrame(raf); motion.textContent='继续播放'; frame(Number(seek.value)/1000) }
  card.append(heading,canvas,still,motion,seek); $('#samples').append(card); frame(null)
}
