import { icon, escapeHtml } from './artwork';
import { resolvedTheme } from './theme';
import titles from './share-cards.json';



export function shareButton(id, label) {
  if (!Object.hasOwn(titles, id)) return '';
  return `<button aria-label="${label}" data-action="shareCard(&quot;${id}&quot;)">${icon('share')}</button>`;
}

export function shareCard(nav, id) {
  if (!Object.hasOwn(titles, id)) return;
  const title = id === 'radio' ? titles[id] : titles[id] + ' · 概念电台';
  const url = new URL(id === 'radio' ? '/' : '/share/' + id + '/', location.origin).href;
  nav.openSheet({
    title: '分享',
    body: `<div class="share-panel">
      <img alt="${escapeHtml(title)}">
      <div class="theme-seg"><button>浅色</button><button>深色</button></div>
      <div class="share-actions">
        <button class="copy-link">${icon('copy')}复制链接</button>
        <a>保存图片</a>
        ${navigator.share ? '<button class="send-link">分享链接</button>' : ''}
      </div>
      <output aria-live="polite"></output>
    </div>`,
  });
  const panel = document.querySelector('dialog .share-panel');
  const output = panel.querySelector('output');
  const image = panel.querySelector('img');
  const save = panel.querySelector('a');
  const modes = panel.querySelectorAll('.theme-seg button');
  function display(mode) {
    image.src = save.href = '/share/' + mode + '/' + id + '.png';
    save.download = id + '-' + mode + '.png';
    modes.forEach((b, i) => b.setAttribute('aria-pressed', (i === 1) === (mode === 'dark')));
  }
  modes.forEach((b,i) => b.onclick = () => display(i ? 'dark' : 'light'));
  image.onerror = () => { output.textContent = '分享图暂时无法加载，仍可复制链接。'; };
  display(resolvedTheme());
  panel.querySelector('.copy-link').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      output.textContent = '链接已复制';
    } catch {
      const input = document.createElement('input');
      input.readOnly = true;
      input.value = url;
      input.setAttribute('aria-label','手动复制链接');
      output.replaceChildren(input);
      input.select();
    }
  };
  const send = panel.querySelector('.send-link');
  if (send) send.onclick = async () => {
    try { await navigator.share({ title, url }); }
    catch (error) {
      if (error.name !== 'AbortError') output.textContent = '请使用复制链接。';
    }
  };
}
