import { categories, topics as library } from './catalog';
import { readingCount } from 'virtual:radio';
import { icon, escapeHtml, conceptArt, poster } from './artwork';
import { themeModes, getThemePref, resolvedTheme } from './theme';
export function libraryViews({
  category,
  moreFav,
  saved,
  searchText,
  custom,
  recent,
  q,
  n,
  lists,
  tracks,
  items,
}) {
  function allowed(i) {
    return !category || category === library[i].group;
  }
  function filters() {
    return (
      '<div class=filters>' +
      ['全部', ...categories]
        .map(
          (x, i) =>
            '<button aria-label="' +
            escapeHtml(x) +
            '" aria-pressed="' +
            (i === category) +
            '" data-action="filterBy(' +
            i +
            ')">' +
            escapeHtml(x.replace(/^物理学 · /, '')) +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }
  function tile(i) {
    return (
      '<div class=tile><button class=topicLink data-action="openTopic(' +
      i +
      ')"><div class=print>' +
      poster(i) +
      '</div><b>' +
      escapeHtml(lists[i]) +
      '</b><small>' +
      tracks[i].length +
      ' 个概念' +
      '</small></button><button class=heart aria-pressed="' +
      saved.has(i) +
      '" aria-label="' +
      (saved.has(i) ? '取消收藏' : '收藏') +
      escapeHtml(lists[i]) +
      '" data-action="saveList(' +
      i +
      ')">' +
      icon('heart', saved.has(i)) +
      '</button></div>'
    );
  }
  function home() {
    return (
      '<div class=library><header class="brand">' +
      icon('wave') +
      '<h1>概念电台</h1>' +
      (readingCount ? '<a class="read-link" href="#read">' + icon('book') + '图文阅读</a>' : '') +
      '</header><div class="search-wrap">' +
      icon('search') +
      '<input id="search" placeholder="搜索主题或概念" value="' +
      escapeHtml(searchText) +
      '" data-search><button aria-label="清空搜索" data-action="clearSearch()">×</button></div><div id="results"></div></div>'
    );
  }
  function filtered() {
    let v = searchText.trim().toLowerCase();
    let topics = lists
      .map((name, i) => ({ name, i }))
      .filter((x) => allowed(x.i) && (!v || x.name.toLowerCase().includes(v)));
    let ids = v
      ? lists
          .flatMap((_, i) => items(i))
          .filter((id) => {
            let [i, j] = id.split(',');
            return allowed(+i) && tracks[i][j].toLowerCase().includes(v);
          })
      : [];
    return (
      filters() +
      '<div class=tiles>' +
      topics.map((x) => tile(x.i)).join('') +
      '</div>' +
      (v
        ? '<header><h2>概念</h2><small>' +
          ids.length +
          ' 个</small></header>' +
          ids
            .map((id) => {
              let [i, j] = id.split(',').map(Number);
              return (
                '<div class="row"><button class="grow" data-action="playFrom(' +
                id +
                ')">' +
                conceptArt(i, j) +
                '<span>' +
                escapeHtml(tracks[i][j]) +
                '<small>' +
                escapeHtml(lists[i]) +
                '</small></span></button><button aria-label="更多操作 ' +
                escapeHtml(tracks[i][j]) +
                '" data-action="options(' +
                id +
                ',-1)">⋯</button></div>'
              );
            })
            .join('')
        : '') +
      (!topics.length && !ids.length
        ? '<p class="empty">没有找到相关内容</p>'
        : '')
    );
  }
  function mine() {
    const [ri, rj] = recent[0] ? recent[0].split(',').map(Number) : [q, n];
    return (
      '<div class=library><header><h1>我的</h1><button data-action="showCollection(&quot;recent&quot;)">最近收听 ›</button></header>' +
      (recent.length
        ? '<button class=resume data-action="start(' +
          ri +
          ',' +
          rj +
          ')">' +
          conceptArt(ri, rj, 'resume-symbol') +
          '<span><small>继续收听</small><b>' +
          escapeHtml(tracks[ri][rj]) +
          '</b><small>' +
          escapeHtml(lists[ri]) +
          '</small></span>' +
          icon('play') +
          '</button>'
        : '') +
      '<header><h2>外观</h2><small>' +
      (resolvedTheme() === 'dark' ? '当前深色' : '当前浅色') +
      '</small></header>' +
      '<div class="theme-seg" role="group" aria-label="外观模式">' +
      themeModes
        .map(
          ([id, label]) =>
            '<button aria-pressed="' +
            (getThemePref() === id) +
            '" data-action="setTheme(&quot;' +
            id +
            '&quot;)">' +
            label +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<header><h2>收藏的主题</h2>' +
      (saved.size > 2
        ? '<button data-action="toggleFav()">' +
          (moreFav ? '收起' : '全部 ' + saved.size + ' ›') +
          '</button>'
        : '') +
      '</header>' +
      (saved.size
        ? '<div class=tiles>' +
          [...saved]
            .reverse()
            .slice(0, moreFav ? saved.size : 2)
            .map(tile)
            .join('') +
          '</div>'
        : '<button class=blank data-action="resetSearch()">' +
          icon('heart') +
          '去首页收藏感兴趣的主题 ›</button>') +
      '<header><h2>我的歌单</h2><button class="create-list" data-action="createList()">＋ 新建</button></header>' +
      (custom.length
        ? custom
            .map(
              (x, i) =>
                '<button class="track own-list" data-action="openList(' +
                i +
                ')"><span class="playlist-icon">♫</span><span>' +
                escapeHtml(x.name) +
                '<small>' +
                x.ids.length +
                ' 个概念</small></span><span class="chevron">›</span></button>',
            )
            .join('')
        : '<p class="empty">创建歌单，把想听的概念放在一起。</p>') +
      '</div>'
    );
  }
  return { home, mine, filtered };
}
