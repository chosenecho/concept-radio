import { bookmark, secondsAt, validBookmark } from '../player/position';

const review = import.meta.env.MODE === 'review';
const legacyKey = review ? 'concept-radio-review' : 'concept-radio-v3';
const key = review ? 'concept-radio-review-v4' : 'concept-radio-v4';

export const speeds = [0.75, 1, 1.25, 1.5, 1.75, 2];
export const modes = ['列表循环', '单个循环', '顺序播放'];

const array = (xs) => (Array.isArray(xs) ? xs : []);

// Compact row IDs only exist for the lifetime of this catalog. Public storage
// always records both the source topic and the stable concept identifier.
export function createStorage(data, onFailure = () => {}) {
  const refs = new Map(),
    rows = new Map(),
    primary = new Map(),
    entries = new Map();
  data.forEach((topic, i) =>
    topic.entries.forEach((entry, j) => {
      const row = i + ',' + j;
      refs.set(row, { topicId: topic.id, conceptId: entry.id });
      rows.set(topic.id + '/' + entry.id, row);
      if (!primary.has(entry.id)) primary.set(entry.id, row);
      entries.set(entry.id, entry);
    }),
  );
  const ref = (row) => refs.get(row);
  const concept = (row) => ref(row)?.conceptId;
  const id = (r) => rows.get(r?.topicId + '/' + r?.conceptId);
  const resolve = (r) => id(r) ?? primary.get(r?.conceptId);
  function distinct(list) {
    const seen = new Set();
    return list.filter((row) => {
      const cr = concept(row);
      if (!cr || seen.has(cr)) return false;
      seen.add(cr);
      return true;
    });
  }

  function migrate(old) {
    const legacy = (row) => {
      const [i, j] = String(row).split(',');
      const topic = old.index?.[i];
      return { topicId: topic?.id, conceptId: topic?.terms?.[j] };
    };
    const current = (old.q ?? 0) + ',' + (old.n ?? 0);
    const voice = ['lingkai', 'Ryan'].includes(old.voice) ? 'Ryan' : 'Serena';
    const positions = {};
    // Prefer the latest listen, including an intentional restart at zero.
    for (const row of [
      ...array(old.recent),
      current,
      ...Object.keys(old.positions ?? {}),
    ]) {
      const cr = legacy(row).conceptId;
      const entry = entries.get(cr);
      const seconds =
        row === current && Number.isFinite(old.pos) && old.pos >= 0
          ? old.pos
          : old.positions?.[row];
      if (!entry || positions[cr] || !Number.isFinite(seconds) || seconds < 0)
        continue;
      positions[cr] = bookmark(entry, voice, seconds);
    }
    return {
      ...old,
      voice,
      positions,
      current: legacy(current),
      saved: array(old.saved).map((i) => old.index?.[i]?.id),
      recent: array(old.recent).map(legacy),
      playIds: array(old.playIds).map(legacy),
      custom: array(old.custom).map((x) => ({
        name: x?.name,
        ids: array(x?.ids).map(legacy),
      })),
    };
  }

  function normalize(raw) {
    const voice = raw.voice === 'Ryan' ? 'Ryan' : 'Serena';
    const recent = distinct(array(raw.recent).map(resolve)).slice(0, 50);
    const queue = [...new Set(array(raw.playIds).map(id).filter(Boolean))];
    const current =
      id(raw.current) ??
      queue[0] ??
      recent[0] ??
      resolve(raw.current) ??
      refs.keys().next().value;
    const [q, n] = current.split(',').map(Number);
    const positions = Object.fromEntries(
      Object.entries(raw.positions ?? {}).filter(([cr, p]) => {
        const entry = entries.get(cr);
        return entry && validBookmark(entry, p);
      }),
    );
    return {
      q,
      n,
      voice,
      positions,
      recent,
      pos: secondsAt(data[q].entries[n], voice, positions[concept(current)]),
      mode: modes.includes(raw.mode) ? raw.mode : modes[0],
      speed: speeds.includes(raw.speed) ? raw.speed : 1,
      saved: new Set(
        array(raw.saved)
          .map((tp) => data.findIndex((t) => t.id === tp))
          .filter((i) => i >= 0),
      ),
      playIds: queue.includes(current)
        ? queue
        : data[q].entries.map((_, j) => q + ',' + j),
      custom: array(raw.custom)
        .filter((x) => typeof x?.name === 'string')
        .map((x) => ({
          name: x.name,
          ids: distinct(array(x.ids).map(resolve)),
        })),
    };
  }

  let writable = refs.size > 0;
  function save(state) {
    if (!writable) return;
    const {
      voice,
      positions,
      mode,
      speed,
      q,
      n,
      recent,
      saved,
      playIds,
      custom,
    } = state;
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          catalogVersion: 4,
          voice,
          positions,
          mode,
          speed,
          current: ref(q + ',' + n),
          recent: recent.map(ref),
          saved: [...saved].map((i) => data[i].id),
          playIds: playIds.map(ref),
          custom: custom.map((x) => ({ name: x.name, ids: x.ids.map(ref) })),
        }),
      );
    } catch (error) {
      onFailure(error);
    }
  }
  function restore() {
    if (!refs.size) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (parsed?.catalogVersion !== 4) throw new Error('未知的播放记录版本');
        return normalize(parsed);
      }
      const old = localStorage.getItem(legacyKey);
      if (old === null) return normalize({});
      const parsed = JSON.parse(old);
      if (!Array.isArray(parsed?.index)) throw new Error('缺少旧目录');
      const state = normalize(migrate(parsed));
      try {
        localStorage.setItem(legacyKey + '-backup', old);
      } catch (error) {
        writable = false;
        onFailure(error);
        return state;
      }
      save(state);
      return state;
    } catch (error) {
      writable = false;
      onFailure(error);
      return normalize({});
    }
  }
  return { restore, save, concept, distinct };
}
