// Local experiment only. No cache, service worker or production route.
export async function feed(audio, toc, signal, changed) {
  const size = toc.block;
  const crypto = globalThis.crypto?.subtle;
  if (!crypto || !globalThis.MediaSource?.isTypeSupported('audio/mpeg')) throw Error('Unsupported browser');
  if (!Number.isSafeInteger(toc.bytes) || toc.bytes <= 0 || toc.bytes > 32 * 1024 * 1024 ||
      !Number.isSafeInteger(size) || size < 32768 || size > 1024 * 1024 ||
      toc.digests.length !== Math.ceil(toc.bytes / size)) throw Error('Invalid block table');
  const sha = async bytes => Array.from(new Uint8Array(await crypto.digest('SHA-256', bytes)),
    b => b.toString(16).padStart(2, '0')).join('');
  const media = new MediaSource();
  const url = URL.createObjectURL(media);
  let reader, buffer, local, received = 0, pushed = 0, done = false, stopped = false;
  const data = new Uint8Array(toc.bytes);
  const ranges = () => Array.from({ length: buffer.buffered.length }, (_, i) =>
    [buffer.buffered.start(i), buffer.buffered.end(i)]);
  // Keep verified compressed bytes separate from the browser's decoder queue.
  // Filling SourceBuffer with the whole file exceeded the measured quota.
  const pump = () => {
    if (stopped || !buffer || media.readyState !== 'open' || buffer.updating) return;
    try {
      const buffered = ranges();
      if (buffered.length && audio.currentTime - buffered[0][0] > 80) {
        buffer.remove(0, audio.currentTime - 45);
      } else if (pushed < received && (buffered.at(-1)?.[1] ?? 0) < audio.currentTime + 90) {
        const end = Math.min(pushed + size, received);
        buffer.appendBuffer(data.subarray(pushed, end));
        pushed = end;
        changed({ pushed });
      } else if (done && pushed === data.length) {
        media.endOfStream();
        changed({ tail: ranges(), finalDuration: media.duration });
      }
    } catch (error) {
      changed({ failure: String(error) });
      close();
    }
  };
  const detach = () => {
    audio.removeEventListener('timeupdate', pump);
    buffer?.removeEventListener('updateend', pump);
    URL.revokeObjectURL(url);
  };
  const close = () => {
    stopped = true;
    detach();
    if (reader) reader.cancel().catch(() => {});
    if (audio.src === url || (local && audio.src === local)) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (local) URL.revokeObjectURL(local);
  };
  const once = (obj, event) => new Promise((resolve, reject) => {
    const fail = () => { remove(); reject(Error('Interrupted ' + event)); };
    const done = () => { remove(); resolve(); };
    function remove() {
      signal.removeEventListener('abort', fail);
      obj.removeEventListener('error', fail);
      obj.removeEventListener(event, done);
      audio.removeEventListener('error', fail);
    }
    signal.addEventListener('abort', fail, { once: true });
    obj.addEventListener('error', fail, { once: true });
    audio.addEventListener('error', fail, { once: true });
    obj.addEventListener(event, done, { once: true });
  });
  try {
    signal.throwIfAborted();
    signal.addEventListener('abort', close, { once: true });
    const opened = once(media, 'sourceopen');
    audio.src = url;
    // Start within the original tap. No bytes enter the decoder before their
    // block digest passes. Keep the built-in media controls and timeline.
    audio.play().catch(err => { if (!signal.aborted && !stopped) changed({ playError: String(err) }); });
    const [res] = await Promise.all([fetch(toc.url, { signal, cache: 'no-store' }), opened]);
    if (res.status !== 200 || !res.body || Number(res.headers.get('Content-Length')) !== toc.bytes)
      throw Error('Unexpected body or length');
    buffer = media.addSourceBuffer('audio/mpeg');
    media.duration = toc.duration;
    buffer.addEventListener('updateend', pump);
    audio.addEventListener('timeupdate', pump);
    reader = res.body.getReader();
    let offset = 0, cursor = 0;
    while (true) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      if (offset + value.length > data.length) throw Error('Oversized body');
      data.set(value, offset);
      offset += value.length;
      while (received < data.length && offset >= Math.min(received + size, data.length)) {
        const bytes = data.subarray(received, received + size);
        if (await sha(bytes) !== toc.digests[cursor]) throw Error('Corrupt block ' + cursor);
        signal.throwIfAborted();
        received += bytes.length;
        pump();
        if (stopped) throw Error('Decoder unavailable');
        changed({ blocks: ++cursor, verified: received });
      }
    }
    if (received !== data.length || await sha(data) !== toc.sha256) throw Error('Incomplete or changed file');
    signal.throwIfAborted();
    done = true;
    pump();
    changed({ buffered: ranges(), duration: media.duration, complete: true });
    return async function seek(point) {
      signal.throwIfAborted();
      if (!Number.isFinite(point) || point < 0 || point >= toc.duration) throw Error('Invalid seek');
      if (!local && !ranges().some(([start, end]) => start <= point && point < end)) {
        // On an explicit seek outside the window, hand off to the verified
        // file. Natural playback never needs a second media source.
        const resume = !audio.paused;
        local = URL.createObjectURL(new Blob([data], { type: 'audio/mpeg' }));
        detach();
        audio.src = local;
        audio.currentTime = point;
        if (resume) await audio.play();
      } else audio.currentTime = point;
    };
  } catch (e) {
    signal.removeEventListener('abort', close);
    close();
    throw e;
  }
}
