"""Run inside the private portable runtime on pc-gpu, one cue only."""
import hashlib
import json
import os
from pathlib import Path
import sys
import time
import wave

root = Path(__file__).resolve().parent
os.chdir(root)
start = time.perf_counter()
cache = root/'cache'
cache.mkdir(exist_ok=True)
os.environ.update(
    HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', OMP_NUM_THREADS='2',
    OPENBLAS_NUM_THREADS='1', MKL_NUM_THREADS='2', NUMBA_NUM_THREADS='1',
    TOKENIZERS_PARALLELISM='false', PATH=str(root.parent)+os.pathsep+os.environ['PATH'],
    **{key:str(cache) for key in ('TEMP','TMP','HOME','USERPROFILE','APPDATA',
        'LOCALAPPDATA','HF_HOME','TORCH_HOME','MPLCONFIGDIR','NUMBA_CACHE_DIR',
        'TORCHINDUCTOR_CACHE_DIR','XDG_CACHE_HOME')})
sys.path.insert(0,str(root))
import torch
torch.set_num_threads(2)
torch.set_num_interop_threads(1)
print(sys.version,torch.__version__,flush=True)
from indextts.infer_v2_5 import IndexTTS2
print('imports',time.perf_counter()-start,flush=True)
if '--imports' in sys.argv:
    sys.exit()
lines = (root/'sunk-cost.txt').read_text(encoding='utf-8-sig').strip().splitlines()
if hashlib.sha256(''.join(lines).encode()).hexdigest() != '1ee0c833176a32f9f558b8d90384a5b1961a42cd0bf7321ec89d0705df5fa859':
    raise ValueError('Script mismatch')
model = IndexTTS2(cfg_path='checkpoints/config.yaml',model_dir='checkpoints',
    use_bf16=False,device='cpu',use_cuda_kernel=False,use_deepspeed=False,
    use_accel=False,use_qwen_emo=False)
torch.manual_seed(122)
ready = time.perf_counter()
output = root/'sunk-cost-0.wav'
model.infer(spk_audio_prompt='lossless-radio-host.wav',text=lines[0],
    output_path=str(output),verbose=False,lang='ZH',duration_factor=1.0,
    interval_silence=250,num_beams=3,diffusion_steps=25)
done = time.perf_counter()
with wave.open(str(output)) as audio:
    seconds = audio.getnframes()/audio.getframerate()
record = dict(text=lines[0],torch=torch.__version__,load=ready-start,
    inference=done-ready,duration=seconds,rtf=(done-ready)/seconds,
    sha256=hashlib.sha256(output.read_bytes()).hexdigest())
print(record)
output.with_suffix('.json').write_text(json.dumps(record,indent=2))
