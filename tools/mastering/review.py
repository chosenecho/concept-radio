"""Secondary checks on the actual MP3. These do not approve a voice for release."""
import argparse
import json
import os
import sys
from pathlib import Path

from master import AUDITION, run, save
from render import ROOT, STAGE, VOICES, digest


def review(key, model, engine=None):
    path = AUDITION / f'{key}.mp3'
    episode = json.loads(path.with_suffix('.json').read_text(encoding='utf8'))
    if digest(path.read_bytes()) != episode['sha256']:
        raise ValueError('Stale audio')
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', OMP_NUM_THREADS='3',
                      TORCHINDUCTOR_CACHE_DIR=str(STAGE / 'torch'))
    if model is not None:
        import numpy as np
        from faster_whisper import WhisperModel
        recognizer = engine or WhisperModel(str(model), device='cpu', compute_type='int8',
                                  cpu_threads=3, local_files_only=True)
        raw = run('-v', 'error', '-i', path, '-ar', 16000, '-ac', 1, '-f', 'f32le', '-')
        segments, _ = recognizer.transcribe(np.frombuffer(raw.stdout, '<f4'), language='zh',
                                             beam_size=3, condition_on_previous_text=False)
        transcript = [dict(start=s.start, end=s.end, text=s.text) for s in segments]
        save(AUDITION / f'{key}.asr.json', dict(sha256=episode['sha256'], transcript=transcript))
        print(''.join(s['text'] for s in transcript))
        return recognizer
    sys.path.insert(0, str(ROOT / 'tools/audio'))
    from align_audio_qwen import candidate, load_aligner
    sentences = []
    for cue in episode['cues']:
        if cue['paragraph'] == len(sentences):
            sentences.append([])
        sentences[-1].append(cue['text'])
    row = dict(id=episode['episodeId'], titleMode='none', sentences=sentences)
    aligner = engine or load_aligner('cpu')
    result = candidate(row, path, aligner)
    save(AUDITION / f'{key}.align.json', result)
    spans = [span for stage in result['sentenceTimings'] for span in stage]
    offsets = [round(span[0]-cue['start'], 3)
               for span, cue in zip(spans, episode['cues'], strict=True)]
    print(key, 'aligner minus cue starts (s)', offsets)
    return aligner


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--voice', choices=VOICES, help='Defaults to both voices.')
    parser.add_argument('--whisper', type=Path, help='Use an existing local faster-whisper directory instead of Qwen.')
    args = parser.parse_args()
    engine = None
    for key in [args.voice] if args.voice else VOICES:
        engine = review(key, args.whisper, engine)
