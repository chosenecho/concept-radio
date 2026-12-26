import { topics } from './app/catalog';
import { readingCount } from 'virtual:radio';

const main = document.querySelector('main')!;
if (topics.length) {
  void import('./app/radio.js');
} else {
  main.innerHTML = '<section class="empty-library"><h1>概念电台</h1>' +
    (readingCount ? '<a href="#read">图文阅读</a>' : '<p>暂无节目</p>') + '</section>';
}

if (readingCount) {
  const reader = document.createElement('div');
  reader.id = 'reader';
  reader.hidden = true;
  reader.setAttribute('role', 'main');
  document.body.append(reader);
  const radioTitle = document.title;
  async function route() {
    const reading = /^#read(?:\/|$)/.test(location.hash);
    if (!reading && reader.hidden) return;
    main.hidden = reading;
    reader.hidden = !reading;
    if (!reading) {
      document.title = radioTitle;
      main.querySelector<HTMLElement>('.read-link')?.focus({ preventScroll: true });
      return;
    }
    if (!reader.firstChild) reader.textContent = '正在打开图文…';
    try {
      const { showReading } = await import('./app/reader.js');
      if (!reader.hidden) showReading(reader, location.hash.split('/')[1]);
    } catch {
      reader.innerHTML = '<p>图文加载失败，请刷新重试。</p><a href="#">返回电台</a>';
    }
  }
  window.addEventListener('hashchange', route);
  void route();
}
