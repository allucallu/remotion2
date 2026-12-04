import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def main():
    if len(sys.argv) < 3:
        print("Usage: python scripts/make-strip.py <output.png> <img1.png> [img2.png ...]")
        sys.exit(1)

    out_path = Path(sys.argv[1])
    img_paths = [Path(p) for p in sys.argv[2:] if Path(p).exists()]
    if not img_paths:
        print("No input images found.")
        sys.exit(1)

    thumb_w = 270
    thumb_h = 480
    label_h = 34
    pad = 12

    cols = min(6, len(img_paths))
    rows = math.ceil(len(img_paths) / cols)

    sheet_w = cols * (thumb_w + pad) + pad
    sheet_h = rows * (thumb_h + label_h + pad) + pad
    canvas = Image.new("RGB", (sheet_w, sheet_h), (18, 20, 26))
    draw = ImageDraw.Draw(canvas)

    try:
        font = ImageFont.truetype("arial.ttf", 18)
    except Exception:
        font = ImageFont.load_default()

    for idx, p in enumerate(img_paths):
        r = idx // cols
        c = idx % cols
        x = pad + c * (thumb_w + pad)
        y = pad + r * (thumb_h + label_h + pad)

        im = Image.open(p).convert("RGB").resize((thumb_w, thumb_h), Image.LANCZOS)
        canvas.paste(im, (x, y))
        draw.rectangle([x, y + thumb_h, x + thumb_w, y + thumb_h + label_h], fill=(32, 36, 46))
        draw.text((x + 8, y + thumb_h + 7), p.stem[:26], fill=(240, 244, 250), font=font)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)
    print(f"Saved contact sheet: {out_path} ({cols}x{rows}, {len(img_paths)} frames)")


if __name__ == "__main__":
    main()
