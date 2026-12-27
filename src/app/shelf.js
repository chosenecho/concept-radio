import { feedback } from './feedback';
import { entries, groups } from 'virtual:reading';
import { icon, escapeHtml as esc, topicPoster, conceptArt } from './artwork';
import { topics } from './catalog';
import { symbol } from './symbols';

const key = 'concept-radio-shelf-v1';
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && ['marks','likes','topics'].every(k => Array.isArray(data[k]))) return data;
  } catch { /* Private browsing may block storage. */ }
  return { marks: [], likes: [], topics: [] };
}
export const shelf = load();
export function persist() {
  try { localStorage.setItem(key, JSON.stringify(shelf)); }
  catch {
    if (!document.querySelector('.storage-warning'))
      document.body.insertAdjacentHTML('afterbegin','<div role="alert" class="storage-warning">本次阅读记录和收藏无法保存</div>');
  }
}
export function flip(list, id) {
  const i = list.indexOf(id);
  if (i < 0) list.unshift(id);
  else list.splice(i, 1);
  persist();
}
const articles = new Map(entries.map(e => [e.id,e]));
const owner = new Map(groups.flatMap(g => g.entries.map(id => [id,g])));
export function articleLink(id, caption) {
  const e = articles.get(id);
  if (!e) return '';
  const g = owner.get(id);
  return `<a class="shelf-link" href="#read/${id}">${symbol(id,g.id,'art')}<span>${esc(e.title)}<small>${esc(caption || g.name)}</small></span>${icon('chevron')}</a>`;
}
export function topicLink(g) {
  return `<a class="shelf-link" href="#read/${g.id}">${topicPoster(g.id,'tiny-cover')}<span>${esc(g.name)}<small>${esc(g.category)}</small></span>${icon('chevron')}</a>`;
}
export function searchReading(q) {
  const hits = entries.filter(e => (e.id + e.title).toLowerCase().includes(q));
  const related = groups.filter(g => (g.name + g.category).toLowerCase().includes(q));
  return (hits.length ? `<header><h2>图文阅读</h2><small>${hits.length} 篇</small></header>` + hits.map(e => articleLink(e.id)).join('') : '') +
    (related.length ? '<header><h2>图文专题</h2></header>' + related.map(topicLink).join('') : '');
}
export function collections(saved, tab) {
  const tabs = ['专题','书签','短讲'].map((t,i) =>
    `<button aria-pressed="${i===tab}" data-action="collection(${i})">${t}</button>`).join('');
  let rows = '';
  if (tab === 0) {
    for (const i of [...saved].reverse()) {
      const g = topics[i];
      rows += `<button class="shelf-link" data-action="openTopic(${i})">${topicPoster(g.id,'tiny-cover',g.entries[0].cover)}<span>${esc(g.name)}</span>${icon('chevron')}</button>`;
    }
    rows += groups.filter(g => shelf.topics.includes(g.id)).map(topicLink).join('');
  } else if (tab === 1) rows = shelf.marks.map(id => articleLink(id)).join('');
  else topics.forEach((g,i) => g.entries.forEach((e,j) => {
    if (shelf.likes.includes(e.id))
      rows += `<button class="shelf-link" data-action="playFrom(${i},${j})">${conceptArt(i,j,'art')}<span>${esc(e.term)}<small>${esc(g.name)}</small></span>${icon('play')}</button>`;
  }));
  return `<header><button aria-label="返回" data-action="back()">${icon('back')}</button><h2>我的收藏</h2><span></span></header><div class="theme-seg">${tabs}</div>${rows || (tab === 1 ? feedback('reading','还没有书签','点一下书签，方便下次找到这一篇。','浏览图文','#read') : feedback('favorites',tab ? '还没有喜欢的短讲' : '还没有收藏专题','点一下爱心就能收藏。','浏览专题','resetSearch()'))}`;
}
