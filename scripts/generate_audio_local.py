"""
Local zero-shot Chinese MP3 batch generator powered by IndexTTS-2.5 (0 API cost!).
Uses 44.1kHz lossless WAV masters for both Male (Radio Host) and Female (Wise Woman) voices.

Usage (PowerShell):
    # 1. Audition both lossless-master clones (male + female) in one run:
    local-tts\index-tts\.venv\Scripts\python.exe scripts\generate_audio_local.py --test

    # 2. Generate a specific discipline (e.g., math):
    local-tts\index-tts\.venv\Scripts\python.exe scripts\generate_audio_local.py --discipline math

    # 3. Generate ALL missing MP3s across all 18 disciplines (224 terms):
    local-tts\index-tts\.venv\Scripts\python.exe scripts\generate_audio_local.py

Optional flags:
    --voice auto|male|female   Default: auto (pairs male/female by discipline vibe)
    --prompt <wav>             Custom speaker reference WAV (overrides --voice)
    --duration-factor 1.0      Speed factor (1.0 = zero time-stretch artifacts)
    --beams 3                  GPT beam width (3 keeps smooth phrasing)
    --steps 25                 s2mel diffusion steps (25 for cleanest quality)
    --force                    Overwrite existing MP3 files
"""

import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEXTTS_DIR = ROOT / "local-tts" / "index-tts"
STUDIO_DIR = ROOT / "public" / "audio" / "studio"

# Speed up auxiliary HuggingFace downloads in China
os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
os.environ["HF_HUB_CACHE"] = str(INDEXTTS_DIR / "checkpoints" / "hf_cache")
sys.path.insert(0, str(INDEXTTS_DIR))

MALE_PROMPT = STUDIO_DIR / "lossless-radio-host.wav"
FEMALE_PROMPT = STUDIO_DIR / "lossless-wise-woman.wav"

FEMALE_DISCIPLINES = {"philosophy", "psychology", "sociology", "design", "medicine", "biology"}

DATA_FILES = [
    ("electrical", ROOT / "src" / "data" / "electrical.ts"),
    ("philosophy", ROOT / "src" / "data" / "philosophy.ts"),
    ("systems", ROOT / "src" / "data" / "systems.ts"),
    ("economics", ROOT / "src" / "data" / "economics.ts"),
    ("computing", ROOT / "src" / "data" / "computing.ts"),
    ("law", ROOT / "src" / "data" / "law.ts"),
    ("psychology", ROOT / "src" / "data" / "psychology.ts"),
    ("medicine", ROOT / "src" / "data" / "medicine.ts"),
    ("physics", ROOT / "src" / "data" / "physics.ts"),
    ("math", ROOT / "src" / "data" / "math.ts"),
    ("biology", ROOT / "src" / "data" / "biology.ts"),
    ("chemistry", ROOT / "src" / "data" / "chemistry.ts"),
    ("mechanics", ROOT / "src" / "data" / "mechanics.ts"),
    ("security", ROOT / "src" / "data" / "security.ts"),
    ("sociology", ROOT / "src" / "data" / "sociology.ts"),
    ("business", ROOT / "src" / "data" / "business.ts"),
    ("design", ROOT / "src" / "data" / "design.ts"),
    ("geopolitics", ROOT / "src" / "data" / "geopolitics.ts"),
]

# IndexTTS-2.5 native inline Pinyin overrides for notorious polyphones
PINYIN_OVERRIDES = {
    "表见": "<表|BIAO3><见|XIAN4>",
    "桁架": "<桁|HENG2>架",
}


def apply_overrides(text: str) -> str:
    for word, replacement in PINYIN_OVERRIDES.items():
        text = text.replace(word, replacement)
    return text


def parse_terms(ts_text: str) -> list[tuple[str, str]]:
    results: list[tuple[str, str]] = []
    pattern = re.compile(
        r"\{\s*\n\s*id:\s*'([^']+)',\s*\n\s*discipline:\s*'[^']+'",
        re.MULTILINE,
    )
    matches = list(pattern.finditer(ts_text))
    for i, m in enumerate(matches):
        term_id = m.group(1)
        start = m.start()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(ts_text)
        block = ts_text[start:end]
        spoken_parts = re.findall(r"spoken:\s*'([^']+)'", block)
        if term_id and spoken_parts:
            full_text = "。".join(p.strip().rstrip("。") for p in spoken_parts) + "。"
            results.append((term_id, apply_overrides(full_text)))
    return results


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


