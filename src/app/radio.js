import { feedback, imageFailure } from './feedback';
import { icon } from './artwork';
import { secondsAt } from '../player/position';
import { shareCard } from './share';
import { topics } from './catalog';
import { createStorage } from './storage';
import { navigation } from './navigation';
import { menus } from './menus';
import { libraryViews } from './library';
import { items, lists, tracks, renderPage, time, stage } from './views';
import { createPlayback } from '../player/playback';
import { createPanels } from '../player/subtitles';
import { bindGestures, bindFilterDrag } from '../player/gestures';
import { shelf, flip } from './shelf';
import { initTheme, setThemePref, resolvedTheme } from './theme';

const TOPIC_AMBIENT = {
  'TP-001': '#7458d6',
  'TP-002': '#d95738',
  'TP-003': '#1f8a64',
  'TP-004': '#c27b19',
  'TP-005': '#b53f7b',
  'TP-006': '#148f89',
  'TP-007': '#356fcd',
  'TP-008': '#218cac',
  'TP-009': '#a552bc',
  'TP-010': '#6d952d',
  'TP-011': '#666acb',
  'TP-012': '#da5368',
  'TP-013': '#319bc9',
  'TP-014': '#c98231',
  'TP-015': '#7f31c9',
  'TP-016': '#31bfc9',
  'TP-017': '#c93152',
  'TP-018': '#316bc9',
  'TP-019': '#bf31c9',
  'TP-020': '#31c970',
  'TP-021': '#8cc931',
  'TP-022': '#c93182',
  'TP-023': '#c95431',
  'TP-024': '#c9a631',
  'TP-025': '#31c9a6',
  'TP-026': '#4dc931',
  'TP-027': '#3d31c9',
  'TP-028': '#318ac9',
  'TP-029': '#c93136',
};

const main = document.querySelector('main');
const sheet = document.querySelector('dialog');
const audio = document.querySelector('audio');
const nav = navigation(main, sheet);
const storage = createStorage(topics, () => {
  if (document.querySelector('.storage-warning')) return;
  document.body.insertAdjacentHTML(
    'afterbegin',
    '<div class="storage-warning" role="alert">无法保存本地记录，本次进度可能丢失</div>',
  );
});
const state = storage.restore();
const ui = {
  tab: 'home',
  collectionTab: -1,
  scope: 0,
  album: -1,
  selected: 0,
  full: false,
  searchText: '',
  category: 0,
  moreFav: false,
};
const playback = createPlayback({
  topics,
  state,
  storage,
  audio,
  sync,
  status,
  render(open) {
    if (open && !ui.full && !main.hidden) expand();
    else draw();
  },
  failed() {
    nav.openSheet({
      title: '音频加载失败',
      body: navigator.onLine
        ? feedback('audio','暂时无法播放','这段音频未能加载，请稍后重试。','重新播放','retry()')
        : feedback('offline','网络连接中断','检查网络连接后，再试一次。','重新连接','retry()'),
    });
  },
});
const panels = createPanels({
  entry: playback.entry,
  position: () => state.pos,
  topicName: () => lists[state.q],
  stage: () => stage(state.q, state.n),
  seek: playback.seek,
});

function status(phase, active) {
  main.dataset.playback = phase;
  const queueToggle = sheet.querySelector('.queue-now button');
  if (queueToggle) queueToggle.innerHTML = icon(active ? 'pause' : 'play');
  const miniToggle = document.querySelector('#reading-mini [data-action="togglePlayback()"]');
  if (miniToggle) {
    miniToggle.innerHTML = icon(active ? 'pause' : 'play');
    miniToggle.setAttribute('aria-label',active?'暂停':'播放');
  }
  const toggle = main.querySelector('[data-action="togglePlayback()"]');
  if (toggle) {
    toggle.setAttribute('aria-label', active ? '暂停' : '播放');
    toggle.innerHTML = icon(active ? 'pause' : 'play');
  }
}

