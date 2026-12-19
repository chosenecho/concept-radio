"""One serial compute job. Never install into or write to the shared environment."""
from pathlib import Path
import os, sys, time, json, shutil, wave, re, tempfile
from worker import stamp, digest, valid, SETTINGS, VOICE

start = time.monotonic()
job = Path.cwd()
work = Path(__file__).parent
plan = json.loads((work/'plan.json').read_bytes())
token = stamp(plan)
src = Path('/root/it25/index-tts')
prompt = Path('/mnt/c/Users/chosenecho/ConceptRadioWorker/runtime')/VOICE
cache = work.parent/'concept-m3-cache'
cache.mkdir(exist_ok=True)
clock = time.monotonic


def gate(name, initial):
    import torch
    torch.cuda.empty_cache()
    print('GATE', name, flush=True)
    for _ in range(180):
        if (job/('go-'+name)).exists():
            break
        if (job/'busy').exists():
            sys.exit('Host busy')
        time.sleep(.25)
    else:
        sys.exit('No fresh host permission')
    free, total = torch.cuda.mem_get_info()
    external = total-free-torch.cuda.memory_reserved()
    ram = int(re.search(r'MemAvailable:\s+(\d+)',Path('/proc/meminfo').read_text())[1])
    print('free GPU, external GPU, WSL KiB', free, external, ram, flush=True)
    if free < (13 if initial else 2)*2**30 or external > 2*2**30 or ram < (14 if initial else 4)*2**20:
        sys.exit('Resource pressure')


def run(tmp):
    os.chdir(tmp)
    for k in ['HOME','XDG_CACHE_HOME','MIOPEN_USER_DB_PATH','MIOPEN_CUSTOM_CACHE_DIR','MPLCONFIGDIR','HF_HOME']:
        os.environ[k] = str(tmp)
    os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',MODELSCOPE_OFFLINE='1',
                      MIOPEN_FIND_MODE='FAST',HSA_ENABLE_DXG_DETECTION='1',OMP_NUM_THREADS='2')
    shutil.copytree(src/'indextts',tmp/'indextts',ignore=shutil.ignore_patterns('__pycache__'))
    sys.path.insert(0,str(tmp))
    import torch
    if not torch.version.hip or '7800 XT' not in torch.cuda.get_device_name():
        sys.exit('Unexpected backend')
    gate('prepare',True)
    if digest(prompt)!=plan['prompt'] or SETTINGS!=plan['settings'] or digest(Path(__file__))!=plan['runner']:
        sys.exit('Input mismatch')
    for f, sha in plan['files'].items():
        if digest(src/f)!=sha:
            sys.exit('Model mismatch '+f)
    code = {str(p.relative_to(tmp)):digest(p) for p in sorted((tmp/'indextts').rglob('*.py'))}
    if not re.search(r'^\s*diffusion_steps = 25\s*$',(tmp/'indextts/infer_v2_5.py').read_text(),re.M):
        sys.exit('Recheck diffusion settings')
    version = dict(torch=str(torch.__version__),hip=torch.version.hip,gpu=torch.cuda.get_device_name(),
                   code=stamp(code),seed=122,precision='fp32',python=sys.version)
    print(version,flush=True)
    (job/'version.json').write_text(json.dumps(version))
    model = None
    load = 0
    rows = []
    for i,text in enumerate(plan['cues']):
        identity = dict(version=version,text=text,settings=SETTINGS,files=plan['files'],
                        prompt=plan['prompt'],runner=plan['runner'])
        path = cache/(stamp(identity)+'.wav')
        spec = dict(plan=token,index=i,text=text,torch=version['torch'])
        hit = valid(path,identity)
        if not hit:
            if model is None:
                gate('load',True)
                t = clock()
                from indextts.infer_v2_5 import IndexTTS2
                model = IndexTTS2(cfg_path=str(src/'checkpoints/config.yaml'),model_dir=str(src/'checkpoints'),
                                  device='cuda',use_bf16=False,use_cuda_kernel=False,use_qwen_emo=False)
                torch.cuda.synchronize()
                load = clock()-t
                print('load',load,flush=True)
            gate(str(i),False)
            torch.manual_seed(122)
            t = clock()
            model.infer(spk_audio_prompt=str(prompt),text=text,output_path=str(path),verbose=False,
                        **{k:v for k,v in SETTINGS.items() if k!='diffusion_steps'})
            torch.cuda.synchronize()
            elapsed = clock()-t
            with wave.open(str(path)) as f:
                duration=f.getnframes()/f.getframerate()
            path.with_suffix('.json').write_text(json.dumps(dict(spec=identity,sha256=digest(path),
                                                     seconds=elapsed,duration=duration)))
            if not valid(path,identity):
                sys.exit('Invalid WAV')
        out = job/f'{i:02}.wav'
        shutil.copyfile(path,out)
        rec = json.loads(path.with_suffix('.json').read_bytes())
        rec.update(spec=spec,cache=hit,version=version,cacheKey=path.stem)
        out.with_suffix('.json').write_text(json.dumps(rec))
        rows.append(rec)
        print('DONE',i,hit,rec['seconds'],rec['duration'],flush=True)
    (job/'metrics.json').write_text(json.dumps(dict(load=load,wall=clock()-start,rows=rows),indent=2))


with tempfile.TemporaryDirectory(prefix='concept-m3-') as d:
    run(Path(d))
