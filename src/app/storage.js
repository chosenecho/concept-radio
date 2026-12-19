const key = 'concept-radio-v2';
export function save(state) {
  try {
    localStorage.setItem(key, JSON.stringify({ catalogVersion: 2, ...state }));
  } catch (error) {
    console.warn('保存失败', error);
  }
}
export function restore(data, legacy) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const s = JSON.parse(raw);
    s.voice = ['lingkai', 'Ryan'].includes(s.voice) ? 'Ryan' : 'Serena';
    if (s.catalogVersion === 2) return s;
    localStorage.setItem('concept-radio-v2-backup', raw);
    const topic = (i) => data.findIndex((x) => x.id === legacy[i]?.id);
    const map = (id) => {
      const [i, j] = String(id).split(',').map(Number),
        a = topic(i);
      const b = data[a]?.entries.findIndex(
        (e) => e.term === legacy[i]?.terms[j],
      );
      return a >= 0 && b >= 0 ? a + ',' + b : null;
    };
    const ids = (xs) => (xs || []).map(map).filter(Boolean);
    s.custom = (s.custom || []).map((x) => ({ ...x, ids: ids(x.ids) }));
    s.saved = (s.saved || []).map(topic).filter((i) => i >= 0);
    s.recent = ids(s.recent);
    s.playIds = s.playIds ? ids(s.playIds) : null;
    s.positions = Object.fromEntries(
      Object.entries(s.positions || {}).flatMap(([id, pos]) => {
        const k = map(id);
        return k ? [[k, pos]] : [];
      }),
    );
    const current = map((s.q || 0) + ',' + (s.n || 0));
    [s.q, s.n] = current ? current.split(',').map(Number) : [0, 0];
    if (!current) s.pos = 0;
    s.catalogVersion = 2;
    save(s);
    return s;
  } catch (error) {
    console.warn('Library migration failed', error);
    return {};
  }
}
