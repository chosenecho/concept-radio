import { escapeHtml, icon } from '../app/artwork';
import { shelf } from '../app/shelf';
import { cueAt } from './position';

export function createPanels({ entry, position, topicName, stage, seek }) {
  const subtitleParts = () => entry().lines.map((x) => x.text);
  const subtitleIndex = () => cueAt(entry().lines, position());
  let playerPanel = 0,
    subtitleFollow = true,
    top = 0,
    shownId;
  let programmatic = false;
  const box = () => document.querySelector('[data-subtitles]');
  function updateSubtitle() {
    const index = subtitleIndex();
    const line = document.querySelector('#subtitle-line');
    const text = entry().lines[index].text;
    if (line && line.textContent !== text) line.textContent = text;
    const current = box()?.querySelector('.current');
    if (!current || +current.dataset.subtitle === index) return;
    current.classList.remove('current');
    box()
      .querySelector('[data-subtitle="' + index + '"]')
      .classList.add('current');
    if (subtitleFollow && playerPanel === 1) followSubtitle();
  }
  function playerCenter() {
    let parts = subtitleParts(),
      current = subtitleIndex();
    return (
      '<div class="player-center"><div class="panel-track" style="transform:translateX(-' +
      playerPanel * 50 +
      '%)"><div class="visual-panel">' +
      stage() +
      '<div class="concept-info"><div><h1>' +
      escapeHtml(entry().term) +
      '</h1><small>' +
      escapeHtml(topicName()) +
      '</small></div><button data-action="likeTrack()" aria-label="收藏短讲" aria-pressed="' +
      shelf.likes.includes(entry().id) + '">' + icon('heart',shelf.likes.includes(entry().id)) +
      '</button><button aria-label="加入歌单" data-action="addToList()">' +
      icon('plus') +
      '</button></div><button class="subtitle-preview" data-action="setPanel(1)"><span id="subtitle-line">' +
      escapeHtml(parts[current]) +
      '</span><small>左滑查看完整字幕</small></button></div><div class="reading-panel"><div class="reading-heading"><h1>' +
      escapeHtml(entry().term) +
      '</h1><small>' +
      escapeHtml(topicName()) +
      '</small></div><div class="subtitle-window"><div class="full-subtitles" data-subtitles>' +
      parts
        .map(
          (x, i) =>
            '<button class="' +
            (i === current ? 'current' : '') +
            '" data-subtitle="' +
            i +
            '" data-action="seekSubtitle(' +
            i +
            ')">' +
            escapeHtml(x) +
            '</button>',
        )
        .join('') +
      '</div></div><button class="return-current" data-action="followSubtitle()">回到当前</button></div></div></div>'
    );
  }
  function panelTabs() {
    return (
      '<div class="panel-tabs"><button aria-label="概念画面" aria-pressed="' +
      (playerPanel === 0) +
      '" class="' +
      (playerPanel === 0 ? 'active' : '') +
      '" data-action="setPanel(0)">图解</button><button aria-label="完整字幕" aria-pressed="' +
      (playerPanel === 1) +
      '" class="' +
      (playerPanel === 1 ? 'active' : '') +
      '" data-action="setPanel(1)">文稿</button></div>'
    );
  }

  function followFlag(enabled) {
    subtitleFollow = enabled;
    const button = document.querySelector('.return-current');
    button.classList.toggle('visible', !enabled);
    button.inert = enabled;
  }
  function followSubtitle(smooth = true) {
    const list = box();
    const el = list?.querySelector('.current');
    if (!el) return;
    followFlag(true);
    const offset =
      el.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const target =
      list.scrollTop + offset - (list.clientHeight - el.clientHeight) / 2;
    const bounded = Math.max(
      0,
      Math.min(target, list.scrollHeight - list.clientHeight),
    );
    programmatic = Math.abs(list.scrollTop - bounded) > 0.5;
    list.scrollTo({
      top: target,
      behavior:
        smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'smooth'
          : 'instant',
    });
  }
  function activate() {
    const track = document.querySelector('.panel-track');
    for (const [i, child] of Array.from(track.children).entries())
      child.inert = i !== playerPanel;
    track.style.transform = 'translateX(-' + playerPanel * 50 + '%)';
    document.querySelectorAll('.panel-tabs button').forEach((button, i) => {
      button.classList.toggle('active', i === playerPanel);
      button.setAttribute('aria-pressed', String(i === playerPanel));
    });
    track.dispatchEvent(new Event('panelchange', { bubbles: true }));
  }
  function setPanel(p) {
    if (playerPanel === p) return;
    const moveFocus = document.activeElement?.closest('.panel-track');
    playerPanel = p;
    activate();
    if (moveFocus)
      document
        .querySelector('.panel-tabs .active')
        .focus({ preventScroll: true });
    if (p === 1) followSubtitle();
  }
  function remember() {
    if (box()) top = box().scrollTop;
  }
  function restore() {
    const list = box();
    if (shownId !== entry().id) {
      shownId = entry().id;
      subtitleFollow = true;
      top = 0;
    }
    activate();
    followFlag(subtitleFollow);
    programmatic = false;
    const interrupt = () => {
      programmatic = false;
    };
    for (const event of [
      'wheel',
      'touchmove',
      'pointerdown',
      'keydown',
      'scrollend',
    ])
      list.addEventListener(event, interrupt);
    list.addEventListener('scroll', () => {
      if (!programmatic && subtitleFollow) followFlag(false);
    });
    if (playerPanel === 1 && subtitleFollow) followSubtitle(false);
    else if (!subtitleFollow) list.scrollTop = top;
  }
  return {
    playerCenter,
    panelTabs,
    updateSubtitle,
    setPanel,
    remember,
    restore,
    seekSubtitle(i) {
      seek(entry().lines[i].start);
      followSubtitle();
    },
    followSubtitle,
    currentPanel: () => playerPanel,
  };
}
