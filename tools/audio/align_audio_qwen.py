"""Review-only sentence alignment. Redirect stdout to a scratch JSON file.
Use --dry-run for a catalog and file check without loading the model.
Example: python tools/audio/align_audio_qwen.py --term econ-comparative-advantage
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import sys
from contextlib import redirect_stdout
from pathlib import Path

if __package__:
    from .audio_catalog import load_catalog
else:
    from audio_catalog import load_catalog

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
MODEL = "Qwen/Qwen3-ForcedAligner-0.6B"


def norm_chars(text: str) -> str:
    return re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", text.lower())


def alignment_text(term: dict) -> tuple[str, str]:
    mode = term["titleMode"]
    prefix = term["spokenTitle"] if mode == "embedded" else ""
    if mode not in ("embedded", "none") or (mode == "embedded" and not norm_chars(prefix)):
        raise ValueError(f"{term['id']}: invalid title metadata")
    stages = term["sentences"]
    if not stages or any(not stage for stage in stages):
        raise ValueError(f"{term['id']}: empty stage")
    body = " ".join(sentence for stage in stages for sentence in stage)
    return prefix, f"{prefix}。{body}" if prefix else body


def map_items_to_sentences(items, stages_sentences, prefix_text: str, audio_dur: float):
    """Require complete normalized text and valid spans. Never fill gaps by guessing."""
    if not math.isfinite(audio_dur) or audio_dur <= 0:
        raise ValueError("invalid duration")
    chars = []
    times = []
    previous = 0.0
    for item in items:
        token = norm_chars(item.text)
        if not token:
            continue
        start, end = float(item.start_time), float(item.end_time)
        if not previous <= start <= end <= audio_dur:
            raise ValueError(f"invalid token times {start}..{end} after {previous}")
        previous = end
        step = (end - start) / len(token)
        for index, char in enumerate(token):
            chars.append(char)
            stop = end if index + 1 == len(token) else start + (index + 1) * step
            times.append((start + index * step, stop))

    prefix = norm_chars(prefix_text)
    expected = prefix + "".join(norm_chars(s) for stage in stages_sentences for s in stage)
    if not chars or "".join(chars) != expected:
        raise ValueError(f"empty or mismatched alignment ({len(chars)}/{len(expected)} characters)")
    if not stages_sentences or any(not stage for stage in stages_sentences):
        raise ValueError("empty stage")

    cursor = len(prefix)
    title = [times[0][0], times[cursor - 1][1]] if cursor else None
    if title and title[0] >= title[1]:
        raise ValueError("empty title span")
    spans = []
    for stage in stages_sentences:
        stage_spans = []
        for sentence in stage:
            count = len(norm_chars(sentence))
            if not count:
                raise ValueError("empty sentence")
            start = times[cursor][0]
            cursor += count
            end = times[cursor - 1][1]
            if start >= end:
                raise ValueError("empty sentence span")
            stage_spans.append([start, end])
        spans.append(stage_spans)
    return title, spans


def load_aligner(device: str):
    os.environ.setdefault("HF_HUB_CACHE", str(ROOT / "local-tts" / "hf_cache"))
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    import types
    import torch
    # Japanese-only tokenizer fails on non-ASCII Windows paths.
    sys.modules.setdefault("nagisa", types.ModuleType("nagisa"))
    from qwen_asr import Qwen3ForcedAligner

    if device == "auto":
        if hasattr(torch, "xpu") and torch.xpu.is_available():
            device = "xpu:0"
        else:
            device = "cuda:0" if torch.cuda.is_available() else "cpu"
    return Qwen3ForcedAligner.from_pretrained(
        MODEL, dtype=torch.float32 if device == "cpu" else torch.bfloat16, device_map=device,
    )


def candidate(term: dict, mp3: Path, aligner) -> dict:
    prefix, text = alignment_text(term)
    digest = hashlib.sha256(mp3.read_bytes()).hexdigest()
    track = {
        "id": term["id"], "titleMode": term["titleMode"], "title": prefix,
        "audioSha256": digest, "alignmentTextSha256": hashlib.sha256(text.encode()).hexdigest(),
        "sentenceCounts": [len(stage) for stage in term["sentences"]],
    }
    if aligner is None:
        return track
    import librosa
    wav, sr = librosa.load(str(mp3), sr=16000, mono=True)
    duration = len(wav) / sr
    result = aligner.align(audio=(wav, sr), text=text, language="Chinese")
    title, spans = map_items_to_sentences(result[0] if result else [], term["sentences"], prefix, duration)
    if hashlib.sha256(mp3.read_bytes()).hexdigest() != digest:
        raise ValueError("audio changed during alignment")
    return {
        **track, "duration": duration, "titleSpan": title, "sentenceTimings": spans,
        "stageStarts": [0.0] + [stage[0][0] for stage in spans[1:]],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--term", action="append", default=[], help="Repeat to select multiple IDs")
    parser.add_argument("--device", default="auto")
    parser.add_argument("--dry-run", "--json", action="store_true")
    args = parser.parse_args()
    terms = load_catalog()
    targets = []
    for term in terms:
        if args.term and term["id"] not in args.term:
            continue
        path = PUBLIC / term["audioUrl"].lstrip("/")
        if path.is_file():
            targets.append((term, path))
    missing = set(args.term) - {term["id"] for term, _ in targets}
    if missing or not targets or args.limit < 0:
        parser.error(f"no matching audio or invalid limit, missing IDs: {sorted(missing)}")
    tracks, failures = [], []
    with redirect_stdout(sys.stderr):
        aligner = None if args.dry_run else load_aligner(args.device)
        for term, path in targets[:args.limit or None]:
            try:
                tracks.append(candidate(term, path, aligner))
            except ValueError as exc:
                failures.append({"id": term["id"], "error": str(exc)})
                print(f"{term['id']}: {exc}", file=sys.stderr)
    print(json.dumps({
        "kind": "preflight" if args.dry_run else "sentence-review", "model": MODEL,
        "catalogCount": len(terms), "tracks": tracks,
        **({"ids": [term["id"] for term in terms]} if args.dry_run else {}),
        "failures": failures,
    }, allow_nan=False))
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
