"""
Automated Self-Review & Quality Gate for Rendered MV (Phase 7D).
Checks:
  1. Static / dead-screen segments (>= 2.2s below visual diff threshold)
  2. Transition variety & anti-template plan compliance
  3. Contrast / dynamic luminance & non-blank frame sanity
  4. Extracts labeled review contact sheet (every ~2.5s + climax frames) for multimodal visual inspection!
"""
import argparse
import json
import subprocess
from pathlib import Path
from typing import List

import cv2
import numpy as np
from PIL import Image, ImageDraw


def resolve_ffmpeg() -> str:
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def run_self_review(video_path: Path, plan_path: Path, out_dir: Path) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    plan = json.loads(plan_path.read_text(encoding="utf-8"))

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    duration_sec = total_frames / max(1.0, fps)

    # Sample at 4 fps to detect static segments & blank frames
    step = max(1, int(round(fps / 4.0)))
    prev_small = None
    diffs = []
    lumas = []
    blank_frames = 0
    for f in range(0, total_frames, step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, f)
        ok, frame = cap.read()
        if not ok:
            break
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        luma = float(np.mean(gray))
        std = float(np.std(gray))
        lumas.append(luma)
        if std < 3.5:
            blank_frames += 1
        small = cv2.resize(gray, (160, 90))
        if prev_small is not None:
            diff_pct = float(np.mean(np.abs(small.astype(np.float32) - prev_small.astype(np.float32))) / 255.0 * 100.0)
            diffs.append((f / fps, diff_pct))
        prev_small = small

    # Find static segments >= 2.2s with diff < 0.35%
    static_segments = []
    run_start = None
    for t_sec, d_pct in diffs:
        if d_pct < 0.35:
            if run_start is None:
                run_start = t_sec
        else:
            if run_start is not None and (t_sec - run_start) >= 2.2:
                static_segments.append({"start_sec": round(run_start, 2), "end_sec": round(t_sec, 2), "duration_sec": round(t_sec - run_start, 2)})
            run_start = None
    if run_start is not None and (duration_sec - run_start) >= 2.2:
        static_segments.append({"start_sec": round(run_start, 2), "end_sec": round(duration_sec, 2), "duration_sec": round(duration_sec - run_start, 2)})

    # Extract 12 evenly spaced review frames (including scene midpoints) into a contact sheet
    scenes = plan.get("scenes", [])
    pick_frames: List[tuple] = []
    if scenes:
        stride = max(1, len(scenes) // 12)
        for s in scenes[::stride][:12]:
            mf = int((s["start_frame"] + s["end_frame"]) * 0.5)
            pick_frames.append((min(total_frames - 1, mf), f"{s['id']} {s['typography_preset'][:18]}"))
    else:
        for k in range(12):
            mf = int((k + 0.5) * total_frames / 12)
            pick_frames.append((min(total_frames - 1, mf), f"f{mf}"))

    thumbs = []
    tw = 270
    th = int(tw * height / max(1, width))
    for mf, lbl in pick_frames:
        cap.set(cv2.CAP_PROP_POS_FRAMES, mf)
        ok, frame = cap.read()
        if not ok:
            continue
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        im = Image.fromarray(rgb).resize((tw, th), Image.LANCZOS)
        canvas = Image.new("RGB", (tw, th + 26), (14, 17, 24))
        canvas.paste(im, (0, 0))
        draw = ImageDraw.Draw(canvas)
        draw.text((6, th + 6), f"{mf/fps:.1f}s | {lbl}", fill=(235, 240, 250))
        thumbs.append(canvas)

    cap.release()

    sheet_path = out_dir / "review_contact_sheet.png"
    if thumbs:
        cols = 4
        rows = (len(thumbs) + cols - 1) // cols
        pad = 10
        sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + 26) + (rows + 1) * pad), (8, 10, 15))
        for idx, im in enumerate(thumbs):
            r, c = divmod(idx, cols)
            sheet.paste(im, (pad + c * (tw + pad), pad + r * (th + 26 + pad)))
        sheet.save(sheet_path)

    audit = plan["creative_direction"]["anti_template_audit"]
    issues = []
    if audit["consecutive_duplicate_transitions"] > 0:
        issues.append(f"Consecutive duplicate transitions: {audit['consecutive_duplicate_transitions']}")
    if audit["unique_transitions"] < min(5, max(1, audit["total_transitions"])):
        issues.append(f"Low transition diversity: {audit['unique_transitions']}")
    if len(static_segments) > 0:
        issues.append(f"Detected {len(static_segments)} static segments >= 2.2s")
    if blank_frames > max(3, int(len(lumas) * 0.08)):
        issues.append(f"High near-blank frame count: {blank_frames}/{len(lumas)}")

    report = {
        "video": str(video_path),
        "resolution": f"{width}x{height}",
        "fps": round(fps, 2),
        "duration_sec": round(duration_sec, 2),
        "mean_motion_diff_pct": round(float(np.mean([d[1] for d in diffs])) if diffs else 0.0, 3),
        "mean_luma": round(float(np.mean(lumas)) if lumas else 0.0, 1),
        "near_blank_samples": blank_frames,
        "static_segments": static_segments,
        "anti_template_audit": audit,
        "review_contact_sheet": str(sheet_path),
        "passed": len(issues) == 0,
        "issues": issues,
    }
    rep_path = out_dir / "self_review_report.json"
    rep_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Self-Review {'PASSED' if report['passed'] else 'FLAGGED'}: {video_path.name} | motion={report['mean_motion_diff_pct']}% | static={len(static_segments)} | sheet={sheet_path}")
    if issues:
        print("  Issues:", issues)
    return report


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--plan", required=True)
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()
    run_self_review(Path(args.video), Path(args.plan), Path(args.out_dir))


if __name__ == "__main__":
    main()
