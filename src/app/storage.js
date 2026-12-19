const key =
  import.meta.env.MODE === 'review'
    ? 'concept-radio-review'
    : 'concept-radio-v3';
const indexOfLibrary = (data) =>
  data.map(({ id, entries }) => ({ id, terms: entries.map((e) => e.id) }));
export function save(state, data) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        ...state,
        catalogVersion: 3,
        index: indexOfLibrary(data),
      }),
    );
  } catch (error) {
    console.warn('保存失败', error);
  }
}
export function restore(data) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const s = JSON.parse(raw);
    s.voice = ['lingkai', 'Ryan'].includes(s.voice) ? 'Ryan' : 'Serena';
    const legacy = s.index;
    s.index = indexOfLibrary(data);
    if (JSON.stringify(legacy) === JSON.stringify(s.index)) return s;
    localStorage.setItem(key + '-backup', raw);
    const topic = (i) => data.findIndex((x) => x.id === legacy[i]?.id);
    const map = (id) => {
      const [i, j] = String(id).split(',').map(Number),
        a = topic(i);
      const b = data[a]?.entries.findIndex((e) => e.id === legacy[i]?.terms[j]);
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
    save(s, data);
    return s;
  } catch (error) {
    console.warn('Library migration failed', error);
    return {};
  }
}
