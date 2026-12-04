"""
Tolerant Lyrics & Timestamp Input Parser (Phase 8).
Supports:
  1. Whisper JSON (`segments[].words[]` or `segments[]`)
  2. Line-array JSON (`[{start, end, text, words?}]` or `{"lines": [...]}`)
  3. LRC (`[mm:ss.xx] text`)
  4. SRT (`1\n00:00:01,000 --> 00:00:03,500\ntext`)
Optionally aligns clean `lirik.txt` lines against word timestamps, wraps lines
cleanly for 9:16 / 1:1 / 16:9 (Indonesian, English, and mixed lyrics), and
supports optional `--start` / `--duration` slice windows.
"""
import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


STOPWORDS = {
    "the", "a", "an", "and", "or", "but", "to", "of", "in", "on", "at", "for", "is", "are", "was", "were",
    "it", "it's", "im", "i'm", "i", "be", "so", "if", "my", "me", "that", "this", "with", "from", "as",
    "yang", "dan", "di", "ke", "dari", "ini", "itu", "aku", "ku", "kamu", "kau", "dia", "tak", "tidak",
    "akan", "untuk", "dengan", "pada", "dalam", "ada", "bisa", "juga", "atau", "tapi", "karena", "jika"
}

EMOTIONAL_KEYWORDS = {
    "love", "heart", "break", "broken", "tear", "apart", "delicate", "hurt", "hurting", "scared", "try",
    "always", "never", "forever", "alone", "cry", "crying", "rain", "fire", "light", "dark", "night",
    "pain", "dream", "fall", "falling", "fly", "leave", "stay", "want", "need", "miss", "soul", "burn",
    "cinta", "rindu", "luka", "hujan", "kecewa", "jatuh", "hati", "patah", "pergi", "hilang", "malam",
    "mimpi", "sendiri", "menangis", "peluk", "janji", "selamanya", "merayu", "gila", "api", "cahaya"
}


def norm_token(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def parse_lrc(text: str) -> List[Dict[str, Any]]:
    pattern = re.compile(r"\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]\s*(.*)")
    rows = []
    for raw in text.splitlines():
        m = pattern.match(raw.strip())
        if not m:
            continue
        mm, ss, ms, line = int(m.group(1)), int(m.group(2)), m.group(3) or "0", m.group(4).strip()
        frac = int(ms) / (1000.0 if len(ms) == 3 else 100.0 if len(ms) == 2 else 10.0)
        t = mm * 60.0 + ss + frac
        if line:
            rows.append({"start": round(t, 3), "text": line})
    out = []
    for i, r in enumerate(rows):
        end = rows[i + 1]["start"] if i + 1 < len(rows) else r["start"] + 3.2
        out.append({"start": r["start"], "end": round(max(r["start"] + 0.4, end), 3), "text": r["text"], "words": []})
    return out


def parse_srt(text: str) -> List[Dict[str, Any]]:
    blocks = re.split(r"\r?\n\s*\r?\n", text.strip())
    ts_re = re.compile(r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})")
    out = []
    for b in blocks:
        lines = [ln.strip() for ln in b.splitlines() if ln.strip()]
        if len(lines) < 2:
            continue
        m = ts_re.search(lines[1]) or ts_re.search(lines[0])
        if not m:
            continue
        s = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3)) + int(m.group(4)) / 1000.0
        e = int(m.group(5)) * 3600 + int(m.group(6)) * 60 + int(m.group(7)) + int(m.group(8)) / 1000.0
        txt = " ".join(lines[2:] if ts_re.search(lines[1]) else lines[1:]).strip()
        if txt:
            out.append({"start": round(s, 3), "end": round(max(s + 0.3, e), 3), "text": txt, "words": []})
    return out