let preview = null;
function sync() {
  const mini = document.querySelector('#reading-mini');
  if (mini) {
    const entry = playback.entry();
    mini.hidden = !state.recent.length && !audio.currentSrc;
    mini.querySelector('b').textContent = entry.term;
    mini.querySelector('small').textContent = time(state.pos) + ' / ' + time(entry.duration);
  }
  const duration = playback.entry().duration;
  const value = preview ?? state.pos;
  const resume = main.querySelector('.resume progress');
  if (resume) resume.value = value;
  const progress = (value / duration) * 100 + '%';
  if (ui.full) {
    const input = main.querySelector('[data-seek]');
    input.max = duration;
    if (preview === null) input.value = state.pos;
    input.style.setProperty('--progress', progress);
    main.querySelector('#elapsed').textContent = time(value);
    main.querySelector('#total').textContent = time(duration);
    panels.updateSubtitle();
  } else main.querySelector('footer i').style.width = progress;
}
function listIds() {
  if (ui.album === -2) return state.custom[ui.selected].ids;
  if (ui.album === -3) return state.recent;
  return items(ui.album);
}
function results(offset) {
  const target = main.querySelector('#results');
  if (!target) return;
  const old = offset ?? target.querySelector('.filters')?.scrollLeft ?? 0;
  target.innerHTML = libraryViews({
    ...ui,
    ...state,
    lists,
    tracks,
    items,
  }).filtered();
  const bar = target.querySelector('.filters');
  if (!bar) return;
  const selected = bar.querySelector('[aria-pressed=true]');
  bar.scrollLeft = old;
  const bounds = bar.getBoundingClientRect();
  const rect = selected.getBoundingClientRect();
  if (rect.left < bounds.left + 16)
    bar.scrollLeft += rect.left - bounds.left - 16;
  else if (rect.right > bounds.right - 16)
    bar.scrollLeft += rect.right - bounds.right + 16;
  bindFilterDrag(bar);
}

const scroll = new Map();
let filterOffset = 0;
function draw(top) {
  preview = null;
  document.documentElement.style.setProperty(
    '--ambient',
    TOPIC_AMBIENT[topics[state.q]?.id] ?? '#7458d6',
  );
  filterOffset = main.querySelector('.filters')?.scrollLeft ?? filterOffset;
  const old = main.querySelector('section');
  if (old?.dataset.page) scroll.set(old.dataset.page, old.scrollTop);
  const action = nav.source();
  panels.remember();
  main.innerHTML = renderPage(
    state,
    ui,
    panels,
    playback.media.active,
    listIds,
  );
  if (!ui.full) {
    results(filterOffset);
    const page =
      ui.tab + '/' + ui.album + '/' + (ui.album === -2 ? ui.selected : '');
    main.firstChild.dataset.page = page;
    main.firstChild.scrollTop = top ?? scroll.get(page) ?? 0;
  } else panels.restore();
  sync();
  status(playback.media.phase, playback.media.active);
  if (action && !sheet.open) nav.focus(action, 'section button');
}
function expand() {
  if (ui.full) return;
  nav.push(() => {
    ui.full = false;
    draw();
  });
  ui.full = true;
  draw();
  main.firstChild.classList.add('enter');
  nav.focus('collapse()');
}
function detail(album, selected = 0) {
  nav.push(() => {
    ui.album = -1;
    draw();
  });
  ui.album = album;
  ui.selected = selected;
  draw(0);
  nav.focus('back()');
}
function switchTab(tab) {
  if (ui.album !== -1) nav.back();
  if (ui.collectionTab >= 0) nav.back();
  ui.tab = tab;
  draw();
}

