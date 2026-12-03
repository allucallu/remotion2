import json
import os
import re
import difflib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
LYRICS_PATH = ROOT / "calon" / "lirik.txt"
WHISPER_PATH = ROOT / "calon" / "whisper-raw2.json"
OUT_PATH = ROOT / "lyric-diary" / "data" / "lyrics.json"
REPORT_PATH = ROOT / "lyric-diary" / "data" / "alignment-report.json"

AUDIO_DURATION = 214.41


def norm(word: str) -> str:
    w = word.lower()
    w = w.replace("\u2019", "'")
    # Common contractions / phonetic variants in lyrics vs whisper
    w = re.sub(r"[^a-z0-9']", "", w)
    w = w.replace("'", "")
    replacements = {
        "gon": "gonna",
        "hurtin": "hurting",
        "choosin": "choosing",
        "mm": "",
    }
    return replacements.get(w, w)


def detect_sections(lines):
    """
    Detect sections for Ali Gatie - It's You (63 lines, no blank lines or [Section] tags).
    Rules:
    - Repeated chorus blocks starting with "It's you, it's always you" -> chorus (12 lines each)
    - Lines 13-20 (after Chorus 1, before Chorus 2) -> verse
    - Lines 33-43 (unique section after Chorus 2, before Chorus 3) -> bridge
    - Lines 56-63 (short repetitive closing section after Chorus 3) -> outro
    """
    sections = []
    # Check if explicit labels exist
    has_labels = any(re.match(r"^\[.+\]$", l.strip()) for l in lines)
    if has_labels:
        # Handle explicit labels if ever used
        cur = "verse"
        for l in lines:
            m = re.match(r"^\[([^\]]+)\]$", l.strip())
            if m:
                lbl = m.group(1).lower()
                if "intro" in lbl:
                    cur = "intro"
                elif "pre" in lbl:
                    cur = "prechorus"
                elif "chorus" in lbl or "reff" in lbl:
                    cur = "chorus"
                elif "bridge" in lbl:
                    cur = "bridge"
                elif "outro" in lbl:
                    cur = "outro"
                else:
                    cur = "verse"
                continue
            if l.strip():
                sections.append((cur, l.strip()))
        return sections

    # Automatic structural detection for unlabeled lyrics:
    # Find repeated chorus anchor lines ("it's you, it's always you")
    n = len(lines)
    sec_by_idx = ["verse"] * n
    chorus_starts = [
        i for i, l in enumerate(lines)
        if norm(l).startswith("itsyouitsalwaysyou")
        and (i == 0 or not norm(lines[i - 2]).startswith("itsyouitsalwaysyou"))
    ]

    # Each chorus block in this song is 12 lines (ends at "Trust me, I've been broken before")
    for idx, cs in enumerate(chorus_starts):
        for j in range(cs, min(n, cs + 12)):
            sec_by_idx[j] = "chorus"

    # Between Chorus 1 (0..11) and Chorus 2 (20..31): verse (12..19)
    # Between Chorus 2 (20..31) and Chorus 3 (43..54): bridge (32..42)
    if len(chorus_starts) >= 3:
        for j in range(chorus_starts[1] + 12, chorus_starts[2]):
            sec_by_idx[j] = "bridge"
        for j in range(chorus_starts[2] + 12, n):
            sec_by_idx[j] = "outro"

    return [(sec_by_idx[i], lines[i].strip()) for i in range(n) if lines[i].strip()]


