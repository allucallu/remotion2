import React from "react";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { noise2D } from "@remotion/noise";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Line, song } from "../data/song";
import { clamp, EZ } from "../lib/easing";
import { SPR } from "../lib/springs";
import { COLORS, FONTS } from "../lib/theme";
import { localFrameAt } from "../lib/timing";
import {
  Layer,
  LayerDir,
  SceneShell,
  useSceneCam,
} from "../components/camera/SceneWorld";
import {
  Flash,
  PopGridBackground,
  SparkleCluster,
  SpeedLines,
} from "../components/fx/PopFX";
import {
  CursorHand,
  ElongatedLetter,
  ElongatedLyricText,
  HeartVectorSticker,
  LipstickVectorSticker,
  LipsVectorSticker,
  MusicNoteSticker,
  PhotoStickerCard,
  StarDoodleSticker,
  StickerText,
} from "../components/ui/PopStickers";

export type SceneWorldMeta = {
  seqFromFrame: number;
  dir: 1 | -1;
  intensity: number;
  from: LayerDir;
  toward: LayerDir;
  enter: number;
  exit: number;
  enterStyle?: "default" | "chorus-punch" | "pullback";
  exitStyle?: "default" | "pullback" | "intro-whip";
  photoRoll?: boolean;
  punchFrames: number[];
  beatFrames: number[];
};

export type SceneProps = {
  line: Line;
  world: SceneWorldMeta;
};

/**
 * Helper: Samples normalized audio spectrum via `visualizeAudio` with deterministic `noise2D` fallback
 * so the Intro waveform ring & lower-third equalizer ALWAYS react smoothly in Studio and headless renders.
 */
function useIntroSpectrum(barCount: number, globalFrame: number): number[] {
  const { fps } = useVideoConfig();
  const audioData = useAudioData(staticFile(song.audio));

  if (audioData) {
    try {
      const raw = visualizeAudio({
        fps,
        frame: globalFrame,
        audioData,
        numberOfSamples: 64,
        smoothing: true,
      });
      return Array.from({ length: barCount }, (_, i) => {
        const idx = Math.floor((i / barCount) * 32);
        const v = raw[idx] ?? 0;
        // Boost low-amplitude high bins cleanly while keeping lively beat reactivity
        return Math.min(1, Math.pow(v * 2.4, 0.72) + 0.12);
      });
    } catch {
      // Fallback cleanly to deterministic noise2D below
    }
  }

  return Array.from({ length: barCount }, (_, i) => {
    const n = (noise2D(`intro-eq-${i}`, globalFrame * 0.14, i * 0.25) + 1) * 0.5;
    const beatWave = 0.5 + 0.5 * Math.sin((globalFrame / 13.6) * Math.PI * 2);
    return Math.min(1, 0.16 + n * 0.62 + beatWave * 0.22);
  });
}

/**
 * SCENE 1 (`avatarSwing`): 0.00 - 2.27s Intro — ZERO TEXT! (SKILL.md §14.6)
 * - Hanging swinging pendulum avatar (foto8) + circular 36-bar audio-reactive waveform ring
 * - Lower-third 32-bar rounded-cap equalizer reacting to music
 * - 4 count-in beat dots filling on beats 1-4 then bursting into sparkles on vocal onset
 * - 5 floating doodle stickers popping on successive beats at varied 3D depths
 * - Slow push-in + 7-8° tilt sweep, launching with zoom punch + whip left at vocal onset
 */
