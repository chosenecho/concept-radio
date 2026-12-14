"""
Local zero-shot Chinese MP3 batch generator powered by IndexTTS-2.5 (0 API cost!).

Usage (PowerShell):
    # 1. Single audition clip (compares directly against MiniMax in /audition.html):
    local-tts\index-tts\.venv\Scripts\python.exe scripts\generate_audio_local.py --test

    # 2. Generate a specific discipline (e.g., math):
    local-tts\index-tts\.venv\Scripts\python.exe scripts\generate_audio_local.py --discipline math

    # 3. Generate ALL missing MP3s across all 18 disciplines (224 terms):
    local-tts\index-tts\.venv\Scripts\python.exe scripts\generate_audio_local.py

Optional flags:
    --prompt <wav_or_mp3>   Reference speaker audio (default: local-tts/prompt_radio_host.wav)
    --duration-factor 0.90  Speed factor (<1.0 is faster, >1.0 is slower; default: 0.92)
    --force                 Overwrite existing MP3 files
"""

import argparse
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEXTTS_DIR = ROOT / "local-tts" / "index-tts"

# Speed up auxiliary HuggingFace downloads in China
os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
os.environ["HF_HUB_CACHE"] = str(INDEXTTS_DIR / "checkpoints" / "hf_cache")

# Allow importing indextts directly
sys.path.insert(0, str(INDEXTTS_DIR))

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
    ("vibecoding", ROOT / "src" / "data" / "vibecoding.ts"),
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


def parse_terms(ts_text: str) -> list[tuple[str, str, str]]:
    """Extract (term_id, spoken_title, body_narration) tuples for split title/body tracks."""
    results: list[tuple[str, str, str]] = []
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
        spoken_title_match = re.search(r"spokenTitle:\s*'([^']+)'", block)
        term_match = re.search(r"term:\s*'([^']+)'", block)
        spoken_parts = re.findall(r"spoken:\s*'([^']+)'", block)
        if term_id and spoken_parts:
            raw_title = (
                spoken_title_match.group(1)
                if spoken_title_match
                else (term_match.group(1) if term_match else "")
            )
            clean_title = (
                re.sub(r"[（(][^）)]*[）)]", "", raw_title)
                .replace("·", "、")
                .replace("：", "，")
                .strip()
            )
            title_text = apply_overrides(f"{clean_title}。") if clean_title else ""
            body_text = apply_overrides("。".join(p.strip().rstrip("。") for p in spoken_parts) + "。")
            results.append((term_id, title_text, body_text))
    return results


def ensure_prompt_wav(prompt_path: Path) -> Path:
    if prompt_path.exists():
        return prompt_path
    src_mp3 = ROOT / "public" / "audio" / "electrical" / "elec-vcr.mp3"
    if not src_mp3.exists():
        raise SystemExit(f"找不到默认参考音频: {src_mp3}")
    prompt_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(src_mp3),
            "-t",
            "10",
            "-ar",
            "24000",
            "-ac",
            "1",
            str(prompt_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return prompt_path


def wav_to_mp3(wav_path: Path, mp3_path: Path) -> None:
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(wav_path),
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(mp3_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    wav_path.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--test", action="store_true", help="Generate 1 audition clip to public/audio/audition/local-indextts25.mp3")
    parser.add_argument("--discipline", type=str, default="", help="Only generate a specific discipline id")
    parser.add_argument("--prompt", type=str, default=str(ROOT / "local-tts" / "prompt_radio_host.wav"))
    parser.add_argument("--duration-factor", type=float, default=0.92)
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    parser.add_argument("--only-body", action="store_true", help="Only generate main body MP3 files")
    parser.add_argument("--only-title", action="store_true", help="Only generate separate *.title.mp3 files")
    args = parser.parse_args()

    prompt_wav = ensure_prompt_wav(Path(args.prompt))

    # IndexTTS-2.5 expects relative ./checkpoints inside INDEXTTS_DIR
    os.chdir(INDEXTTS_DIR)
    import torch
    from indextts.infer_v2_5 import IndexTTS2

    if torch.cuda.is_available():
        device = "cuda:0"
        use_bf16 = True
    elif hasattr(torch, "xpu") and torch.xpu.is_available():
        device = "xpu"
        use_bf16 = True
    else:
        device = "cpu"
        use_bf16 = False

    print(
        f"正在加载本地 IndexTTS-2.5 (device={device}, bf16={use_bf16}, prompt={prompt_wav.name})...",
        flush=True,
    )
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
        test_text = (
            "电压、电流、电阻。别背教科书定义，直接想水管：电压就是水压落差，没落差水一动不动。"
            "有了电压一推，电荷冲出去就是电流；水管越细越卡脖子，那就是电阻，卡出来的能量全变成发热。"
        )
        tmp_wav = ROOT / "local-tts" / "_tmp_test.wav"
        out_mp3 = ROOT / "public" / "audio" / "audition" / "local-indextts25.mp3"
        t1 = time.time()
        tts.infer(
            spk_audio_prompt=str(prompt_wav),
            text=test_text,
            output_path=str(tmp_wav),
            lang="ZH",
            duration_factor=args.duration_factor,
            interval_silence=250,
            verbose=False,
        )
        wav_to_mp3(tmp_wav, out_mp3)
        kb = out_mp3.stat().st_size / 1024
        print(f"本地试听生成完成: {out_mp3.relative_to(ROOT)} ({kb:.1f} KB, 耗时 {time.time() - t1:.1f}s)", flush=True)
        return

    want_title = not args.only_body
    want_body = not args.only_title

    jobs: list[tuple[str, str, Path]] = []
    for discipline, file_path in DATA_FILES:
        if args.discipline and discipline != args.discipline:
            continue
        out_dir = ROOT / "public" / "audio" / discipline
        out_dir.mkdir(parents=True, exist_ok=True)
        for term_id, title_text, body_text in parse_terms(file_path.read_text(encoding="utf-8")):
            if want_title and title_text:
                title_mp3 = out_dir / f"{term_id}.title.mp3"
                if args.force or not title_mp3.exists():
                    jobs.append((f"{term_id}_title", title_text, title_mp3))
            if want_body:
                out_mp3 = out_dir / f"{term_id}.mp3"
                if args.force or not out_mp3.exists():
                    jobs.append((term_id, body_text, out_mp3))

    print(f"共待合成 {len(jobs)} 条本地 MP3...", flush=True)
    for idx, (term_id, text, out_mp3) in enumerate(jobs, 1):
        tmp_wav = ROOT / "local-tts" / f"_tmp_{term_id}.wav"
        t1 = time.time()
        tts.infer(
            spk_audio_prompt=str(prompt_wav),
            text=text,
            output_path=str(tmp_wav),
            lang="ZH",
            duration_factor=args.duration_factor,
            interval_silence=250,
            verbose=False,
        )
        wav_to_mp3(tmp_wav, out_mp3)
        kb = out_mp3.stat().st_size / 1024
        print(
            f"[{idx}/{len(jobs)}] 已生成 {out_mp3.relative_to(ROOT)} ({kb:.1f} KB, {time.time() - t1:.1f}s)",
            flush=True,
        )

    print("本地 IndexTTS-2.5 批量合成全部完成！", flush=True)


if __name__ == "__main__":
    main()
