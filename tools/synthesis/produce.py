"""Stage one reviewed draft. Only --run contacts the existing private worker."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

from worker import digest, stamp, valid, VOICE, SETTINGS

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/mastering'))
import render

STAGE = ROOT / '.vitest/remote-drafts'
INPUT = ROOT / 'content/short-05'
TITLES = {
    'confirmation-bias': ('psy-confirmation-bias', '确认偏误'),
    'switching-costs': ('biz-moat-switching', '转换成本'),
    'network-effect': ('biz-network-effect', '网络效应'),
    'externality': ('econ-externality', '外部性'),
}
KEYS = tuple(TITLES)
SSH = ['-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=10']
HOST = 'pc-gpu'
RUNNER = Path(__file__).with_name('worker.py')


def plan_for(key):
    if key not in KEYS:
        raise ValueError('Unknown episode')
    term, title = TITLES[key]
    text = (INPUT / (key+'.txt')).read_text(encoding='utf-8-sig').strip()
    cues = [dict(id=f'{key}-v1-{i}-{j}', paragraph=i, text=line.strip())
            for i, p in enumerate(text.split('\n\n')) for j, line in enumerate(p.splitlines())]
    signature = render.digest(''.join(c['text'] for c in cues).encode())
    row = f'| {key} | {len(text.split(chr(10) * 2))} | {len(cues)} | {sum(len(c["text"]) for c in cues)} | {signature} |'
    if row not in (INPUT / 'review.md').read_text(encoding='utf8').splitlines():
        raise ValueError('Draft needs a new review')
    draft = dict(episodeId=key, termId=term, title=title, cues=cues, scriptSha256=signature)
    copy = ROOT / '.vitest/short-05' / (key+'.script.json')
    if copy.exists() and json.loads(copy.read_bytes()) != draft:
        raise ValueError('Local draft data differs from reviewed text')
    prompt = ROOT / 'local-tts/audition-archive/studio' / VOICE
    if SETTINGS != render.SETTINGS:
        raise ValueError('Production settings have changed')
    return draft, dict(key=key, cues=[c['text'] for c in cues], files=render.FINGERPRINTS,
                       settings=SETTINGS, prompt=digest(prompt), worker=digest(RUNNER))


def remote(plan, folder):
    token = stamp(plan)
    cmd = ['ssh', *SSH, HOST]
    scp = ['scp', *SSH]
    dest = 'ConceptRadioWorker/drafts'
    subprocess.run([*cmd, 'if not exist ConceptRadioWorker\\drafts mkdir ConceptRadioWorker\\drafts'], check=True)
    subprocess.run([*scp, str(RUNNER), str(folder / (token+'.json')), HOST+':'+dest+'/'], check=True)
    subprocess.run([*cmd, 'cd ConceptRadioWorker && runtime\\python.exe -B -s -X utf8 -u drafts\\worker.py '+token],
                   check=True)
    fetch(plan, folder)


def fetch(plan, folder):
    token = stamp(plan)
    scp = ['scp', *SSH]
    dest = 'ConceptRadioWorker/drafts'
    subprocess.run([*scp, HOST+':'+dest+'/'+token+'/*.wav', HOST+':'+dest+'/'+token+'/*.json', str(folder)], check=True)


def master(draft, plan, folder):
    import master as audio
    for i, text in enumerate(plan['cues']):
        path = folder / f'{i:02}.wav'
        record = json.loads(path.with_suffix('.json').read_bytes())
        spec = dict(plan=stamp(plan), index=i, text=text, torch=record['spec']['torch'])
        if not valid(path, spec):
            raise ValueError('Invalid returned cue ' + str(i))
    # Keep CPU outputs isolated from the local XPU cache and all approved masters.
    sources = {cue['id']: folder / f'{i:02}.wav' for i, cue in enumerate(draft['cues'])}

    def clip_job(key, cue):
        path = sources[cue['id']]
        return {'spec': json.loads(path.with_suffix('.json').read_bytes())['spec']}, None, path, path.with_suffix('.json')

    audio.job = clip_job
    audio.read_episode = lambda _: draft
    audio.STAGE = audio.AUDITION = folder
    key = plan['key']
    audio.master('A', key, label=key)
    draft.update(audioUrl=key+'.mp3', revision='draft-cpu-'+draft['sha256'][:12], status='pending-listen')
    audio.save(folder / (key+'.json'), draft)
    print(folder / (key+'.mp3'), draft['duration'], 'seconds, pending listening review')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('episode', choices=KEYS)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--run', action='store_true', help='Run on the idle private worker, then master locally')
    action.add_argument('--fetch', action='store_true', help='Retrieve and master only, without starting inference')
    action.add_argument('--master', action='store_true', help='Reuse already retrieved WAVs')
    args = parser.parse_args()
    draft, plan = plan_for(args.episode)
    token = stamp(plan)
    folder = STAGE / token
    folder.mkdir(parents=True, exist_ok=True)
    (folder / (token+'.json')).write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding='utf8')
    print(args.episode, len(draft['cues']), token, flush=True)
    if args.run:
        remote(plan, folder)
    if args.fetch:
        fetch(plan, folder)
    if args.run or args.fetch or args.master:
        master(draft, plan, folder)


if __name__ == '__main__':
    main()
