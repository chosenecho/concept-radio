"""Master and verify the internal episode from sentence WAVs."""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import wave

import numpy as np

from render import ROOT, SOURCE, STAGE, VOICES, digest, job, old_opening, read_episode, valid

AUDITION = ROOT / '.vitest/m1a-voice'
RATE = 22050
TARGET = -19


def run(*args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-nostdin', *map(str, args)],
                          capture_output=True, check=True)


def levels(path, *segment):
    report = run(*segment, '-i', path, '-af', 'loudnorm=print_format=json', '-f', 'null', '-')
    data = json.loads(re.search(rb'\{[^{}]*"input_i"[^{}]*\}', report.stderr)[0])
    return float(data['input_i']), float(data['input_tp'])


def clip(path, trim_ms=0):
    with wave.open(str(path), 'rb') as f:
        if (f.getframerate(), f.getnchannels(), f.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(f'Unexpected WAV format: {path}')
        x = np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(float)
    if trim_ms:
        if type(trim_ms) is not int or not 0 < trim_ms <= 400:
            raise ValueError('Invalid lead-in edit')
        x = x[round(trim_ms * RATE / 1000):]
    active = np.flatnonzero(abs(x) > 260)
    if not len(active):
        raise ValueError(f'Silent WAV: {path}')
    x = x[max(0, active[0] - round(.085 * RATE)):active[-1] + round(.13 * RATE)]
    # Gentle edge fades and matched integrated loudness before the full-track LUFS pass.
    fade = np.linspace(0, 1, round(.005 * RATE))
    x[:len(fade)] *= fade
    x[-len(fade):] *= fade[::-1]
    lufs, _ = levels(path)
    if not math.isfinite(lufs):
        raise ValueError(f'No measurable speech: {path}')
    gain = min(30000 / max(abs(x)), 10 ** ((-26 - lufs)/20))
    return (x * gain).astype('<i2').tobytes()


def save(path, data):
    pending = path.with_suffix('.json.tmp')
    pending.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf8', newline='\n')
    pending.replace(path)


def verify(ep, path):
    expected_url = f"/episodes/opportunity-cost.{ep['sha256'][:16]}.mp3"
    if ep['revision'] != 'm1a-'+ep['sha256'][:12] or ep['audioUrl'] != expected_url:
        raise ValueError('Stale revision or asset URL')
    verify_audio(ep, path)


def verify_audio(ep, path):
    """Check decoded speech and exact cue coverage independently of the delivery URL."""
    if ep['scriptSha256'] != digest(''.join(cue['text'] for cue in ep['cues']).encode()):
        raise ValueError('Script SHA-256 mismatch')
    if digest(path.read_bytes()) != ep['sha256']:
        raise ValueError('Audio SHA-256 mismatch')
    raw = run('-v', 'error', '-xerror', '-i', path, '-f', 's16le', '-ar', RATE, '-ac', 1, '-')
    x = np.frombuffer(raw.stdout, '<i2').astype(float)
    if abs(len(x) / RATE - ep['duration']) > .001:
        raise ValueError('Decoded duration mismatch')
    prev = 0
    sentence_levels = []
    for cue in ep['cues']:
        start, end = cue['start'], cue['end']
        if not (prev == start < end <= ep['duration']):
            raise ValueError(f'Invalid cue: {cue}')
        samples = x[round(start * RATE):round(end * RATE)]
        speech = np.flatnonzero(abs(samples) > 250)
        if len(speech) < 2 or speech[0]/RATE > .25 or (len(samples)-speech[-1])/RATE > 1:
            raise ValueError(f'Check cue onset/tail: {cue}')
        if np.diff(speech).max() / RATE > 1:
            raise ValueError(f'Long internal silence: {cue}')
        if start and max(abs(x[round((start-.12)*RATE):round(start*RATE)])) > 220:
            raise ValueError(f'Non-quiet boundary: {cue}')
        sentence_levels.append(levels(path, '-ss', start, '-t', end-start)[0])
        prev = end
    if prev != ep['duration']:
        raise ValueError('Last cue does not reach track end')
    loudness, peak = levels(path)
    if not (abs(loudness-TARGET) < 1 and math.isfinite(peak) and peak <= -1):
        raise ValueError(f'Check loudness / true peak: {loudness} / {peak}')
    if any(not math.isfinite(value) or abs(value - TARGET) > 2 for value in sentence_levels):
        raise ValueError(f'Unbalanced sentence loudness: {sentence_levels}')
    print(path.name, len(sentence_levels), 'cues', ep['duration'], 's', loudness, 'LUFS', peak, 'dBTP',
          'cue LUFS:', min(sentence_levels), 'to', max(sentence_levels))


def align_tail(cues, decoded_frames):
    """Account for a few residual encoder samples in the final quiet tail only."""
    end = decoded_frames / RATE
    delta = abs(end - cues[-1]['end'])
    if delta > .005:
        raise ValueError('Encoded audio is more than 5 ms from the uncompressed master')
    if delta > .001:
        cues[-1]['end'] = round(end, 3)


def master(key, script, install=False, excerpt=None, label=None, edits=None):
    AUDITION.mkdir(parents=True, exist_ok=True)
    ep = read_episode(script)
    if excerpt is not None:
        if not label or install:
            raise ValueError('Comparison clips are private')
        ep['cues'] = excerpt
    name = label or key
    pcm = bytearray()
    cues = ep['cues']
    for i, cue in enumerate(cues):
        spec, _, path, meta = job(key, cue)
        if not valid(spec, path, meta):
            raise ValueError(f'Missing or stale clip: {cue["id"]}')
        cue['start'] = round(len(pcm)/(RATE*2), 3)
        edit = (edits or {}).get(cue['id'])
        if edit and digest(path.read_bytes()) != edit['wavSha256']:
            raise ValueError('Lead-in edit requires original waveform')
        pcm.extend(clip(path, edit['trimMs']) if edit else clip(path))
        gap = .54 if i == len(cues)-1 or cues[i+1]['paragraph'] != cue['paragraph'] else .25
        pcm.extend(bytes(round(gap*RATE)*2))
        cue['end'] = round(len(pcm)/(RATE*2), 3)
    dry = STAGE / (name+'.wav')
    with wave.open(str(dry), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        out.writeframes(pcm)
    gain = TARGET - levels(dry)[0]
    output = AUDITION / (name+'.mp3')
    for _ in range(3):
        run('-y', '-i', dry, '-af', f'highpass=f=65,volume={gain}dB,alimiter=limit=0.75:level=0:latency=1',
            '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '128k', output)
        difference = TARGET - levels(output)[0]
        if abs(difference) < .2:
            break
        gain += difference
    sha = digest(output.read_bytes())
    if label:
        decoded = run('-v', 'error', '-xerror', '-i', output, '-f', 's16le', '-ar', RATE, '-ac', 1, '-')
        align_tail(cues, len(decoded.stdout) // 2)
    ep.update(duration=cues[-1]['end'], sha256=sha, revision='m1a-'+sha[:12],
              scriptSha256=digest(''.join(cue['text'] for cue in cues).encode()),
              audioUrl=f'/episodes/opportunity-cost.{sha[:16]}.mp3')
    verify(ep, output)
    if not label:
        save(AUDITION / (key+'.json'), ep)
    if install:
        final = ROOT / 'public' / ep['audioUrl'][1:]
        final.parent.mkdir(exist_ok=True, parents=True)
        if not final.exists():
            final.write_bytes(output.read_bytes())
        verify(ep, final)
        save(SOURCE, ep)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--voice', choices=VOICES)
    parser.add_argument('--install', action='store_true')
    parser.add_argument('--script', type=Path, default=SOURCE)
    parser.add_argument('--compare', action='store_true', help='Master the two private opening clips too.')
    args = parser.parse_args()
    if (args.install or args.compare or args.script != SOURCE) and not args.voice:
        parser.error('Specify --voice to produce an episode')
    if args.voice:
        master(args.voice, args.script, args.install)
        if args.compare:
            episode = read_episode(args.script)
            after = [cue for cue in episode['cues'] if cue['paragraph'] == 0]
            master(args.voice, args.script, excerpt=old_opening(episode), label='C')
            master(args.voice, args.script, excerpt=after, label='D')
    else:
        episode = read_episode()
        verify(episode, ROOT / 'public' / episode['audioUrl'][1:])
