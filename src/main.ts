import { feedback } from './app/feedback';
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
      window.dispatchEvent(new Event('reading-view'));
      main.querySelector<HTMLElement>('.read-link')?.focus({ preventScroll: true });
      return;
    }
    if (!reader.firstChild) reader.textContent = '正在打开图文…';
    try {
      const { showReading } = await import('./app/reader.js');
      if (!reader.hidden) showReading(reader, location.hash.split('/')[1]);
    } catch {
      reader.innerHTML = feedback('offline','暂时无法连接','检查网络连接后，再试一次。','重新连接','reloadPage()');
      reader.querySelector('button')!.onclick = () => location.reload();
    }
  }
  window.addEventListener('hashchange', route);
  void route();
}
