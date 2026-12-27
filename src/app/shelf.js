import { feedback } from './feedback';
import { icon, escapeHtml as esc, topicPoster, conceptArt } from './artwork';
import { topics } from './catalog';

const key = 'concept-radio-shelf-v1';
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data?.likes)) return data;
  } catch { /* Private browsing may block storage. */ }
  return { likes: [] };
}
export const shelf = load();
export function persist() {
  try { localStorage.setItem(key, JSON.stringify(shelf)); }
  catch {
    if (!document.querySelector('.storage-warning'))
      document.body.insertAdjacentHTML('afterbegin','<div role="alert" class="storage-warning">本次收藏无法保存</div>');
  }
}
export function flip(list, id) {
  const i = list.indexOf(id);
  if (i < 0) list.unshift(id);
  else list.splice(i, 1);
  persist();
}
export function collections(saved, tab) {
  const tabs = ['专题','短讲'].map((t,i) =>
    `<button aria-pressed="${i===tab}" data-action="collection(${i})">${t}</button>`).join('');
  let rows = '';
  if (tab === 0) {
    for (const i of [...saved].reverse()) {
      const g = topics[i];
      rows += `<button class="shelf-link" data-action="openTopic(${i})">${topicPoster(g.id,'tiny-cover',g.entries[0].cover)}<span>${esc(g.name)}</span>${icon('chevron')}</button>`;
    }
  } else topics.forEach((g,i) => g.entries.forEach((e,j) => {
    if (shelf.likes.includes(e.id))
      rows += `<button class="shelf-link" data-action="playFrom(${i},${j})">${conceptArt(i,j,'art')}<span>${esc(e.term)}<small>${esc(g.name)}</small></span>${icon('play')}</button>`;
  }));
  return `<header><button aria-label="返回" data-action="back()">${icon('back')}</button><h2>我的收藏</h2><span></span></header><div class="theme-seg">${tabs}</div>${rows || feedback('favorites',tab ? '还没有喜欢的短讲' : '还没有收藏专题','点一下爱心就能收藏。','浏览专题','resetSearch()')}`;
}
