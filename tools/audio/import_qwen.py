from pathlib import Path
import sys,json,hashlib,subprocess,shutil,time
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'tools/audio'))
from align_audio_qwen import load_aligner,map_items_to_sentences
import numpy as np
BASE=ROOT/'.vitest/pause/semantic-v1/qwen3-preview/all-drafts-20261218'
terms=json.JSONDecoder().raw_decode((ROOT/'src/data/terms.ts').read_text(encoding='utf8').split('TermEntry[] = ',1)[1])[0]
plan={e['id'].lower():e for e in json.loads((BASE/'frozen-plan.json').read_text(encoding='utf8'))['articles']}
cache=BASE/'player-alignment';cache.mkdir(exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
aligner=None
tracks={}
for term in terms:
 key=term['id'];e=plan[key];old=json.loads((ROOT/'src/data/vox.json').read_text(encoding='utf8'))[key];tracks[key]=[]
 assert ''.join(s['spoken'] for s in term['stages'])==e['text']
 # Preserve the established sentence split, requiring exact current text.
 sentences=[];idx=0
 for stage,ends in zip(term['stages'],old[0]['ends']):
  rest=stage['spoken'];group=[]
  for _ in ends:
   n=old[0]['lengths'][idx];idx+=1;group.append(rest[:n]);rest=rest[n:]
  assert not rest
  sentences.append(group)
 assert ''.join(sum(sentences,[]))==e['text']
 for spk in ('Ryan','Serena'):
  src=BASE/'tempo-1.3x'/f'{e["id"]}-{spk}.mp3';digest=sha(src);m=json.loads(src.with_suffix('.json').read_text(encoding='utf8'));assert digest==m['mp3Sha256']
  cp=cache/f'{key}-{spk}.json'
  if cp.exists():
   track=json.loads(cp.read_text(encoding='utf8'));assert track['sha256']==digest
  else:
   if aligner is None:aligner=load_aligner('cpu')
   b=subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(src),'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
   x=np.frombuffer(b,'<f4').copy();duration=len(x)/16000
   result=aligner.align(audio=(x,16000),text=e['text'],language='Chinese')
   from types import SimpleNamespace
   def mapped(result,scale=1):
    items=[]
    for t in result[0]:
     assert t.end_time*scale <= duration+0.32*scale,(key,spk,t.end_time*scale,duration)
     items.append(SimpleNamespace(text=t.text,start_time=min(t.start_time*scale,duration),end_time=min(t.end_time*scale,duration)))
    return map_items_to_sentences(items,sentences,'',duration)[1]
   timingQuality="forced-aligned"
   try:groups=mapped(result)
   except (ValueError,AssertionError):
    # Retry long or degenerate alignment on a shorter time-scaled copy.
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(src),'-af','atempo=2','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
    retry=aligner.align(audio=(np.frombuffer(raw,'<f4').copy(),16000),text=e['text'],language='Chinese')
    try:groups=mapped(retry,2)
    except (ValueError,AssertionError):
     # Do not present a failed forced alignment as verified sentence timing.
     timingQuality='estimated-review-required'
     weights=[len(s) for g in sentences for s in g];total=sum(weights);cursor=0;groups=[]
     for g in sentences:
      group=[]
      for sentence in g:
       start=cursor/total*duration;cursor+=len(sentence);group.append([start,cursor/total*duration])
      groups.append(group)
     print('ESTIMATED_TIMING',key,spk,flush=True)
   spans=[s for g in groups for s in g]
   bounds=[0]+[round((a[1]+b[0])/2,4) for a,b in zip(spans,spans[1:])]+[duration]
   assert all(a<b for a,b in zip(bounds,bounds[1:]))
   ends=[];i=0
   for g in sentences:ends.append(bounds[i+1:i+len(g)+1]);i+=len(g)
   track=dict(voice=spk,gender='male' if spk=='Ryan' else 'female',audioUrl=f'/audio/qwen3-1.3x/{key}-{spk.lower()}.{digest[:16]}.mp3',sha256=digest,ends=ends,lengths=[len(s) for g in sentences for s in g],model=m['model'],tempoFactor=1.3,scriptSha256=e['scriptSha256'],alignment='Qwen3-ForcedAligner-0.6B',timingQuality=timingQuality)
   cp.write_text(json.dumps(track,ensure_ascii=False,indent=2),encoding='utf8')
  tracks[key].append(track)
 print('ALIGNED',key,len(tracks),'/224',flush=True)
# Commit the catalog only after every recording has a valid alignment.
for key,pair in tracks.items():
 for track in pair:
  src=BASE/'tempo-1.3x'/f'{key.upper()}-{track["voice"]}.mp3';dst=ROOT/'public'/track['audioUrl'][1:];dst.parent.mkdir(parents=True,exist_ok=True)
  if dst.exists():assert sha(dst)==track['sha256']
  else:shutil.copyfile(src,dst)
(ROOT/'src/data/qwen.json').write_text(json.dumps(tracks,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
manifest=dict(version=2,brand='概念电台',files=[t['audioUrl'] for p in tracks.values() for t in p],recordedTermIds=list(tracks))
backup=BASE/'previous-manifest-v2.json'
if not backup.exists():shutil.copyfile(ROOT/'public/audio/manifest-v2.json',backup)
(ROOT/'public/audio/manifest-v2.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('IMPORTED_448',flush=True)