const actions = {
  ...menus({ state, ui, sheet, nav, playback, storage, draw }),
  setPanel: panels.setPanel,
  seekSubtitle: panels.seekSubtitle,
  followSubtitle: panels.followSubtitle,
  start: playback.start,
  step: playback.step,
  togglePlayback: playback.togglePlayback,
  back: nav.back,
  collapse: nav.back,
  expand,
  switchTab,
  shareCard: (id) => shareCard(nav,id),
  resumePlayer() {
    if (!playback.media.active) playback.togglePlayback();
    expand();
  },
  toggleTheme() {
    setThemePref(resolvedTheme()==='dark'?'light':'dark');
    draw();
  },
  collection(i) {
    if (ui.collectionTab < 0) nav.push(() => { ui.collectionTab = -1; draw(); });
    ui.collectionTab = i;
    draw(0);
  },
  likeTrack() {
    flip(shelf.likes, playback.entry().id);
    draw();
  },
  searchScope(i) {
    ui.scope = i;
    ui.category = 0;
    results();
  },
  openTopic(i) {
    detail(i);
  },
  openList(i) {
    detail(-2, i);
  },
  showCollection() {
    detail(-3);
  },
  playList() {
    state.playIds = listIds().slice();
    playback.start(...state.playIds[0].split(',').map(Number));
  },
  playFrom(i, j) {
    state.playIds = ui.album === -1 ? items(i) : listIds().slice();
    playback.start(i, j);
  },
  saveList(i) {
    if (state.saved.has(i)) state.saved.delete(i);
    else state.saved.add(i);
    storage.save(state);
    draw();
  },
  toggleFav() {
    ui.moreFav = !ui.moreFav;
    draw();
  },
  resetSearch() {
    ui.category = 0;
    ui.searchText = '';
    switchTab('home');
  },
  clearSearch() {
    const input = main.querySelector('#search');
    ui.scope = 0;
    input.value = ui.searchText = '';
    results();
    input.focus();
  },
  filterBy(i) {
    ui.category = i;
    draw(0);
  },
};
document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const [, name, args] = action.match(/^(\w+)\((.*)\)$/);
  if (Object.hasOwn(actions, name))
    actions[name](...JSON.parse('[' + args + ']'));
});
main.addEventListener(
  'error',
  ({ target }) => {
    if (!(target instanceof HTMLImageElement) || !target.matches('.illustration'))
      return;
    imageFailure(target, () => target.dataset[resolvedTheme()]);
  },
  true,
);
main.addEventListener('input', ({ target }) => {
  if (target.matches('[data-seek]')) {
    preview = target.valueAsNumber;
    sync();
  }
  if (target.matches('[data-search]')) {
    ui.searchText = target.value;
    ui.category = 0;
    if (!target.value) ui.scope = 0;
    results();
  }
});
main.addEventListener('change', ({ target }) => {
  if (!target.matches('[data-seek]')) return;
  preview = null;
  playback.seek(target.valueAsNumber);
});
main.addEventListener('pointercancel', () => {
  if (preview !== null) {
    preview = null;
    sync();
  }
});
sheet.addEventListener('submit', (event) => {
  if (event.target.matches('[data-create-list]')) {
    event.preventDefault();
    actions.confirmCreateList();
  } else if (event.target.matches('[data-create-from-sheet]')) {
    event.preventDefault();
    actions.confirmCreateFromSheet(event.target.dataset.createFromSheet);
  } else if (event.target.matches('[data-rename-list]')) {
    event.preventDefault();
    actions.confirmRenameList();
  }
});
window.addEventListener('reading-view', () => {
  if (!main.hidden) draw();
  else { sync(); status(playback.media.phase, playback.media.active); }
});
bindGestures(main, () => ui.full, panels.currentPanel, panels.setPanel, expand);
initTheme(() => {
  // Only the appearance controls need new labels. Keep the search input mounted.
  if (main.querySelector('.theme-seg')) draw();
});
setInterval(() => {
  if (playback.media.active) playback.checkpoint();
}, 3000);
window.addEventListener('pagehide', playback.checkpoint);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) playback.checkpoint();
});
draw();

// Shared links select a published item without starting audio or marking it heard.
const linked = new URLSearchParams(location.search).get('listen') ||
  location.pathname.match(/^\/share\/((?:TP|CR)-\d+)\/?$/)?.[1];
if (linked) {
  const i = topics.findIndex(t => t.id === linked || t.entries.some(e => e.id === linked));
  if (i >= 0) {
    history.replaceState(history.state, '', '/');
    const j = topics[i].entries.findIndex(e => e.id === linked);
    if (j < 0) detail(i);
    else {
      const e = topics[i].entries[j];
      state.q = i;
      state.n = j;
      state.pos = secondsAt(e, state.voice, state.positions[e.id]);
      if (!state.playIds.includes(i + ',' + j)) state.playIds = [i + ',' + j, ...state.playIds];
      expand();
    }
  }
}
