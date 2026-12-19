export function createAudio(
  audio,
  { status, update, loaded, end, failed, paused },
) {
  let request = 0;
  let active = false;
  let phase = 'paused';
  let expected;
  function change(next) {
    phase = next;
    status(phase, active);
  }
  function current() {
    return (
      expected &&
      expected === audio.src &&
      (!audio.currentSrc || audio.currentSrc === expected)
    );
  }
  function sample() {
    if (
      current() &&
      phase !== 'error' &&
      audio.readyState &&
      !audio.seeking &&
      !audio.error &&
      !audio.ended
    )
      update(audio.currentTime);
  }
  function fail() {
    if (phase === 'error') return;
    request++;
    active = false;
    audio.pause();
    change('error');
    failed();
  }
  function pause() {
    request++;
    active = false;
    audio.pause();
    sample();
    change('paused');
    paused();
  }
  function load(track, seconds, speed, play, forceSeek = false) {
    const token = ++request;
    active = play;
    const replace =
      audio.getAttribute('src') !== track.url ||
      audio.error ||
      phase === 'error';
    if (replace) {
      audio.src = track.url;
      expected = audio.src;
    }
    audio.playbackRate = speed;
    if (replace || forceSeek) audio.currentTime = seconds;
    if (!play) {
      change(audio.seeking ? 'seeking' : 'paused');
      return;
    }
    change(
      replace || !audio.readyState
        ? 'loading'
        : audio.seeking
          ? 'seeking'
          : 'playing',
    );
    audio
      .play()
      .then(() => {
        if (
          token === request &&
          active &&
          !audio.paused &&
          !audio.seeking &&
          phase === 'loading'
        )
          change('playing');
      })
      .catch(() => {
        if (token === request && active) fail();
      });
  }

  audio.onerror = () => {
    if (current() && audio.error && (active || phase === 'seeking')) fail();
  };
  audio.onloadedmetadata = () => {
    if (current() && Number.isFinite(audio.duration) && audio.duration > 0)
      loaded(audio.duration);
  };
  audio.ontimeupdate = sample;
  audio.onpause = () => {
    if (current() && active && audio.paused && !audio.ended && !audio.error)
      pause();
  };
  audio.onplay = () => {
    if (!current() || audio.paused || active) return;
    active = true;
    change('loading');
  };
  audio.onplaying = () => {
    if (current() && active && !audio.paused && !audio.seeking)
      change('playing');
  };
  audio.onwaiting = () => {
    if (current() && active && !audio.seeking && phase !== 'loading')
      change('buffering');
  };
  audio.onseeking = () => {
    if (current() && audio.seeking && phase !== 'loading') change('seeking');
  };
  audio.onseeked = () => {
    if (!current() || audio.seeking || phase === 'error') return;
    sample();
    change(!active ? 'paused' : audio.readyState < 3 ? 'buffering' : 'playing');
  };
  audio.onended = () => {
    if (!current() || !audio.ended || !active) return;
    request++;
    active = false;
    change('paused');
    end();
  };
  return {
    load,
    pause,
    sample,
    get active() {
      return active;
    },
    get phase() {
      return phase;
    },
  };
}
