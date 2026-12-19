import json
from pathlib import Path
import sys
import vox_batch as vox
from vox_pause_edit import process

WORKER = Path(__file__).with_name('vox_segment_worker.py')
OUT = vox.ROOT / '.vitest/pause/semantic-v1'

def prepare():
    terms = (vox.ROOT / 'src/data/terms.ts').read_text(encoding='utf8')
    rows = json.JSONDecoder().raw_decode(terms.split('TermEntry[] = ', 1)[1])[0]
    jobs = vox.plan()
    for term in rows:
        key = term['enTerm']
        job = jobs[key]
        lines = job['lines']
        stages = [stage['spoken'] for stage in term['stages']]
        if ''.join(stages) != ''.join(lines):
            raise ValueError(key)
        prefixes = [''.join(lines[:i]) for i in range(len(lines)+1)]
        cuts = [prefixes.index(''.join(stages[:i])) for i in range(1,len(stages))]
        if key == 'CR-003':
            cuts = [3, 6]
        if not 1 <= len(cuts) <= 2 or not 0 < min(cuts) or max(cuts) >= len(lines):
            raise ValueError(key)
        job.update(cuts=cuts, worker=vox.sha(WORKER.read_bytes()))
    return jobs

if __name__ == '__main__':
    jobs = prepare()
    OUT.mkdir(parents=True,exist_ok=True)
    for key in sys.argv[1:]:
        job = jobs[key]
        print(key,job['cuts'],flush=True)
        vox.produce(job, WORKER)
        tag = vox.sha(json.dumps(job, sort_keys=True).encode())[:16]
        process(vox.BASE/key/tag/(key+'.mp3'), OUT/job['voice'])
