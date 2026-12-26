const el = (selector) => document.querySelector(selector);
const { folder, kind, files, alt } = JSON.parse(el('#data').textContent);
el('h1').textContent =
  folder + (kind === 'audio' ? ' · 音频试听' : ' · 静态图解');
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
} else if (files['cover.png']) {
  const image = el('img');
  image.alt = alt;
  image.onerror = () => {
    image.hidden = true;
    issue('图解加载失败');
  };
  image.hidden = false;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  function updateImage() {
    image.hidden = false;
    image.src = (dark.matches && files['cover-dark.png']) || files['cover.png'];
  }
  dark.addEventListener('change', updateImage);
  updateImage();
  el('#description').textContent = alt;
  if (!alt) issue('缺少图解替代文字');
} else {
  issue('图解待制作');
}
