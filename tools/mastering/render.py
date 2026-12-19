"""Render the M1a comparison offline from the episode's ordered display cues."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'src/episodes/opportunity.json'
INDEX = ROOT / 'local-tts/index-tts'
STAGE = ROOT / 'local-tts/staging/m1a'
VOICES = {'A': 'lossless-radio-host.wav', 'B': 'lossless-wise-woman.wav'}
SETTINGS = dict(lang='ZH', duration_factor=1.0, interval_silence=250,
                num_beams=3, diffusion_steps=25)

# A local XPU adaptation of IndexTTS at d9e41aac. Never reuse these WAVs with
# another inference stack under the same engine name.
FINGERPRINTS = {
    'indextts/infer_v2_5.py': '69c0df6b3a9406db5ed903f344b42d18d94e6df75efbef69444e5dfb25340944',
    'indextts/utils/common.py': '3b97f781cdbda860e041bfae70bd9e139cad6fbc868b65b0c74081d5a844bdc3',
    'checkpoints/config.yaml': '18adf417be3e8f5e2e48e30f7420c719170a6870619436250f360d626877870e',
    'checkpoints/gpt.pth': '43a8f4c30eccdf201958d3b9713511482c19d56dc20b0b1c4ee1e6b080b19d85',
    'checkpoints/s2mel.pth': '9b1b0003fc189c94cc349758d7ebc25f903b7eb2de4602879959cc64ce816456',
    'checkpoints/codec.pth': 'd15cbed16a40f478438c961fb043f68dfa6353bf56c966761315db3433e9722c',
    'checkpoints/hf_cache/campplus_cn_common.bin': '3388cf5fd3493c9ac9c69851d8e7a8badcfb4f3dc631020c4961371646d5ada8',
    'checkpoints/hf_cache/w2v-bert-2.0/model.safetensors': 'eb890c9660ed6e3414b6812e27257b8ce5454365d5490d3ad581ea60b93be043',
    'checkpoints/hf_cache/bigvgan/bigvgan_generator.pt': 'e95ba25972d3de0628d99cd156e9315a9c018899bf739988959ebe3544080ced',
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_model():
    for name, expected in FINGERPRINTS.items():
        sha = hashlib.sha256()
        with (INDEX / name).open('rb') as f:
            for block in iter(lambda: f.read(2**20), b''):
                sha.update(block)
        if sha.hexdigest() != expected:
            raise ValueError(f'Unexpected model file {name}. Recheck the engine and version the cache.')


def read_episode(script=SOURCE):
    episode = json.loads(script.read_text(encoding='utf8'))
    if (episode['termId'], episode['episodeId']) != ('econ-opportunity-cost', 'opportunity-cost'):
        raise ValueError('This pilot renders only the opportunity cost episode')
    seen = set()
    last = -1
    for cue in episode['cues']:
        if (not cue['id'] or cue['id'] in seen or not cue['text'].strip()
                or type(cue['paragraph']) is not int
                or cue['paragraph'] not in (last, last + 1) or cue['paragraph'] < 0):
            raise ValueError(f'Invalid cue: {cue}')
        seen.add(cue['id'])
        last = cue['paragraph']
    if not seen:
        raise ValueError('Empty episode')
    return episode


def job(key, cue):
    prompt = ROOT / 'local-tts/audition-archive/studio' / VOICES[key]
    spec = dict(engine='IndexTTS2.5', prompt=digest(prompt.read_bytes()),
                settings=SETTINGS, text=cue['text'], seed=122)
    base = STAGE / digest(json.dumps(spec, sort_keys=True).encode())
    return spec, prompt, base.with_suffix('.wav'), base.with_suffix('.json')


def valid(spec, wav, meta):
    if not wav.is_file() or not meta.is_file():
        return False
    try:
        record = json.loads(meta.read_text(encoding='utf8'))
    except ValueError:
        return False
    return (record.get('sha256') == digest(wav.read_bytes())
            and all(record.get(k) == v for k, v in spec.items()))


def old_opening(episode):
    catalog = json.loads(subprocess.check_output(['node', 'tools/catalog/export-catalog.mjs'], cwd=ROOT))
    old = next(item for item in catalog if item['id'] == episode['termId'])
    first = old['sentences'][0]
    if not first:
        raise ValueError('The previous opening has no text')
    return [dict(id=f'old-{i}', text=text, paragraph=0) for i, text in enumerate(first)]


def synthesize(voices, script, compare):
    episode = read_episode(script)
    batches = [(key, episode['cues']) for key in voices]
    if compare:
        batches.append((compare, old_opening(episode)))
    tasks = []
    for key, cues in batches:
        for cue in cues:
            spec, prompt, wav, meta = job(key, cue)
            if not valid(spec, wav, meta):
                tasks.append((key, cue, spec, prompt, wav, meta))
    print(f"{len(tasks)} clips to render, {sum(len(t[1]['text']) for t in tasks)} characters")
    if not tasks:
        return
    check_model()
    STAGE.mkdir(exist_ok=True, parents=True)
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1',
                      MPLCONFIGDIR=str(STAGE), TORCHINDUCTOR_CACHE_DIR=str(STAGE / 'torch'))
    os.chdir(INDEX)
    sys.path.insert(0, str(INDEX))
    import torch
    from indextts.infer_v2_5 import IndexTTS2
    print(torch.__version__, torch.xpu.get_device_name(0), flush=True)
    model = IndexTTS2(cfg_path='checkpoints/config.yaml', model_dir='checkpoints',
                      use_bf16=False, device='xpu', use_cuda_kernel=False,
                      use_deepspeed=False, use_accel=False, use_qwen_emo=False)
    for key, cue, spec, prompt, wav, meta in tasks:
        torch.manual_seed(spec['seed'])
        start = time.perf_counter()
        print(key, cue['id'], cue['text'], flush=True)
        model.infer(spk_audio_prompt=str(prompt), text=spec['text'],
                    output_path=str(wav), verbose=False, **SETTINGS)
        meta.write_text(json.dumps(dict(spec, sha256=digest(wav.read_bytes()),
                                        seconds=time.perf_counter()-start)), encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--voice', choices=VOICES)
    parser.add_argument('--script', type=Path, default=SOURCE)
    parser.add_argument('--compare', choices=VOICES, help='Also render the original opening in this voice.')
    args = parser.parse_args()
    synthesize([args.voice] if args.voice else VOICES, args.script, args.compare)
