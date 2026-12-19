"""Private VoxCPM2 drafts. Default is offline planning. --run CR-003 CR-014 or --all."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import time
from functools import lru_cache

from audio_catalog import ROOT, FEMALE_DISCIPLINES

sys.path.insert(0, str(ROOT / 'tools/mastering'))
import master

BASE = ROOT / '.vitest/vox'
WORKER = Path(__file__).with_name('vox_worker.py')
REF = {'lingkai': 'd785a4a6b2ad1c70c50b871f9f310604e2446818a121ab3d56e5dfa587bc0842',
       'lingxiaorou': '3deb590d95f1e7f310272e7c7cb33af83bf4f48d83720c659f5c8c2918e2d1c5'}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def save(path, value):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding='utf8')
    tmp.replace(path)


def plan():
    src = ROOT / 'content/scripts'
    index = json.loads((src/'index.json').read_bytes())
    jobs = {}
    for ep in index['episodes']:
        key = ep['id']
        if not re.fullmatch('CR-[0-9]{3}', key) or key in jobs:
            raise ValueError(key)
        text = (src/'episodes'/f'{key}.txt').read_text(encoding='utf8').strip()
        lines = re.findall(r'[^。！？]+[。！？]', text)
        if not (''.join(lines) == text == ep['text'] and len(lines) == ep['sentences']
                and sha(text.encode()) == ep['scriptSha256']):
            raise ValueError(key)
        voice = 'lingxiaorou' if ep['discipline'] in FEMALE_DISCIPLINES else 'lingkai'
        jobs[key] = dict(episodeId=key, title=ep['title'], voice=voice, lines=lines,
                         scriptSha256=ep['scriptSha256'], reference=REF[voice],
                         worker=sha(WORKER.read_bytes()), model='VoxCPM2-2.0.3')
    if len(jobs) != index['totalEpisodes'] or set(jobs) != {p.stem for p in (src/'episodes').glob('*.txt')}:
        raise ValueError('Incomplete catalog')
    return jobs


def pc(*args):
    import os
    remote = ['--away'] if os.environ.get('VOX_PC_AWAY') == '1' else []
    return subprocess.check_output([sys.executable, '-X', 'utf8', 'C:/WorkSpace/pc/pc.py', *remote, *args],
                                   cwd=BASE, encoding='utf8').strip()


def produce(job, worker=WORKER):
    key = job['episodeId']
    tag = sha(json.dumps(job, sort_keys=True).encode())[:16]
    folder = BASE/key/tag
    folder.mkdir(parents=True, exist_ok=True)
    ticket = folder/'job.txt'
    if not ticket.exists():
        if re.search(r'\b(running|queued)\b', pc('jobs')):
            raise RuntimeError('GPU busy')
        stem = 'vox'+tag
        script = folder/(stem+'.py')
        script.write_bytes(worker.read_bytes())
        save(script.with_suffix('.json'), job)
        pc('sync', str(script))
        pc('sync', str(script.with_suffix('.json')))
        cmd = ('out=$PWD; cd /opt/voxAB && unset LD_LIBRARY_PATH PYTHONPATH && '
               'HSA_ENABLE_DXG_DETECTION=1 MIOPEN_FIND_MODE=FAST env/bin/python -u '
               f'/mnt/d/Compute/work/{stem}.py $out')
        jid = pc('run', cmd)
        if not re.fullmatch(r'[0-9]{8}-[0-9]{6}-[a-f0-9]+', jid):
            raise RuntimeError(jid)
        ticket.write_text(jid)
    jid = ticket.read_text().strip()
    print(key, jid, flush=True)
    raw = BASE/'results'/jid
    if not (folder/'fetched').exists():
        while (state := pc('state', jid)) in ('running','queued'):
            time.sleep(6)
        if state != '0':
            raise RuntimeError(f'{jid} ended {state}, inspect pc logs before retry')
        pc('fetch', jid)
        if not (raw/'continuous.wav').is_file():
            raise ValueError(raw)
        (folder/'fetched').touch()
    mix(job, folder, raw)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    group = p.add_mutually_exclusive_group()
    group.add_argument('--run', nargs='+')
    group.add_argument('--all', action='store_true')
    args = p.parse_args()
    jobs = plan()
    BASE.mkdir(parents=True, exist_ok=True)
    save(BASE/'plan.json', jobs)
    print(len(jobs), Counter(j['voice'] for j in jobs.values()), flush=True)
    selected = list(jobs) if args.all else args.run or []
    if set(selected)-jobs.keys():
        p.error('unknown episode')
    for key in selected:
        produce(jobs[key])


@lru_cache(maxsize=1)
def aligner():
    import os
    os.environ['TORCHINDUCTOR_CACHE_DIR'] = str(BASE/'torch-cache')
    from align_audio_qwen import load_aligner
    return load_aligner('cpu')


def mix(job, folder, raw):
    from align_audio_qwen import map_items_to_sentences
    import numpy as np
    key = job['episodeId']
    target = folder/(key+'.mp3')
    meta = target.with_suffix('.json')
    wav = raw/'continuous.wav'
    digest = sha(wav.read_bytes())
    if meta.exists() and target.exists():
        old = json.loads(meta.read_bytes())
        if (old.get('wavSha256') == digest and old['scriptSha256'] == job['scriptSha256']
                and old['sha256'] == sha(target.read_bytes())):
            verify(old, target)
            return
    (folder/'article.txt').write_text(chr(10).join(job['lines']), encoding='utf8')
    gain = master.TARGET - master.levels(wav)[0]
    for _ in range(3):
        master.run('-y', '-i', wav, '-af', f'highpass=f=65,volume={gain}dB,alimiter=limit=0.68:level=0:latency=1',
                   '-ar', master.RATE, '-b:a', '128k', target)
        delta = master.TARGET - master.levels(target)[0]
        if abs(delta) < .2:
            break
        gain += delta
    decoded = master.run('-v','error','-xerror','-i',target,'-ar',16000,'-ac',1,'-f','f32le','-')
    x = np.frombuffer(decoded.stdout, '<f4').copy()
    duration = round(len(x)/16000, 3)
    result = aligner().align(audio=(x,16000), text=''.join(job['lines']), language='Chinese')
    _, (spans,) = map_items_to_sentences(result[0], [job['lines']], '', duration)
    bounds = [0] + [round((a[1]+b[0])/2,3) for a,b in zip(spans,spans[1:])] + [duration]
    cues = [dict(id=f'{key}-{i+1:02}', paragraph=0, text=line, start=bounds[i], end=bounds[i+1])
            for i,line in enumerate(job['lines'])]
    audio_hash = sha(target.read_bytes())
    ep = dict(job, cues=cues, duration=duration, sha256=audio_hash, jobId=raw.name,
              wavSha256=digest, revision='continuous-'+audio_hash[:12])
    verify(ep, target)
    save(meta, ep)


def verify(ep, target):
    # Continuous narration can cross a sentence marker without a silent edit point.
    cues = ep['cues']
    if (sha(''.join(c['text'] for c in cues).encode()) != ep['scriptSha256'] or
            cues[0]['start'] != 0 or cues[-1]['end'] != ep['duration'] or
            any(c['start'] >= c['end'] for c in cues) or
            any(a['end'] != b['start'] for a,b in zip(cues,cues[1:]))):
        raise ValueError('Invalid continuous timeline')
    level, peak = master.levels(target)
    if not (abs(level-master.TARGET)<1 and peak <= -1):
        raise ValueError((level, peak))
    print(target, ep['duration'], level, peak, flush=True)


if __name__ == '__main__':
    main()
