"""One bounded serial ROCm job for up to four audited scripts. --run contacts pc-gpu."""
import argparse
import json
import re
import sys
import time
from unittest.mock import patch

from local_xpu import ROOT, PROMPT, PROMPT_HASH, draft, render
sys.path.insert(0, str(ROOT / 'tools/gpu'))
import produce_gpu as gpu
import master


def pronunciations(requests, episodes):
    """Apply only reviewed, sentence-specific readings to TTS. Keep display copy unchanged."""
    lines = []
    for request, episode in zip(requests, episodes):
        source = ROOT / 'content' / request.split('/')[0] / 'pronunciation.json'
        changes = json.loads(source.read_bytes()).get(episode['episodeId'], {}) if source.exists() else {}
        if set(changes) - {c['id'] for c in episode['cues']}:
            raise ValueError('Pronunciation needs review for ' + request)
        for cue in episode['cues']:
            text = cue['text']
            if cue['id'] in changes:
                item = changes[cue['id']]
                word, spoken = item['word'], item['spoken']
                count = item.get('count', 1)
                if (not word or len(word) != len(spoken) or type(count) is not int
                        or count < 1 or text.count(word) != count
                        or item['sentence'] != text or not item['reason'].strip()):
                    raise ValueError('Invalid pronunciation mapping on ' + cue['id'])
                text = text.replace(word, spoken)
            lines.append(text)
    return lines


def make_plan(requests):
    if not 1 <= len(requests) <= 4 or len(set(requests)) != len(requests):
        raise ValueError('Provide one to four distinct episode requests')
    if gpu.digest(PROMPT) != PROMPT_HASH:
        raise ValueError('Unexpected reference voice')
    episodes = [draft(*item.split('/')) for item in requests]
    if len({e['episodeId'] for e in episodes}) != len(episodes):
        raise ValueError('Use different episode ids')
    cues = pronunciations(requests, episodes)
    if not 1 <= len(cues) <= 40:
        raise ValueError('Use a smaller batch')
    plan = dict(requests=requests, cues=cues, settings=render.SETTINGS,
                files={k: v for k, v in render.FINGERPRINTS.items() if k.startswith('checkpoints/')},
                prompt=PROMPT_HASH, worker=gpu.digest(gpu.RUNNER), runner=gpu.digest(gpu.here / 'synth.py'))
    return episodes, plan


def finish(episodes, plan, folder):
    version = json.loads((folder / 'version.json').read_bytes())
    metrics = json.loads((folder / 'metrics.json').read_bytes())
    if version.get('precision') != 'fp32' or version.get('seed') != 122 or '7800 XT' not in version['gpu']:
        raise ValueError('Unexpected producer')
    token = gpu.stamp(plan)
    rows = metrics['rows']
    if len(rows) != len(plan['cues']):
        raise ValueError('Incomplete batch')
    paths = {}
    for i, cue in enumerate(c for e in episodes for c in e['cues']):
        path = folder / f'{i:02}.wav'
        spec = dict(plan=token, index=i, text=plan['cues'][i], torch=version['torch'])
        identity = dict(version=version, text=plan['cues'][i], settings=plan['settings'],
                        files=plan['files'], prompt=plan['prompt'], runner=plan['runner'])
        row = json.loads(path.with_suffix('.json').read_bytes())
        if (not gpu.valid(path, spec) or row['version'] != version or row != rows[i]
                or row['cacheKey'] != gpu.stamp(identity)):
            raise ValueError(f'Unexpected cue {i}')
        paths[cue['id']] = ({'spec': spec}, None, path, path.with_suffix('.json'))
    summary = dict(job=folder.name, token=token, version=version, wall=metrics['wall'], load=metrics['load'],
                   hits=sum(r['cache'] for r in rows), inference=sum(r['seconds'] for r in rows if not r['cache']),
                   episodes=[])
    for request, ep in zip(plan['requests'], episodes):
        key = ep['episodeId']
        edit_file = ROOT / 'content' / request.split('/')[0] / 'edits.json'
        edits = json.loads(edit_file.read_bytes()).get(key, {}) if edit_file.is_file() else {}
        if set(edits) - {c['id'] for c in ep['cues']}:
            raise ValueError('Obsolete lead-in edit ' + key)
        with (patch.object(master, 'AUDITION', folder), patch.object(master, 'STAGE', folder),
              patch.object(master, 'job', lambda _, cue: paths[cue['id']]),
              patch.object(master, 'read_episode', lambda _: ep)):
            master.master('A', key, label=key, edits=edits)
        ep.update(revision='draft-rocm-'+ep['sha256'][:12], audioUrl=key+'.mp3', status='pending-listen')
        master.save(folder / (key+'.json'), ep)
        summary['episodes'].append({k: ep[k] for k in ('episodeId', 'sha256', 'duration', 'scriptSha256')} |
                                   {'edits': edits})
    master.save(folder / 'summary.json', summary)
    print('done', folder, len(rows), 'cues', summary['hits'], 'cached;', round(metrics['wall'], 2), 's')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('episodes', nargs='+', help='short-NN/episode-id')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--run', action='store_true')
    mode.add_argument('--fetch', metavar='JOB')
    mode.add_argument('--master', metavar='JOB')
    options = parser.parse_args()
    start = time.monotonic()
    gpu.stage = ROOT / '.vitest/m3-lead/worker'
    gpu.stage.mkdir(parents=True, exist_ok=True)
    entries, plan = make_plan(options.episodes)
    print(gpu.stamp(plan), len(plan['cues']), 'cues', options.episodes, flush=True)
    job = gpu.submit(plan) if options.run else options.fetch or options.master
    if job:
        if not re.fullmatch(r'\d{8}-\d{6}-[a-f0-9]{6}', job):
            raise ValueError('Invalid job id')
        if not options.master:
            gpu.pc('fetch', job)
        finish(entries, plan, gpu.stage / 'results' / job)
        print('client wall', round(time.monotonic()-start, 2), flush=True)
