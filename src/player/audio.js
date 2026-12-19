export function bindAudio(audio, { fail, loaded, update, pause, play, end }) {
  audio.onerror = fail;
  audio.onloadedmetadata = () => {
    if (Number.isFinite(audio.duration)) loaded(audio.duration);
  };
  audio.ontimeupdate = () => {
    if (audio.readyState && !audio.seeking) update(audio.currentTime);
  };
  audio.onpause = () => {
    if (audio.paused && !audio.ended && !audio.error) pause();
  };
  audio.onplay = () => {
    if (!audio.paused) play();
  };
  audio.onended = end;
}
