import sys
from pathlib import Path
import numpy as np
from PIL import Image

# Default 9:16 safe box (1080x1920 -> x:80, y:240, w:880, h:1160)
SAFE_916 = (80, 240, 880, 1160)
TYPO_HINTS = ("poster", "extrude", "clean", "wordwall", "kinetic")


def analyze_png(png_path: Path):
    img = Image.open(png_path).convert("RGB")
    arr = np.asarray(img, dtype=np.float32)
    h, w, _ = arr.shape

    scale_x = w / 1080.0
    scale_y = h / 1920.0
    sx, sy, sw, sh = (
        SAFE_916[0] * scale_x,
        SAFE_916[1] * scale_y,
        SAFE_916[2] * scale_x,
        SAFE_916[3] * scale_y,
    )
    safe_cy = sy + sh / 2.0

    # Background color = median of outer border pixels (top/bottom/left/right 8px strips)
    border = np.concatenate(
        [
            arr[:8, :, :].reshape(-1, 3),
            arr[-8:, :, :].reshape(-1, 3),
            arr[:, :8, :].reshape(-1, 3),
            arr[:, -8:, :].reshape(-1, 3),
        ],
        axis=0,
    )
    bg = np.median(border, axis=0)

    # Foreground mask inside central frame (exclude top 120px phone status bar & bottom 80px edge)
    diff = np.max(np.abs(arr - bg), axis=2)
    mask = diff > 16.0
    mask[: int(115 * scale_y), :] = False

    ys, xs = np.where(mask)
    if len(ys) == 0:
        return {
            "file": png_path.name,
            "h_ratio": 0.0,
            "w_ratio": 0.0,
            "dy_ratio": 1.0,
            "status": "FAIL (empty)",
        }

    # Trim extreme 1% dust outliers
    y0, y1 = np.percentile(ys, [0.5, 99.5])
    x0, x1 = np.percentile(xs, [0.5, 99.5])

    bbox_h = y1 - y0
    bbox_w = x1 - x0
    bbox_cy = (y0 + y1) / 2.0

    h_ratio = bbox_h / sh
    w_ratio = bbox_w / sw
    dy_ratio = (bbox_cy - safe_cy) / sh

    is_typo = any(k in png_path.name.lower() for k in TYPO_HINTS)
    fails = []
    if h_ratio < 0.55:
        fails.append(f"O1-h({h_ratio:.2f}<0.55)")
    if is_typo and w_ratio < 0.80:
        fails.append(f"O1-w({w_ratio:.2f}<0.80)")
    if abs(dy_ratio) > 0.10:
        fails.append(f"O2-cy({dy_ratio:+.2f})")

    status = "PASS" if not fails else "FAIL: " + ", ".join(fails)
    return {
        "file": png_path.name,
        "h_ratio": h_ratio,
        "w_ratio": w_ratio,
        "dy_ratio": dy_ratio,
        "status": status,
    }


def main():
    args = sys.argv[1:]
    if not args:
        print("Usage: python scripts/check-frames.py <png1> [png2 ...]")
        sys.exit(1)

    paths = []
    for a in args:
        p = Path(a)
        if p.is_dir():
            paths.extend(sorted(p.glob("*.png")))
        elif p.exists():
            paths.append(p)

    print(f"{'File':<26} | {'H/safe':>7} | {'W/safe':>7} | {'dCY/safe':>8} | Status")
    print("-" * 88)
    any_fail = False
    for p in paths:
        r = analyze_png(p)
        if r["status"].startswith("FAIL"):
            any_fail = True
        print(
            f"{r['file']:<26} | {r['h_ratio']*100:6.1f}% | {r['w_ratio']*100:6.1f}% | {r['dy_ratio']*100:+7.1f}% | {r['status']}"
        )

    sys.exit(1 if any_fail else 0)


if __name__ == "__main__":
    main()
