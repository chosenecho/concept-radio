import { entries, groups } from 'virtual:reading';
import { escapeHtml as esc, icon, topicPoster } from './artwork';
import { symbol } from './symbols';
import { resolvedTheme, setThemePref, getThemePref, themeModes, initTheme } from './theme';
import '../styles/reader.css';

const items = new Map(entries.map((entry) => [entry.id, entry]));
const order = [...new Set(groups.flatMap((group) => group.entries))];
const title = '图文阅读';
let directory;
let position = 0;
let current;

function toolbar(article) {
  return `<header class="read-bar">
    <a href="${article ? '#read' : '#'}">${icon('back')}${article ? '全部图文' : '电台'}</a>
    <select aria-label="阅读外观">${themeModes.map(([id, name]) =>
      `<option value="${id}" ${id === getThemePref() ? 'selected' : ''}>${name}</option>`
    ).join('')}</select>
  </header>`;
}

function link(id, topic) {
  return `<a href="#read/${id}">${symbol(id, topic, 'read-mark')}<span>${esc(items.get(id).title)}</span></a>`;
}

function buildDirectory() {
  const el = document.createElement('div');
  el.className = 'read-library';
  const categories = [...new Set(groups.map((g) => g.category.split(' · ')[0]))];
  el.innerHTML = `<h1>${title}</h1><small>${groups.length} 个专题 · ${entries.length} 篇</small>
    <div class="read-tools"><label>${icon('search')}<input type="search" aria-label="搜索图文" placeholder="搜索专题或概念"></label>
    <select aria-label="筛选学科"><option value="">全部学科</option>${categories.map((c) =>
      `<option>${esc(c)}</option>`).join('')}</select></div>
    <div class="read-groups">${groups.map((g) =>
      `<article><div class="read-heading"><div>${topicPoster(g.id, 'read-poster')}</div>
      <div><small>${esc(g.category)}</small><h2>${esc(g.name)}</h2></div></div>
      <div class="read-list">${g.entries.map((id) => link(id, g.id)).join('')}</div></article>`
    ).join('')}</div><p role="status" hidden>没有匹配的图文，试试其他关键词或学科。</p>`;
  const search = el.querySelector('input');
  const filter = el.querySelector('select');
  const cards = [...el.querySelectorAll('article')];
  function refresh() {
    const key = search.value.trim().toLowerCase();
    let count = 0;
    cards.forEach((card, index) => {
      const g = groups[index];
      const all = [g.id, g.name, g.category].join(' ').toLowerCase().includes(key);
      const visible = !filter.value || g.category.split(' · ')[0] === filter.value;
      let matches = 0;
      card.querySelectorAll('a').forEach((anchor, j) => {
        const id = g.entries[j];
        anchor.hidden = !all && !(id + ' ' + items.get(id).title).toLowerCase().includes(key);
        if (!anchor.hidden) matches++;
      });
      card.hidden = !visible || !matches;
      if (!card.hidden) count++;
    });
    el.querySelector('[role=status]').hidden = count > 0;
  }
  search.oninput = filter.onchange = refresh;
  search.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing)
      el.querySelector('article:not([hidden]) a:not([hidden])')?.click();
  };
  return el;
}

function article(entry) {
  const { id, title, alt, article: body } = entry;
  const topic = groups.find((g) => g.entries.includes(id));
  const i = order.indexOf(id);
  const neighbor = (key, label) => key
    ? `<a href="#read/${key}"><small>${label}</small>${esc(items.get(key).title)}</a>`
    : '<span></span>';
  return `<article class="read-story">
    <small>${esc(topic.name)}　·　${topic.entries.indexOf(id)+1} / ${topic.entries.length}</small>
    <h1>${symbol(id, topic.id, 'read-mark')}${esc(title)}</h1>
    <figure><img width="1280" height="800" alt="${esc(alt)}"></figure>
    ${body.split(/\n\s*\n/).map((p) => `<p>${esc(p.replaceAll('\n',''))}</p>`).join('')}
    <div class="read-next">${neighbor(order[i-1], '上一篇')}${neighbor(order[i+1], '下一篇')}</div>
    <h2>同专题阅读</h2><div class="read-list">${topic.entries.filter((key) => key !== id)
      .map((key) => link(key, topic.id)).join('')}</div></article>`;
}

function updateImage(mode) {
  const image = document.querySelector('#reader figure img');
  if (!image || !current) return;
  image.onerror = () => image.replaceWith(document.createTextNode(image.alt));
  image.src = current[mode];
}

initTheme(() => {
  const menu = document.querySelector('.read-bar select');
  if (menu) menu.value = getThemePref();
  updateImage(resolvedTheme());
});

export function showReading(root, id) {
  const previous = current;
  if (directory && root.contains(directory)) position = root.scrollTop;
  current = items.get(id);
  root.innerHTML = toolbar(current);
  root.querySelector('select').onchange = (event) => updateImage(setThemePref(event.target.value));
  document.title = (current?.title || title) + ' · 概念电台';
  if (current) {
    root.insertAdjacentHTML('beforeend', article(current));
    updateImage(resolvedTheme());
    root.scrollTop = 0;
  } else {
    directory ??= buildDirectory();
    root.append(directory);
    root.scrollTop = position;
  }
  const focus = !current && previous && directory.querySelector(`a[href="#read/${previous.id}"]`);
  const heading = root.querySelector('h1');
  heading.tabIndex = -1;
  (focus?.offsetWidth ? focus : heading).focus({ preventScroll: true });
}
