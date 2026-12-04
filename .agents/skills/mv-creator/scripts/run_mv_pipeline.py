"""
One-Command End-to-End MV Production Pipeline (Phase 7 + 8).
User provides ONLY 3 files:
  - --audio lagu.mp3
  - --lirik lirik.txt (optional if timestamp already has clean text)
  - --timestamp timestamp.json (.json / .lrc / .srt)

Runs:
  1. Parse & normalize lyrics/timestamps -> parsed_lyrics.json
  2. Analyze audio + mood + sentiment   -> song_profile.json
  3. Generate anti-template plan        -> creative_plan.json
  4. Clip/prepare audio into public/    -> public/mv_audio_<slug>.mp3
  5. Render final MP4 via Remotion      -> <out_dir>/<slug>_mv.mp4
  6. Automated Self-Review + sheet      -> <out_dir>/review_contact_sheet.png
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

def _find_workspace_root(start: Path) -> Path:
    for p in [start, *start.parents]:
        if (p / "package.json").exists() and (p / "catalog").exists():
            return p
    return start.parents[3]


SCRIPTS = Path(__file__).resolve().parent
ROOT = _find_workspace_root(SCRIPTS)


def resolve_ffmpeg() -> str:
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def run_step(cmd, cwd=ROOT):
    print(">>", " ".join(str(c) for c in cmd), flush=True)
    subprocess.run(cmd, cwd=str(cwd), check=True)


def main():
    ap = argparse.ArgumentParser(description="Run end-to-end MV Creator pipeline")
    ap.add_argument("--audio", required=True)
    ap.add_argument("--timestamp", required=True)
    ap.add_argument("--lirik", default=None)
    ap.add_argument("--title", default="")
    ap.add_argument("--artist", default="")
    ap.add_argument("--aspect", default="9:16", choices=["9:16", "1:1", "16:9"])
    ap.add_argument("--scale", type=float, default=0.5, help="Render resolution scale (1.0=1080x1920, 0.5=540x960 fast preview)")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--archetype", default=None)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--skip-render", action="store_true")
    args = ap.parse_args()

    audio_p = Path(args.audio).resolve()
    ts_p = Path(args.timestamp).resolve()
    lirik_p = Path(args.lirik).resolve() if args.lirik else None
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", (args.title or audio_p.stem)).strip("_").lower()[:36] or "mv"

    parsed_json = out_dir / "parsed_lyrics.json"
    profile_json = out_dir / "song_profile.json"
    plan_json = out_dir / "creative_plan.json"
    props_json = out_dir / "render_props.json"
    video_mp4 = out_dir / f"{slug}_mv.mp4"

    # 1. Parse lyrics/timestamps
    cmd1 = [
        sys.executable, "-u", str(SCRIPTS / "parse_lyrics_input.py"),
        "--timestamp", str(ts_p),
        "--aspect", args.aspect,
        "--start", str(args.start),
        "--out", str(parsed_json),
    ]
    if lirik_p:
        cmd1 += ["--lirik", str(lirik_p)]
    if args.duration is not None:
        cmd1 += ["--duration", str(args.duration)]
    run_step(cmd1)

    # 2. Analyze audio & mood
    cmd2 = [
        sys.executable, "-u", str(SCRIPTS / "analyze_song.py"),
        "--audio", str(audio_p),
        "--lyrics-json", str(parsed_json),
        "--start", str(args.start),
        "--fps", str(args.fps),
        "--out", str(profile_json),
    ]
    if args.duration is not None:
        cmd2 += ["--duration", str(args.duration)]
    run_step(cmd2)

    # 3. Creative Plan (anti-template)
    cmd3 = [
        sys.executable, "-u", str(SCRIPTS / "plan_mv.py"),
        "--profile", str(profile_json),
        "--lyrics", str(parsed_json),
        "--catalog", str(ROOT / "catalog"),
        "--title", args.title or audio_p.stem,
        "--artist", args.artist,
        "--aspect", args.aspect,
        "--out", str(plan_json),
    ]
    if args.archetype:
        cmd3 += ["--archetype", args.archetype]
    run_step(cmd3)

    # Apply resolution scale to plan meta if needed (keeping even pixel dimensions for h264)
    plan = json.loads(plan_json.read_text(encoding="utf-8"))
    if args.scale != 1.0:
        w = max(240, int(round(plan["meta"]["width"] * args.scale / 2.0)) * 2)
        h = max(240, int(round(plan["meta"]["height"] * args.scale / 2.0)) * 2)
        plan["meta"]["width"] = w
        plan["meta"]["height"] = h
        plan_json.write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")

    # 4. Prepare clipped audio inside public/ for Remotion staticFile()
    public_dir = ROOT / "public"
    public_dir.mkdir(parents=True, exist_ok=True)
    audio_pub_name = f"mv_audio_{slug}.mp3"
    audio_pub_path = public_dir / audio_pub_name
    ffmpeg = resolve_ffmpeg()
    ff_cmd = [ffmpeg, "-y", "-v", "error"]
    if args.start > 0:
        ff_cmd += ["-ss", str(args.start)]
    ff_cmd += ["-i", str(audio_p)]
    if args.duration is not None:
        ff_cmd += ["-t", str(args.duration)]
    ff_cmd += ["-c:a", "libmp3lame", "-b:a", "192k", str(audio_pub_path)]
    run_step(ff_cmd)

    props_json.write_text(json.dumps({"plan": plan, "audioPublicFile": audio_pub_name}, ensure_ascii=False), encoding="utf-8")

    if args.skip_render:
        print("Skipped render as requested.")
        return

    # 5. Render MP4 via Remotion
    remotion_cmd = [
        "cmd", "/c", "npx", "remotion", "render",
        "src/mv/index.ts", "UniversalMV", str(video_mp4),
        f"--props={props_json}",
        "--codec=h264", "--crf=21", "--concurrency=2", "--overwrite",
    ]
    run_step(remotion_cmd, cwd=ROOT)

    # 6. Automated Self-Review
    cmd6 = [
        sys.executable, "-u", str(SCRIPTS / "self_review.py"),
        "--video", str(video_mp4),
        "--plan", str(plan_json),
        "--out-dir", str(out_dir),
    ]
    run_step(cmd6)
    print(f"DONE MV Pipeline! Final MP4: {video_mp4}")


if __name__ == "__main__":
    main()
