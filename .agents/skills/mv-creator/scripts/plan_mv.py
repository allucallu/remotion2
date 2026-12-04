"""
Anti-Template Creative Decision Engine (Phase 7B).
Reads:
  - song_profile.json
  - parsed_lyrics.json
  - catalog/{transitions,effects,typography,color,motion}/*.json
Outputs:
  - creative_plan.json (complete scene-by-scene timeline with palette, typography preset,
    transition, camera rig, FX layers, climax twists, beat-synced timing, and design rationale).
"""
import argparse
import hashlib
import json
from pathlib import Path
from typing import Any, Dict, List, Optional


ARCHETYPE_BLUEPRINTS: Dict[str, Dict[str, Any]] = {
    "velvet_ethereal_cinema": {
        "palette_id": "velvet_crimson_noir",
        "alt_palette_id": "ethereal_polaroid",
        "mood_tags": ["emotional", "rnb", "ethereal", "cinematic", "heartbreak", "dreamy"],
        "verse_typo": ["editorial_serif_italic", "depth_echo_stack", "framed_box_corner_scatter", "minimal_synced_lyric_card"],
        "chorus_typo": ["editorial_serif_italic", "mixed_weight_dual_color", "depth_echo_stack", "wall_projected_3d_condensed"],
        "bridge_typo": ["chalk_silhouette_sky", "framed_box_corner_scatter", "depth_occluded_hollow"],
        "verse_fx": ["bg_mesh_gradient", "floating_particles", "light_leak_overlay", "color_grade_lut", "dynamic_vignette", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "volumetric_rays", "polaroid_floating_bg", "floating_particles", "highlight_bloom", "color_grade_lut", "dynamic_vignette", "film_grain"],
        "verse_cam": "slow_dolly_in",
        "chorus_cam": "orbit_drift",
        "climax_cam": "beat_punch_zoom",
        "allow_polarity_twist": True,
    },
    "hyper_kinetic_neon": {
        "palette_id": "obsidian_neon_violet",
        "alt_palette_id": "pitch_black_cyber_code",
        "mood_tags": ["hype", "aggressive", "electronic", "cyber", "dark", "rap"],
        "verse_typo": ["neon_code_reflection", "fisheye_arc_glow", "wall_projected_3d_condensed", "ide_code_caret"],
        "chorus_typo": ["clustered_3d_extrude_neon", "orbital_frame_path", "neon_code_reflection", "diagonal_split_poster_type"],
        "bridge_typo": ["depth_occluded_hollow", "ide_code_caret", "framed_box_corner_scatter"],
        "verse_fx": ["bg_mesh_gradient", "audio_pulse_ring", "crt_scanlines", "floating_particles", "dynamic_vignette", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "audio_pulse_ring", "volumetric_rays", "highlight_bloom", "rgb_chroma_split", "crt_scanlines", "dynamic_vignette", "film_grain"],
        "verse_cam": "beat_punch_zoom",
        "chorus_cam": "whip_bank_hype",
        "climax_cam": "drop_impact_shake",
        "allow_polarity_twist": True,
    },
    "editorial_poster_pop": {
        "palette_id": "warm_amber_poster",
        "alt_palette_id": "architectural_editorial",
        "mood_tags": ["upbeat", "pop", "romantic", "editorial", "bright", "playful"],
        "verse_typo": ["mixed_weight_dual_color", "minimal_synced_lyric_card", "scrapbook_sticker_pills", "wall_projected_3d_condensed"],
        "chorus_typo": ["diagonal_split_poster_type", "mixed_weight_dual_color", "clustered_3d_extrude_neon", "wall_projected_3d_condensed"],
        "bridge_typo": ["editorial_serif_italic", "framed_box_corner_scatter", "depth_occluded_hollow"],
        "verse_fx": ["bg_mesh_gradient", "halftone_dots", "floating_particles", "dynamic_vignette", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "halftone_dots", "audio_pulse_ring", "highlight_bloom", "dynamic_vignette", "film_grain"],
        "verse_cam": "handheld_organic",
        "chorus_cam": "beat_punch_zoom",
        "climax_cam": "whip_bank_hype",
        "allow_polarity_twist": True,
    },
    "surreal_polaroid_editorial": {
        "palette_id": "ethereal_polaroid",
        "alt_palette_id": "architectural_editorial",
        "mood_tags": ["ethereal", "dreamy", "cinematic", "indie", "wistful", "emotional"],
        "verse_typo": ["depth_echo_stack", "framed_box_corner_scatter", "depth_occluded_hollow", "editorial_serif_italic"],
        "chorus_typo": ["wall_projected_3d_condensed", "depth_echo_stack", "editorial_serif_italic", "fisheye_arc_glow"],
        "bridge_typo": ["chalk_silhouette_sky", "framed_box_corner_scatter", "puddle_ripple_hand"],
        "verse_fx": ["bg_mesh_gradient", "starfield_void", "polaroid_floating_bg", "floating_particles", "dynamic_vignette", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "volumetric_rays", "polaroid_floating_bg", "highlight_bloom", "dynamic_vignette", "film_grain"],
        "verse_cam": "orbit_drift",
        "chorus_cam": "slow_dolly_in",
        "climax_cam": "beat_punch_zoom",
        "allow_polarity_twist": True,
    },
    "scrapbook_editorial": {
        "palette_id": "indie_scrapbook_sky",
        "alt_palette_id": "warm_amber_poster",
        "mood_tags": ["indie", "nostalgic", "warm", "acoustic", "romantic", "sweet"],
        "verse_typo": ["scrapbook_sticker_pills", "chalk_silhouette_sky", "minimal_synced_lyric_card", "puddle_ripple_hand"],
        "chorus_typo": ["scrapbook_sticker_pills", "diagonal_split_poster_type", "mixed_weight_dual_color", "editorial_serif_italic"],
        "bridge_typo": ["chalk_silhouette_sky", "framed_box_corner_scatter"],
        "verse_fx": ["bg_mesh_gradient", "floating_particles", "light_leak_overlay", "torn_paper_border", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "halftone_dots", "floating_particles", "light_leak_overlay", "torn_paper_border", "film_grain"],
        "verse_cam": "handheld_organic",
        "chorus_cam": "beat_punch_zoom",
        "climax_cam": "beat_punch_zoom",
        "allow_polarity_twist": False,
    },
    "sad_tech_rain": {
        "palette_id": "midnight_ide_slate",
        "alt_palette_id": "rain_sky_monochrome",
        "mood_tags": ["sad-tech", "melancholic", "rain", "lo-fi", "nostalgic", "emotional"],
        "verse_typo": ["ide_code_caret", "puddle_ripple_hand", "minimal_synced_lyric_card", "framed_box_corner_scatter"],
        "chorus_typo": ["neon_code_reflection", "puddle_ripple_hand", "depth_echo_stack", "editorial_serif_italic"],
        "bridge_typo": ["ide_code_caret", "chalk_silhouette_sky"],
        "verse_fx": ["bg_mesh_gradient", "rain_streaks", "floating_particles", "dynamic_vignette", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "rain_streaks", "volumetric_rays", "highlight_bloom", "dynamic_vignette", "film_grain"],
        "verse_cam": "ide_3d_tilt_pan",
        "chorus_cam": "orbit_drift",
        "climax_cam": "beat_punch_zoom",
        "allow_polarity_twist": False,
    },
    "polarity_fisheye_modern": {
        "palette_id": "mono_polarity_flash",
        "alt_palette_id": "obsidian_neon_violet",
        "mood_tags": ["moody", "modern", "indie-pop", "rnb", "aesthetic"],
        "verse_typo": ["fisheye_arc_glow", "minimal_synced_lyric_card", "depth_echo_stack", "mixed_weight_dual_color"],
        "chorus_typo": ["fisheye_arc_glow", "clustered_3d_extrude_neon", "wall_projected_3d_condensed", "diagonal_split_poster_type"],
        "bridge_typo": ["framed_box_corner_scatter", "editorial_serif_italic"],
        "verse_fx": ["bg_mesh_gradient", "floating_particles", "fisheye_lens_vignette", "film_grain"],
        "chorus_fx": ["bg_mesh_gradient", "audio_pulse_ring", "rgb_chroma_split", "highlight_bloom", "fisheye_lens_vignette", "film_grain"],
        "verse_cam": "orbit_drift",
        "chorus_cam": "beat_punch_zoom",
        "climax_cam": "whip_bank_hype",
        "allow_polarity_twist": True,
    },
}


