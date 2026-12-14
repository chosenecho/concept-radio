"""
Batch-generate studio-quality Chinese MP3 narrations via MiniMax Speech 2.8 HD (t2a_v2).
Compatible with https://ai.hashsight.org/v1/t2a_v2 and official MiniMax endpoints.
Supports the latest defineTerms(...) tuple schema across all 19 disciplines, with
separate Title + Content synthesis (joined cleanly via ffmpeg with exact stage timing export!).

Usage (PowerShell):
    # 0-cost dry run to verify all 19 disciplines & parsed scripts:
    python scripts/generate_audio.py --dry-run

    # Generate when content is finalized:
    $env:MINIMAX_API_KEY="your-key"
    python scripts/generate_audio.py --discipline systems
"""

import argparse
import ast
import json
import os
import re
import subprocess
import time
import urllib.error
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

API_URL = os.environ.get("MINIMAX_API_URL", "https://ai.hashsight.org/v1/t2a_v2")
MODEL = os.environ.get("MINIMAX_MODEL", "speech-2.8-hd")
MALE_VOICE = os.environ.get("MINIMAX_MALE_VOICE", "Chinese (Mandarin)_Radio_Host")
FEMALE_VOICE = os.environ.get("MINIMAX_FEMALE_VOICE", "Chinese (Mandarin)_Wise_Women")
SPEED = float(os.environ.get("MINIMAX_SPEED", "1.15"))
FEMALE_DISCIPLINES = {"philosophy", "psychology", "sociology", "design", "medicine", "biology"}


def clean_title_for_tts(raw_title: str) -> str:
    return (
        re.sub(r"[（(][^）)]*[）)]", "", raw_title)
        .replace("·", "、")
        .replace("：", "，")
        .strip()
    )


def parse_define_terms_rows(ts_text: str) -> list[tuple[str, str, list[str]]]:
    """Parse defineTerms("disc", [ [id, level, term, enTerm, tagline, [s0, s1, s2], ...], ... ]) rows."""
    # Extract the array literal passed as 2nd argument to defineTerms(...)
    m = re.search(r"defineTerms\(\s*['\"][^'\"]+['\"]\s*,\s*(\[)", ts_text)
    if not m:
        return []
    start = m.start(1)
    # Walk balanced brackets while respecting JS strings
    depth = 0
    in_str = None
    escaped = False
    end = -1
    for i in range(start, len(ts_text)):
        ch = ts_text[i]
        if in_str:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == in_str:
                in_str = None
        else:
            if ch in ("'", '"'):
                in_str = ch
            elif ch == "[":
                depth += 1
            elif ch == "]":
                depth -= 1
                if depth == 0:
                    end = i + 1
                    break
    if end < 0:
        return []

    raw_array = ts_text[start:end]
    rows = ast.literal_eval(raw_array)
    results: list[tuple[str, str, list[str]]] = []
    for row in rows:
        if len(row) >= 6 and isinstance(row[5], list):
            term_id = str(row[0])
            title = clean_title_for_tts(str(row[2]))
            spoken_parts = [str(s).strip() for s in row[5]]
            results.append((term_id, title, spoken_parts))
    return results


def parse_terms(ts_text: str) -> list[tuple[str, str, list[str]]]:
    """Return list of (term_id, clean_title, [stage0, stage1, stage2])."""
    if "defineTerms(" in ts_text:
        return parse_define_terms_rows(ts_text)
    results: list[tuple[str, str, list[str]]] = []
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
        term_match = re.search(r"term:\s*'([^']+)'", block)
        spoken_parts = re.findall(r"spoken:\s*'([^']+)'", block)
        if term_id and spoken_parts:
            title = clean_title_for_tts(term_match.group(1) if term_match else "")
            results.append((term_id, title, [p.strip() for p in spoken_parts]))
    return results


def write_audio_manifest() -> int:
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
    return len(available)


def pick_voice(discipline: str, mode: str) -> str:
    if mode == "male":
        return MALE_VOICE
    if mode == "female":
        return FEMALE_VOICE
    return FEMALE_VOICE if discipline in FEMALE_DISCIPLINES else MALE_VOICE


def call_t2a(api_key: str, text: str, voice_id: str, label: str) -> tuple[bool, bytes | str, int]:
    payload = {
        "model": MODEL,
        "text": text,
        "stream": False,
        "language_boost": "Chinese",
        "voice_setting": {
            "voice_id": voice_id,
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
                    "User-Agent": "curl/8.5.0",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))

            base_resp = body.get("base_resp", {})
            code = base_resp.get("status_code")
            if code == 1002:
                wait_s = 12 * (attempt + 1)
                print(f"  触发 RPM 限流 [{label}]，等待 {wait_s}s 后重试...", flush=True)
                time.sleep(wait_s)
                continue
            if code != 0:
                raise RuntimeError(f"MiniMax error: {base_resp}")

            audio_hex = body.get("data", {}).get("audio", "")
            if not audio_hex:
                raise RuntimeError("Empty audio payload")

            chars = int(body.get("extra_info", {}).get("usage_characters", len(text)))
            return True, bytes.fromhex(audio_hex), chars
        except urllib.error.HTTPError as http_err:
            err_body = http_err.read().decode("utf-8", errors="ignore")
            if http_err.code == 403:
                return False, f"额度或窗口受限 (HTTP 403) [{label}]: {err_body[:160]}", 0
            if http_err.code == 429:
                wait_s = 15 * (attempt + 1)
                print(f"  HTTP 429 [{label}]，等待 {wait_s}s 后重试...", flush=True)
                time.sleep(wait_s)
                continue
            last_err = f"HTTP {http_err.code}: {err_body[:160]}"
            time.sleep(3 * (attempt + 1))
        except Exception as exc:
            last_err = str(exc)
            time.sleep(3 * (attempt + 1))

    raise RuntimeError(f"合成失败 [{label}]: {last_err}")


