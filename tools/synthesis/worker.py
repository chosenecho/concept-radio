"""One episode per invocation. Run with the private Windows Python on the compute PC."""
from hashlib import sha256
from pathlib import Path
import json
import os
import re
import subprocess
import sys
import time
import wave

HERE = Path(__file__).resolve().parent
RUNTIME = HERE.parent / 'runtime'
VOICE = 'lossless-radio-host.wav'
SETTINGS = dict(lang='ZH', duration_factor=1.0, interval_silence=250, num_beams=3, diffusion_steps=25)


def digest(path):
    h = sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def stamp(value):
    return sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def valid(path, spec):
    try:
        record = json.loads(path.with_suffix('.json').read_bytes())
        if record['spec'] != spec or record['sha256'] != digest(path):
            return False
        with wave.open(str(path)) as f:
            n = f.getnframes()
            return (f.getframerate() == 22050 and f.getsampwidth() == 2 and f.getnchannels() == 1
                    and 4400 <= n <= 22050 * 45 and len(f.readframes(n)) == n * 2)
    except (ValueError, OSError, KeyError, TypeError, EOFError, wave.Error):
        return False


def idle(before_load):
    # Fail closed if host load cannot be read. Yield before loading and between cues.
    check = """$ErrorActionPreference='Stop'
    $cpu=(Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average
    $ram=(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory
    if ($null -eq $cpu -or $cpu -gt 45 -or $ram -lt %d) {exit 42}""" % (
        (15 if before_load else 4) * 1024 * 1024)
    subprocess.run(['powershell', '-NoProfile', '-NonInteractive', '-Command', check], check=True)


def run(plan):
    import ctypes
    import msvcrt
    # The OS drops this exclusive lock even if the worker process exits unexpectedly.
    with (HERE / 'active.lock').open('a+b') as lock:
        lock.seek(0)
        msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        if not ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1), 0x4000):
            raise ctypes.WinError()
        idle(True)
        if not (1 <= len(plan['cues']) <= 8) or plan['worker'] != digest(Path(__file__)):
            raise ValueError('Unexpected batch size or worker revision')
        if digest(RUNTIME / VOICE) != plan['prompt']:
            raise ValueError('Voice differs from approved reference')
        for name, expected in plan['files'].items():
            path = (RUNTIME / name).resolve()
            if not path.is_relative_to(RUNTIME) or digest(path) != expected:
                raise ValueError('Model verification failed: ' + name)
        os.chdir(RUNTIME)
        sys.path.insert(0, str(RUNTIME))
        cache = RUNTIME / 'cache'
        cache.mkdir(exist_ok=True)
        os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', OMP_NUM_THREADS='2',
                          MKL_NUM_THREADS='2', OPENBLAS_NUM_THREADS='1', NUMBA_NUM_THREADS='1',
                          TOKENIZERS_PARALLELISM='false', PATH=str(RUNTIME.parent)+os.pathsep+os.environ['PATH'])
        for key in ('TEMP', 'TMP', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'HF_HOME',
                    'TORCH_HOME', 'MPLCONFIGDIR', 'NUMBA_CACHE_DIR', 'TORCHINDUCTOR_CACHE_DIR', 'XDG_CACHE_HOME'):
            os.environ[key] = str(cache)
        import torch
        torch.set_num_threads(2)
        torch.set_num_interop_threads(1)
        from indextts.infer_v2_5 import IndexTTS2
        model = None
        out = HERE / stamp(plan)
        out.mkdir(exist_ok=True)
        for i, text in enumerate(plan['cues']):
            if not isinstance(text, str) or not 1 <= len(text) <= 150:
                raise ValueError('Unexpected cue')
            spec = dict(plan=stamp(plan), index=i, text=text, torch=torch.__version__)
            path = out / f'{i:02}.wav'
            if valid(path, spec):
                print('cached', i, flush=True)
                continue
            idle(model is None)
            if model is None:
                model = IndexTTS2(cfg_path='checkpoints/config.yaml', model_dir='checkpoints',
                                  use_bf16=False, device='cpu', use_cuda_kernel=False,
                                  use_deepspeed=False, use_accel=False, use_qwen_emo=False)
            torch.manual_seed(122)
            start = time.perf_counter()
            tmp = out / 'pending.wav'
            tmp.unlink(missing_ok=True)
            model.infer(spk_audio_prompt=VOICE, text=text, output_path=str(tmp), verbose=False, **SETTINGS)
            record = dict(spec=spec, sha256=digest(tmp), seconds=time.perf_counter()-start)
            tmp.with_suffix('.json').write_text(json.dumps(record), encoding='utf8')
            if not valid(tmp, spec):
                raise ValueError('Unexpected output format')
            tmp.replace(path)
            tmp.with_suffix('.json').replace(path.with_suffix('.json'))
            print('done', i, record['seconds'], flush=True)


if __name__ == '__main__':
    token = sys.argv[1]
    if not re.fullmatch('[a-f0-9]{64}', token):
        raise ValueError('Invalid batch ID')
    payload = json.loads((HERE / (token + '.json')).read_bytes())
    if stamp(payload) != token:
        raise ValueError('Job integrity check failed')
    run(payload)