def find_section_for_time(t: float, sections: List[Dict[str, Any]]) -> Dict[str, Any]:
    for s in sections:
        if s["start"] - 0.05 <= t < s["end"] + 0.05:
            return s
    return sections[-1] if sections else {"role": "verse", "start": 0.0, "end": 60.0, "mean_energy": 0.5, "mean_bass": 0.4}


def snap_to_beat(t: float, beats: List[float], max_delta: float = 0.09, anticipate_sec: float = 0.0) -> float:
    if not beats:
        return round(t, 3)
    nearest = min(beats, key=lambda b: abs(b - t))
    if abs(nearest - t) <= max_delta:
        return round(max(0.0, nearest - anticipate_sec), 3)
    return round(t, 3)


def score_transition(
    tr: Dict[str, Any],
    mood_tags: List[str],
    section_role: str,
    want_big: bool,
    energy_tier: int,
    recent_ids: List[str],
    recent_families: List[str],
) -> float:
    if recent_ids and tr["id"] == recent_ids[-1]:
        return -999.0  # Strict anti-template rule: NEVER repeat consecutive transition
    score = 10.0
    if tr["id"] in recent_ids[-4:]:
        score -= 8.0
    if recent_families and tr["family"] == recent_families[-1]:
        score -= 3.5
    overlap = len(set(tr.get("mood_tags", [])) & set(mood_tags))
    score += overlap * 2.6
    if section_role in tr.get("sections", []):
        score += 3.0
    if want_big:
        score += 5.0 if tr.get("scale") == "big" else (-3.0 if tr.get("scale") == "small" else 0.0)
    else:
        score += 2.5 if tr.get("scale") in ("small", "medium") else -1.0
    score -= abs(tr.get("energy", 3) - energy_tier) * 1.1
    return score


