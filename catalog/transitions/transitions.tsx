import React from "react";
import { AbsoluteFill } from "remotion";
import { clamp01, EASINGS, mapRange, threePhaseEnvelope } from "../motion/easings";

export type TransitionId =
  | "whip_pan_left"
  | "whip_pan_right"
  | "whip_pan_up"
  | "whip_pan_down"
  | "camera_3d_whip_snap"
  | "match_cut_zoom_pull"
  | "macro_scale_punch"
  | "dolly_zoom_out"
  | "whiteout_bloom_decay"
  | "polarity_flash_invert"
  | "dip_to_black_snap"
  | "strobe_micro_flash"
  | "volumetric_light_dive"
  | "light_leak_amber_sweep"
  | "vertical_edge_stretch"
  | "fisheye_barrel_pop"
  | "turbulent_wave_displace"
  | "pixelize_mosaic_morph"
  | "chromatic_rgb_tear"
  | "radial_shockwave_ripple"
  | "cube_flip_horizontal"
  | "cube_flip_vertical"
  | "card_3d_spin_y"
  | "page_turn_notebook_peel"
  | "doorway_3d_split"
  | "tilt_swing_drop"
  | "diagonal_split_poster"
  | "circular_iris_portal"
  | "diamond_iris_expand"
  | "expanding_neon_frame"
  | "split_mirror_tear"
  | "curtain_split_horizontal"
  | "curtain_split_vertical"
  | "venetian_blinds_sweep"
  | "glitch_scanline_bands"
  | "digital_slice_shift"
  | "hit_stop_impact_cut"
  | "vhs_tracking_jump"
  | "speed_bar_burst"
  | "luma_cloud_dissolve"
  | "ink_bleed_reveal"
  | "burn_exposure_film"
  | "soft_blur_crossfade"
  | "spotlight_vignette_reveal";

export const ALL_TRANSITION_IDS: TransitionId[] = [
  "whip_pan_left", "whip_pan_right", "whip_pan_up", "whip_pan_down",
  "camera_3d_whip_snap", "match_cut_zoom_pull", "macro_scale_punch", "dolly_zoom_out",
  "whiteout_bloom_decay", "polarity_flash_invert", "dip_to_black_snap", "strobe_micro_flash",
  "volumetric_light_dive", "light_leak_amber_sweep",
  "vertical_edge_stretch", "fisheye_barrel_pop", "turbulent_wave_displace", "pixelize_mosaic_morph",
  "chromatic_rgb_tear", "radial_shockwave_ripple",
  "cube_flip_horizontal", "cube_flip_vertical", "card_3d_spin_y", "page_turn_notebook_peel",
  "doorway_3d_split", "tilt_swing_drop",
  "diagonal_split_poster", "circular_iris_portal", "diamond_iris_expand", "expanding_neon_frame",
  "split_mirror_tear", "curtain_split_horizontal", "curtain_split_vertical", "venetian_blinds_sweep",
  "glitch_scanline_bands", "digital_slice_shift", "hit_stop_impact_cut", "vhs_tracking_jump", "speed_bar_burst",
  "luma_cloud_dissolve", "ink_bleed_reveal", "burn_exposure_film", "soft_blur_crossfade", "spotlight_vignette_reveal",
];

export interface TransitionPairProps {
  id: TransitionId;
  progress: number; // 0..1
  from: React.ReactNode;
  to: React.ReactNode;
  accent?: string;
  filterKey?: string;
}

