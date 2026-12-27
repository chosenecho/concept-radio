import { feedback } from './feedback';
import {
  icon,
  escapeHtml,
  conceptArt,
  poster,
  button as btn,
} from './artwork';
import { resolvedTheme } from './theme';
import { libraryViews } from './library';
import { topics as library } from './catalog';

import { readingCount } from 'virtual:radio';
import { shareButton } from './share';
export const lists = library.map((x) => x.name);
export const tracks = library.map((x) => x.entries.map((t) => t.term));
export const items = (i) => tracks[i].map((_, j) => i + ',' + j);
export const time = (s) =>
  Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function stage(q, n) {
  const { id, cover, darkCover = cover, alt } = library[q].entries[n];
  const light = escapeHtml(cover);
  const dark = escapeHtml(darkCover);
  const src = resolvedTheme() === 'dark' ? dark : light;
  return (
    '<div class="stage">' +
    `<img class="illustration" data-concept="${id}" width="1280" height="800" src="${src}" data-light="${light}" data-dark="${dark}" alt="${escapeHtml(alt)}" draggable="false">` +
    '</div>'
  );
}
export function renderPage(state, ui, panels, on, listIds) {
  const { q, n, pos, speed, custom, saved, recent } = state;
  const { full, tab, album, category, moreFav, searchText, selected } = ui;
  const { playerCenter, panelTabs } = panels;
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
          '<span>' +
          escapeHtml(tracks[i][j]) +
          (album < 0 ? '<small>' + escapeHtml(lists[i]) + '</small>' : '') +
          '</span><small>' +
          time(duration(i, j)) +
          '</small></button><button aria-label="更多操作 ' +
          escapeHtml(tracks[i][j]) +
          '" data-action="options(' +
          id +
          ',' +
          k +
          ')">' + icon('more') + '</button></div>'
        );
      })
      .join('');
  }
  function player() {
    return (
      '<header class="player-top">' +
      btn('收起', 'down', 'collapse()') +
      panelTabs() + shareButton(library[q].entries[n].id,'分享单篇') +
      '<button aria-label="播放设置" data-action="playerMenu()">' +
      icon('sliders') +
      '</button></header>' +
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
      collectionTab: ui.collectionTab,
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
      (album >= 0 ? '专题' : album === -2 ? '歌单' : '最近收听') +
      '</b>' +
      (album >= 0
        ? shareButton(library[album].id,'分享专题') + '<button aria-label="' +
          (saved.has(album) ? '取消收藏主题' : '收藏主题') +
          '" data-action="saveList(' +
          album +
          ')">' +
          icon('heart', saved.has(album)) +
          '</button>'
        : album === -2
          ? '<button aria-label="管理歌单" data-action="playlistMenu()">' + icon('more') + '</button>'
          : '<span></span>') +
      '</header><div class="row hero' + (album>=0?' topic-hero':'') + '">' +
      (album >= 0 ? art(album) : icon(album === -2 ? 'playlist' : 'history')) +
      '<div><h2>' +
      escapeHtml(name) +
      '</h2><small>' +
      ids.length +
      ' 个概念</small></div></div>' +
      (ids.length
        ? '<button class="play-all" data-action="playList()"><span class="round">' +
          icon('play') +
          '</span><span><b>从头收听</b><small>从第一个概念开始</small></span></button>' +
          rows(ids)
        : album === -3 ? feedback('history','还没有收听记录','从一段短讲开始，随时回来接着听。','去听短讲','resetSearch()')
          : feedback('playlist','歌单还是空的','在短讲的更多菜单里选择加入歌单。','选择短讲','resetSearch()'))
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
        '" data-action="switchTab(&quot;home&quot;)">' + icon('home') + '<span>首页</span></button>' +
        (readingCount ? '<a href="#read" class="read-link">' + icon('book') + '<span>图文</span></a>' : '') +
        '<button class="' +
        (tab === 'mine' ? 'active' : '') +
        '" data-action="switchTab(&quot;mine&quot;)">' + icon('user') + '<span>我的</span></button></div>';
}
