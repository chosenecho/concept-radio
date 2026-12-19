"""Verify the prepared worker and compare short-04 cue 0 against its approved MP3."""
import hashlib
import json
from pathlib import Path
import subprocess as sp
import time
import wave

stage = Path('.vitest/production-worker')
opts = ['-o','BatchMode=yes','-o','StrictHostKeyChecking=yes']
host = 'pc-gpu'
remote = host+':ConceptRadioWorker/runtime/'
root = Path('local-tts/index-tts')
files = {f.relative_to(root).as_posix():f for f in (root/'checkpoints').glob('*')
         if f.suffix in {'.pt','.pth','.yaml','.vocab','.tiktoken'}}
for name in ('campplus_cn_common.bin','bigvgan/config.json','bigvgan/bigvgan_generator.pt',
             'w2v-bert-2.0/config.json','w2v-bert-2.0/preprocessor_config.json',
             'w2v-bert-2.0/model.safetensors'):
    files['checkpoints/hf_cache/'+name] = root/'checkpoints/hf_cache'/name
files.update({'lossless-radio-host.wav':Path('local-tts/audition-archive/studio/lossless-radio-host.wav'),
              'sunk-cost.txt':Path('content/short-04/sunk-cost.txt'),
              'indextts/infer_v2_5.py':root/'indextts/infer_v2_5.py',
              'indextts/utils/common.py':root/'indextts/utils/common.py'})
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

manifest = stage/'model.json'
manifest.write_text(json.dumps({name:digest(f) for name,f in files.items()},indent=2))
sp.run(['scp',*opts,manifest,'tools/worker/cue.py','tools/worker/run.ps1',remote],check=True)
start=time.monotonic()
sp.run(['ssh',*opts,host,'cd ConceptRadioWorker/runtime && powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File run.ps1'],check=True)
sp.run(['scp',*opts,remote+'sunk-cost-0.wav',remote+'sunk-cost-0.json',stage],check=True)
audio = stage/'sunk-cost-0.wav'
meta = json.loads(audio.with_suffix('.json').read_text())
cue = json.loads(Path('.vitest/short-04/sunk-cost.json').read_text(encoding='utf-8-sig'))['cues'][0]
with wave.open(str(audio)) as wav:
    if (wav.getframerate(),wav.getnchannels(),wav.getsampwidth()) != (22050,1,2):
        raise ValueError(wav.getparams())
    if wav.getnframes()<22050 or not any(wav.readframes(wav.getnframes())):
        raise ValueError('Empty audio')
if meta['sha256']!=digest(audio) or meta['text']!=cue['text']:
    raise ValueError('Cue verification failed')
print(meta,'approved cue interval',cue['end']-cue['start'],'round trip',time.monotonic()-start)
