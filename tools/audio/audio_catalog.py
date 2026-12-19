"""Shared runtime input and private, content-addressed TTS preview jobs."""
import hashlib
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[2]
STAGING = ROOT / "local-tts" / "staging"
FEMALE_DISCIPLINES = {"philosophy", "psychology", "sociology", "design", "medicine", "biology"}


def load_catalog() -> list[dict]:
    result = subprocess.run(["node", "tools/catalog/export-catalog.mjs"], cwd=ROOT, check=True,
                            stdout=subprocess.PIPE, encoding="utf-8")
    return json.loads(result.stdout)


def check_manifests(rows):
    audio = ROOT / "public" / "audio"
    disk = {"/audio/" + p.relative_to(audio).as_posix() for p in audio.rglob("*.mp3")}
    expected = {r["audioUrl"] for r in rows}
    issues = []
    for name in ("manifest.json", "manifest-v2.json"):
        try:
            files = json.loads((audio / name).read_text("utf-8"))["files"]
            if not isinstance(files, list) or not all(isinstance(f, str) for f in files):
                raise ValueError("files 应为 URL 数组")
            if len(set(files)) != len(files):
                issues.append(f"{name} 有重复项")
            if disk != set(files):
                issues.append(f"{name} 与磁盘差异 {sorted(disk ^ set(files))}")
        except (OSError, ValueError, KeyError, TypeError) as exc:
            issues.append(f"{name} 无效 {exc}")
    if disk - expected:
        issues.append(f"存在独立题头或未知 MP3，需核对 {sorted(disk - expected)}")
    return issues


def add_common_options(parser):
    parser.add_argument("--dry-run", action="store_true", help="只读预检，无合成")
    parser.add_argument("--json", action="store_true", help="输出 JSON 预检，隐含 --dry-run")
    parser.add_argument("--discipline", default="")
    parser.add_argument("--exclude", default="", help="逗号分隔的学科 ID")
    parser.add_argument("--force", action="store_true", help="包括旧录音及已生成版本，仅重做私有预览")
    parser.add_argument("--voice", choices=["auto", "male", "female"], default="auto")
    parser.add_argument("--limit", type=int, default=0, help="最多合成条数，0 为全部")


def revision(spec):
    data = json.dumps(spec, sort_keys=True, ensure_ascii=False, allow_nan=False).encode()
    return hashlib.sha256(data).hexdigest()


def staged(job):
    return STAGING / job["id"] / job["revision"]


def reusable(job):
    folder = staged(job)
    try:
        info = json.loads((folder / "input.json").read_text("utf-8"))
        return (info["job"] == job and
                info["sha256"] == hashlib.sha256((folder / "audio.mp3").read_bytes()).hexdigest())
    except (OSError, KeyError, TypeError, ValueError):
        return False


def render(job, synthesize):
    folder = staged(job)
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder) as tmp:
        path = Path(tmp) / "audio.mp3"
        synthesize(job, path)
        if not path.stat().st_size:
            raise ValueError("空合成结果 " + job["id"])
        info = {"job": job, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
        meta = path.with_name("input.json")
        meta.write_text(json.dumps(info, ensure_ascii=False, indent=2), "utf-8")
        path.replace(folder / path.name)
        meta.replace(folder / meta.name)


def plan(rows, args, make_spec, price=None, catalog=None):
    if not rows:
        raise SystemExit("输入为空")
    if args.limit < 0 or (price is not None and (price < 0 or not math.isfinite(price))):
        raise SystemExit("数量和单价应为非负有限值")
    groups = sorted({r["discipline"] for r in rows})
    exclude = {s.strip() for s in args.exclude.split(",") if s.strip()}
    unknown = (exclude | ({args.discipline} if args.discipline else set())) - set(groups)
    if unknown:
        raise SystemExit(f"未知学科 {sorted(unknown)}")
    jobs = []
    skipped = {"filtered": [], "legacyUnverified": [], "cached": [], "limited": []}
    for row in rows:
        key, group = row["id"], row["discipline"]
        if group in exclude or (args.discipline and group != args.discipline):
            skipped["filtered"].append(key)
        elif row["recorded"] and not args.force:
            skipped["legacyUnverified"].append(key)
        elif args.limit and len(jobs) >= args.limit:
            skipped["limited"].append(key)
        else:
            spec = make_spec(row)
            job = dict(id=key, discipline=group, revision=revision(spec), spec=spec)
            if not args.force and reusable(job):
                skipped["cached"].append(key)
            else:
                jobs.append(job)
    if len(skipped["filtered"]) == len(rows):
        raise SystemExit("筛选后输入为空")
    chars = sum(sum(map(len, job["spec"]["texts"])) for job in jobs)
    issues = check_manifests(catalog or rows)
    if not shutil.which("ffmpeg"):
        issues.append("缺少 ffmpeg")
    return dict(total=len(rows), catalogCount=len(catalog or rows), disciplines=groups,
                ids=[r["id"] for r in rows], skipped=skipped, voiceRights="unverified-internal-only",
                jobs=jobs, characters=chars, pricePer10k=price,
                estimatedCost=None if price is None else chars * price / 10000, blockers=issues)


def preview(report, args):
    if args.json:
        print(json.dumps(report, ensure_ascii=True))
        return True
    skipped = {k: len(v) for k, v in report["skipped"].items()}
    jobs = report["jobs"]
    cost = report["estimatedCost"]
    print(f"输入 {report['total']} 条，{len(report['disciplines'])} 科，待合成 {len(jobs)} 条，"
          f"请求文本约 {report['characters']} 字符，预计 API 费用 {cost if cost is not None else '未知（未设每万字符单价）'}")
    print(f"跳过 {skipped}。旧录音未核验稿件与参数，需重做请用 --force。仅暂存，音源授权未核。")
    for issue in report["blockers"]:
        print(f"阻断合成 {issue}", file=sys.stderr)
    if args.dry_run:
        for job in jobs:
            print(job["id"], job["revision"], job["spec"]["titleMode"])
        if jobs:
            print("首条示例", jobs[0]["spec"]["texts"])
        return True
    if report["blockers"]:
        raise SystemExit("预检未通过")
    return not jobs
