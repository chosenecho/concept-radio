import { createAudio } from './audio';
import { adjacent, nextAfterEnd } from './queue';
import { bookmark, recording, secondsAt } from './position';

export function createPlayback({
  topics,
  state,
  storage,
  audio,
  render,
  sync,
  status,
  failed,
}) {
  const entry = () => topics[state.q].entries[state.n];
  const key = () => state.q + ',' + state.n;
  const persist = () => storage.save(state);
  function applyVoice() {
    for (const topic of topics)
      for (const e of topic.entries)
        Object.assign(e, recording(e, state.voice));
  }
  applyVoice();
  function update(seconds) {
    state.pos = seconds;
    state.positions[entry().id] = bookmark(entry(), state.voice, seconds);
    sync();
  }
  const media = createAudio(audio, {
    update,
    status,
    paused: persist,
    failed() {
      persist();
      failed();
    },
    loaded(duration) {
      entry().duration = duration;
      sync();
    },
    end() {
      update(0);
      const next = nextAfterEnd(state.playIds, key(), state.mode);
      if (next) start(...next, false, true);
      else {
        audio.currentTime = 0;
        persist();
      }
    },
  });

  function start(i, j, open = true, ended = false) {
    if (!topics[i]?.entries[j]) return;
    if (!ended) media.sample();
    state.q = i;
    state.n = j;
    const track = entry();
    state.pos = secondsAt(track, state.voice, state.positions[track.id]);
    if (!state.playIds.includes(key()))
      state.playIds = topics[i].entries.map((_, n) => i + ',' + n);
    state.recent = storage.distinct([key(), ...state.recent]).slice(0, 50);
    media.load(
      track,
      state.pos,
      state.speed,
      true,
      ended || audio.ended || (state.pos === 0 && audio.currentTime > 0.01),
    );
    persist();
    render(open);
  }
  function step(delta) {
    start(...adjacent(state.playIds, key(), delta), false);
  }
  function togglePlayback() {
    if (media.active) media.pause();
    else start(state.q, state.n, false);
  }
  function seek(seconds) {
    const target = Math.max(0, Math.min(entry().duration, seconds));
    media.load(entry(), target, state.speed, media.active, true);
    update(target);
    persist();
  }
  function setVoice(value) {
    if (value === state.voice) return;
    media.sample();
    state.voice = value;
    applyVoice();
    state.pos = secondsAt(entry(), value, state.positions[entry().id]);
    media.load(entry(), state.pos, state.speed, media.active);
    persist();
    render(false);
  }
  function setSpeed(value) {
    audio.playbackRate = state.speed = value;
    persist();
  }
  function checkpoint() {
    media.sample();
    persist();
  }
  return {
    entry,
    key,
    media,
    checkpoint,
    start,
    step,
    togglePlayback,
    seek,
    setVoice,
    setSpeed,
  };
}
