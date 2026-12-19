"""Run inside /opt/voxAB on pc-gpu. Emit private continuous PCM files."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from voxcpm import VoxCPM

out = Path(sys.argv[1])
job = json.loads(Path(__file__).with_suffix('.json').read_text())
ref = Path(job['voice'] + '.wav')
if hashlib.sha256(ref.read_bytes()).hexdigest() != job['reference']:
    raise ValueError('Reference changed')
model = VoxCPM(voxcpm_model_path='model', enable_denoiser=False, optimize=False)
if model.tts_model.sample_rate != 48000:
    raise ValueError('Unexpected model')
sentence = ''.join(job['lines'])
torch.manual_seed(122)
x = model.generate(text=sentence, reference_wav_path=str(ref),
                   inference_timesteps=10, cfg_value=2.0)
if not np.isfinite(x).all() or len(x) < 12000 or np.abs(x).max() < .01:
    raise ValueError('Bad audio')
sf.write(out / 'continuous.wav', x / max(1, np.abs(x).max()*1.05), 48000, subtype='PCM_24')
print(sentence, len(x)/48000, flush=True)