export const TransitionPair: React.FC<TransitionPairProps> = ({
  id,
  progress,
  from,
  to,
  accent = "#a443f7",
  filterKey = "tr",
}) => {
  const { p, anticipation, action, peak } = threePhaseEnvelope(progress);
  const swap = p >= 0.5;
  const eInOut = EASINGS.expoInOut(p);
  const eOut = EASINGS.expoOut(p);
  const eBack = EASINGS.backOut(clamp01((p - 0.35) / 0.65));

  // A. KINETIC / CAMERA
  if (id === "whip_pan_left" || id === "whip_pan_right" || id === "whip_pan_up" || id === "whip_pan_down") {
    const isH = id === "whip_pan_left" || id === "whip_pan_right";
    const sign = id === "whip_pan_left" || id === "whip_pan_up" ? -1 : 1;
    const shift = action * 100 - anticipation * 6;
    const blurPx = peak * 14;
    const fromT = isH ? `translate3d(${sign * shift}%, 0, 0)` : `translate3d(0, ${sign * shift}%, 0)`;
    const toT = isH ? `translate3d(${sign * (shift - 100)}%, 0, 0)` : `translate3d(0, ${sign * (shift - 100)}%, 0)`;
    return (
      <AbsoluteFill style={{ overflow: "hidden", filter: blurPx > 0.5 ? `blur(${blurPx.toFixed(1)}px)` : undefined }}>
        <AbsoluteFill style={{ transform: fromT }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ transform: toT }}>{to}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "camera_3d_whip_snap") {
    const outX = -action * 115 + anticipation * 8;
    const inX = (1 - action) * 115;
    const bank = peak * -11;
    const sc = 1 - peak * 0.12 + (p > 0.65 ? Math.sin(((p - 0.65) / 0.35) * Math.PI) * 0.04 : 0);
    return (
      <AbsoluteFill style={{ perspective: 1100, overflow: "hidden", backgroundColor: "#000" }}>
        <AbsoluteFill
          style={{
            transform: `scale(${sc.toFixed(4)}) rotateZ(${bank.toFixed(2)}deg) rotateY(${(peak * 22).toFixed(1)}deg) translateX(${outX.toFixed(1)}%)`,
            filter: `blur(${(peak * 12).toFixed(1)}px)`,
            opacity: p < 0.65 ? 1 : 0,
          }}
        >
          {from}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `scale(${(0.92 + eBack * 0.08).toFixed(4)}) rotateZ(${(-bank * 0.6).toFixed(2)}deg) rotateY(${(-peak * 18).toFixed(1)}deg) translateX(${inX.toFixed(1)}%)`,
            filter: `blur(${(peak * 10).toFixed(1)}px)`,
            opacity: p > 0.25 ? 1 : 0,
          }}
        >
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "match_cut_zoom_pull") {
    const fromSc = mapRange(p, 0, 0.52, 1, 0.42, "expoIn");
    const toSc = mapRange(p, 0.42, 1, 1.95, 1, "expoOut");
    const blur = peak * 11;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0a0c10" }}>
        <AbsoluteFill style={{ transform: `scale(${fromSc.toFixed(4)})`, opacity: mapRange(p, 0.35, 0.56, 1, 0), filter: `blur(${blur.toFixed(1)}px)` }}>
          {from}
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${toSc.toFixed(4)})`, opacity: mapRange(p, 0.4, 0.62, 0, 1), filter: `blur(${(blur * 0.8).toFixed(1)}px)` }}>
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "macro_scale_punch") {
    const fromSc = 1 - anticipation * 0.06 + mapRange(p, 0.15, 0.55, 0, 1.45, "expoIn");
    const toSc = mapRange(p, 0.45, 1, 0.72, 1, "backOut");
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${fromSc.toFixed(4)})`, opacity: swap ? 0 : 1, filter: `blur(${(peak * 10).toFixed(1)}px)` }}>
          {from}
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${toSc.toFixed(4)})`, opacity: swap ? 1 : 0, filter: `blur(${((1 - clamp01((p - 0.5) * 2.5)) * 8).toFixed(1)}px)` }}>
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "dolly_zoom_out") {
    const scFrom = mapRange(p, 0, 0.7, 1, 0.68, "cinematicEase");
    const scTo = mapRange(p, 0.25, 1, 1.28, 1, "cinematicEase");
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${scFrom.toFixed(4)})`, opacity: 1 - eInOut }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${scTo.toFixed(4)})`, opacity: eInOut }}>{to}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // B. LUMINANCE / FLASH / POLARITY
  if (id === "whiteout_bloom_decay") {
    const flash = p < 0.38 ? mapRange(p, 0, 0.38, 0, 1, "expoIn") : mapRange(p, 0.38, 1, 1, 0, "expoOut");
    const chroma = flash * 10;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: p < 0.42 ? 1 : 0, filter: `brightness(${(1 + flash * 2.2).toFixed(2)}) blur(${(flash * 8).toFixed(1)}px)` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: p >= 0.42 ? 1 : 0, filter: `brightness(${(1 + flash * 1.9).toFixed(2)}) blur(${(flash * 9).toFixed(1)}px)`, transform: `scale(${(1 + flash * 0.05).toFixed(4)})` }}>
          {to}
        </AbsoluteFill>
        {chroma > 0.5 && (
          <AbsoluteFill style={{ opacity: flash * 0.35, mixBlendMode: "screen", transform: `translateX(${chroma.toFixed(1)}px)`, filter: "hue-rotate(15deg) saturate(2)" }}>
            {p >= 0.42 ? to : from}
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: Math.min(0.96, flash * 0.96) }} />
      </AbsoluteFill>
    );
  }

  if (id === "polarity_flash_invert") {
    const flashWindow = p > 0.32 && p < 0.68;
    const inv = flashWindow ? 1 : 0;
    return (
      <AbsoluteFill style={{ filter: inv ? "invert(1) contrast(1.4)" : undefined }}>
        <AbsoluteFill style={{ opacity: swap ? 0 : 1 }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: swap ? 1 : 0 }}>{to}</AbsoluteFill>
        {p > 0.44 && p < 0.58 && <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 0.72 }} />}
      </AbsoluteFill>
    );
  }

  if (id === "dip_to_black_snap") {
    const blackOp = p < 0.45 ? mapRange(p, 0.08, 0.45, 0, 1, "expoIn") : mapRange(p, 0.52, 0.92, 1, 0, "expoOut");
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <AbsoluteFill style={{ opacity: swap ? 0 : 1 }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: swap ? 1 : 0, transform: `scale(${(0.94 + eOut * 0.06).toFixed(4)})` }}>{to}</AbsoluteFill>
        <AbsoluteFill style={{ backgroundColor: "#000000", opacity: blackOp }} />
      </AbsoluteFill>
    );
  }

  if (id === "strobe_micro_flash") {
    const step = Math.floor(p * 8);
    const showTo = step >= 4 ? step % 2 === 0 || step >= 6 : step === 3;
    const whiteFlash = step === 2 || step === 4;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ opacity: showTo ? 0 : 1 }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: showTo ? 1 : 0, transform: `scale(${showTo ? 1.03 - p * 0.03 : 1})` }}>{to}</AbsoluteFill>
        {whiteFlash && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: 0.75 }} />}
      </AbsoluteFill>
    );
  }

  if (id === "volumetric_light_dive") {
    const dim = p < 0.42 ? mapRange(p, 0, 0.42, 1, 0.28, "cinematicEase") : 1;
    const beamOp = peak;
    const yDive = mapRange(p, 0.35, 0.9, -22, 0, "expoOut");
    return (
      <AbsoluteFill style={{ backgroundColor: "#05070c", overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: p < 0.46 ? 1 : 0, filter: `brightness(${dim.toFixed(2)})` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: p >= 0.46 ? 1 : 0, transform: `translateY(${yDive.toFixed(1)}%) scale(${(1.08 - eOut * 0.08).toFixed(4)})` }}>
          {to}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: beamOp * 0.9,
            background: `linear-gradient(90deg, transparent 10%, rgba(255,255,255,0.12) 28%, rgba(255,255,255,0.92) 48%, ${accent}aa 56%, transparent 86%)`,
            filter: `blur(${(10 + beamOp * 16).toFixed(1)}px)`,
            transform: `scaleY(${(1.3 + beamOp * 0.8).toFixed(2)}) skewX(-7deg)`,
            mixBlendMode: "screen",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (id === "light_leak_amber_sweep") {
    const sweepX = mapRange(p, 0, 1, -70, 110, "cinematicEase");
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - eInOut }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: eInOut }}>{to}</AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: peak * 0.88,
            mixBlendMode: "screen",
            background: `radial-gradient(ellipse 65% 110% at ${sweepX.toFixed(1)}% 50%, #fff7d6 0%, #f59e0b 32%, #ea580c88 60%, transparent 82%)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  // C. OPTICAL / WARP
  if (id === "vertical_edge_stretch") {
    const sy = 1 + peak * 2.8;
    const sx = 1 - peak * 0.16;
    const blur = peak * 9;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
        <AbsoluteFill style={{ opacity: swap ? 0 : 1, transform: `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`, filter: `blur(${blur.toFixed(1)}px)` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: swap ? 1 : 0, transform: `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`, filter: `blur(${blur.toFixed(1)}px)` }}>{to}</AbsoluteFill>
        {peak > 0.1 && (
          <AbsoluteFill style={{ opacity: peak * 0.4, mixBlendMode: "screen", transform: `scale(${sx.toFixed(3)}, ${(sy * 1.06).toFixed(3)}) translateX(7px)`, filter: "hue-rotate(190deg)" }}>
            {swap ? to : from}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  }

  if (id === "fisheye_barrel_pop") {
    const bulge = 1 + peak * 0.55;
    const rad = peak * 42;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
        <AbsoluteFill
          style={{
            opacity: swap ? 0 : 1,
            transform: `scale(${bulge.toFixed(3)})`,
            borderRadius: `${rad.toFixed(1)}%`,
            overflow: "hidden",
            filter: `contrast(${(1 + peak * 0.25).toFixed(2)})`,
          }}
        >
          {from}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: swap ? 1 : 0,
            transform: `scale(${(0.84 + eBack * 0.16 + peak * 0.25).toFixed(3)})`,
            borderRadius: `${rad.toFixed(1)}%`,
            overflow: "hidden",
          }}
        >
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "turbulent_wave_displace") {
    const fid = `wave_${filterKey}`;
    const scale = Math.round(peak * 68);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={fid}>
              <feTurbulence type="fractalNoise" baseFrequency={`0.012 ${(0.04 + peak * 0.08).toFixed(3)}`} numOctaves={2} seed={7} result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <AbsoluteFill style={{ filter: scale > 1 ? `url(#${fid})` : undefined }}>
          <AbsoluteFill style={{ opacity: 1 - eInOut }}>{from}</AbsoluteFill>
          <AbsoluteFill style={{ opacity: eInOut }}>{to}</AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "pixelize_mosaic_morph") {
    const fid = `pix_${filterKey}`;
    const rad = Math.max(1, Math.round(peak * 14));
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={fid}>
              <feFlood x="0" y="0" height="2" width="2" />
              <feComposite width={rad * 2} height={rad * 2} />
              <feTile result="a" />
              <feComposite in="SourceGraphic" in2="a" operator="in" />
              <feMorphology operator="dilate" radius={rad} />
            </filter>
          </defs>
        </svg>
        <AbsoluteFill style={{ filter: rad > 2 ? `url(#${fid})` : undefined }}>
          <AbsoluteFill style={{ opacity: swap ? 0 : 1 }}>{from}</AbsoluteFill>
          <AbsoluteFill style={{ opacity: swap ? 1 : 0 }}>{to}</AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "chromatic_rgb_tear") {
    const dx = peak * 28;
    const node = swap ? to : from;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
        <AbsoluteFill style={{ transform: `translateX(${(-dx).toFixed(1)}px)`, filter: "sepia(1) hue-rotate(-55deg) saturate(5)", opacity: 0.85 }}>{node}</AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateX(${dx.toFixed(1)}px)`, filter: "sepia(1) hue-rotate(155deg) saturate(5)", mixBlendMode: "screen", opacity: 0.85 }}>{node}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: 1 - peak * 0.35 }}>{node}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "radial_shockwave_ripple") {
    const r = mapRange(p, 0, 1, 0, 145, "expoOut");
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}% at 50% 50%)` }}>{to}</AbsoluteFill>
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: peak * 0.9,
            background: `radial-gradient(circle at 50% 50%, transparent ${Math.max(0, r - 12).toFixed(1)}%, ${accent}cc ${Math.max(0, r - 4).toFixed(1)}%, #ffffff ${r.toFixed(1)}%, transparent ${(r + 8).toFixed(1)}%)`,
            mixBlendMode: "screen",
          }}
        />
      </AbsoluteFill>
    );
  }

  // D. 3D GEOMETRIC
  if (id === "cube_flip_horizontal" || id === "cube_flip_vertical") {
    const isH = id === "cube_flip_horizontal";
    const angle = eInOut * 90;
    const fromTransform = isH
      ? `translateX(${(-eInOut * 100).toFixed(2)}%) rotateY(${(-angle).toFixed(1)}deg)`
      : `translateY(${(-eInOut * 100).toFixed(2)}%) rotateX(${angle.toFixed(1)}deg)`;
    const toTransform = isH
      ? `translateX(${((1 - eInOut) * 100).toFixed(2)}%) rotateY(${(90 - angle).toFixed(1)}deg)`
      : `translateY(${((1 - eInOut) * 100).toFixed(2)}%) rotateX(${(-(90 - angle)).toFixed(1)}deg)`;
    return (
      <AbsoluteFill style={{ perspective: 1400, backgroundColor: "#07080d", overflow: "hidden" }}>
        <AbsoluteFill style={{ transformOrigin: isH ? "right center" : "center bottom", transform: fromTransform, backfaceVisibility: "hidden" }}>
          {from}
        </AbsoluteFill>
        <AbsoluteFill style={{ transformOrigin: isH ? "left center" : "center top", transform: toTransform, backfaceVisibility: "hidden" }}>
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "card_3d_spin_y") {
    const deg = eInOut * 180;
    const sc = 1 - peak * 0.14;
    return (
      <AbsoluteFill style={{ perspective: 1200, backgroundColor: "#09070d" }}>
        <AbsoluteFill style={{ transform: `scale(${sc.toFixed(3)}) rotateY(${deg.toFixed(1)}deg)`, backfaceVisibility: "hidden", opacity: deg < 90 ? 1 : 0 }}>
          {from}
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${sc.toFixed(3)}) rotateY(${(deg - 180).toFixed(1)}deg)`, backfaceVisibility: "hidden", opacity: deg >= 90 ? 1 : 0 }}>
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "page_turn_notebook_peel") {
    const peel = mapRange(p, 0, 1, 0, 145, "cinematicEase");
    const x1 = Math.max(0, 100 - peel);
    const y2 = Math.max(0, 100 - peel * 0.85);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{to}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `polygon(0% 0%, 100% 0%, 100% ${y2.toFixed(1)}%, ${x1.toFixed(1)}% 100%, 0% 100%)` }}>
          {from}
        </AbsoluteFill>
        {/* Curled lined-notebook paper underside */}
        <AbsoluteFill
          style={{
            opacity: peak > 0.02 ? 1 : 0,
            clipPath: `polygon(${Math.max(0, x1 - 14).toFixed(1)}% 100%, ${Math.min(100, x1 + 6).toFixed(1)}% 100%, 100% ${Math.max(0, y2 - 14).toFixed(1)}%, 100% ${Math.min(100, y2 + 6).toFixed(1)}%)`,
            background: "repeating-linear-gradient(172deg, #e5e7eb 0px, #e5e7eb 18px, #94a3b8 19px, #e5e7eb 20px)",
            boxShadow: "-12px -12px 28px rgba(0,0,0,0.45)",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (id === "doorway_3d_split") {
    const open = eInOut;
    return (
      <AbsoluteFill style={{ perspective: 1200, overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${(0.86 + open * 0.14).toFixed(3)})` }}>{to}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: "inset(0 50% 0 0)", transformOrigin: "left center", transform: `rotateY(${(-open * 96).toFixed(1)}deg) translateX(${(-open * 16).toFixed(1)}%)` }}>
          {from}
        </AbsoluteFill>
        <AbsoluteFill style={{ clipPath: "inset(0 0 0 50%)", transformOrigin: "right center", transform: `rotateY(${(open * 96).toFixed(1)}deg) translateX(${(open * 16).toFixed(1)}%)` }}>
          {from}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "tilt_swing_drop") {
    const outRot = eInOut * -28;
    const outY = eInOut * 115;
    const inRot = (1 - eBack) * 18;
    const inY = (1 - eBack) * -105;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#06080d" }}>
        <AbsoluteFill style={{ transformOrigin: "left bottom", transform: `translateY(${outY.toFixed(1)}%) rotateZ(${outRot.toFixed(1)}deg)` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ transformOrigin: "right top", transform: `translateY(${inY.toFixed(1)}%) rotateZ(${inRot.toFixed(1)}deg)` }}>{to}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // E. MASK / PORTAL / EDITORIAL WIPE
  if (id === "diagonal_split_poster") {
    const w = mapRange(p, 0.12, 0.92, 0, 165, "snappyWhip");
    const a = Math.min(100, w);
    const b = Math.max(0, w - 65);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `polygon(${100 - a}% 0%, 100% 0%, 100% 100%, ${100 - b}% 100%)` }}>{to}</AbsoluteFill>
        {/* Crisp editorial diagonal bar */}
        <AbsoluteFill
          style={{
            opacity: peak,
            clipPath: `polygon(${Math.max(0, 100 - a - 2.5)}% 0%, ${Math.min(100, 100 - a + 2.5)}% 0%, ${Math.min(100, 100 - b + 2.5)}% 100%, ${Math.max(0, 100 - b - 2.5)}% 100%)`,
            backgroundColor: accent,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (id === "circular_iris_portal") {
    const r = eInOut * 125;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}% at 50% 50%)` }}>{to}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "diamond_iris_expand") {
    const s = eOut * 115;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `polygon(50% ${(50 - s).toFixed(1)}%, ${(50 + s).toFixed(1)}% 50%, 50% ${(50 + s).toFixed(1)}%, ${(50 - s).toFixed(1)}% 50%)` }}>
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "expanding_neon_frame") {
    const ins = Math.max(0, (1 - eOut) * 50);
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(${ins.toFixed(1)}% ${ins.toFixed(1)}% ${ins.toFixed(1)}% ${ins.toFixed(1)}%)` }}>
          {to}
        </AbsoluteFill>
        <div
          style={{
            position: "absolute",
            top: `${ins}%`,
            left: `${ins}%`,
            right: `${ins}%`,
            bottom: `${ins}%`,
            border: `4px solid ${accent}`,
            boxShadow: `0 0 24px ${accent}, inset 0 0 18px ${accent}`,
            opacity: peak,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (id === "split_mirror_tear") {
    const shift = eInOut * 100;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{to}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: "inset(0 50% 0 0)", transform: `translateY(${(-shift).toFixed(1)}%)` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: "inset(0 0 0 50%)", transform: `translateY(${shift.toFixed(1)}%)` }}>{from}</AbsoluteFill>
        <div style={{ position: "absolute", left: "49.6%", top: 0, bottom: 0, width: "0.8%", backgroundColor: accent, opacity: peak, boxShadow: `0 0 16px ${accent}` }} />
      </AbsoluteFill>
    );
  }

  if (id === "curtain_split_horizontal" || id === "curtain_split_vertical") {
    const isH = id === "curtain_split_horizontal";
    const gap = eInOut * 52;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill
          style={{
            clipPath: isH
              ? `inset(0 ${(50 - gap).toFixed(1)}% 0 ${(50 - gap).toFixed(1)}%)`
              : `inset(${(50 - gap).toFixed(1)}% 0 ${(50 - gap).toFixed(1)}% 0)`,
          }}
        >
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "venetian_blinds_sweep") {
    const slats = 6;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{from}</AbsoluteFill>
        {Array.from({ length: slats }).map((_, i) => {
          const top = (i * 100) / slats;
          const local = clamp01((eInOut * 1.35) - i * 0.06);
          const h = (100 / slats) * local;
          return (
            <AbsoluteFill
              key={i}
              style={{
                clipPath: `inset(${top.toFixed(2)}% 0 ${(100 - top - h).toFixed(2)}% 0)`,
              }}
            >
              {to}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }

  // F. GLITCH / RHYTHM
  if (id === "glitch_scanline_bands" || id === "digital_slice_shift") {
    const bands = id === "glitch_scanline_bands" ? 8 : 5;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#040408" }}>
        {Array.from({ length: bands }).map((_, i) => {
          const top = (i * 100) / bands;
          const bottom = 100 - ((i + 1) * 100) / bands;
          const dir = i % 2 === 0 ? 1 : -1;
          const jitter = Math.sin((i + 1) * 3.7 + p * 14) * peak * (id === "glitch_scanline_bands" ? 24 : 38) * dir;
          const useTo = p > 0.3 + (i / bands) * 0.35;
          return (
            <AbsoluteFill
              key={i}
              style={{
                clipPath: `inset(${top.toFixed(1)}% 0 ${bottom.toFixed(1)}% 0)`,
                transform: `translateX(${jitter.toFixed(1)}%)`,
                filter: peak > 0.3 && i % 3 === 0 ? `hue-rotate(${(dir * 45).toFixed(0)}deg)` : undefined,
              }}
            >
              {useTo ? to : from}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }

  if (id === "hit_stop_impact_cut") {
    // Freeze first 35%, slam scale + micro shake at 40%
    const slam = p < 0.38 ? 0 : mapRange(p, 0.38, 1, 1, 0, "expoOut");
    const shakeX = Math.sin(p * 52) * slam * 22;
    const shakeY = Math.cos(p * 47) * slam * 16;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: p < 0.38 ? 1 : 0, filter: p > 0.18 && p < 0.38 ? "contrast(1.35) saturate(1.25)" : undefined }}>{from}</AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: p >= 0.38 ? 1 : 0,
            transform: `translate(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px) scale(${(1 + slam * 0.16).toFixed(3)})`,
          }}
        >
          {to}
        </AbsoluteFill>
        {p >= 0.36 && p <= 0.45 && <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 0.55 }} />}
      </AbsoluteFill>
    );
  }

  if (id === "vhs_tracking_jump") {
    const roll = peak * 18;
    const bandY = (p * 130) % 100;
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#050508" }}>
        <AbsoluteFill style={{ opacity: swap ? 0 : 1, transform: `translateY(${(-roll).toFixed(1)}%)`, filter: `saturate(${(1 + peak).toFixed(2)})` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: swap ? 1 : 0, transform: `translateY(${((1 - eOut) * 14).toFixed(1)}%)` }}>{to}</AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${bandY.toFixed(1)}%`,
            height: "9%",
            background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.45) 0px, rgba(0,0,0,0.6) 3px, rgba(0,255,255,0.35) 6px)",
            opacity: peak,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (id === "speed_bar_burst") {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: swap ? 0 : 1 }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: swap ? 1 : 0, transform: `scale(${(0.92 + eBack * 0.08).toFixed(3)})` }}>{to}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: peak, pointerEvents: "none" }}>
          {Array.from({ length: 14 }).map((_, i) => {
            const top = (i * 7.4) % 96;
            const w = 35 + ((i * 23) % 55);
            const left = mapRange(p, 0, 1, -40 + (i % 3) * 12, 110, "expoOut");
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: `${top}%`,
                  left: `${left.toFixed(1)}%`,
                  width: `${w}%`,
                  height: i % 3 === 0 ? 10 : 4,
                  backgroundColor: i % 2 === 0 ? accent : "#ffffff",
                  boxShadow: `0 0 14px ${accent}`,
                  borderRadius: 4,
                }}
              />
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // G. FILM / ORGANIC
  if (id === "luma_cloud_dissolve" || id === "ink_bleed_reveal") {
    const fid = `org_${filterKey}`;
    const scale = id === "ink_bleed_reveal" ? Math.round(peak * 55) : Math.round(peak * 22);
    const r = mapRange(p, 0, 1, -5, 130, "cinematicEase");
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={fid}>
              <feTurbulence type="fractalNoise" baseFrequency={id === "ink_bleed_reveal" ? "0.025" : "0.014"} numOctaves={3} seed={11} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} />
            </filter>
          </defs>
        </svg>
        <AbsoluteFill>{from}</AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: mapRange(p, 0.05, 0.85, 0, 1, "cinematicEase"),
            clipPath: id === "ink_bleed_reveal" ? `circle(${Math.max(0, r).toFixed(1)}% at 50% 50%)` : undefined,
            filter: scale > 1 ? `url(#${fid})` : undefined,
          }}
        >
          {to}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (id === "burn_exposure_film") {
    const burn = peak;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - eInOut, filter: `brightness(${(1 + burn * 1.4).toFixed(2)}) saturate(${(1 + burn * 0.9).toFixed(2)})` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: eInOut, filter: `brightness(${(1 + burn * 1.2).toFixed(2)})` }}>{to}</AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: burn * 0.82,
            mixBlendMode: "screen",
            background: `linear-gradient(125deg, #f97316 0%, #facc15 45%, #ef4444 85%, transparent 100%)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (id === "soft_blur_crossfade") {
    const blur = peak * 16;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - eInOut, filter: `blur(${blur.toFixed(1)}px)` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ opacity: eInOut, filter: `blur(${blur.toFixed(1)}px)` }}>{to}</AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // spotlight_vignette_reveal
  const spot = mapRange(p, 0, 1, 0, 120, "cinematicEase");
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0a0a0d" }}>
      <AbsoluteFill style={{ opacity: 1 - eInOut * 0.85 }}>{from}</AbsoluteFill>
      <AbsoluteFill
        style={{
          clipPath: `ellipse(${(spot * 0.72).toFixed(1)}% ${spot.toFixed(1)}% at 50% 50%)`,
        }}
      >
        {to}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
