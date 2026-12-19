import { icon, escapeHtml, conceptArt, poster, button as btn } from './artwork';
import { libraryViews } from './library';
import { topics as library } from './catalog';

export const lists = library.map((x) => x.name);
export const tracks = library.map((x) => x.entries.map((t) => t.term));
export const items = (i) => tracks[i].map((_, j) => i + ',' + j);
export const time = (s) =>
  Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function stage(q, n) {
  return (
    '<div class="stage"><div class="scene-frame">' +
    conceptArt(q, n, 'scene-still') +
    '<canvas hidden width="800" height="500" role="img"></canvas></div></div>'
  );
}
export function renderPage(state, ui, panels, on, listIds) {
  const { q, n, pos, speed, custom, saved, recent } = state;
  const { full, tab, album, category, moreFav, searchText, selected } = ui;
  const { playerCenter, playerDots } = panels;
  const key = () => q + ',' + n;
  const duration = (i, j) => library[i].entries[j].duration;
  function art(i) {
    return poster(i, 'art');
  }
  const toggle = () =>
    btn(
      on ? '暂停' : '播放',
      on ? 'pause' : 'play',
      'togglePlayback()',
      full ? 'go' : '',
    );
  const queue = () => btn('播放队列', 'queue', 'popup()');
  function rows(ids) {
    return ids
      .map((id, k) => {
        const [i, j] = id.split(',').map(Number),
          active = id === key();
        return (
          '<div class="row trackrow"><button class="track ' +
          (active ? 'active' : '') +
          '" data-action="playFrom(' +
          id +
          ')">' +
          conceptArt(i, j) +
          '<span class="num">' +
          (active ? icon('wave') : String(k + 1).padStart(2, '0')) +
          '</span><span>' +
          escapeHtml(tracks[i][j]) +
          '<small>' +
          escapeHtml(lists[i]) +
          '</small></span><small>' +
          time(duration(i, j)) +
          '</small></button><button aria-label="更多操作 ' +
          escapeHtml(tracks[i][j]) +
          '" data-action="options(' +
          id +
          ',' +
          k +
          ')">⋯</button></div>'
        );
      })
      .join('');
  }
  function player() {
    return (
      '<header class="player-top">' +
      btn('收起', 'down', 'collapse()') +
      playerDots() +
      '<button aria-label="播放设置" data-action="playerMenu()">⋯</button></header>' +
      playerCenter() +
      '<div class="player-controls"><input type=range step="0.01" aria-label="进度" max="' +
      duration(q, n) +
      '" value="' +
      pos +
      '" data-seek><div class="times"><small id="elapsed"></small><small id="total">' +
      time(duration(q, n)) +
      '</small></div><nav><button aria-label="播放速度" data-action="speedMenu()">' +
      speed +
      '×</button>' +
      btn('上一个', 'prev', 'step(-1)') +
      toggle() +
      btn('下一个', 'next', 'step(1)') +
      queue() +
      '</nav></div>'
    );
  }
  function views() {
    return libraryViews({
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
    });
  }
  function detail() {
    let ids = listIds(),
      name =
        album === -2
          ? custom[selected].name
          : album === -3
            ? '最近收听'
            : lists[album];
    return (
      '<header>' +
      btn('返回', 'back', 'back()') +
      '<b>' +
      (album >= 0 ? '主题' : album === -2 ? '歌单' : '最近收听') +
      '</b>' +
      (album >= 0
        ? '<button aria-label="' +
          (saved.has(album) ? '取消收藏主题' : '收藏主题') +
          '" data-action="saveList(' +
          album +
          ')">' +
          icon('heart', saved.has(album)) +
          '</button>'
        : album === -2
          ? '<button aria-label="管理歌单" data-action="playlistMenu()">⋯</button>'
          : '<span></span>') +
      '</header><div class="row hero">' +
      art(album >= 0 ? album : q) +
      '<div><h2>' +
      escapeHtml(name) +
      '</h2><small>' +
      ids.length +
      ' 个概念</small></div></div>' +
      (ids.length
        ? '<button class="play-all" data-action="playList()"><span class="round">' +
          icon('play') +
          '</span><span><b>播放全部</b><small>从第一个概念开始</small></span></button>' +
          rows(ids)
        : '<p class="empty">这里还没有概念，到首页选择并加入歌单吧</p>')
    );
  }
  return full
    ? '<section class="player">' + player() + '</section>'
    : '<section>' +
        (album === -1
          ? tab === 'home'
            ? views().home()
            : views().mine()
          : detail()) +
        '</section><footer><i></i><button class="grow" data-action="expand()">' +
        conceptArt(q, n, 'art') +
        '<span>' +
        escapeHtml(tracks[q][n]) +
        '<small>' +
        escapeHtml(lists[q]) +
        '</small></span></button>' +
        toggle() +
        queue() +
        '</footer><div class="bottomnav"><button class="' +
        (tab === 'home' ? 'active' : '') +
        '" data-action="switchTab(&quot;home&quot;)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 10l9-7 9 7v11h-7v-7h-4v7H3z"/></svg><span>首页</span></button><button class="' +
        (tab === 'mine' ? 'active' : '') +
        '" data-action="switchTab(&quot;mine&quot;)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0z"/></svg><span>我的</span></button></div>';
}
