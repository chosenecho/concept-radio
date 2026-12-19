(() => {
  const manifest = window.m0Manifest;
  // A dedicated origin starts with a saved legacy queue. Never overwrite real resume data.
  if (localStorage.getItem('concept-radio-session-v3') === null) {
    const ids = manifest.tracks.map(track => track.id);
    localStorage.setItem('concept-radio-session-v3', JSON.stringify({
      version: 3, sourceId: 'preset:l1-core', queueTermIds: ids, cursorIndex: 0,
      currentTermId: ids[0], contentVersion: '1.0.0', upNextIds: [],
    }));
  }
  const key = 'm0.' + manifest.build;
  const events = JSON.parse(localStorage.getItem(key) || '[]');
  const record = (type, extra = {}) => {
    const a = window.m0Audio;
    events.push({
      type, at: Date.now(), visibility: document.visibilityState, online: navigator.onLine,
      src: a?.currentSrc || a?.src, time: a?.currentTime, duration: a?.duration,
      rate: a?.playbackRate, paused: a?.paused, error: a?.error?.code, ...extra,
    });
    try { localStorage.setItem(key, JSON.stringify(events)); }
    catch { window.m0StorageError = true; }
  };
  window.m0Report = () => ({
    manifest, events, userAgent: navigator.userAgent, secure: isSecureContext,
    standalone: matchMedia('(display-mode: standalone)').matches || !!navigator.standalone,
    mediaSession: !!navigator.mediaSession, storageError: !!window.m0StorageError,
  });
  window.Audio = new Proxy(Audio, {
    construct(target, args) {
      const a = Reflect.construct(target, args);
      window.m0Audio = a;
      for (const type of 'play playing pause seeking seeked ended waiting stalled error ratechange loadedmetadata'.split(' ')) {
        a.addEventListener(type, () => record(type));
      }
      let last = 0;
      a.addEventListener('timeupdate', () => {
        if (Date.now() - last > 5000) {
          last = Date.now();
          record('progress');
        }
      });
      return a;
    },
  });
  for (const type of ['online', 'offline', 'pagehide', 'pageshow', 'visibilitychange']) {
    window.addEventListener(type, () => record(type));
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button[aria-label]');
    if (button) record('button', { label: button.getAttribute('aria-label') });
  }, true);
  document.addEventListener('DOMContentLoaded', () => {
    const link = document.createElement('a');
    link.style.cssText = 'position:fixed;right:0;top:0;z-index:9999;background:#fff;color:#164c59;font:14px sans-serif;padding:5px';
    link.textContent = 'M0 ↓';
    link.download = 'm0-' + Date.now() + '.json';
    link.href = '#';
    link.onclick = () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(window.m0Report())], { type: 'application/json' }));
      link.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };
    document.body.append(link);
  });
})();