def build_creative_plan(
    song_profile: Dict[str, Any],
    parsed_lyrics: Dict[str, Any],
    catalog_dir: Path,
    title: str = "",
    artist: str = "",
    aspect: str = "9:16",
    archetype_override: Optional[str] = None,
) -> Dict[str, Any]:
    transitions_cat = json.loads((catalog_dir / "transitions" / "transitions.json").read_text(encoding="utf-8"))["transitions"]
    palettes_cat = {p["id"]: p for p in json.loads((catalog_dir / "color" / "palettes.json").read_text(encoding="utf-8"))["palettes"]}

    cls = song_profile["classification"]
    archetype = archetype_override or cls["recommended_archetype"]
    if archetype not in ARCHETYPE_BLUEPRINTS:
        archetype = "velvet_ethereal_cinema"
    bp = ARCHETYPE_BLUEPRINTS[archetype]

    palette = palettes_cat[bp["palette_id"]]
    alt_palette = palettes_cat[bp["alt_palette_id"]]

    fps = int(song_profile.get("fps", 30))
    duration_sec = float(song_profile["duration_sec"])
    beats = song_profile.get("beats_sec", [])
    sections = song_profile.get("sections", [])
    energy_tier = int(cls.get("energy_tier", 3))
    mood_tags = list(bp["mood_tags"])

    # Deterministic per-song tie-breaker seed so two songs with same archetype still vary cleanly
    song_seed = int(hashlib.md5(f"{song_profile['source_audio']}_{song_profile['bpm']}".encode("utf-8")).hexdigest()[:8], 16)

    width, height = (1080, 1920) if aspect == "9:16" else (1080, 1080) if aspect == "1:1" else (1920, 1080)
    lyric_lines = parsed_lyrics.get("lines", [])

    # Build continuous scene timeline covering 0..duration_sec (NO premature lyrics in intro, NO dead gaps > 3.2s)
    raw_scenes: List[Dict[str, Any]] = []
    first_start = lyric_lines[0]["start"] if lyric_lines else duration_sec

    if first_start >= 1.2:
        # Split long instrumental intro into visual hook beats (max ~3.5s each)
        intro_chunks = max(1, int(round(first_start / 3.4)))
        chunk_dur = first_start / intro_chunks
        hook_titles = [
            [title.upper() or "FEEL THE SOUND"],
            [artist.upper() or "OFFICIAL LYRIC VISUAL"],
            ["LISTEN CLOSELY", "..."],
        ]
        for ci in range(intro_chunks):
            cs = round(ci * chunk_dur, 3)
            ce = round(first_start if ci == intro_chunks - 1 else (ci + 1) * chunk_dur, 3)
            raw_scenes.append({
                "kind": "intro_hook",
                "start": cs,
                "end": ce,
                "text": " ".join(hook_titles[ci % len(hook_titles)]),
                "wrapped_lines": hook_titles[ci % len(hook_titles)],
                "hero_word": (title.split()[0] if title else "SOUND"),
                "words": [],
                "prev_line": "",
                "next_line": "",
            })

    for idx, ln in enumerate(lyric_lines):
        # Insert atmospheric visual interlude if gap > 3.2s between lyrics
        if raw_scenes and ln["start"] - raw_scenes[-1]["end"] > 3.2:
            gap_s = raw_scenes[-1]["end"]
            gap_e = ln["start"]
            raw_scenes.append({
                "kind": "interlude",
                "start": round(gap_s, 3),
                "end": round(gap_e, 3),
                "text": "•  •  •",
                "wrapped_lines": ["•  •  •"],
                "hero_word": "•",
                "words": [],
                "prev_line": lyric_lines[idx - 1]["text"] if idx > 0 else "",
                "next_line": ln["text"],
            })
        elif raw_scenes and ln["start"] > raw_scenes[-1]["end"]:
            # Extend previous scene smoothly up to next lyric start (no blank frame gap)
            raw_scenes[-1]["end"] = ln["start"]

        raw_scenes.append({
            "kind": "lyric",
            "start": ln["start"],
            "end": ln["end"],
            "text": ln["text"],
            "wrapped_lines": ln["wrapped_lines"],
            "hero_word": ln["hero_word"],
            "words": ln.get("words", []),
            "prev_line": lyric_lines[idx - 1]["text"] if idx > 0 else "",
            "next_line": lyric_lines[idx + 1]["text"] if idx + 1 < len(lyric_lines) else "",
        })

    if raw_scenes and raw_scenes[-1]["end"] < duration_sec - 0.15:
        if duration_sec - raw_scenes[-1]["end"] > 2.5:
            raw_scenes.append({
                "kind": "outro",
                "start": round(raw_scenes[-1]["end"], 3),
                "end": round(duration_sec, 3),
                "text": title.upper() or "FIN",
                "wrapped_lines": [title.upper() or "FIN"],
                "hero_word": title.split()[0] if title else "FIN",
                "words": [],
                "prev_line": "",
                "next_line": "",
            })
        else:
            raw_scenes[-1]["end"] = round(duration_sec, 3)

    # Identify highest-energy scene window for the signature climax surprise twist
    climax_idx = -1
    best_climax_e = -1.0
    for i, sc in enumerate(raw_scenes):
        if sc["kind"] != "lyric":
            continue
        sec_info = find_section_for_time((sc["start"] + sc["end"]) * 0.5, sections)
        if sec_info["mean_energy"] > best_climax_e:
            best_climax_e = sec_info["mean_energy"]
            climax_idx = i

    # Assign typography, camera rig, FX, polarity twist, and beat-synced anti-template transitions
    planned_scenes: List[Dict[str, Any]] = []
    recent_tr_ids: List[str] = []
    recent_tr_fams: List[str] = []
    prev_typo = ""
    prev_role = ""

    for i, sc in enumerate(raw_scenes):
        mid_t = (sc["start"] + sc["end"]) * 0.5
        sec_info = find_section_for_time(mid_t, sections)
        role = "intro" if sc["kind"] == "intro_hook" else ("outro" if sc["kind"] == "outro" else sec_info["role"])
        section_changed = (i > 0 and role != prev_role)
        is_climax = (i == climax_idx or (role in ("chorus", "drop") and sec_info["mean_energy"] >= 0.74))

        # Pick typography preset with variety (avoid repeating exact same preset >2 times in a row)
        if role in ("chorus", "drop"):
            pool = bp["chorus_typo"]
        elif role in ("bridge", "outro"):
            pool = bp["bridge_typo"]
        else:
            pool = bp["verse_typo"]

        if sc["kind"] == "intro_hook":
            typo = "editorial_serif_italic" if energy_tier <= 3 else "orbital_frame_path"
        elif sc["kind"] == "interlude":
            typo = "framed_box_corner_scatter"
        else:
            pick_idx = (i + song_seed) % len(pool)
            typo = pool[pick_idx]
            if typo == prev_typo and len(pool) > 1:
                typo = pool[(pick_idx + 1) % len(pool)]

        # Climax surprise twist: alternate palette or polarity flip on key high-energy scenes
        use_alt_palette = is_climax and (i == climax_idx or (i % 4 == 0 and role in ("chorus", "drop")))
        active_palette = alt_palette if use_alt_palette else palette
        is_light_mode = active_palette["id"] == "warm_amber_poster" or (
            bp["allow_polarity_twist"] and is_climax and i == climax_idx and active_palette["id"] in ("ethereal_polaroid", "mono_polarity_flash", "architectural_editorial")
        )

        # Camera rig & FX stack scale with section energy
        if is_climax:
            cam_rig = bp["climax_cam"]
            fx_list = list(bp["chorus_fx"])
        elif role in ("chorus", "drop"):
            cam_rig = bp["chorus_cam"]
            fx_list = list(bp["chorus_fx"])
        else:
            cam_rig = bp["verse_cam"]
            fx_list = list(bp["verse_fx"])

        # Choose incoming transition (index > 0)
        transition_in = None
        if i > 0:
            want_big = section_changed or is_climax or sc["kind"] == "lyric" and raw_scenes[i - 1]["kind"] == "intro_hook"
            scored = sorted(
                transitions_cat,
                key=lambda tr: (
                    score_transition(tr, mood_tags, role, want_big, energy_tier, recent_tr_ids, recent_tr_fams),
                    ((song_seed + i * 31 + len(tr["id"]) * 13) % 100) / 1000.0,
                ),
                reverse=True,
            )
            chosen = scored[0]
            recent_tr_ids.append(chosen["id"])
            recent_tr_fams.append(chosen["family"])
            dur_ms = int(chosen["default_duration_ms"])
            # Keep transition duration <= 35% of shorter adjacent scene
            max_dur_ms = int(min(sc["end"] - sc["start"], raw_scenes[i - 1]["end"] - raw_scenes[i - 1]["start"]) * 350)
            dur_ms = max(160, min(dur_ms, max(180, max_dur_ms)))
            anticipate = 0.05 if chosen.get("beat_sync") == "pre_beat" else 0.0
            tr_start_sec = snap_to_beat(sc["start"], beats, max_delta=0.08, anticipate_sec=anticipate)
            transition_in = {
                "id": chosen["id"],
                "family": chosen["family"],
                "scale": chosen["scale"],
                "duration_ms": dur_ms,
                "duration_frames": max(5, int(round((dur_ms / 1000.0) * fps))),
                "beat_sync": chosen.get("beat_sync", "on_beat"),
                "anchor_sec": tr_start_sec,
                "reason": "section_change_big" if want_big else "intra_section_flow",
            }

        start_frame = int(round(sc["start"] * fps))
        end_frame = max(start_frame + 6, int(round(sc["end"] * fps)))
        planned_scenes.append({
            "id": f"scene_{i + 1:02d}",
            "kind": sc["kind"],
            "section_role": role,
            "is_climax": is_climax,
            "start_sec": sc["start"],
            "end_sec": sc["end"],
            "start_frame": start_frame,
            "end_frame": end_frame,
            "duration_frames": end_frame - start_frame,
            "text": sc["text"],
            "wrapped_lines": sc["wrapped_lines"],
            "hero_word": sc["hero_word"],
            "prev_line": sc["prev_line"],
            "next_line": sc["next_line"],
            "words": sc["words"],
            "typography_preset": typo,
            "palette": active_palette,
            "is_light_mode": is_light_mode,
            "camera_rig": cam_rig,
            "effects": fx_list,
            "transition_in": transition_in,
        })
        prev_typo = typo
        prev_role = role

    # Ensure final scene closes cleanly on total duration frames
    total_frames = max(30, int(round(duration_sec * fps)))
    if planned_scenes:
        planned_scenes[-1]["end_frame"] = total_frames
        planned_scenes[-1]["duration_frames"] = max(6, total_frames - planned_scenes[-1]["start_frame"])

    # Anti-template audit summary
    used_trs = [s["transition_in"]["id"] for s in planned_scenes if s["transition_in"]]
    used_typos = sorted(list(set(s["typography_preset"] for s in planned_scenes)))
    consec_dups = sum(1 for a, b in zip(used_trs, used_trs[1:]) if a == b)

    return {
        "version": "1.0.0",
        "meta": {
            "title": title or Path(song_profile["source_audio"]).stem,
            "artist": artist,
            "source_audio": song_profile["source_audio"],
            "aspect": aspect,
            "width": width,
            "height": height,
            "fps": fps,
            "duration_sec": duration_sec,
            "total_frames": total_frames,
        },
        "creative_direction": {
            "mood": cls["mood"],
            "genre_estimate": cls["genre_estimate"],
            "archetype": archetype,
            "energy_tier": energy_tier,
            "primary_palette_id": palette["id"],
            "alt_palette_id": alt_palette["id"],
            "bpm": song_profile["bpm"],
            "anti_template_audit": {
                "total_scenes": len(planned_scenes),
                "total_transitions": len(used_trs),
                "unique_transitions": len(set(used_trs)),
                "consecutive_duplicate_transitions": consec_dups,
                "unique_typography_presets": len(used_typos),
                "typography_presets_used": used_typos,
                "has_intro_hook_no_premature_lyrics": planned_scenes[0]["kind"] == "intro_hook" if planned_scenes else False,
                "climax_scenes_count": sum(1 for s in planned_scenes if s["is_climax"]),
            },
        },
        "beats_sec": beats,
        "curves_30hz": song_profile["curves_30hz"],
        "scenes": planned_scenes,
    }


