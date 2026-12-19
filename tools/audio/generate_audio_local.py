"""Private IndexTTS-2.5 previews. --dry-run does not import torch or load a model."""
import argparse
import hashlib
import os
import subprocess
import sys
import time
import wave
from functools import lru_cache
from pathlib import Path

if __package__:
    from .audio_catalog import ROOT, FEMALE_DISCIPLINES, add_common_options, load_catalog, plan, preview, render, staged
else:
    from audio_catalog import ROOT, FEMALE_DISCIPLINES, add_common_options, load_catalog, plan, preview, render, staged

INDEXTTS_DIR = ROOT / "local-tts" / "index-tts"
STUDIO_DIR = ROOT / "local-tts" / "audition-archive" / "studio"
MALE_PROMPT = STUDIO_DIR / "lossless-radio-host.wav"
FEMALE_PROMPT = STUDIO_DIR / "lossless-wise-woman.wav"

# IndexTTS-2.5 native inline Pinyin overrides for notorious polyphones
PINYIN_OVERRIDES = {
    "表见": "<表|BIAO3><见|XIAN4>",
    "桁架": "<桁|HENG2>架",
}


def apply_overrides(text: str) -> str:
    for word, replacement in PINYIN_OVERRIDES.items():
        text = text.replace(word, replacement)
    return text


def wav_to_mp3(wav_path: Path, mp3_path: Path) -> None:
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(wav_path),
            "-af",
            "highpass=f=65",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(mp3_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    wav_path.unlink(missing_ok=True)


def pick_prompt(discipline: str, voice_mode: str, custom_prompt: str) -> Path:
    if custom_prompt:
        return Path(custom_prompt)
    if voice_mode == "male":
        return MALE_PROMPT
    if voice_mode == "female":
        return FEMALE_PROMPT
    return FEMALE_PROMPT if discipline in FEMALE_DISCIPLINES else MALE_PROMPT


@lru_cache(maxsize=8)
def prompt_digest(path):
    try:
        with wave.open(str(path), "rb") as wav:
            if not wav.getnframes() or not wav.readframes(1):
                return None
        return hashlib.sha256(path.read_bytes()).hexdigest()
    except (OSError, EOFError, wave.Error):
        return None


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    add_common_options(parser)
    parser.add_argument("--test", action="store_true", help="试听男女声各一条")
    parser.add_argument("--prompt", default="", help="私有参考 WAV，覆盖默认音源")
    parser.add_argument("--duration-factor", type=float, default=1.0)
    parser.add_argument("--beams", type=int, default=3)
    parser.add_argument("--steps", type=int, default=25)
    args = parser.parse_args()
    if args.duration_factor <= 0 or args.beams < 1 or args.steps < 1:
        parser.error("时长系数、束宽和扩散步数必须大于零")
    prompt_digest.cache_clear()
    rows = catalog = load_catalog()
    if args.test:
        # Preview two real scripts, without inheriting published audio or touching its metadata.
        samples = [next(row for row in rows if (row["discipline"] in FEMALE_DISCIPLINES) == female)
                   for female in (False, True)]
        rows = [dict(row, id="audition-" + row["id"], recorded=False) for row in samples]

    def make_spec(row):
        path = pick_prompt(row["discipline"], args.voice, args.prompt).resolve()
        return dict(engine="IndexTTS-2.5", prompt=str(path), promptSha256=prompt_digest(path),
                    titleMode="none", texts=[apply_overrides("".join(row["spoken"]))],
                    settings=dict(lang="ZH", duration_factor=args.duration_factor, interval_silence=250,
                                  num_beams=args.beams, diffusion_steps=args.steps))

    report = plan(rows, args, make_spec, price=0, catalog=catalog)
    for path in sorted({j["spec"]["prompt"] for j in report["jobs"] if not j["spec"]["promptSha256"]}):
        report["blockers"].append("缺少或无法读取参考 WAV " + path)
    for name in ("indextts/infer_v2_5.py", "checkpoints/config.yaml", "checkpoints/gpt.pth",
                 "checkpoints/s2mel.pth", "checkpoints/codec.pth"):
        if not (INDEXTTS_DIR / name).is_file():
            report["blockers"].append("缺少 IndexTTS 文件 " + name)
    if preview(report, args):
        return

    os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
    os.environ["HF_HUB_CACHE"] = str(INDEXTTS_DIR / "checkpoints" / "hf_cache")
    sys.path.insert(0, str(INDEXTTS_DIR))
    os.chdir(INDEXTTS_DIR)
    import torch
    from indextts.infer_v2_5 import IndexTTS2

    if torch.cuda.is_available():
        device = "cuda:0"
        use_bf16 = True
    elif hasattr(torch, "xpu") and torch.xpu.is_available():
        device = "xpu"
        use_bf16 = False  # Pure FP32 on Arc XPU avoids bfloat16 metallic artifacts in BigVGAN/s2mel
    else:
        device = "cpu"
        use_bf16 = False

    print(f"正在加载本地 IndexTTS-2.5 (device={device}, bf16={use_bf16})...", flush=True)
    t0 = time.time()
    tts = IndexTTS2(
        cfg_path="checkpoints/config.yaml",
        model_dir="checkpoints",
        use_bf16=use_bf16,
        device=device,
        use_cuda_kernel=False,
        use_deepspeed=False,
        use_accel=False,
        use_qwen_emo=False,
    )
    print(f"模型加载完成，耗时 {time.time() - t0:.1f}s", flush=True)

    def synthesize(job, output):
        spec = job["spec"]
        wav = output.with_suffix(".wav")
        tts.infer(spk_audio_prompt=spec["prompt"], text=spec["texts"][0],
                  output_path=str(wav), verbose=False, **spec["settings"])
        wav_to_mp3(wav, output)

    for job in report["jobs"]:
        render(job, synthesize)
        print("已暂存", staged(job), flush=True)


if __name__ == "__main__":
    main()
