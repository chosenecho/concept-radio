const el = (selector) => document.querySelector(selector);
const { folder, kind, files } = JSON.parse(el('#data').textContent);
el('h1').textContent =
  folder + (kind === 'audio' ? ' · 音频试听' : ' · 插画预览');
el('#' + kind).hidden = false;
function issue(message) {
  el('#issue').textContent += message + ' ';
}

if (kind === 'audio') {
  for (const [name, label] of [
    ['male.mp3', '男声 · Ryan'],
    ['female.mp3', '女声 · Serena'],
  ]) {
    const heading = document.createElement('h2');
    heading.textContent = label;
    el('#audio').append(heading);
    if (!files[name]) {
      heading.append('　待制作');
      continue;
    }
    const audio = new Audio();
    audio.controls = true;
    audio.preload = 'metadata';
    audio.setAttribute('aria-label', label);
    audio.onplay = () =>
      document.querySelectorAll('audio').forEach((other) => {
        if (other !== audio) other.pause();
      });
    audio.onerror = () => issue(label + ' 无法播放');
    audio.src = files[name];
    el('#audio').append(audio);
  }
} else {
  if (files['cover.png']) {
    el('#still').hidden = false;
    el('img').onerror = () => issue('封面加载失败');
    el('img').src = files['cover.png'];
  }
  if (!files['scene.mjs']) issue('动画待制作');
  else preview().catch((error) => issue('动画预览失败 ' + error.message));
}

async function preview() {
  const scene = await import(/* @vite-ignore */ files['scene.mjs']);
  const canvas = el('canvas'),
    ctx = canvas.getContext('2d'),
    slider = el('input'),
    toggle = el('#toggle');
  canvas.setAttribute('aria-label', scene.alt);
  let frame,
    playing = false,
    start = 0;
  function pause() {
    playing = false;
    toggle.textContent = '播放';
    cancelAnimationFrame(frame);
  }
  function draw(progress) {
    slider.value = Math.round(progress * 1000);
    el('output').value = (progress * 100).toFixed(1) + '%';
    ctx.reset();
    ctx.fillStyle = '#f9f3e6';
    ctx.fillRect(0, 0, 640, 400);
    try {
      scene.draw(ctx, progress);
    } catch (error) {
      pause();
      el('#motion').hidden = true;
      issue('绘制失败 ' + error.message);
    }
  }
  const duration = () => Number(el('select').value) * 1000;
  function tick(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / duration()));
    draw(progress);
    if (progress >= 1) pause();
    if (playing) frame = requestAnimationFrame(tick);
  }
  toggle.onclick = () => {
    if (playing) return pause();
    playing = true;
    toggle.textContent = '暂停';
    start =
      performance.now() - ((slider.valueAsNumber % 1000) / 1000) * duration();
    frame = requestAnimationFrame(tick);
  };
  slider.oninput = () => {
    pause();
    draw(slider.valueAsNumber / 1000);
  };
  el('select').onchange = pause;
  el('#download').onclick = () => {
    pause();
    const link = document.createElement('a');
    link.download = folder + '-' + slider.value + '.png';
    link.href = canvas.toDataURL();
    link.click();
  };
  el('#motion').hidden = false;
  draw(0);
}