def write_audio_manifest() -> None:
    audio_root = ROOT / "public" / "audio"
    available: list[str] = []
    for discipline, _ in DATA_FILES:
        d_dir = audio_root / discipline
        if not d_dir.is_dir():
            continue
        for mp3 in sorted(d_dir.glob("*.mp3")):
            available.append(f"/audio/{discipline}/{mp3.name}")
    manifest_path = audio_root / "manifest.json"
    manifest_path.write_text(
        json.dumps({"files": available}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"已更新音频清单: {manifest_path.relative_to(ROOT)} (共 {len(available)} 条 MP3)", flush=True)


def pick_prompt(discipline: str, voice_mode: str, custom_prompt: str) -> Path:
    if custom_prompt:
        return Path(custom_prompt)
    if voice_mode == "male":
        return MALE_PROMPT
    if voice_mode == "female":
        return FEMALE_PROMPT
    return FEMALE_PROMPT if discipline in FEMALE_DISCIPLINES else MALE_PROMPT


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--test", action="store_true", help="Generate lossless-master male + female audition clips")
    parser.add_argument("--discipline", type=str, default="", help="Only generate a specific discipline id")
    parser.add_argument("--voice", choices=["auto", "male", "female"], default="auto")
    parser.add_argument("--prompt", type=str, default="", help="Custom speaker WAV path (overrides --voice)")
    parser.add_argument("--duration-factor", type=float, default=1.0)
    parser.add_argument("--beams", type=int, default=3, help="GPT beam width (3 keeps smooth phrasing)")
    parser.add_argument("--steps", type=int, default=25, help="s2mel diffusion steps (25 for cleanest audio)")
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    args = parser.parse_args()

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

    if args.test:
        samples = [
            (
                "male",
                MALE_PROMPT,
                "别背教科书定义，直接想水管：电压就是水压落差，没落差水一动不动。有了电压一推，电荷冲出去就是电流；水管越细越卡脖子，那就是电阻。",
                ROOT / "public" / "audio" / "audition" / "clone-male-lossless.mp3",
            ),
            (
                "female",
                FEMALE_PROMPT,
                "本体论问世界底层到底是什么，认识论问你拿什么证明你的脑子没看走眼。以后不管遇到哪家哲学流派，甩出这两把尺子一量，一秒看穿它的老巢。",
                ROOT / "public" / "audio" / "audition" / "clone-female-lossless.mp3",
            ),
        ]
        for tag, prompt_path, text, out_mp3 in samples:
            tmp_wav = ROOT / "local-tts" / f"_tmp_{tag}.wav"
            t1 = time.time()
            tts.infer(
                spk_audio_prompt=str(prompt_path),
                text=text,
                output_path=str(tmp_wav),
                lang="ZH",
                duration_factor=args.duration_factor,
                interval_silence=250,
                verbose=False,
                num_beams=args.beams,
                diffusion_steps=args.steps,
            )
            wav_to_mp3(tmp_wav, out_mp3)
            kb = out_mp3.stat().st_size / 1024
            print(f"[{tag}] 试听生成完成: {out_mp3.relative_to(ROOT)} ({kb:.1f} KB, 耗时 {time.time() - t1:.1f}s)", flush=True)
        write_audio_manifest()
        return

    jobs: list[tuple[str, str, str, Path, Path]] = []
    for discipline, file_path in DATA_FILES:
        if args.discipline and discipline != args.discipline:
            continue
        prompt_path = pick_prompt(discipline, args.voice, args.prompt)
        out_dir = ROOT / "public" / "audio" / discipline
        out_dir.mkdir(parents=True, exist_ok=True)
        for term_id, text in parse_terms(file_path.read_text(encoding="utf-8")):
            out_mp3 = out_dir / f"{term_id}.mp3"
            if out_mp3.exists() and not args.force:
                continue
            jobs.append((discipline, term_id, text, out_mp3, prompt_path))

    print(f"共待合成 {len(jobs)} 条本地 MP3...", flush=True)
    for idx, (discipline, term_id, text, out_mp3, prompt_path) in enumerate(jobs, 1):
        tmp_wav = ROOT / "local-tts" / f"_tmp_{term_id}.wav"
        t1 = time.time()
        tts.infer(
            spk_audio_prompt=str(prompt_path),
            text=text,
            output_path=str(tmp_wav),
            lang="ZH",
            duration_factor=args.duration_factor,
            interval_silence=250,
            verbose=False,
            num_beams=args.beams,
            diffusion_steps=args.steps,
        )
        wav_to_mp3(tmp_wav, out_mp3)
        kb = out_mp3.stat().st_size / 1024
        print(
            f"[{idx}/{len(jobs)}] [{discipline}] 已生成 {out_mp3.relative_to(ROOT)} ({kb:.1f} KB, {time.time() - t1:.1f}s)",
            flush=True,
        )
        if idx % 4 == 0 or idx == len(jobs):
            write_audio_manifest()

    print("本地 IndexTTS-2.5 批量合成全部完成！", flush=True)


if __name__ == "__main__":
    main()
