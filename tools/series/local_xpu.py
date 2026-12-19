"""Offline production of editorially reviewed sentence clips. No approval or publication."""
import argparse
import contextlib
import json
import math
import mmap
import os
from pathlib import Path
import re
import sys
import time
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/mastering'))
import render

BASE = ROOT / '.vitest/m3-lead/xpu'
PROMPT = ROOT / 'local-tts/audition-archive/studio' / render.VOICES['A']
PROMPT_HASH = 'ca8b243844c4043daa134733404da992b76930cb8744ee41fbcfaf0576a668a4'
ENGINE = 'IndexTTS2.5-local-XPU-fp32-cpu-gpt-bert-v1'


def draft(batch, name):
    if not re.fullmatch(r'short-\d{2}', batch) or not re.fullmatch(r'[a-z0-9-]+', name):
        raise ValueError('Invalid batch or name')
    source = ROOT / 'content' / batch
    info = next(t for t in json.loads((source / 'metadata.json').read_bytes()) if t['episodeId'] == name)
    version = info.get('scriptVersion', 1)
    if type(version) is not int or version < 1:
        raise ValueError('Invalid script version')
    stem = name if version == 1 else f'{name}-v{version}'
    text = (source / (stem + '.txt')).read_text(encoding='utf-8-sig').strip()
    paragraphs = text.split('\n\n')
    cues = [dict(id=f'{name}-v{version}-{i}-{j}', paragraph=i, text=line)
            for i, para in enumerate(paragraphs) for j, line in enumerate(para.splitlines())]
    if not cues or any(not c['text'].strip() or len(c['text']) > 150 for c in cues):
        raise ValueError('Unexpected sentence')
    joined = ''.join(c['text'] for c in cues)
    digest = render.digest(joined.encode())
    row = f'| {name} | {len(paragraphs)} | {len(cues)} | {len(joined)} | {digest} |'
    if row not in (source / 'review.md').read_text(encoding='utf8').splitlines():
        raise ValueError('Review needed for ' + name)
    return dict(episodeId=name, title=info['title'], termId=info['termId'], cues=cues, scriptSha256=digest)


def identity(cue, seed=122):
    spec = dict(engine=ENGINE, prompt=PROMPT_HASH, settings=render.SETTINGS, text=cue['text'],
                seed=seed, model=render.digest(json.dumps(render.FINGERPRINTS, sort_keys=True).encode()))
    key = render.digest(json.dumps(spec, sort_keys=True).encode())
    return spec, BASE / (key + '.wav'), BASE / (key + '.json')