def main():
    ap = argparse.ArgumentParser(description="Generate anti-template creative_plan.json")
    ap.add_argument("--profile", required=True, help="song_profile.json")
    ap.add_argument("--lyrics", required=True, help="parsed_lyrics.json")
    ap.add_argument("--catalog", default="catalog", help="Path to catalog directory")
    ap.add_argument("--title", default="")
    ap.add_argument("--artist", default="")
    ap.add_argument("--aspect", default="9:16", choices=["9:16", "1:1", "16:9"])
    ap.add_argument("--archetype", default=None, help="Optional archetype override")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    profile = json.loads(Path(args.profile).read_text(encoding="utf-8"))
    lyrics = json.loads(Path(args.lyrics).read_text(encoding="utf-8"))
    plan = build_creative_plan(
        profile, lyrics, Path(args.catalog),
        title=args.title, artist=args.artist, aspect=args.aspect, archetype_override=args.archetype
    )
    out_p = Path(args.out)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")
    aud = plan["creative_direction"]["anti_template_audit"]
    print(
        f"Planned {aud['total_scenes']} scenes | archetype={plan['creative_direction']['archetype']} | "
        f"palette={plan['creative_direction']['primary_palette_id']} | "
        f"unique_transitions={aud['unique_transitions']}/{aud['total_transitions']} (consec_dups={aud['consecutive_duplicate_transitions']}) | "
        f"unique_typo={aud['unique_typography_presets']} -> {out_p}"
    )


if __name__ == "__main__":
    main()
