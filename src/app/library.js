import { feedback } from './feedback';
import { categories, topics as library } from './catalog';
import { readingCount } from 'virtual:radio';
import { icon, escapeHtml, conceptArt, poster } from './artwork';
import { themeModes, getThemePref, resolvedTheme } from './theme';
import { shelf, articleLink, searchReading, collections } from './shelf';
import { shareButton } from './share';
export function libraryViews({
  pos = 0, scope = 0, collectionTab = -1,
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
      icon('brand') +
      '<h1>概念电台</h1>' + shareButton('radio','分享概念电台') +
      '<button aria-label="切换外观" data-action="toggleTheme()">' + icon(resolvedTheme()==='dark'?'sun':'moon') + '</button>' +
      '</header><div class="search-wrap">' +
      icon('search') +
      '<input id="search" placeholder="搜索专题或概念" value="' +
      escapeHtml(searchText) +
      '" data-search><button aria-label="清空搜索" data-action="clearSearch()">' + icon('clear') + '</button></div><div id="results"></div></div>'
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
    const reading = v && scope !== 1 ? searchReading(v) : '';
    if (v && scope === 2) { topics = []; ids = []; }
    return (
      (!v && recent.length ? '<header><h2>继续收听</h2></header><button class="resume" data-action="resumePlayer()">' + conceptArt(q,n,'resume-symbol') + '<span><b>' + escapeHtml(tracks[q][n]) + '</b><small>' + escapeHtml(lists[q]) + '</small><progress aria-label="收听进度" max="' + library[q].entries[n].duration + '" value="' + pos + '"></progress></span>' + icon('play') + '</button>' : '') +
      (v && readingCount ? '<div class="theme-seg">' + ['全部','可听','图文'].map((t,i)=>`<button aria-pressed="${scope===i}" data-action="searchScope(${i})">${t}</button>`).join('') + '</div>' : '') +
      (!v ? '<header><h2>有声专题</h2><small>' + lists.length + ' 个专题</small></header>' : '') +
      (v ? '' : filters()) +
      (v && ids.length
        ? '<header><h2>有声短讲</h2><small>' +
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
                ',-1)">' + icon('more') + '</button></div>'
              );
            })
            .join('')
        : '') +
      reading +
      (v && topics.length ? '<header><h2>相关有声专题</h2></header>' : '') +
      '<div class=tiles>' +
      topics.map((x) => tile(x.i)).join('') +
      '</div>' +
      (!reading && !topics.length && !ids.length
        ? feedback('search','没找到相关内容','试试更短的关键词，或清除当前筛选。','重新搜索','clearSearch()')
        : '')
    );
  }
  function mine() {
    if (collectionTab >= 0) return collections(saved, collectionTab);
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
      articleLink(shelf.last,'上次阅读') +
      '<header><h2>我的收藏</h2></header>' +
      ['收藏的专题','阅读书签','喜欢的短讲'].map((t,i)=>`<button class="shelf-link" data-action="collection(${i})">${icon(['heart','bookmark','playlist'][i])}<span>${t}</span><small>${[saved.size+shelf.topics.length,shelf.marks.length,shelf.likes.length][i]}</small>${icon('chevron')}</button>`).join('') +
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
        : feedback('favorites','还没有收藏专题','点一下专题上的爱心，喜欢的内容就会留在这里。','浏览专题','resetSearch()')) +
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
        : feedback('playlist','还没有歌单','创建歌单，把想听的概念放在一起。','新建歌单','createList()')) +
      '</div>'
    );
  }
  return { home, mine, filtered };
}