def align_lirik_to_words(lirik_lines: List[str], flat_words: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Greedy monotonic token alignment from clean lirik.txt onto Whisper word timestamps."""
    aligned = []
    wi = 0
    n = len(flat_words)

    for raw_line in lirik_lines:
        # Remove background ad-lib parentheticals only for matching, keep clean display
        clean_line = re.sub(r"\([^)]*\)", "", raw_line).strip()
        if not clean_line:
            continue
        tokens = [norm_token(t) for t in clean_line.split() if norm_token(t)]
        if not tokens:
            continue

        # Find best local window starting near wi
        best_start = None
        search_end = min(n, wi + 28)
        for cand in range(wi, search_end):
            w_norm = norm_token(flat_words[cand]["word"])
            if w_norm == tokens[0] or (len(tokens[0]) >= 3 and tokens[0] in w_norm):
                best_start = cand
                break
        if best_start is None:
            # Try matching second token if first got dropped
            if len(tokens) > 1:
                for cand in range(wi, search_end):
                    if norm_token(flat_words[cand]["word"]) == tokens[1]:
                        best_start = max(wi, cand - 1)
                        break
        if best_start is None:
            continue

        # Advance across line tokens
        cur = best_start
        matched_words = []
        for tk in tokens:
            found = None
            for look in range(cur, min(n, cur + 5)):
                wn = norm_token(flat_words[look]["word"])
                if wn == tk or (len(tk) >= 3 and (tk in wn or wn in tk)):
                    found = look
                    break
            if found is not None:
                matched_words.append(flat_words[found])
                cur = found + 1
            elif cur < n:
                matched_words.append(flat_words[cur])
                cur += 1

        if not matched_words:
            continue

        start_t = float(matched_words[0]["start"])
        end_t = float(matched_words[-1]["end"])
        if end_t <= start_t + 0.15:
            end_t = start_t + max(0.8, len(tokens) * 0.25)

        aligned.append({
            "start": round(start_t, 3),
            "end": round(end_t, 3),
            "text": clean_line,
            "words": [
                {"word": w["word"].strip(), "start": round(float(w["start"]), 3), "end": round(float(w["end"]), 3)}
                for w in matched_words
            ],
        })
        wi = cur
        if wi >= n:
            break

    return aligned


def split_whisper_words_by_pause(flat_words: List[Dict[str, Any]], max_words: int = 8, max_dur: float = 3.6) -> List[Dict[str, Any]]:
    if not flat_words:
        return []
    lines = []
    buf = []
    for w in flat_words:
        if not buf:
            buf.append(w)
            continue
        gap = float(w["start"]) - float(buf[-1]["end"])
        dur = float(w["end"]) - float(buf[0]["start"])
        prev_txt = buf[-1]["word"].strip()
        if gap > 0.42 or len(buf) >= max_words or dur > max_dur or prev_txt.endswith((".", "!", "?", ",")):
            if len(buf) >= 2 or gap > 0.55:
                lines.append({
                    "start": round(float(buf[0]["start"]), 3),
                    "end": round(float(buf[-1]["end"]), 3),
                    "text": " ".join(x["word"].strip() for x in buf),
                    "words": [{"word": x["word"].strip(), "start": round(float(x["start"]), 3), "end": round(float(x["end"]), 3)} for x in buf],
                })
                buf = [w]
                continue
        buf.append(w)
    if buf:
        lines.append({
            "start": round(float(buf[0]["start"]), 3),
            "end": round(float(buf[-1]["end"]), 3),
            "text": " ".join(x["word"].strip() for x in buf),
            "words": [{"word": x["word"].strip(), "start": round(float(x["start"]), 3), "end": round(float(x["end"]), 3)} for x in buf],
        })
    return lines


def wrap_lyric_lines(text: str, aspect: str = "9:16") -> List[str]:
    max_chars = 20 if aspect == "9:16" else (24 if aspect == "1:1" else 34)
    words = text.strip().split()
    if not words:
        return [""]
    if len(text) <= max_chars:
        return [text.strip()]

    lines: List[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        if len(cand) <= max_chars or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)

    # Avoid awkward 1-word orphan on last line if >2 words total
    if len(lines) >= 2 and len(lines[-1].split()) == 1 and len(lines[-2].split()) >= 3:
        prev_words = lines[-2].split()
        moved = prev_words.pop()
        lines[-2] = " ".join(prev_words)
        lines[-1] = f"{moved} {lines[-1]}"

    # Cap at 3 display lines cleanly
    if len(lines) > 3:
        lines = [lines[0], lines[1], " ".join(lines[2:])]
    return lines


def pick_hero_word(text: str) -> str:
    words = [w.strip(".,!?;:\"'()") for w in text.split() if w.strip(".,!?;:\"'()")]
    if not words:
        return ""
    for w in words:
        if w.lower() in EMOTIONAL_KEYWORDS:
            return w
    content = [w for w in words if w.lower() not in STOPWORDS]
    pool = content if content else words
    return max(pool, key=lambda x: len(x))


def split_long_line_entry(entry: Dict[str, Any], max_scene_sec: float = 3.8) -> List[Dict[str, Any]]:
    dur = entry["end"] - entry["start"]
    words = entry.get("words") or []
    tokens = entry["text"].split()
    if dur <= max_scene_sec or len(tokens) <= 5:
        return [entry]

    # Prefer natural clause boundary (comma / conjunction) in the middle 30%-70% window
    lo = max(2, int(len(tokens) * 0.3))
    hi = min(len(tokens) - 2, int(len(tokens) * 0.72))
    mid = len(tokens) // 2
    for idx in range(lo, hi + 1):
        if tokens[idx - 1].endswith((",", ";", ".", "!", "?")):
            mid = idx
            break
    else:
        for idx in range(lo, hi + 1):
            if tokens[idx].lower() in ("but", "and", "or", "when", "then", "tapi", "dan", "atau", "saat"):
                mid = idx
                break

    if len(words) >= len(tokens):
        w1 = words[:mid]
        w2 = words[mid:]
        return [
            {"start": round(w1[0]["start"], 3), "end": round(w1[-1]["end"], 3), "text": " ".join(tokens[:mid]), "words": w1},
            {"start": round(w2[0]["start"], 3), "end": round(w2[-1]["end"], 3), "text": " ".join(tokens[mid:]), "words": w2},
        ]
    mid_t = round(entry["start"] + dur * 0.5, 3)
    return [
        {"start": entry["start"], "end": mid_t, "text": " ".join(tokens[:mid]), "words": []},
        {"start": mid_t, "end": entry["end"], "text": " ".join(tokens[mid:]), "words": []},
    ]


def parse_inputs(
    timestamp_path: Path,
    lirik_path: Optional[Path] = None,
    aspect: str = "9:16",
    clip_start: float = 0.0,
    clip_duration: Optional[float] = None,
) -> Dict[str, Any]:
    if not timestamp_path.exists():
        raise FileNotFoundError(f"Timestamp file not found: {timestamp_path}")

    raw_text = timestamp_path.read_text(encoding="utf-8-sig")
    suffix = timestamp_path.suffix.lower()
    lirik_lines: List[str] = []
    if lirik_path and lirik_path.exists():
        lirik_lines = [ln.strip() for ln in lirik_path.read_text(encoding="utf-8-sig").splitlines() if ln.strip()]

    detected_format = "unknown"
    parsed_lines: List[Dict[str, Any]] = []

    if suffix == ".lrc":
        detected_format = "lrc"
        parsed_lines = parse_lrc(raw_text)
    elif suffix == ".srt":
        detected_format = "srt"
        parsed_lines = parse_srt(raw_text)
    else:
        data = json.loads(raw_text)
        if isinstance(data, dict) and "segments" in data:
            detected_format = "whisper_json"
            flat_words = []
            for seg in data["segments"]:
                if isinstance(seg.get("words"), list) and seg["words"]:
                    for w in seg["words"]:
                        if str(w.get("word", "")).strip():
                            flat_words.append({
                                "word": str(w["word"]).strip(),
                                "start": float(w["start"]),
                                "end": float(w["end"]),
                            })
            if flat_words and lirik_lines:
                parsed_lines = align_lirik_to_words(lirik_lines, flat_words)
                if len(parsed_lines) < max(3, int(len(lirik_lines) * 0.25)):
                    parsed_lines = split_whisper_words_by_pause(flat_words)
            elif flat_words:
                parsed_lines = split_whisper_words_by_pause(flat_words)
            else:
                for seg in data["segments"]:
                    txt = str(seg.get("text", "")).strip()
                    if txt:
                        parsed_lines.append({"start": round(float(seg["start"]), 3), "end": round(float(seg["end"]), 3), "text": txt, "words": []})
        elif isinstance(data, list):
            detected_format = "line_array_json"
            for item in data:
                txt = str(item.get("text", item.get("lyric", ""))).strip()
                if not txt:
                    continue
                s = float(item.get("start", item.get("startSec", item.get("time", 0))))
                e = float(item.get("end", item.get("endSec", s + 2.5)))
                parsed_lines.append({"start": round(s, 3), "end": round(max(s + 0.25, e), 3), "text": txt, "words": item.get("words", [])})
        elif isinstance(data, dict) and ("lines" in data or "lyrics" in data):
            detected_format = "wrapped_lines_json"
            arr = data.get("lines") or data.get("lyrics") or []
            for item in arr:
                txt = str(item.get("text", item.get("lyric", ""))).strip()
                if not txt:
                    continue
                s = float(item.get("start", item.get("startSec", 0)))
                e = float(item.get("end", item.get("endSec", s + 2.5)))
                parsed_lines.append({"start": round(s, 3), "end": round(max(s + 0.25, e), 3), "text": txt, "words": item.get("words", [])})
        else:
            raise ValueError("Unrecognized JSON structure. Expected Whisper JSON (`segments`), line array (`[{start,end,text}]`), or `{lines: [...]}`.")

    # Split overly long lines so visuals stay kinetic (< 3.8s)
    refined: List[Dict[str, Any]] = []
    for entry in parsed_lines:
        refined.extend(split_long_line_entry(entry, max_scene_sec=3.8))

    # Apply optional clip window [clip_start, clip_start + clip_duration]
    clip_end = (clip_start + clip_duration) if clip_duration is not None else None
    windowed: List[Dict[str, Any]] = []
    for idx, entry in enumerate(refined):
        s, e = entry["start"], entry["end"]
        if clip_end is not None and (e <= clip_start + 0.15 or s >= clip_end - 0.15):
            continue
        ns = max(0.0, round(s - clip_start, 3))
        ne = round(min(clip_duration, e - clip_start) if clip_duration is not None else (e - clip_start), 3)
        if ne <= ns + 0.2:
            continue
        w_shifted = []
        for w in entry.get("words", []):
            ws = round(max(0.0, float(w["start"]) - clip_start), 3)
            we = round(max(ws + 0.05, float(w["end"]) - clip_start), 3)
            if clip_duration is None or ws < clip_duration:
                w_shifted.append({"word": w["word"], "startSec": ws, "endSec": min(we, clip_duration) if clip_duration else we})

        wrapped = wrap_lyric_lines(entry["text"], aspect=aspect)
        windowed.append({
            "index": len(windowed),
            "start": ns,
            "end": ne,
            "duration": round(ne - ns, 3),
            "text": entry["text"],
            "wrapped_lines": wrapped,
            "hero_word": pick_hero_word(entry["text"]),
            "words": w_shifted,
        })

    # Ensure strictly monotonic non-overlapping timestamps
    for i in range(len(windowed) - 1):
        if windowed[i]["end"] > windowed[i + 1]["start"]:
            windowed[i]["end"] = windowed[i + 1]["start"]
            windowed[i]["duration"] = round(max(0.15, windowed[i]["end"] - windowed[i]["start"]), 3)

    return {
        "detected_format": detected_format,
        "aspect": aspect,
        "clip_start_sec": clip_start,
        "clip_duration_sec": clip_duration,
        "total_lines": len(windowed),
        "first_lyric_sec": windowed[0]["start"] if windowed else None,
        "last_lyric_sec": windowed[-1]["end"] if windowed else None,
        "lines": windowed,
    }


def main():
    ap = argparse.ArgumentParser(description="Parse and normalize MV lyrics & timestamps.")
    ap.add_argument("--timestamp", required=True, help="Path to timestamp.json / .lrc / .srt")
    ap.add_argument("--lirik", default=None, help="Optional path to clean lirik.txt")
    ap.add_argument("--aspect", default="9:16", choices=["9:16", "1:1", "16:9"])
    ap.add_argument("--start", type=float, default=0.0, help="Optional clip start time (sec)")
    ap.add_argument("--duration", type=float, default=None, help="Optional clip duration (sec)")
    ap.add_argument("--out", required=True, help="Output normalized JSON path")
    args = ap.parse_args()

    res = parse_inputs(
        Path(args.timestamp),
        Path(args.lirik) if args.lirik else None,
        aspect=args.aspect,
        clip_start=args.start,
        clip_duration=args.duration,
    )
    out_p = Path(args.out)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Parsed {res['total_lines']} lines ({res['detected_format']}), first lyric @ {res['first_lyric_sec']}s -> {out_p}")


if __name__ == "__main__":
    main()
