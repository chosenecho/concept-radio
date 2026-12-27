import { escapeHtml, conceptArt, icon } from './artwork';
import { tracks, lists } from './views';
import { speeds, modes } from './storage';
import { moveId } from '../player/queue';
import { themeModes, getThemePref, setThemePref } from './theme';

export function menus({ state, ui, sheet, nav, playback, storage, draw }) {
  const { openSheet, closeSheet } = nav;
  const { key, start } = playback;
  const { custom } = state;
  const persist = () => storage.save(state);
  function changed() {
    closeSheet();
    persist();
    if (!ui.full) draw();
  }
  const contains = (ids, row) =>
    ids.some((value) => storage.concept(value) === storage.concept(row));
  function createList() {
    openSheet({
      title: '新建歌单',
      body: '<form class="playlist-create" data-create-list><label for="playlist-name">歌单名称</label><input id="playlist-name" maxlength="30" placeholder="例如：散步时听" required><small>创建后可以从任意主题添加概念</small><div class="sheet-actions"><button type="button" data-action="closeSheet()">取消</button><button class="create-confirm" type="submit">创建歌单</button></div></form>',
    });
    sheet.querySelector('#playlist-name')?.focus();
  }
  function confirmCreateList() {
    const field = sheet.querySelector('#playlist-name');
    const name = field?.value.trim();
    if (!name) {
      field?.focus();
      return;
    }
    custom.push({ name: name.slice(0, 30), ids: [] });
    changed();
  }
  function addItem(k, i, j) {
    const id = i + ',' + j;
    if (!contains(custom[k].ids, id)) custom[k].ids.push(id);
    changed();
  }
  function createFromSheet(i, j) {
    openSheet({
      title: '新建歌单并加入',
      body:
        '<form class="playlist-create" data-create-from-sheet="' +
        i +
        ',' +
        j +
        '"><label for="playlist-name">歌单名称</label><input id="playlist-name" maxlength="30" placeholder="例如：通勤常听" required><small>将同时加入《' +
        escapeHtml(tracks[i][j]) +
        '》</small><div class="sheet-actions"><button type="button" data-action="closeSheet()">取消</button><button class="create-confirm" type="submit">创建并加入</button></div></form>',
    });
    sheet.querySelector('#playlist-name')?.focus();
  }
  function confirmCreateFromSheet(id) {
    const field = sheet.querySelector('#playlist-name');
    const name = field?.value.trim();
    if (!name) {
      field?.focus();
      return;
    }
    custom.push({ name: name.slice(0, 30), ids: [id] });
    changed();
  }
  function options(i, j, index) {
    const own = ui.album === -2;
    openSheet({
      title: escapeHtml(tracks[i][j]),
      body:
        '<button class="track" data-action="addToList(' +
        i +
        ',' +
        j +
        ')">加入我的歌单</button><button class="track" data-action="enqueue(' +
        i +
        ',' +
        j +
        ',true)">下一条播放</button><button class="track" data-action="enqueue(' +
        i +
        ',' +
        j +
        ',false)">添加到队列末尾</button>' +
        (own
          ? '<button class="track" data-action="listMove(' +
            index +
            ',-1)">在歌单中上移</button><button class="track" data-action="listMove(' +
            index +
            ',1)">在歌单中下移</button><button class="track is-danger" data-action="removeFromList(' +
            index +
            ')">从歌单移除</button>'
          : ''),
    });
  }
  function listMove(i, d) {
    moveId(custom[ui.selected].ids, i, d);
    changed();
  }
  function removeFromList(i) {
    custom[ui.selected].ids.splice(i, 1);
    changed();
  }
  function playlistMenu() {
    openSheet({
      title: '管理歌单',
      body: '<button class="track" data-action="renameList()">重命名</button><button class="track is-danger" data-action="deleteList()">删除歌单</button>',
    });
  }
  function renameList() {
    const current = custom[ui.selected].name;
    openSheet({
      title: '重命名歌单',
      body:
        '<form class="playlist-create" data-rename-list><label for="playlist-name">新名称</label><input id="playlist-name" maxlength="30" value="' +
        escapeHtml(current) +
        '" required><div class="sheet-actions"><button type="button" data-action="closeSheet()">取消</button><button class="create-confirm" type="submit">保存</button></div></form>',
    });
    const field = sheet.querySelector('#playlist-name');
    field?.focus();
    field?.select();
  }
  function confirmRenameList() {
    const field = sheet.querySelector('#playlist-name');
    const name = field?.value.trim();
    if (!name) {
      field?.focus();
      return;
    }
    custom[ui.selected].name = name.slice(0, 30);
    changed();
  }
  function deleteList() {
    openSheet({
      title: '删除歌单',
      body:
        '<p class="sheet-note">确定删除歌单「<b>' +
        escapeHtml(custom[ui.selected].name) +
        '</b>」吗？不会影响正式节目或正在播放的队列。</p><div class="sheet-actions"><button type="button" data-action="closeSheet()">取消</button><button type="button" class="danger-confirm" data-action="confirmDeleteList()">确认删除</button></div>',
    });
  }
  function confirmDeleteList() {
    closeSheet();
    custom.splice(ui.selected, 1);
    persist();
    nav.back();
  }
  function addToList(i = state.q, j = state.n) {
    const id = i + ',' + j;
    openSheet({
      title: '加入歌单',
      body:
        (custom.length
          ? custom
              .map(
                (x, k) =>
                  '<button class="track" data-action="addItem(' +
                  k +
                  ',' +
                  i +
                  ',' +
                  j +
                  ')">' +
                  escapeHtml(x.name) +
                  '<small>' +
                  (contains(x.ids, id) ? '已添加' : x.ids.length + ' 个概念') +
                  '</small></button>',
              )
              .join('')
          : '<p class="sheet-note">还没有歌单，先创建一个。</p>') +
        '<button class="track" data-action="createFromSheet(' +
        i +
        ',' +
        j +
        ')">＋ 新建歌单</button>',
    });
  }
  function popup() {
    openSheet({
      title: '播放队列 · ' + state.playIds.length,
      body:
        '<div class="queue-now">' + conceptArt(state.q,state.n,'art') +
        '<span><small>当前收听</small><b>' + escapeHtml(tracks[state.q][state.n]) + '</b></span>' +
        '<button aria-label="播放或暂停" data-action="togglePlayback()">' + icon(playback.media.active?'pause':'play') + '</button></div>' +
        '<button data-action="queueClear()" style="color:var(--muted);font-size:0.8125rem;">清空其余内容</button>' +
        state.playIds
          .map((id, i) => {
            const [a, b] = id.split(',').map(Number);
            return (
              '<div class="queue-row"><button class="grow" data-action="selectQueue(' +
              i +
              ')">' +
              conceptArt(a,b,'art') + (id === key() ? '▶ ' : '') +
              escapeHtml(tracks[a][b]) +
              '<small>' +
              escapeHtml(lists[a]) +
              '</small></button><button aria-label="上移" data-action="queueMove(' +
              i +
              ',-1)">↑</button><button aria-label="下移" data-action="queueMove(' +
              i +
              ',1)">↓</button><button aria-label="移除" ' +
              (id === key() ? 'disabled' : '') +
              ' data-action="queueRemove(' +
              i +
              ')">×</button></div>'
            );
          })
          .join(''),
    });
  }
  function enqueue(i, j, next) {
    const id = i + ',' + j;
    const at = state.playIds.indexOf(id);
    if (id === key()) {
      closeSheet();
      return;
    }
    if (at >= 0) state.playIds.splice(at, 1);
    const current = state.playIds.indexOf(key());
    state.playIds.splice(next ? current + 1 : state.playIds.length, 0, id);
    closeSheet();
    persist();
  }
  function queueMove(i, d) {
    moveId(state.playIds, i, d);
    persist();
    popup();
  }
  function queueRemove(i) {
    if (state.playIds[i] === key()) return;
    state.playIds.splice(i, 1);
    persist();
    popup();
  }
  function queueClear() {
    state.playIds = [key()];
    persist();
    popup();
  }
  function selectQueue(i) {
    const [a, b] = state.playIds[i].split(',').map(Number);
    closeSheet();
    start(a, b, true);
  }
  function speedMenu() {
    openSheet({
      title: '播放速度',
      body: speeds
        .map(
          (x) =>
            '<button class="track" data-action="setSpeed(' +
            x +
            ')">' +
            x +
            '× ' +
            (state.speed === x ? '✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  function modeMenu() {
    openSheet({
      title: '播放顺序',
      body: modes
        .map(
          (x) =>
            '<button class="track" data-action="setMode(&quot;' +
            x +
            '&quot;)">' +
            x +
            (state.mode === x ? ' ✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  function themeMenu() {
    const pref = getThemePref();
    openSheet({
      title: '外观模式',
      body: themeModes
        .map(
          ([id, label]) =>
            '<button class="track" data-action="setTheme(&quot;' +
            id +
            '&quot;)">' +
            label +
            (pref === id ? ' ✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  function playerMenu() {
    const pref = getThemePref();
    const themeLabel =
      themeModes.find(([id]) => id === pref)?.[1] ?? '跟随系统';
    openSheet({
      title: '播放设置',
      body:
        '<button class="track" data-action="voiceMenu()">人声 <small>' +
        (state.voice === 'Ryan' ? '男声 · Ryan' : '女声 · Serena') +
        '</small></button><button class="track" data-action="modeMenu()">播放顺序 <small>' +
        state.mode +
        '</small></button><button class="track" data-action="themeMenu()">外观模式 <small>' +
        themeLabel +
        '</small></button>',
    });
  }
  function voiceMenu() {
    openSheet({
      title: '选择人声',
      body: [
        ['Serena', '女声 · Serena'],
        ['Ryan', '男声 · Ryan'],
      ]
        .map(
          ([id, name]) =>
            '<button class="track" data-action="setVoice(&quot;' +
            id +
            '&quot;)">' +
            name +
            (state.voice === id ? ' ✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  return {
    confirmCreateList,
    createList,
    confirmCreateFromSheet,
    confirmRenameList,
    confirmDeleteList,
    addItem,
    createFromSheet,
    options,
    listMove,
    removeFromList,
    playlistMenu,
    renameList,
    deleteList,
    addToList,
    popup,
    enqueue,
    queueMove,
    queueRemove,
    queueClear,
    selectQueue,
    speedMenu,
    modeMenu,
    themeMenu,
    playerMenu,
    voiceMenu,
    closeSheet,
    setTheme(value) {
      setThemePref(value);
      if (sheet.open) closeSheet();
      if (!ui.full) draw();
    },
    setVoice(value) {
      closeSheet();
      playback.setVoice(value);
    },
    setSpeed(value) {
      closeSheet();
      playback.setSpeed(value);
      document.querySelector('[data-action="speedMenu()"]').textContent =
        value + '×';
    },
    setMode(value) {
      state.mode = value;
      closeSheet();
      persist();
    },
    retry() {
      closeSheet();
      start(state.q, state.n, false);
    },
  };
}
