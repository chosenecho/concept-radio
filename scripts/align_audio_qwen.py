"""
Sentence-level forced alignment for public/audio/*/*.mp3 using Qwen/Qwen3-ForcedAligner-0.6B.

Outputs:
  - src/data/audioTimings.ts (exact AUDIO_STAGE_STARTS + AUDIO_SENTENCE_TIMINGS)
  - public/audio/manifest.json (list of all available MP3 URLs)

Usage:
  local-tts\\align-venv\\Scripts\\python.exe scripts\\align_audio_qwen.py [--limit N] [--term ID]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("HF_HUB_CACHE", str(ROOT / "local-tts" / "hf_cache"))
AUDIO_ROOT = ROOT / "public" / "audio"
OUT_TIMINGS = ROOT / "src" / "data" / "audioTimings.ts"
OUT_MANIFEST = AUDIO_ROOT / "manifest.json"
LEGACY_MERGED_TITLE_DISCIPLINES = {"electrical", "philosophy"}

SENTENCE_RE = re.compile(r"[^。！？；!?;]+[。！？；!?;]*[”’」』）】\"']*")
NORM_RE = re.compile(r"[^a-z0-9\u4e00-\u9fff]+")


def split_sentences(text: str) -> list[str]:
    trimmed = text.strip()
    if not trimmed:
        return []
    parts = SENTENCE_RE.findall(trimmed) or [trimmed]
    return [p.strip() for p in parts if p.strip()]


def norm_chars(text: str) -> str:
    return NORM_RE.sub("", text.lower())


def resolve_spoken_title(term: str) -> str:
    s = re.sub(r"[（(][^）)]*[）)]", "", term)
    s = s.replace("·", "、").replace("：", "，").strip()
    return s


def load_terms_from_ts() -> list[dict]:
    """Export allTerms directly from src/data/index.ts via Vite SSR / Node so data is 100% exact."""
    js = (
        "import { createServer } from 'vite';"
        "const s = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, entries: [] }, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent' });"
        "try {"
        "  const mod = await s.ssrLoadModule('/src/data/index.ts');"
        "  const out = mod.allTerms.map(t => ({ id: t.id, discipline: t.discipline, term: t.term, audioUrl: t.audioUrl, spoken: t.stages.map(st => st.spoken) }));"
        "  process.stdout.write(JSON.stringify(out));"
        "} finally { await s.close(); process.exit(0); }"
    )
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", js],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(proc.stdout)


def load_audio_16k(mp3_path: Path):
    import librosa
    wav, sr = librosa.load(str(mp3_path), sr=16000, mono=True)
    dur = float(len(wav)) / float(sr)
    return wav, sr, dur


def map_items_to_sentences(
    items: list,
    stages_sentences: list[list[str]],
    prefix_text: str,
    audio_dur: float,
) -> list[list[list[float]]]:
    """Map Qwen3-ForcedAligner word/char items onto exact [start, end] spans per sentence."""
    # Build per-character timeline from aligner items
    char_times: list[tuple[str, float, float]] = []
    for it in items:
        tok = norm_chars(getattr(it, "text", ""))
        st = float(getattr(it, "start_time", 0.0))
        et = float(getattr(it, "end_time", st))
        if not tok:
            continue
        n = len(tok)
        step = (et - st) / n if n > 1 else 0.0
        for idx, ch in enumerate(tok):
            c_st = st + idx * step
            c_et = et if idx == n - 1 else st + (idx + 1) * step
            char_times.append((ch, c_st, c_et))

    prefix_norm = norm_chars(prefix_text)
    cursor = len(prefix_norm)
    total_chars = len(char_times)

    # Flatten sentences and match sequentially using normalized character counts
    all_sents: list[tuple[int, int, str, str]] = []
    for s_idx, sents in enumerate(stages_sentences):
        for j_idx, sent in enumerate(sents):
            all_sents.append((s_idx, j_idx, sent, norm_chars(sent)))

    spans_by_stage: list[list[list[float]]] = [[] for _ in stages_sentences]
    prev_end = 0.0
    if cursor > 0 and cursor <= total_chars:
        prev_end = char_times[cursor - 1][2]

    for flat_idx, (s_idx, _j_idx, _sent, s_norm) in enumerate(all_sents):
        need = len(s_norm)
        if total_chars == 0 or need == 0:
            st = round(prev_end, 2)
            et = round(min(audio_dur, st + 0.5), 2)
            spans_by_stage[s_idx].append([st, et])
            prev_end = et
            continue

        start_idx = min(cursor, total_chars - 1)
        end_idx = min(total_chars - 1, start_idx + need - 1)
        # Fine-tune start_idx within +/- 3 chars if first char matches nearby
        if s_norm and char_times[start_idx][0] != s_norm[0]:
            for delta in (1, -1, 2, -2, 3, -3):
                cand = start_idx + delta
                if 0 <= cand < total_chars and char_times[cand][0] == s_norm[0]:
                    start_idx = cand
                    end_idx = min(total_chars - 1, start_idx + need - 1)
                    break

        st = max(0.0, char_times[start_idx][1] - 0.04)
        et = min(audio_dur, char_times[end_idx][2] + 0.04)
        if flat_idx > 0 and st < prev_end - 0.15:
            st = prev_end
        if et < st + 0.1:
            et = min(audio_dur, st + 0.1)

        spans_by_stage[s_idx].append([round(st, 2), round(et, 2)])
        prev_end = et
        cursor = end_idx + 1

    return spans_by_stage


def update_manifest() -> int:
    files: list[str] = []
    for mp3 in sorted(AUDIO_ROOT.glob("*/*.mp3")):
        if mp3.parent.name in {"audition", "studio"}:
            continue
        files.append(f"/audio/{mp3.parent.name}/{mp3.name}")
    OUT_MANIFEST.write_text(
        json.dumps({"files": files}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return len(files)


def write_timings_ts(
    stage_starts: dict[str, list[float]],
    sentence_timings: dict[str, list[list[list[float]]]],
) -> None:
    lines = [
        "// Auto-generated exact MP3 stage & sentence timestamps (seconds) via Qwen3-ForcedAligner-0.6B.",
        "// Enables millisecond-accurate subtitle highlighting, click-to-play sentence jumping, and replay.",
        "",
        "export type SentenceSpan = readonly [start: number, end: number];",
        "",
        "export const AUDIO_STAGE_STARTS: Record<string, number[]> = {",
    ]
    for tid in sorted(stage_starts):
        arr = stage_starts[tid]
        lines.append(f"  '{tid}': [{', '.join(str(x) for x in arr)}],")
    lines.append("};")
    lines.append("")
    lines.append("export const AUDIO_SENTENCE_TIMINGS: Record<string, readonly (readonly SentenceSpan[])[]> = {")
    for tid in sorted(sentence_timings):
        stages_json = json.dumps(sentence_timings[tid], separators=(",", ":"))
        lines.append(f"  '{tid}': {stages_json},")
    lines.append("};")
    lines.append("")
    OUT_TIMINGS.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=0, help="Only align first N terms (dry test)")
    parser.add_argument("--term", type=str, default="", help="Only align one specific term id")
    parser.add_argument("--device", type=str, default="auto", help="auto | xpu | cuda | cpu")
    args = parser.parse_args()

    t0 = time.time()
    terms = load_terms_from_ts()
    by_id = {t["id"]: t for t in terms}

    # Find all main MP3s (skip .title.mp3)
    targets: list[tuple[dict, Path]] = []
    for mp3 in sorted(AUDIO_ROOT.glob("*/*.mp3")):
        if mp3.parent.name in {"audition", "studio"} or mp3.name.endswith(".title.mp3"):
            continue
        t = by_id.get(mp3.stem)
        if not t:
            continue
        if args.term and t["id"] != args.term:
            continue
        targets.append((t, mp3))

    if args.limit > 0:
        targets = targets[: args.limit]

    print(f"Found {len(targets)} MP3 tracks to align.", flush=True)
    if not targets:
        return

    import types
    import torch
    # nagisa (Japanese-only tokenizer) fails to open its C++ dynet model under non-ASCII Windows paths
    sys.modules.setdefault("nagisa", types.ModuleType("nagisa"))
    from qwen_asr import Qwen3ForcedAligner

    if args.device == "auto":
        if hasattr(torch, "xpu") and torch.xpu.is_available():
            device = "xpu:0"
            dtype = torch.bfloat16
        elif torch.cuda.is_available():
            device = "cuda:0"
            dtype = torch.bfloat16
        else:
            device = "cpu"
            dtype = torch.float32
    else:
        device = args.device
        dtype = torch.bfloat16 if device != "cpu" else torch.float32

    print(f"Loading Qwen/Qwen3-ForcedAligner-0.6B on {device} ({dtype})...", flush=True)
    aligner = Qwen3ForcedAligner.from_pretrained(
        "Qwen/Qwen3-ForcedAligner-0.6B",
        dtype=dtype,
        device_map=device,
    )
    print(f"Model loaded in {time.time() - t0:.1f}s.", flush=True)

    stage_starts: dict[str, list[float]] = {}
    sentence_timings: dict[str, list[list[list[float]]]] = {}

    for idx, (term, mp3) in enumerate(targets, 1):
        tid = term["id"]
        stages_sents = [split_sentences(s) for s in term["spoken"]]
        prefix = resolve_spoken_title(term["term"]) if term["discipline"] in LEGACY_MERGED_TITLE_DISCIPLINES else ""
        flat_text = " ".join(s for stage in stages_sents for s in stage)
        full_text = f"{prefix}。{flat_text}" if prefix else flat_text

        wav, sr, dur = load_audio_16k(mp3)
        res = aligner.align(audio=(wav, sr), text=full_text, language="Chinese")
        items = res[0] if res else []
        spans = map_items_to_sentences(items, stages_sents, prefix, dur)

        s0 = 0.0
        s1 = spans[1][0][0] if len(spans) > 1 and spans[1] else round(dur / 3, 2)
        s2 = spans[2][0][0] if len(spans) > 2 and spans[2] else round(dur * 2 / 3, 2)
        # Ensure strict monotonicity
        s1 = max(0.1, s1)
        s2 = max(s1 + 0.1, s2)
        stage_starts[tid] = [s0, round(s1, 2), round(s2, 2)]
        sentence_timings[tid] = spans

        sent_counts = [len(x) for x in spans]
        print(
            f"[{idx:02d}/{len(targets):02d}] {tid:26s} dur={dur:5.2f}s stages={stage_starts[tid]} sents={sent_counts}",
            flush=True,
        )

    if args.limit == 0 and not args.term:
        write_timings_ts(stage_starts, sentence_timings)
        n_manifest = update_manifest()
        print(f"\nDone in {time.time() - t0:.1f}s! Wrote {len(sentence_timings)} aligned tracks -> {OUT_TIMINGS}", flush=True)
        print(f"Updated {OUT_MANIFEST} ({n_manifest} MP3 files).", flush=True)
    else:
        for tid in sentence_timings:
            print(f"\nSample output for {tid}:")
            print("  stages:", stage_starts[tid])
            print("  sentences:", json.dumps(sentence_timings[tid]))


if __name__ == "__main__":
    main()