def main():
    raw_lines = [l.strip() for l in LYRICS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    whisper = json.loads(WHISPER_PATH.read_text(encoding="utf-8"))

    # Flatten all Whisper words
    w_words = []
    for seg in whisper.get("segments", []):
        for w in seg.get("words", []):
            txt = w.get("word", "").strip()
            nw = norm(txt)
            if not txt:
                continue
            w_words.append({
                "raw": txt,
                "norm": nw,
                "start": float(w["start"]),
                "end": float(w["end"]),
                "prob": float(w.get("probability", 1.0)),
            })

    sectioned = detect_sections(raw_lines)

    # Flatten lyric words keeping line index
    l_words = []
    for line_idx, (sec, text) in enumerate(sectioned):
        tokens = text.split()
        for tok_idx, tok in enumerate(tokens):
            l_words.append({
                "line_idx": line_idx,
                "tok_idx": tok_idx,
                "raw": tok,
                "norm": norm(tok),
            })

    # Sequence alignment using difflib.SequenceMatcher
    # Note: Whisper hallucinates a repeat of the bridge after ~191.5s instead of the Outro;
    # exclude outro lines from spurious 1-word matches so they distribute evenly across [191.6, 211.5]
    l_seq = [
        "" if sectioned[x["line_idx"]][0] == "outro" else x["norm"]
        for x in l_words
    ]
    w_seq = [x["norm"] for x in w_words]

    sm = difflib.SequenceMatcher(None, l_seq, w_seq, autojunk=False)
    matched_map = {}  # l_idx -> w_idx
    for block in sm.get_matching_blocks():
        for k in range(block.size):
            li = block.a + k
            wi = block.b + k
            if l_seq[li] != "":
                matched_map[li] = wi

    # Assign start/end to each lyric word
    aligned_times = [None] * len(l_words)
    for li, wi in matched_map.items():
        aligned_times[li] = (w_words[wi]["start"], w_words[wi]["end"], True, w_words[wi]["raw"])

    # Interpolate unmatched words between matched neighbors
    n_l = len(l_words)
    i = 0
    while i < n_l:
        if aligned_times[i] is not None:
            i += 1
            continue
        j = i
        while j < n_l and aligned_times[j] is None:
            j += 1
        # Unmatched span [i, j)
        prev_end = aligned_times[i - 1][1] if i > 0 else 8.5
        if j < n_l:
            next_start = aligned_times[j][0]
            span_dur = max(0.08 * (j - i), next_start - prev_end)
        else:
            # Trailing unmatched block (Outro): fit cleanly inside audio duration with 2.9s sign-off margin
            target_end = AUDIO_DURATION - 2.9
            span_dur = max(4.0, target_end - prev_end)

        # Distribute proportionally by character length
        char_lens = [max(1, len(l_words[k]["raw"])) for k in range(i, j)]
        total_chars = sum(char_lens)
        cursor = prev_end
        for offset, k in enumerate(range(i, j)):
            w_dur = span_dur * (char_lens[offset] / total_chars)
            w_start = cursor
            w_end = cursor + max(0.06, w_dur)
            aligned_times[k] = (w_start, w_end, False, "")
            cursor = w_end
        i = j

    # Group back into lines and enforce monotonic non-overlapping rules
    lines_out = []
    low_match_lines = []
    sec_counters = {}
    prev_sec = None
    sec_block_idx = {}

    # Count section occurrences (c1, v1, c2, b1, c3, o1)
    prefix_map = {
        "intro": "in",
        "verse": "v",
        "prechorus": "p",
        "chorus": "c",
        "bridge": "b",
        "interlude": "it",
        "outro": "o",
    }

    line_word_groups = [[] for _ in range(len(sectioned))]
    for li, lw in enumerate(l_words):
        st, en, is_m, w_raw = aligned_times[li]
        line_word_groups[lw["line_idx"]].append({
            "text": lw["raw"],
            "start": st,
            "end": en,
            "matched": is_m,
            "whisper_raw": w_raw,
        })

    for line_idx, (sec, text) in enumerate(sectioned):
        if sec != prev_sec:
            sec_block_idx[sec] = sec_block_idx.get(sec, 0) + 1
            sec_counters[f"{sec}-{sec_block_idx[sec]}"] = 0
            prev_sec = sec
        block_num = sec_block_idx[sec]
        key = f"{sec}-{block_num}"
        sec_counters[key] += 1
        line_id = f"{prefix_map[sec]}{block_num}-{sec_counters[key]}"

        wlist = line_word_groups[line_idx]
        matched_cnt = sum(1 for w in wlist if w["matched"])
        match_ratio = matched_cnt / max(1, len(wlist))

        l_start = wlist[0]["start"]
        l_end = max(l_start + 0.3, wlist[-1]["end"])

        # Collect nearby whisper text for diagnostics if low match
        if match_ratio < 0.70:
            near_w = [
                w["raw"] for w in w_words
                if w["end"] >= l_start - 0.5 and w["start"] <= l_end + 0.5
            ]
            low_match_lines.append({
                "id": line_id,
                "section": f"{sec} {block_num}",
                "matchPct": round(match_ratio * 100, 1),
                "start": round(l_start, 2),
                "end": round(l_end, 2),
                "lyric": text,
                "whisper": " ".join(near_w) if near_w else "(tidak ada di Whisper)",
            })

        lines_out.append({
            "id": line_id,
            "section": sec,
            "start": round(l_start, 3),
            "end": round(l_end, 3),
            "text": text,
            "words": [
                {
                    "text": w["text"],
                    "start": round(w["start"], 3),
                    "end": round(max(w["start"] + 0.06, w["end"]), 3),
                }
                for w in wlist
            ],
        })

    # Enforce strict monotonic non-overlapping: end <= next.start - 0.02, words within [line.start, line.end]
    for idx in range(len(lines_out)):
        cur = lines_out[idx]
        if idx > 0:
            prev = lines_out[idx - 1]
            if prev["end"] > cur["start"] - 0.02:
                mid = round(max(prev["start"] + 0.25, cur["start"] - 0.02), 3)
                if mid >= cur["start"] - 0.015:
                    cur["start"] = round(prev["end"] + 0.02, 3)
                else:
                    prev["end"] = mid
                if cur["end"] <= cur["start"] + 0.2:
                    cur["end"] = round(cur["start"] + 0.35, 3)

    # Re-clamp words strictly inside [line.start, line.end] and monotonic
    for cur in lines_out:
        ls, le = cur["start"], cur["end"]
        ws = cur["words"]
        n_w = len(ws)
        for k, w in enumerate(ws):
            w["start"] = max(ls, min(le - 0.04, w["start"]))
            if k > 0 and w["start"] < ws[k - 1]["end"]:
                w["start"] = ws[k - 1]["end"]
            w["end"] = max(w["start"] + 0.04, min(le, w["end"]))
            if k == n_w - 1:
                w["end"] = le
        # If clamping caused overflow on last words, redistribute smoothly
        if any(ws[k]["start"] >= ws[k]["end"] for k in range(n_w)) or ws[-1]["end"] > le + 0.001:
            chars = [max(1, len(w["text"])) for w in ws]
            tot = sum(chars)
            c = ls
            for k, w in enumerate(ws):
                dur = (le - ls) * (chars[k] / tot)
                w["start"] = round(c, 3)
                w["end"] = round(le if k == n_w - 1 else c + dur, 3)
                c = w["end"]
        else:
            for w in ws:
                w["start"] = round(w["start"], 3)
                w["end"] = round(w["end"], 3)
            ws[0]["start"] = ls
            ws[-1]["end"] = le

    OUT_PATH.write_text(json.dumps(lines_out, indent=2, ensure_ascii=False), encoding="utf-8")

    # Build section map summary
    sec_map = []
    cur_s = None
    for l in lines_out:
        tag = f"{l['section']} ({l['id'].split('-')[0]})"
        if cur_s is None or cur_s["tag"] != tag:
            cur_s = {"tag": tag, "section": l["section"], "count": 0, "start": l["start"], "end": l["end"]}
            sec_map.append(cur_s)
        cur_s["count"] += 1
        cur_s["end"] = l["end"]

    report = {
        "totalLines": len(lines_out),
        "totalWords": len(l_words),
        "matchedWords": len(matched_map),
        "overallMatchPct": round(len(matched_map) / max(1, len(l_words)) * 100, 1),
        "sectionMap": sec_map,
        "lowMatchLines": low_match_lines,
    }
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
