"""
Batch-generate high-quality Chinese MP3 narrations via MiniMax Speech 2.8 HD (t2a_v2).

Usage (PowerShell):
    $env:MINIMAX_API_KEY="sk-api-..."
    python scripts/generate_audio.py --force

Optional env vars:
    MINIMAX_VOICE_ID   Default: Chinese (Mandarin)_Radio_Host
                       Other great voices:
                       - Chinese (Mandarin)_Gentleman (温润男声)
                       - Chinese (Mandarin)_Reliable_Executive (沉稳高管男声)
                       - Chinese (Mandarin)_Wise_Women (阅历姐姐女声)
                       - Chinese (Mandarin)_Warm_Bestie (温暖闺蜜女声)
    MINIMAX_MODEL      Default: speech-2.8-hd
    MINIMAX_SPEED      Default: 1.15
"""

import argparse
import json
import os
import re
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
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

API_URL = os.environ.get("MINIMAX_API_URL", "https://api.minimaxi.com/v1/t2a_v2")
MODEL = os.environ.get("MINIMAX_MODEL", "speech-2.8-hd")
VOICE_ID = os.environ.get("MINIMAX_VOICE_ID", "Chinese (Mandarin)_Radio_Host")
SPEED = float(os.environ.get("MINIMAX_SPEED", "1.15"))


def parse_terms(ts_text: str) -> list[tuple[str, str, str]]:
    """Extract (term_id, spoken_title, body_narration) tuples from top-level TermEntry blocks."""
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
            # Split tracks: title and body are synthesized separately so users can toggle announcements
            title_text = f"{clean_title}。" if clean_title else ""
            body_text = " <#0.45#> ".join(p.strip() for p in spoken_parts)
            results.append((term_id, title_text, body_text))
    return results


def synthesize_one(api_key: str, term_id: str, text: str, out_file: Path, force: bool, skip_hd: bool) -> str:
    if out_file.exists():
        if skip_hd and out_file.stat().st_size >= 280 * 1024:
            return f"已为 HD 跳过: {out_file.name}"
        if not force and not skip_hd:
            return f"跳过已存在: {out_file.name}"

    payload = {
        "model": MODEL,
        "text": text,
        "stream": False,
        "voice_setting": {
            "voice_id": VOICE_ID,
            "speed": SPEED,
            "vol": 1.0,
            "pitch": 0,
        },
        "audio_setting": {
            "sample_rate": 32000,
            "bitrate": 128000,
            "format": "mp3",
            "channel": 1,
        },
        "pronunciation_dict": {
            "tone": [
                "表见/(biao3)(xian4)",
                "桁架/(heng2)(jia4)",
                "CAP/C A P",
            ]
        },
    }

    last_err = None
    for attempt in range(5):
        try:
            req = urllib.request.Request(
                API_URL,
                data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=45) as resp:
                body = json.loads(resp.read().decode("utf-8"))

            base_resp = body.get("base_resp", {})
            if base_resp.get("status_code") == 1002:
                wait_s = 12 * (attempt + 1)
                print(f"  触发 RPM 限流 [{term_id}]，等待 {wait_s}s 后重试...")
                time.sleep(wait_s)
                continue
            if base_resp.get("status_code") != 0:
                raise RuntimeError(f"MiniMax error: {base_resp}")

            audio_hex = body.get("data", {}).get("audio", "")
            if not audio_hex:
                raise RuntimeError("Empty audio payload")

            out_file.write_bytes(bytes.fromhex(audio_hex))
            kb = out_file.stat().st_size / 1024
            time.sleep(3.2)
            return f"已生成: {out_file.relative_to(ROOT)} ({kb:.1f} KB)"
        except Exception as exc:
            last_err = exc
            time.sleep(4 * (attempt + 1))

    raise RuntimeError(f"合成失败 [{term_id}]: {last_err}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    parser.add_argument("--skip-hd", action="store_true", help="Skip files already >= 280KB")
    parser.add_argument("--discipline", type=str, default="", help="Only generate a specific discipline id")
    parser.add_argument("--only-body", action="store_true", help="Only generate main body MP3 files")
    parser.add_argument("--only-title", action="store_true", help="Only generate separate *.title.mp3 files")
    args = parser.parse_args()

    api_key = os.environ.get("MINIMAX_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("请先设置环境变量 MINIMAX_API_KEY")

    want_title = not args.only_body
    want_body = not args.only_title

    jobs: list[tuple[str, str, Path]] = []
    for discipline, file_path in DATA_FILES:
        if args.discipline and discipline != args.discipline:
            continue
        out_dir = ROOT / "public" / "audio" / discipline
        out_dir.mkdir(parents=True, exist_ok=True)
        terms = parse_terms(file_path.read_text(encoding="utf-8"))
        print(f"[{discipline}] 准备合成 {len(terms)} 条 (model={MODEL}, voice={VOICE_ID})")
        for term_id, title_text, body_text in terms:
            if want_title and title_text:
                jobs.append((f"{term_id}:title", title_text, out_dir / f"{term_id}.title.mp3"))
            if want_body:
                jobs.append((term_id, body_text, out_dir / f"{term_id}.mp3"))

    for tid, txt, out in jobs:
        print(" ", synthesize_one(api_key, tid, txt, out, args.force, args.skip_hd), flush=True)

    print(f"全部 {len(jobs)} 条 MiniMax 高质量 MP3 生成完成！")


if __name__ == "__main__":
    main()