export const AvatarSwingScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const globalFrame = world.seqFromFrame + frame;
  const spectrum = useIntroSpectrum(36, globalFrame);

  // Pendulum swing with natural decay
  const swingDeg = 19 * Math.cos(t * 2.15 * Math.PI) * Math.exp(-t * 0.85);

  // Beat count-in timestamps in intro: ~0.035s (f1), 0.499s (f15), 0.964s (f29), 1.416s (f42)
  const dotBeats = [1, 15, 29, 42];
  const burstFrame = 56; // bursts into sparkles right as vocal onset approaches!
  const burstP = interpolate(frame, [burstFrame, burstFrame + 14], [0, 1], {
    ...clamp,
    easing: EZ.outExpo,
  });

  // 5 Doodle stickers popping in on successive beats
  const doodles = [
    { kind: "heart" as const, x: 168, y: 345, start: 2, rot: -16, phase: 0.4 },
    { kind: "note" as const, x: 905, y: 390, start: 15, rot: 14, phase: 1.5 },
    { kind: "lips" as const, x: 152, y: 920, start: 29, rot: -14, phase: 2.7 },
    { kind: "lipstick" as const, x: 912, y: 905, start: 42, rot: 18, phase: 3.8 },
    { kind: "star" as const, x: 205, y: 1435, start: 52, rot: -10, phase: 4.9 },
    { kind: "star2" as const, x: 878, y: 1425, start: 55, rot: 12, phase: 5.6 },
  ];

  // Pulse beat scale for waveform ring
  const beatRingPulse =
    1 +
    dotBeats.reduce((acc, bf) => {
      const dt = frame - bf;
      if (dt >= 0 && dt < 8) {
        return Math.max(acc, (dt < 2 ? dt / 2 : 1 - (dt - 2) / 6) * 0.06);
      }
      return acc;
    }, 0);

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
      exitStyle={world.exitStyle}
    >
      {/* LAYER 1 (FAR BG -300): Halftone + flickering soft speed lines behind avatar */}
      <Layer
        depth={-300}
        noEnter
        toward={world.toward}
        exit={world.exit}
        idle={0}
      >
        <PopGridBackground theme={line.bgTheme} showGrid={false} showHalftone />
        <SpeedLines color={COLORS.purple} opacity={0.18} inner={0.3} n={30} />
      </Layer>

      {/* LAYER 2 (MID 0): Circular Audio Waveform Ring + Hanging Swinging Pendulum Avatar */}
      <Layer
        depth={0}
        noEnter
        toward={world.toward}
        exit={world.exit}
        idle={4}
        phase={0.2}
      >
        <div
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            transformOrigin: "top center",
            transform: `translateX(-50%) rotate(${swingDeg.toFixed(2)}deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Hanging Strap */}
          <div
            style={{
              width: 14,
              height: 350,
              backgroundColor: COLORS.purple,
              borderLeft: `4px solid ${COLORS.ink}`,
              borderRight: `4px solid ${COLORS.ink}`,
            }}
          />

          {/* Avatar + Circular 36-Bar Waveform Ring */}
          <div
            style={{
              position: "relative",
              width: 660,
              height: 660,
              marginTop: -102,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* 36 Radial Waveform Bars around Avatar */}
            <svg
              width="660"
              height="660"
              viewBox="0 0 660 660"
              style={{
                position: "absolute",
                inset: 0,
                transform: `scale(${beatRingPulse.toFixed(3)}) rotate(${(frame * 0.45).toFixed(1)}deg)`,
              }}
              aria-hidden="true"
            >
              {spectrum.map((amp, i) => {
                const ang = (i / spectrum.length) * Math.PI * 2 - Math.PI / 2;
                const innerR = 248;
                const barLen = 18 + amp * 68;
                const x1 = 330 + Math.cos(ang) * innerR;
                const y1 = 330 + Math.sin(ang) * innerR;
                const x2 = 330 + Math.cos(ang) * (innerR + barLen);
                const y2 = 330 + Math.sin(ang) * (innerR + barLen);
                return (
                  <line
                    key={i}
                    x1={x1.toFixed(1)}
                    y1={y1.toFixed(1)}
                    x2={x2.toFixed(1)}
                    y2={y2.toFixed(1)}
                    stroke={i % 2 === 0 ? COLORS.white : COLORS.purple}
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity={i % 2 === 0 ? 0.94 : 0.78}
                  />
                );
              })}
            </svg>

            {/* Circular Avatar Photo (foto8) */}
            {line.photo && (
              <div
                style={{
                  position: "relative",
                  width: 454,
                  height: 454,
                  borderRadius: "50%",
                  border: `12px solid ${COLORS.white}`,
                  outline: `6px solid ${COLORS.ink}`,
                  boxShadow: "12px 16px 0 rgba(27,27,27,0.28)",
                  overflow: "hidden",
                  backgroundColor: COLORS.pinkSoft,
                }}
              >
                <Img
                  src={staticFile(line.photo.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: line.photo.objectPosition,
                    transform: `scale(${((line.photo.zoom ?? 1.05) + frame * 0.0008).toFixed(4)})`,
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </Layer>

      {/* LAYER 3 (MID-NEAR +60): 4 Count-In Beat Dots + Lower-Third Equalizer Bars (ZERO TEXT) */}
      <Layer
        depth={60}
        noEnter
        toward={world.toward}
        exit={world.exit}
        stagger={2}
        idle={5}
        phase={1.4}
      >
        {/* 4 Count-in Beat Dots that fill per beat -> burst into sparkles at vocal onset */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1085,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 36,
          }}
        >
          {dotBeats.map((bf, idx) => {
            const filled = frame >= bf;
            const pop = filled
              ? spring({ frame: frame - bf, fps, config: SPR.pop })
              : 0;
            const dotScale =
              frame >= burstFrame
                ? interpolate(burstP, [0, 0.35, 1], [1.25, 1.4, 0], clamp)
                : 0.75 + pop * 0.35;
            const dotColors = [
              COLORS.pink,
              COLORS.purple,
              COLORS.peach,
              COLORS.lavender,
            ];
            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  width: 40,
                  height: 40,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: filled ? dotColors[idx] : "rgba(255,255,255,0.65)",
                    border: `5px solid ${COLORS.ink}`,
                    boxShadow: filled ? "4px 5px 0 rgba(27,27,27,0.28)" : "none",
                    transform: `scale(${dotScale.toFixed(3)})`,
                    opacity: Number((1 - burstP).toFixed(3)),
                  }}
                />
                {/* Sparkle burst particles radiating outward from each dot on vocal onset */}
                {frame >= burstFrame &&
                  [0, 1].map((spIdx) => {
                    const ang = (idx * 0.9 + spIdx * Math.PI + 0.5);
                    const dist = burstP * 92;
                    return (
                      <svg
                        key={spIdx}
                        width="38"
                        height="38"
                        viewBox="0 0 60 60"
                        style={{
                          position: "absolute",
                          transform: `translate(${(Math.cos(ang) * dist).toFixed(1)}px, ${(Math.sin(ang) * dist).toFixed(1)}px) scale(${(1.1 - burstP * 0.5).toFixed(2)}) rotate(${(burstP * 90).toFixed(0)}deg)`,
                          opacity: Number((1 - burstP * 0.65).toFixed(3)),
                        }}
                        aria-hidden="true"
                      >
                        <path
                          d="M30 2 C33 21 39 27 58 30 C39 33 33 39 30 58 C27 39 21 33 2 30 C21 27 27 21 30 2 Z"
                          fill={spIdx === 0 ? COLORS.tinyAccentGold : COLORS.white}
                          stroke={COLORS.ink}
                          strokeWidth="4"
                        />
                      </svg>
                    );
                  })}
              </div>
            );
          })}
        </div>

        {/* Lower-Third Horizontal Rounded-Cap Equalizer Bars (32 bars reacting live to audio) */}
        <div
          style={{
            position: "absolute",
            left: 140,
            right: 140,
            top: 1210,
            height: 150,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 11,
          }}
        >
          {Array.from({ length: 32 }, (_, i) => {
            // Symmetric stereo distribution for crisp visual silhouette
            const distFromCenter = Math.abs(i - 15.5) / 15.5;
            const binIdx = Math.min(35, Math.floor(distFromCenter * 28));
            const amp = spectrum[binIdx] ?? 0.3;
            const envelope = 1 - distFromCenter * 0.38;
            const barH = 22 + amp * 116 * envelope;
            const col =
              i % 3 === 0
                ? COLORS.purple
                : i % 3 === 1
                  ? COLORS.pink
                  : COLORS.white;
            return (
              <div
                key={i}
                style={{
                  width: 14,
                  height: Number(barH.toFixed(1)),
                  borderRadius: 999,
                  backgroundColor: col,
                  border: `3px solid ${COLORS.ink}`,
                  boxShadow: "2px 3px 0 rgba(27,27,27,0.2)",
                }}
              />
            );
          })}
        </div>
      </Layer>

      {/* LAYER 4 (NEAR +140): Beat-Synced Floating Doodle Stickers */}
      <Layer
        depth={140}
        noEnter
        toward={world.toward}
        exit={world.exit}
        stagger={4}
        idle={8}
        phase={2.5}
        pointerEvents="none"
      >
        {doodles.map((d, i) => {
          const dt = frame - d.start;
          if (dt < 0) return null;
          const sp = spring({ frame: dt, fps, config: SPR.pop });
          const bob = Math.sin((dt / 42) * Math.PI * 2 + d.phase) * 10;
          const rotOvershoot = d.rot + (1 - sp) * -28 + Math.sin(dt * 0.14 + i) * 4;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: d.x,
                top: d.y + bob,
                transform: `translate(-50%, -50%) scale(${(0.4 + sp * 0.6).toFixed(3)}) rotate(${rotOvershoot.toFixed(1)}deg)`,
              }}
            >
              {d.kind === "heart" && <HeartVectorSticker size={98} fill={COLORS.pink} />}
              {d.kind === "note" && <MusicNoteSticker size={102} fill={COLORS.purple} />}
              {d.kind === "lips" && <LipsVectorSticker size={126} rot={0} />}
              {d.kind === "lipstick" && <LipstickVectorSticker size={122} rot={0} />}
              {d.kind === "star" && <StarDoodleSticker size={76} fill={COLORS.tinyAccentGold} />}
              {d.kind === "star2" && <StarDoodleSticker size={72} fill={COLORS.white} />}
            </div>
          );
        })}
      </Layer>
    </SceneShell>
  );
};

/**
 * SCENE 2 (`sign`): 2.27 - 5.83s — "Bukan karena make up di wajahmu"
 * 4 3D Layers: BG grid (-300), enriched photo (0), signpost & text (+60), lips/lipstick/sparkles (+140).
 */
export const SignScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fBukan = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fKarena = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fMakeUp = localFrameAt(w[2].start, world.seqFromFrame, fps);
  const fDi = localFrameAt(w[3].start, world.seqFromFrame, fps);
  const fWajahmu = localFrameAt(w[4].start, world.seqFromFrame, fps);

  const flipStart = fWajahmu - 4;
  const flipMid = fWajahmu;
  const flipEnd = fWajahmu + 4;
  const showSecondSign = frame >= flipMid;
  const signScaleX =
    frame < flipStart
      ? spring({ frame: Math.max(0, frame - fMakeUp), fps, config: SPR.wobble })
      : frame < flipMid
        ? interpolate(frame, [flipStart, flipMid], [1, 0], clamp)
        : interpolate(frame, [flipMid, flipEnd], [0, 1], clamp);

  const wobbleRot = Math.sin(frame * 0.14) * 3.2;

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Drifting Pink Grid Overlay */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
        <Flash at={fMakeUp} peak={0.22} />
      </Layer>

      {/* LAYER 2 (0): Enriched 3D Photo Sticker Card (foto1) */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={4}
        phase={0.5}
        rollOnTransition={world.photoRoll}
      >
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 235,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PhotoStickerCard
              photo={line.photo}
              width={560}
              height={620}
              borderColor={COLORS.white}
              rot={-3}
              enterFrame={2}
              showHandles
              phase={0.6}
            />
          </div>
        )}
      </Layer>

      {/* LAYER 3 (+60): Lyrics & Flipping Signpost */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={5}
        phase={1.7}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 930,
            display: "flex",
            justifyContent: "center",
            gap: 22,
          }}
        >
          <StickerText text="Bukan" start={fBukan} size={74} variant="flatPurple" rot={-2} phase={0} />
          <StickerText text="karena" start={fKarena} size={74} variant="flatPurple" rot={2} phase={1.2} />
        </div>

        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 1055,
            transform: `translateX(-50%) rotate(${wobbleRot.toFixed(2)}deg)`,
            transformOrigin: "bottom center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              backgroundColor: showSecondSign ? COLORS.purple : COLORS.white,
              border: `7px solid ${COLORS.ink}`,
              borderRadius: 36,
              padding: "24px 66px",
              boxShadow: "10px 12px 0 rgba(27,27,27,0.3)",
              transform: `scaleX(${Math.max(0.02, signScaleX).toFixed(4)})`,
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            {!showSecondSign ? (
              <span
                style={{
                  fontFamily: FONTS.chunky,
                  fontWeight: 800,
                  fontSize: 112,
                  color: COLORS.purple,
                  WebkitTextStroke: `4px ${COLORS.ink}`,
                  paintOrder: "stroke fill",
                  whiteSpace: "nowrap",
                }}
              >
                MAKE UP
              </span>
            ) : (
              <>
                <StickerText text="di" start={fDi} size={66} variant="white3d" rot={-3} phase={0.4} />
                <span
                  style={{
                    fontFamily: FONTS.chunky,
                    fontWeight: 800,
                    fontSize: 102,
                    color: COLORS.white,
                    WebkitTextStroke: `5px ${COLORS.ink}`,
                    paintOrder: "stroke fill",
                    whiteSpace: "nowrap",
                  }}
                >
                  WAJAHMU
                </span>
              </>
            )}
          </div>
          <div
            style={{
              width: 22,
              height: 280,
              backgroundColor: COLORS.cream,
              border: `5px solid ${COLORS.ink}`,
              borderTop: "none",
            }}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Bobbing Lips, Lipstick & Orbiting Sparkles */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={8}
        phase={2.9}
        pointerEvents="none"
      >
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 250 + Math.sin(frame * 0.14) * 9,
          }}
        >
          <LipsVectorSticker size={136} rot={-16 + Math.cos(frame * 0.1) * 5} />
        </div>
        <div
          style={{
            position: "absolute",
            right: 78,
            top: 720 + Math.cos(frame * 0.13 + 1.1) * 9,
          }}
        >
          <LipstickVectorSticker size={134} rot={18 + Math.sin(frame * 0.11) * 5} />
        </div>
        <SparkleCluster
          points={[
            { x: 895, y: 270, size: 58, color: COLORS.white },
            { x: 155, y: 780, size: 52, color: COLORS.tinyAccentGold },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

/**
 * Inner Pill Stack component so it can read `useSceneCam()` inside SceneShell for beat breathing!
 */
const BreathingPillStack: React.FC<{
  pills: Array<{ text: string; start: number; clickAt: number; rot: number }>;
}> = ({ pills }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = useSceneCam();

  return (
    <div
      style={{
        position: "absolute",
        top: 470,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 40,
      }}
    >
      {pills.map((p, idx) => {
        const t = frame - p.start;
        if (t < 0) return null;
        const pop = spring({ frame: t, fps, config: SPR.pop });
        const clicked = p.clickAt > 0 && frame >= p.clickAt;
        const clickDt = frame - p.clickAt;
        const squashY =
          clicked && clickDt <= 6
            ? interpolate(clickDt, [0, 2, 4, 6], [0.9, 1.06, 0.98, 1], clamp)
            : 1;
        // Per-item phase idle bob + beat scale breathing 1.00 <-> 1.025 (Section 14.2)
        const bobY = Math.sin((frame / 44) * Math.PI * 2 + idx * 1.15) * 6;
        const beatBreath = 1 + cam.beatPulse * 0.025;
        const rotDrift = p.rot + Math.cos((frame / 52) * Math.PI * 2 + idx) * 1.1;

        return (
          <div
            key={idx}
            style={{
              backgroundColor: clicked
                ? idx === 2
                  ? COLORS.lipRed
                  : COLORS.purple
                : COLORS.cream,
              border: `6px solid ${COLORS.ink}`,
              borderRadius: 999,
              padding: "20px 68px 22px 68px",
              boxShadow: "9px 10px 0 rgba(27,27,27,0.32)",
              transform: `translateY(${bobY.toFixed(1)}px) scale(${((0.65 + pop * 0.35) * beatBreath).toFixed(4)}) scaleY(${squashY.toFixed(3)}) rotate(${rotDrift.toFixed(2)}deg)`,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.chunky,
                fontWeight: 800,
                fontSize: 90,
                lineHeight: 1.0,
                color: clicked ? COLORS.white : COLORS.purple,
                whiteSpace: "nowrap",
              }}
            >
              {p.text}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * SCENE 3 (`pill`): 5.83 - 9.53s — "Atau lipstik merah itu" (NO "(di bibirmu)")
 * Enters from zoom-through (`0.6 -> 1`), exits by collapsing toward center (`1 -> 0.7`).
 * Curved-path cursor + beat-breathing pills + bobbing lipstick/lips/sparkles on near layer.
 */
export const PillStackScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fAtau = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fLipstik = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fMerah = localFrameAt(w[2].start, world.seqFromFrame, fps);
  const fItu = localFrameAt(w[3].start, world.seqFromFrame, fps);

  const pills = [
    { text: "ATAU", start: fAtau, clickAt: -999, rot: -2.5 },
    { text: "LIPSTIK", start: fLipstik, clickAt: fLipstik + 4, rot: 2.2 },
    { text: "MERAH", start: fMerah, clickAt: fMerah + 4, rot: -2.4 },
    { text: "ITU", start: fItu, clickAt: -999, rot: 2.0 },
  ];

  // Curved path cursor trajectory (Section 14.2: "cursors travel on a curved path")
  const p1 = interpolate(frame, [0, fLipstik + 2], [0, 1], { ...clamp, easing: EZ.outExpo });
  const p2 = interpolate(frame, [fLipstik + 10, fMerah + 4], [0, 1], { ...clamp, easing: EZ.inOutCubic });
  const p3 = interpolate(frame, [fMerah + 12, fItu + 14], [0, 1], { ...clamp, easing: EZ.outExpo });

  const curX =
    frame < fLipstik + 10
      ? interpolate(p1, [0, 1], [980, 685]) - Math.sin(p1 * Math.PI) * 90
      : frame < fMerah + 12
        ? interpolate(p2, [0, 1], [685, 695]) + Math.sin(p2 * Math.PI) * 75
        : interpolate(p3, [0, 1], [695, 960]) + Math.sin(p3 * Math.PI) * 55;
  const curY =
    frame < fLipstik + 10
      ? interpolate(p1, [0, 1], [1420, 770]) - Math.sin(p1 * Math.PI) * 60
      : frame < fMerah + 12
        ? interpolate(p2, [0, 1], [770, 995])
        : interpolate(p3, [0, 1], [995, 1300]) - Math.sin(p3 * Math.PI) * 45;

  const activeClick = frame < fMerah ? fLipstik + 4 : fMerah + 4;

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Drifting Peach Grid */}
      <Layer depth={-300} from="zoom" toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
      </Layer>

      {/* LAYER 2 (+60): Beat-Breathing Pill Stack + Curved-Path Cursor */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={2}
        idle={5}
        phase={0.9}
      >
        <BreathingPillStack pills={pills} />
        <CursorHand x={curX} y={curY} clickAt={activeClick} size={86} />
      </Layer>

      {/* LAYER 3 (+140): Bobbing Lipstick, Lips, Hearts & Sparkles */}
      <Layer
        depth={140}
        from="left"
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={4}
        idle={9}
        phase={2.3}
        pointerEvents="none"
      >
        <div style={{ position: "absolute", left: 86, top: 365 + Math.sin(frame * 0.14) * 10 }}>
          <LipstickVectorSticker size={146} rot={-18 + Math.cos(frame * 0.1) * 5} />
        </div>
        <div style={{ position: "absolute", right: 78, top: 1120 + Math.cos(frame * 0.13 + 1.2) * 10 }}>
          <LipsVectorSticker size={144} rot={14 + Math.sin(frame * 0.1) * 5} />
        </div>
        <div style={{ position: "absolute", right: 120, top: 380 + Math.sin(frame * 0.16 + 2) * 8 }}>
          <HeartVectorSticker size={76} fill={COLORS.pink} rot={14} />
        </div>
        <SparkleCluster
          points={[
            { x: 165, y: 1185, size: 60, color: COLORS.white },
            { x: 895, y: 690, size: 54, color: COLORS.tinyAccentGold },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

/**
 * SCENE 4 (`photoFrame`): 9.53 - 13.17s — "Lembut hati tutur kata"
 * Pill->Photo transition: photo pushes up from below with rotateX 25->0 deg!
 * Enriched foto2 with beat-pulsing '+' handles, out-of-phase pink border, contact shadow + orbiting sparkles.
 */
export const PhotoFrameScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fLembut = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fHati = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fTutur = localFrameAt(w[2].start, world.seqFromFrame, fps);
  const fKata = localFrameAt(w[3].start, world.seqFromFrame, fps);

  const heartPop = spring({ frame: Math.max(0, frame - fHati), fps, config: SPR.pop });

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Drifting Cream Grid */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
      </Layer>

      {/* LAYER 2 (0): Photo pushing up with rotateX 25 -> 0 deg (foto2) */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={4}
        phase={0.7}
        rollOnTransition={world.photoRoll}
      >
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 430,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PhotoStickerCard
              photo={line.photo}
              width={640}
              height={680}
              borderColor={COLORS.pink}
              rot={2.5}
              enterFrame={2}
              showHandles
              phase={1.1}
            />
          </div>
        )}
      </Layer>

      {/* LAYER 3 (+60): Heart-in-Pill Badge & Drop-In Caption */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={5}
        phase={1.9}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 230,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 18,
              backgroundColor: COLORS.white,
              border: `6px solid ${COLORS.ink}`,
              borderRadius: 999,
              padding: "14px 40px",
              boxShadow: `8px 10px 0 ${COLORS.pink}`,
              transform: `rotate(-2.5deg) scale(${(0.75 + heartPop * 0.25).toFixed(4)})`,
            }}
          >
            <HeartVectorSticker size={66} fill={COLORS.pink} rot={-6} />
            <StickerText text="Lembut" start={fLembut} size={64} variant="flatPurple" rot={0} phase={0.2} />
            <StickerText text="HATI" start={fHati} size={74} variant="outlined" fillColor={COLORS.pink} rot={0} phase={1.3} />
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1215,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 24,
          }}
        >
          <StickerText text="tutur" start={fTutur} size={78} variant="white3d" rot={-2} phase={0.6} />
          <StickerText
            text="KATA"
            start={fKata}
            size={84}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={3}
            phase={1.8}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles & Mini Pastel Hearts */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={9}
        phase={3.1}
        pointerEvents="none"
      >
        <div style={{ position: "absolute", left: 105, top: 470 + Math.sin(frame * 0.15) * 10 }}>
          <HeartVectorSticker size={68} fill={COLORS.lavender} rot={-15} />
        </div>
        <div style={{ position: "absolute", right: 98, top: 1030 + Math.cos(frame * 0.14 + 1) * 10 }}>
          <HeartVectorSticker size={64} fill={COLORS.pink} rot={16} />
        </div>
        <SparkleCluster
          points={[
            { x: 925, y: 455, size: 62, color: COLORS.tinyAccentGold },
            { x: 145, y: 1050, size: 58, color: COLORS.white },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

/**
 * SCENE 5 (`search`): 13.17 - 17.07s — "Terciptalah cinta yang ku puja"
 * 4 3D Layers: white grid (-300), 4-photo masonry (0), search bar + curved cursor (+60), sparkles/hearts (+140).
 */
export const SearchScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fTerciptalah = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fCinta = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fYang = localFrameAt(w[2].start, world.seqFromFrame, fps);
  const fKu = localFrameAt(w[3].start, world.seqFromFrame, fps);
  const fPuja = localFrameAt(w[4].start, world.seqFromFrame, fps);

  const queryParts = [
    frame >= fTerciptalah ? "Terciptalah" : "",
    frame >= fCinta ? "cinta" : "",
    frame >= fYang ? "yang" : "",
    frame >= fKu ? "ku" : "",
    frame >= fPuja ? "puja" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const barPop = spring({ frame: Math.max(0, frame - 2), fps, config: SPR.pop });
  const searchSubmitted = frame >= fPuja;
  const submitPulse =
    searchSubmitted && frame - fPuja <= 10
      ? interpolate(frame - fPuja, [0, 3, 10], [1, 1.035, 1], clamp)
      : 1;

  // Gentle upward glide keeping top rounded borders unclipped
  const masonryScrollY = interpolate(frame, [0, 128], [44, -10], {
    ...clamp,
    easing: EZ.inOutCubic,
  });

  // Curved path cursor flying to tap the magnifier on "puja"
  const cp = interpolate(frame, [fCinta, fPuja], [0, 1], { ...clamp, easing: EZ.outExpo });
  const curX = interpolate(cp, [0, 1], [1030, 938]) - Math.sin(cp * Math.PI) * 85;
  const curY = interpolate(cp, [0, 1], [890, 315]) - Math.sin(cp * Math.PI) * 55;

  const leftTop = line.photo;
  const rightTop = line.extraPhotos?.[0];
  const leftBottom = line.extraPhotos?.[1];
  const rightBottom = line.extraPhotos?.[2];

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Drifting White-Lavender Grid */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
      </Layer>

      {/* LAYER 2 (0): 4-Photo Staggered Masonry Gallery */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={4}
        phase={0.4}
        rollOnTransition={world.photoRoll}
      >
        <div
          style={{
            position: "absolute",
            left: 68,
            right: 68,
            top: 405,
            height: 1155,
            overflow: "hidden",
            display: "flex",
            gap: 28,
            justifyContent: "center",
            borderRadius: 36,
          }}
        >
          <div
            style={{
              transform: `translateY(${masonryScrollY.toFixed(1)}px)`,
              display: "flex",
              flexDirection: "column",
              gap: 32,
              paddingTop: 12,
            }}
          >
            {leftTop && (
              <PhotoStickerCard
                photo={leftTop}
                width={432}
                height={518}
                borderColor={COLORS.pink}
                rot={-1.8}
                enterFrame={4}
                phase={0.2}
              />
            )}
            {leftBottom && (
              <PhotoStickerCard
                photo={leftBottom}
                width={432}
                height={518}
                borderColor={COLORS.peach}
                rot={1.6}
                enterFrame={16}
                phase={1.4}
              />
            )}
          </div>

          <div
            style={{
              transform: `translateY(${(masonryScrollY + 84).toFixed(1)}px)`,
              display: "flex",
              flexDirection: "column",
              gap: 32,
              paddingTop: 12,
            }}
          >
            {rightTop && (
              <PhotoStickerCard
                photo={rightTop}
                width={432}
                height={518}
                borderColor={COLORS.lavender}
                rot={1.8}
                enterFrame={9}
                phase={2.1}
              />
            )}
            {rightBottom && (
              <PhotoStickerCard
                photo={rightBottom}
                width={432}
                height={518}
                borderColor={COLORS.pinkSoft}
                rot={-1.6}
                enterFrame={22}
                phase={3.2}
              />
            )}
          </div>
        </div>
      </Layer>

      {/* LAYER 3 (+60): Pastel Search Bar + Curved-Path Cursor */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={4}
        phase={1.6}
      >
        <div
          style={{
            position: "absolute",
            left: 68,
            right: 68,
            top: 242,
            height: 124,
            borderRadius: 999,
            backgroundColor: searchSubmitted ? COLORS.cream : COLORS.white,
            border: `6px solid ${COLORS.ink}`,
            boxShadow: `9px 10px 0 ${searchSubmitted ? COLORS.pink : COLORS.lavender}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 34px",
            transform: `scale(${((0.86 + barPop * 0.14) * submitPulse).toFixed(4)})`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 38,
              letterSpacing: "-0.01em",
              color: COLORS.purple,
              whiteSpace: "nowrap",
            }}
          >
            {queryParts || "Terciptalah..."}
            <span style={{ color: COLORS.pink, marginLeft: 3 }}>
              {Math.floor(frame / 9) % 2 === 0 ? "|" : ""}
            </span>
          </span>
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: "50%",
              backgroundColor: searchSubmitted ? COLORS.pink : COLORS.lavenderSoft,
              border: `4px solid ${COLORS.ink}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true">
              <circle
                cx="21"
                cy="21"
                r="13"
                fill="none"
                stroke={searchSubmitted ? COLORS.white : COLORS.purple}
                strokeWidth="6"
              />
              <line
                x1="31"
                y1="31"
                x2="43"
                y2="43"
                stroke={COLORS.ink}
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        <CursorHand x={curX} y={curY} clickAt={fPuja} size={82} />
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles & Mini Heart */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={8}
        phase={2.8}
        pointerEvents="none"
      >
        <SparkleCluster
          points={[
            { x: 112, y: 430, size: 54, color: COLORS.pink },
            { x: 965, y: 1480, size: 58, color: COLORS.lavender },
            { x: 120, y: 1470, size: 48, color: COLORS.tinyAccentGold },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

const PEDULI_LETTERS: ElongatedLetter[] = [
  { ch: "P", delay: 0 },
  { ch: "E", delay: 2 },
  { ch: "D", delay: 4 },
  { ch: "U", delay: 7, stretched: true },
  { ch: "U", delay: 15, stretched: true },
  { ch: "U", delay: 24, stretched: true },
  { ch: "U", delay: 33, stretched: true },
  { ch: "L", delay: 44 },
  { ch: "I", delay: 50, stretched: true },
  { ch: "I", delay: 59, stretched: true },
  { ch: "I", delay: 68, stretched: true },
];

/**
 * SCENE 6 (`burst`): 17.07 - 20.60s — "Tak peduuuuuliii..." (Pre-Chorus)
 * 4 3D Layers: speed lines (-300), enriched foto5 (0), elongated TAK PEDUUUULIII (+60), orbiting sparkles/stars (+140).
 */
export const BurstScene: React.FC<SceneProps> = ({ line, world }) => {
  const { fps } = useVideoConfig();
  const w = line.words;
  const fTak = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fPeduli = localFrameAt(w[1].start, world.seqFromFrame, fps);

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Halftone + SpeedLines */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} showGrid={false} />
        <SpeedLines color={COLORS.purple} opacity={0.22} inner={0.32} />
        <Flash at={fPeduli} peak={0.2} />
      </Layer>

      {/* LAYER 2 (0): Enriched 3D Photo Card (foto5) */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={5}
        phase={0.8}
        rollOnTransition={world.photoRoll}
      >
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 300,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PhotoStickerCard
              photo={line.photo}
              width={560}
              height={590}
              borderColor={COLORS.white}
              rot={-3}
              enterFrame={2}
              showHandles
              kenBurnsTo={1.06}
              phase={1.3}
            />
          </div>
        )}
      </Layer>

      {/* LAYER 3 (+60): Elongated Vocal Typography TAK + PEDUUUULIII */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={6}
        phase={2.1}
      >
        <div
          style={{
            position: "absolute",
            top: 970,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
          }}
        >
          <StickerText
            text="TAK"
            start={fTak}
            size={84}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={-3.5}
            phase={0.5}
          />
          <ElongatedLyricText
            letters={PEDULI_LETTERS}
            start={fPeduli}
            size={92}
            fillColor={COLORS.white}
            stretchColor={COLORS.pinkSoft}
            rot={2.2}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles & Stars */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={10}
        phase={3.4}
        pointerEvents="none"
      >
        <SparkleCluster
          points={[
            { x: 165, y: 340, size: 64, color: COLORS.white, orbitR: 18 },
            { x: 910, y: 820, size: 60, color: COLORS.pink, orbitR: 18 },
            { x: 180, y: 1260, size: 54, color: COLORS.tinyAccentGold, orbitR: 15 },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};
