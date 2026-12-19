"""Test contextual VoxCPM2 continuation using each prior generated block as prompt."""
import hashlib,json,sys
from pathlib import Path
import numpy as np,soundfile as sf,torch
from voxcpm import VoxCPM
root=Path('/mnt/d/Compute')
jobs=json.loads((root/'work/whole_jobs.json').read_text())['articles'];out=root/'work/continue_v2';out.mkdir(exist_ok=True)
model=VoxCPM(voxcpm_model_path='/opt/voxAB/model',enable_denoiser=False,optimize=False)
for episode,job in jobs.items():
 voice='lingkai' if episode=='CR-003' else 'lingxiaorou';ref=Path('/opt/voxAB')/(voice+'.wav');assert hashlib.sha256(ref.read_bytes()).hexdigest()==job['reference']
 text=''.join(job['lines']); chunks=[];spans=[];cursor=0
 # Three autoregressive continuation blocks. Each uses the immediately preceding audio and its exact transcript.
 cuts=([3,6,len(job['lines'])] if episode=='CR-003' else [2,6,len(job['lines'])])
 torch.manual_seed(122)
 for n,end in enumerate(cuts):
  chunk=''.join(job['lines'][cursor:end]);kwargs={'text':chunk,'reference_wav_path':str(ref),'inference_timesteps':10,'cfg_value':2.0}
  if chunks:
   prompt=chunks[-1]
   prompt_text=''.join(job['lines'][spans[-1][0]:spans[-1][1]])
   import tempfile
   with tempfile.NamedTemporaryFile(suffix='.wav',dir=out,delete=False) as f: promptpath=Path(f.name)
   sf.write(promptpath,prompt,48000,subtype='PCM_24')
   kwargs.update(prompt_text=prompt_text,prompt_wav_path=str(promptpath))
  x=model.generate(**kwargs)
  if len(chunks) > 0: promptpath.unlink(missing_ok=True)
  assert np.isfinite(x).all() and len(x)>12000
  chunks.append(x);spans.append((cursor,end));cursor=end
  print(episode,voice,n,len(x)/48000,flush=True)
 # A short fade only across edit boundaries, crossfading 80 ms while preserving both full-text contexts.
 merged=chunks[0].copy()
 for x in chunks[1:]:
  merged=np.concatenate([merged,np.zeros(5760,dtype=merged.dtype),x])
 d=out/episode;d.mkdir(exist_ok=True)
 sf.write(d/'continuous.wav',merged/max(1,np.abs(merged).max()*1.05),48000,subtype='PCM_24')
 (d/'parts.json').write_text(json.dumps({'spans':spans,'lengths':[len(x) for x in chunks]},ensure_ascii=False))