def load_model():
    """File-map the two large CPU models on the shared-memory Intel machine."""
    render.check_model()
    if render.digest(PROMPT.read_bytes()) != PROMPT_HASH:
        raise ValueError('Unexpected reference voice')
    temp = BASE / 'tmp'
    temp.mkdir(exist_ok=True, parents=True)
    os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', TMP=str(temp), TEMP=str(temp),
                      NUMBA_CACHE_DIR=str(temp), MPLCONFIGDIR=str(temp), ONEDNN_PRIMITIVE_CACHE_CAPACITY='4',
                      OMP_NUM_THREADS='4', MKL_NUM_THREADS='4', TORCHINDUCTOR_CACHE_DIR=str(temp))
    sys.path.insert(0, str(render.INDEX))
    os.chdir(render.INDEX)
    import torch
    from indextts import infer_v2_5 as engine
    from transformers import Wav2Vec2BertConfig
    print(torch.__version__, torch.xpu.get_device_name(0), flush=True)
    empty, load = torch.empty, torch.load

    def lazy(*size, **kwargs):
        shape = size[0] if len(size) == 1 and isinstance(size[0], (list, tuple)) else size
        if shape and str(kwargs.get('device') or 'cpu') == 'cpu' and math.prod(shape) >= 65536:
            kwargs['device'] = 'meta'
        return empty(*size, **kwargs)

    def file_storage(filename, shared=False, nbytes=0, **unused):
        if shared or nbytes not in (0, Path(filename).stat().st_size):
            raise ValueError('Expected a private full-checkpoint mapping')
        with open(filename, 'rb') as f:
            mm = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
        return torch.frombuffer(mm, dtype=torch.uint8).untyped_storage()

    def mapped(path, *args, **kwargs):
        if isinstance(path, (str, Path)) and Path(path).stat().st_size > 32_000_000:
            with patch.object(torch.UntypedStorage, 'from_file', staticmethod(file_storage)):
                return load(path, *args, **kwargs, mmap=True)
        return load(path, *args, **kwargs)

    def load_gpt(model, path):
        torch.empty = empty
        weights = mapped(path, map_location='cpu')
        model.load_state_dict(weights.get('model', weights), strict=True, assign=True)

    def load_bert(folder, **unused):
        with open(Path(folder) / 'model.safetensors', 'rb') as f:
            length = int.from_bytes(f.read(8), 'little')
            info = json.loads(f.read(length))
            mm = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
        with patch.object(torch, 'empty', lazy):
            model = engine.Wav2Vec2BertModel(Wav2Vec2BertConfig.from_pretrained(folder, local_files_only=True))
        tensors = {}
        for name, t in model.state_dict().items():
            a, b = info[name]['data_offsets']
            if info[name]['dtype'] != 'F32' or b-a != t.numel()*4:
                raise ValueError('Unexpected semantic weights')
            tensors[name] = torch.frombuffer(mm, offset=8+length+a, count=t.numel(), dtype=torch.float32).view(t.shape)
        model.load_state_dict(tensors, assign=True)
        model.to = lambda *args, **kwargs: model
        return model

    with contextlib.ExitStack() as stack:
        stack.enter_context(patch.object(torch, 'load', mapped))
        stack.enter_context(patch.object(torch, 'empty', lazy))
        stack.enter_context(patch.object(engine, 'load_checkpoint', load_gpt))
        stack.enter_context(patch.object(engine.Wav2Vec2BertModel, 'from_pretrained', staticmethod(load_bert)))
        model = engine.IndexTTS2(cfg_path='checkpoints/config.yaml', model_dir='checkpoints', device='xpu',
                                 use_bf16=False, use_cuda_kernel=False, use_deepspeed=False,
                                 use_accel=False, use_qwen_emo=False)

    @torch.no_grad()
    def embedding(input_features, attention_mask):
        h = model.semantic_model(input_features=input_features.cpu(), attention_mask=attention_mask.cpu(),
                                 output_hidden_states=True)
        return (h.hidden_states[17].to(model.device) - model.semantic_mean) / model.semantic_std

    model.get_emb = embedding
    return model


def render_clips(cues, seed):
    model = None
    for cue in cues:
        spec, wav, meta = identity(cue, seed)
        if render.valid(spec, wav, meta):
            print('cached', cue['id'], flush=True)
            continue
        if model is None:
            model = load_model()
        import torch
        torch.manual_seed(seed)
        start = time.monotonic()
        print('start', cue['id'], cue['text'], flush=True)
        tmp = wav.with_suffix('.pending.wav')
        model.infer(spk_audio_prompt=str(PROMPT), text=spec['text'], output_path=str(tmp),
                    verbose=False, **spec['settings'])
        elapsed = time.monotonic() - start
        tmp.replace(wav)
        record = dict(spec, sha256=render.digest(wav.read_bytes()), seconds=elapsed, torch=torch.__version__)
        pending = meta.with_suffix('.pending.json')
        pending.write_text(json.dumps(record, ensure_ascii=False), encoding='utf8')
        pending.replace(meta)
        print('done', cue['id'], round(elapsed, 2), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('batch')
    parser.add_argument('names', nargs='+')
    parser.add_argument('--seed', type=int, default=122)
    parser.add_argument('--line', type=int, help='Render just this sentence (one-based).')
    args = parser.parse_args()
    lines = [c for n in args.names for c in draft(args.batch, n)['cues']]
    if args.line is not None:
        if len(args.names) != 1 or not 1 <= args.line <= len(lines):
            parser.error('Select one sentence of one episode.')
        lines = [lines[args.line - 1]]
    BASE.mkdir(parents=True, exist_ok=True)
    import msvcrt
    with (BASE / 'render.lock').open('a+b') as lock:
        lock.seek(0)
        msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        render_clips(lines, args.seed)
