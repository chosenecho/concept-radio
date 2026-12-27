// Independent UI appearance preference. Never stored inside concept-radio-v4
// so playback record migrations remain unaffected.
const storageKey = 'concept-radio-theme';
export const themeModes = [
  ['system', '跟随系统'],
  ['light', '浅色'],
  ['dark', '深色'],
];
const darkMedia = matchMedia('(prefers-color-scheme: dark)');

export function getThemePref() {
  try {
    const value = localStorage.getItem(storageKey);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function resolvedTheme(pref = getThemePref()) {
  if (pref === 'light' || pref === 'dark') return pref;
  return darkMedia.matches ? 'dark' : 'light';
}

export function applyTheme(pref = getThemePref()) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = pref === 'system' ? 'light dark' : pref;
  const eff = resolvedTheme(pref);
  // Switch the open illustration without rebuilding the player or losing the cue.
  const image = document.querySelector('img.illustration');
  if (image && image.getAttribute('src') !== image.dataset[eff])
    image.src = image.dataset[eff];
  const barColor = eff === 'dark' ? '#0c0c0f' : '#f2f1ed';
  document.querySelectorAll('meta[name="theme-color"]').forEach((tag) => {
    tag.content = barColor;
  });
  return eff;
}

export function setThemePref(pref) {
  const next = pref === 'light' || pref === 'dark' ? pref : 'system';
  try {
    if (next === 'system') localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, next);
  } catch {
    // Theme still applies in memory when storage is blocked.
  }
  return applyTheme(next);
}

export function initTheme(onChange = () => {}) {
  applyTheme();
  darkMedia.addEventListener('change', () => {
    if (getThemePref() === 'system') {
      applyTheme('system');
      onChange();
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) {
      applyTheme();
      onChange();
    }
  });
}
