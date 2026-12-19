from pathlib import Path
import hashlib, json, subprocess as sp, time, re

site = Path('.vitest/radio-internal/run-x8Rg50/site')
index = site/'m1b-chapters/index.json'
stage = Path('.vitest/production-worker')
out = stage/'output'
out.mkdir(parents=True, exist_ok=True)
opts = ['-o','BatchMode=yes','-o','StrictHostKeyChecking=yes']
remote = 'pc-gpu:ConceptRadioWorker/'
def copy(*args):
    sp.run(['scp',*opts,*args],check=True)

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

chapters = json.loads(index.read_text(encoding='utf8'))['chapters']
if len(chapters)!=6:
    raise ValueError('Expected six tracks')
for item in chapters:
    src = site/item['url'].lstrip('/')
    if src.resolve().parent != (site/'episodes').resolve() or digest(src)!=item['sha256']:
        raise ValueError(src)
start = time.monotonic()
copy('tools/worker/process.ps1',remote)
copy(index,remote+'input/')
for item in chapters:
    copy(site/item['url'].lstrip('/'),remote+'input/'+item['sha256']+'.mp3')
sp.run(['ssh',*opts,'pc-gpu','cd ConceptRadioWorker && powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File process.ps1'],check=True)
copy(remote+'output/*.mp3*',out)
print('round trip seconds',round(time.monotonic()-start,2))
report = []
for item in chapters:
    path = out/(item['sha256']+'.mp3')
    rec = json.loads(path.with_suffix('.mp3.json').read_text())
    if digest(path)!=rec['sha256'] or rec['source']!=item['sha256']:
        raise ValueError(path)
    result=sp.run(['ffmpeg','-nostdin','-hide_banner','-xerror','-i',path,'-af','loudnorm=I=-16:TP=-2:LRA=11:print_format=json','-f','null','-'],capture_output=True,check=True)
    stats=json.loads(re.search(rb'\{[^{}]*"input_i"[^{}]*\}',result.stderr)[0])
    pcm=sp.check_output(['ffmpeg','-v','error','-i',path,'-ar','22050','-ac','1','-f','s16le','-'])
    seconds=len(pcm)/44100
    if abs(seconds-(item['end']-item['start']))>.1 or abs(float(stats['input_i'])+16)>1 or float(stats['input_tp'])>0:
        raise ValueError((path,seconds,stats))
    print(item['key'],rec['ms'],seconds,stats['input_i'],stats['input_tp'])
    report.append(dict(rec,key=item['key'],seconds=seconds,stats=stats))
(stage/'report.json').write_text(json.dumps(report,indent=2))