def concat_mp3_with_gap(title_mp3: Path, body_mp3: Path, out_mp3: Path, gap_sec: float = 0.35) -> None:
    """Splice title MP3 + short silence gap + body MP3 cleanly via ffmpeg."""
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(title_mp3),
            "-f",
            "lavfi",
            "-t",
            str(gap_sec),
            "-i",
            "anullsrc=r=32000:cl=mono",
            "-i",
            str(body_mp3),
            "-filter_complex",
            "[0:a][1:a][2:a]concat=n=3:v=0:a=1[out]",
            "-map",
            "[out]",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Parse all disciplines & show counts without calling API")
    parser.add_argument("--force", action="store_true", help="Overwrite existing MP3 files")
    parser.add_argument("--discipline", type=str, default="", help="Only generate a specific discipline id")
    parser.add_argument("--exclude", type=str, default="", help="Comma-separated discipline ids to skip")
    parser.add_argument("--voice", choices=["auto", "male", "female"], default="auto")
    parser.add_argument("--limit", type=int, default=0, help="Max clips to synthesize in this run (0 = all)")
    parser.add_argument("--delay", type=float, default=1.0, help="Seconds to pause between requests")
    args = parser.parse_args()

    jobs: list[tuple[str, str, str, list[str], str, Path]] = []
    total_parsed = 0
    total_chars = 0
    excluded = {x.strip() for x in args.exclude.split(",") if x.strip()}
    for discipline, file_path in DATA_FILES:
        if args.discipline and discipline != args.discipline:
            continue
        if discipline in excluded:
            continue
        if not file_path.exists():
            continue
        out_dir = ROOT / "public" / "audio" / discipline
        voice_id = pick_voice(discipline, args.voice)
        terms = parse_terms(file_path.read_text(encoding="utf-8"))
        total_parsed += len(terms)
        for term_id, title, spoken_parts in terms:
            out_file = out_dir / f"{term_id}.mp3"
            if out_file.exists() and not args.force:
                continue
            total_chars += len(title) + sum(len(s) for s in spoken_parts)
            jobs.append((discipline, term_id, title, spoken_parts, voice_id, out_file))

    if args.limit > 0:
        jobs = jobs[: args.limit]

    print(
        f"网关: {API_URL} | 模型: {MODEL} | 已解析: {total_parsed} 词 | 待合成: {len(jobs)} 词 (约 {total_chars} 字)",
        flush=True,
    )

    if args.dry_run:
        if jobs:
            d, tid, title, parts, vid, _ = jobs[0]
            print(f"示例首条 [{d}/{tid}] ({vid}):")
            print(f"  标题独立合成: {title}。")
            print(f"  正文独立合成: {' <#0.45#> '.join(parts)}")
        return

    api_key = os.environ.get("MINIMAX_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("请先设置环境变量 MINIMAX_API_KEY")

    tmp_dir = ROOT / "local-tts" / "_tmp_split"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    completed = 0

    for idx, (disc, tid, title, parts, vid, out_file) in enumerate(jobs, 1):
        out_file.parent.mkdir(parents=True, exist_ok=True)
        # 1. Synthesize title separately
        ok1, res1, c1 = call_t2a(api_key, f"{title}。", vid, f"{tid}:title")
        if not ok1:
            total = write_audio_manifest()
            print(f"  [{idx}/{len(jobs)}] {res1} (已保存 {completed} 条，清单共 {total} 条)", flush=True)
            return
        if args.delay > 0:
            time.sleep(args.delay * 0.5)

        # 2. Synthesize 3-stage content separately
        body_text = " <#0.45#> ".join(parts)
        ok2, res2, c2 = call_t2a(api_key, body_text, vid, f"{tid}:body")
        if not ok2:
            total = write_audio_manifest()
            print(f"  [{idx}/{len(jobs)}] {res2} (已保存 {completed} 条，清单共 {total} 条)", flush=True)
            return

        t_mp3 = tmp_dir / f"{tid}_title.mp3"
        b_mp3 = tmp_dir / f"{tid}_body.mp3"
        t_mp3.write_bytes(res1)  # type: ignore[arg-type]
        b_mp3.write_bytes(res2)  # type: ignore[arg-type]
        concat_mp3_with_gap(t_mp3, b_mp3, out_file, gap_sec=0.35)
        t_mp3.unlink(missing_ok=True)
        b_mp3.unlink(missing_ok=True)

        kb = out_file.stat().st_size / 1024
        completed += 1
        print(
            f"  [{idx}/{len(jobs)}] [{disc}] {out_file.name} ({kb:.1f} KB, 标题{c1}+正文{c2}字, {vid.split('_')[-1]})",
            flush=True,
        )
        if completed % 5 == 0 or completed == len(jobs):
            write_audio_manifest()
        if args.delay > 0:
            time.sleep(args.delay)

    total = write_audio_manifest()
    print(f"本轮全部 {completed} 条高清 MP3 合成完成！全站清单现有 {total} 条 MP3。", flush=True)


if __name__ == "__main__":
    main()
