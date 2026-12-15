import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, EZ } from "../lib/easing";
import { SPR } from "../lib/springs";
import { COLORS } from "../lib/theme";
import { localFrameAt } from "../lib/timing";
import {
  Layer,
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
  PhotoStickerCard,
  StickerText,
} from "../components/ui/PopStickers";
import { SceneProps } from "./PopScenesPart1";

/**
 * SCENE 7 (`laughingSky`): 20.60 - 24.10s — "Langit menertawakanku"
 * NO cloud, NO laughing emojis. 4 3D Layers under SceneShell:
 * peach grid + drifting ribbon (-300), enriched foto8 (0), LANGIT MENERTAWAKANKU (+60), orbiting sparkles (+140).
 */
export const LaughingSkyScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fLangit = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fMenertawakan = localFrameAt(w[1].start, world.seqFromFrame, fps);

  const ribbonSlide = interpolate(frame, [0, 120], [-90, 75], {
    ...clamp,
    easing: EZ.inOutCubic,
  });

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Drifting Peach Grid + Diagonal Pastel Ribbon */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
        <div
          style={{
            position: "absolute",
            left: -180,
            right: -180,
            top: 470,
            height: 220,
            backgroundColor: COLORS.lavenderSoft,
            opacity: 0.72,
            borderTop: `5px solid ${COLORS.white}`,
            borderBottom: `5px solid ${COLORS.white}`,
            transform: `rotate(-8deg) translateX(${ribbonSlide.toFixed(1)}px)`,
          }}
        />
      </Layer>

      {/* LAYER 2 (0): Enriched 3D Portrait Card (foto8) */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={5}
        phase={0.6}
        rollOnTransition={world.photoRoll}
      >
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 270,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PhotoStickerCard
              photo={line.photo}
              width={560}
              height={610}
              borderColor={COLORS.lavender}
              rot={2.5}
              enterFrame={2}
              showHandles
              kenBurnsTo={1.06}
              phase={1.5}
            />
          </div>
        )}
      </Layer>

      {/* LAYER 3 (+60): Kinetic Safe-Zone Typography */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={5}
        phase={1.8}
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
            gap: 26,
          }}
        >
          <StickerText
            text="LANGIT"
            start={fLangit}
            size={128}
            variant="white3d"
            rot={-3}
            phase={0.3}
          />
          <StickerText
            text="MENERTAWAKANKU"
            start={fMenertawakan}
            size={64}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={2.2}
            phase={1.4}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles (zero laughing emojis!) */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={9}
        phase={3.0}
        pointerEvents="none"
      >
        <SparkleCluster
          points={[
            { x: 170, y: 340, size: 64, color: COLORS.white, orbitR: 16 },
            { x: 915, y: 420, size: 58, color: COLORS.pink, orbitR: 16 },
            { x: 185, y: 1290, size: 54, color: COLORS.lavender, orbitR: 14 },
            { x: 900, y: 1255, size: 62, color: COLORS.tinyAccentGold, orbitR: 16 },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

const MENCURI_LETTERS: ElongatedLetter[] = [
  { ch: "M", delay: 0 },
  { ch: "E", delay: 2 },
  { ch: "N", delay: 4 },
  { ch: "C", delay: 6 },
  { ch: "U", delay: 9, stretched: true },
  { ch: "U", delay: 17, stretched: true },
  { ch: "U", delay: 26, stretched: true },
  { ch: "U", delay: 35, stretched: true },
  { ch: "R", delay: 46 },
  { ch: "I", delay: 52, stretched: true },
  { ch: "I", delay: 61, stretched: true },
  { ch: "I", delay: 70, stretched: true },
];

/**
 * SCENE 8 (`heartSteal`): 24.10 - 27.70s — "Kau mencuuuuriii..." (Pre-Chorus)
 * 4 3D Layers: pink grid (-300), enriched foto6 (0), elongated KAU MENCUUUURIII (+60),
 * curved-path cursor grabbing heart + bobbing pastel hearts (+140).
 */
export const HeartStealScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fKau = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fMencuri = localFrameAt(w[1].start, world.seqFromFrame, fps);

  const grabFrame = fMencuri + 14;
  const approachP = interpolate(frame, [0, grabFrame], [0, 1], {
    ...clamp,
    easing: EZ.outExpo,
  });
  const pullP = interpolate(frame, [grabFrame, grabFrame + 54], [0, 1], {
    ...clamp,
    easing: EZ.inOutQuint,
  });

  const heartX = interpolate(pullP, [0, 1], [540, 1190]);
  const heartY = interpolate(pullP, [0, 0.5, 1], [1280, 1210, 1145]);
  const heartRot = interpolate(pullP, [0, 1], [-8, 28]);

  // Curved hand arrival arc + pulling heart out
  const handX =
    frame < grabFrame
      ? interpolate(approachP, [0, 1], [1040, 560])
      : heartX + 20;
  const handY =
    frame < grabFrame
      ? interpolate(approachP, [0, 1], [1410, 1305]) - Math.sin(approachP * Math.PI) * 80
      : heartY + 28;

  const miniHearts = [
    { x: 175, y: 1320, s: 64, fill: COLORS.lavender, delay: 6 },
    { x: 300, y: 1450, s: 54, fill: COLORS.peach, delay: 14 },
    { x: 870, y: 310, s: 72, fill: COLORS.white, delay: 10 },
  ];

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Drifting Pink Grid */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
      </Layer>

      {/* LAYER 2 (0): Enriched 3D Portrait (foto6) */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={5}
        phase={0.5}
        rollOnTransition={world.photoRoll}
      >
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 225,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PhotoStickerCard
              photo={line.photo}
              width={560}
              height={595}
              borderColor={COLORS.white}
              rot={2.5}
              enterFrame={2}
              showHandles
              phase={0.9}
            />
          </div>
        )}
      </Layer>

      {/* LAYER 3 (+60): Elongated Lyrics KAU + MENCUUUURIII */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={5}
        phase={1.6}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 880,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <StickerText text="KAU" start={fKau} size={80} variant="flatPurple" rot={-3} phase={0.4} />
          <ElongatedLyricText
            letters={MENCURI_LETTERS}
            start={fMencuri}
            size={82}
            fillColor={COLORS.cream}
            stretchColor={COLORS.lavenderSoft}
            rot={2.2}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Bobbing Mini Hearts + Cursor Dragging Heart Out */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={8}
        phase={2.7}
        pointerEvents="none"
      >
        {miniHearts.map((mh, i) => {
          const sp = spring({
            frame: Math.max(0, frame - fMencuri - mh.delay),
            fps,
            config: SPR.pop,
          });
          const bob = Math.sin(frame * 0.18 + i * 2) * 12;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: mh.x,
                top: mh.y + bob,
                transform: `translate(-50%, -50%) scale(${sp.toFixed(3)})`,
              }}
            >
              <HeartVectorSticker size={mh.s} fill={mh.fill} rot={i % 2 ? 12 : -14} />
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: heartX,
            top: heartY,
            transform: `translate(-50%, -50%) rotate(${heartRot.toFixed(1)}deg)`,
          }}
        >
          <HeartVectorSticker size={136} fill={COLORS.lipRed} />
        </div>
        <CursorHand x={handX} y={handY} clickAt={grabFrame} size={88} />
      </Layer>
    </SceneShell>
  );
};

/**
 * SCENE 9 (`pendulumBurst`): 27.70 - 31.90s — "Hatiku, mimpiku, semua RINDUKU"
 * 4 3D Layers under SceneShell:
 * - BG (-300): lavender grid + speed lines + climax flash
 * - Photo Fan (0): 3 distinct photos enter one-by-one synced to HATIKU (f2), MIMPIKU (f7), RINDUKU (f4)
 * - Lyrics (+60): HATIKU -> MIMPIKU -> semua -> HERO RINDUKU
 * - Sparkles & Hearts (+140): orbiting sparkles blooming on RINDUKU
 */
export const PendulumBurstScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fHatiku = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fMimpiku = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fSemua = localFrameAt(w[2].start, world.seqFromFrame, fps);
  const fRinduku = localFrameAt(w[3].start, world.seqFromFrame, fps);

  const photo1 = line.photo; // HATIKU -> foto2
  const photo2 = line.extraPhotos?.[0]; // MIMPIKU -> foto7
  const photo3 = line.extraPhotos?.[1]; // RINDUKU -> foto4

  const sp1 = spring({ frame: Math.max(0, frame - fHatiku), fps, config: SPR.pop });
  const sp2 = spring({ frame: Math.max(0, frame - fMimpiku), fps, config: SPR.pop });
  const sp3 = spring({ frame: Math.max(0, frame - fRinduku), fps, config: SPR.pop });
  const fanOut = spring({ frame: Math.max(0, frame - fRinduku), fps, config: SPR.snappy });

  // Card 1 ("HATIKU"): 3D left unfold -> fans cleanly wide left on RINDUKU so all 3 faces show
  const c1X = interpolate(sp1, [0, 1], [-320, -165]) - fanOut * 135;
  const c1Y = interpolate(sp1, [0, 1], [60, 16]) + fanOut * 42;
  const c1Z = interpolate(sp1, [0, 1], [-160, 0]) - fanOut * 55;
  const c1RotY = interpolate(sp1, [0, 1], [-78, -10]) - fanOut * 8;
  const c1RotZ = interpolate(sp1, [0, 1], [-18, -7]) - fanOut * 8;

  // Card 2 ("MIMPIKU"): 3D right arc-flip -> fans cleanly wide right on RINDUKU
  const c2X = interpolate(sp2, [0, 1], [340, 165]) + fanOut * 135;
  const c2Y = interpolate(sp2, [0, 1], [-40, 22]) + fanOut * 38;
  const c2Z = interpolate(sp2, [0, 1], [-160, 12]) - fanOut * 50;
  const c2RotY = interpolate(sp2, [0, 1], [82, 10]) + fanOut * 8;
  const c2RotZ = interpolate(sp2, [0, 1], [18, 7]) + fanOut * 8;

  // Card 3 ("RINDUKU"): 3D heroic rise center-front
  const c3Y = interpolate(sp3, [0, 1], [210, -18]);
  const c3Z = interpolate(sp3, [0, 1], [-120, 46]);
  const c3RotX = interpolate(sp3, [0, 1], [44, 0]);
  const c3Scale = interpolate(sp3, [0, 1], [0.64, 1.0]);

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
    >
      {/* LAYER 1 (-300): Lavender Grid + Speed Lines + Hero Flash */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
        <SpeedLines color={COLORS.purple} opacity={0.2} inner={0.34} />
        <Flash at={fRinduku} peak={0.28} />
      </Layer>

      {/* LAYER 2 (0): 3-Card 3D Fan Showcase synced to HATIKU / MIMPIKU / RINDUKU */}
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
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 255,
            height: 580,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            transformStyle: "preserve-3d",
          }}
        >
          {photo1 && frame >= fHatiku && (
            <div
              style={{
                position: "absolute",
                transform: `translate3d(${c1X.toFixed(1)}px, ${c1Y.toFixed(1)}px, ${c1Z.toFixed(1)}px) rotateY(${c1RotY.toFixed(1)}deg) rotateZ(${c1RotZ.toFixed(1)}deg)`,
                opacity: Number(interpolate(frame - fHatiku, [0, 4], [0, 1], clamp).toFixed(3)),
              }}
            >
              <PhotoStickerCard
                photo={photo1}
                width={380}
                height={430}
                borderColor={COLORS.pink}
                rot={0}
                enterFrame={fHatiku}
                kenBurnsTo={1.05}
                phase={0.4}
              />
            </div>
          )}

          {photo2 && frame >= fMimpiku && (
            <div
              style={{
                position: "absolute",
                transform: `translate3d(${c2X.toFixed(1)}px, ${c2Y.toFixed(1)}px, ${c2Z.toFixed(1)}px) rotateY(${c2RotY.toFixed(1)}deg) rotateZ(${c2RotZ.toFixed(1)}deg)`,
                opacity: Number(interpolate(frame - fMimpiku, [0, 4], [0, 1], clamp).toFixed(3)),
              }}
            >
              <PhotoStickerCard
                photo={photo2}
                width={380}
                height={430}
                borderColor={COLORS.lavender}
                rot={0}
                enterFrame={fMimpiku}
                kenBurnsTo={1.05}
                phase={1.8}
              />
            </div>
          )}

          {photo3 && frame >= fRinduku && (
            <div
              style={{
                position: "absolute",
                transform: `translate3d(0px, ${c3Y.toFixed(1)}px, ${c3Z.toFixed(1)}px) rotateX(${c3RotX.toFixed(1)}deg) scale(${c3Scale.toFixed(3)})`,
                opacity: Number(interpolate(frame - fRinduku, [0, 4], [0, 1], clamp).toFixed(3)),
              }}
            >
              <PhotoStickerCard
                photo={photo3}
                width={410}
                height={465}
                borderColor={COLORS.white}
                rot={-1.5}
                enterFrame={fRinduku}
                showHandles
                kenBurnsTo={1.07}
                phase={2.9}
              />
            </div>
          )}
        </div>
      </Layer>

      {/* LAYER 3 (+60): Diagonal Lyrics + Hero RINDUKU */}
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
        <div style={{ position: "absolute", left: 96, top: 890 }}>
          <StickerText
            text="HATIKU"
            start={fHatiku}
            size={80}
            variant="inverted"
            bgColor={COLORS.pink}
            rot={-3.5}
            phase={0.3}
          />
        </div>
        <div style={{ position: "absolute", right: 96, top: 1000 }}>
          <StickerText
            text="MIMPIKU"
            start={fMimpiku}
            size={80}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={3.2}
            phase={1.5}
          />
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1145,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <StickerText text="semua" start={fSemua} size={66} variant="flatPurple" rot={-2} phase={2.1} />
          <StickerText
            text="RINDUKU"
            start={fRinduku}
            size={144}
            variant="outlined"
            fillColor={COLORS.cream}
            rot={-2.5}
            phase={2.9}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles & Hearts */}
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
        <SparkleCluster
          points={[
            { x: 155, y: 295, size: 62, color: COLORS.tinyAccentGold, orbitR: 16 },
            { x: 925, y: 310, size: 68, color: COLORS.white, orbitR: 16 },
            { x: 165, y: 790, size: 54, color: COLORS.pink, orbitR: 14 },
            { x: 915, y: 785, size: 58, color: COLORS.tinyAccentGold, orbitR: 16 },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

/**
 * SCENE 10 (`closeup`): 31.90 - 35.07s — CHORUS: "Karena kamu CANTIK"
 * Section 14.1/14.4 Chorus Intensity = 1.5 + strong-beat zoom punches + 35% 3f entry flash + speed lines pop!
 */
export const CloseupChorusScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fKarena = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fKamu = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fCantik = localFrameAt(w[2].start, world.seqFromFrame, fps);

  const heartSp = spring({ frame: Math.max(0, frame - fCantik), fps, config: SPR.pop });

  return (
    <SceneShell
      dir={world.dir}
      intensity={world.intensity}
      punchFrames={world.punchFrames}
      beatFrames={world.beatFrames}
      enter={world.enter}
      exit={world.exit}
      enterStyle={world.enterStyle}
    >
      {/* LAYER 1 (-300): Pink Halftone + Energetic Chorus Speed Lines + Entry 35% 3f Flash */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} showGrid={false} />
        <SpeedLines color={COLORS.pink} opacity={0.3} inner={0.34} />
        <Flash at={0} peak={0.35} />
        <Flash at={fCantik} peak={0.3} />
      </Layer>

      {/* LAYER 2 (0): Enriched Close-Up Portrait (foto3) */}
      <Layer
        depth={0}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        idle={5}
        phase={0.3}
        rollOnTransition={world.photoRoll}
      >
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 265,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <PhotoStickerCard
              photo={line.photo}
              width={700}
              height={790}
              borderColor={COLORS.white}
              rot={-1.5}
              enterFrame={0}
              showHandles
              kenBurnsTo={1.08}
              phase={0.7}
            />
          </div>
        )}
      </Layer>

      {/* LAYER 3 (+60): Chorus Hero Typography */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={6}
        phase={1.5}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1135,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 22 }}>
            <StickerText text="Karena" start={fKarena} size={74} variant="white3d" rot={-2} phase={0.2} />
            <StickerText
              text="kamu"
              start={fKamu}
              size={74}
              variant="inverted"
              bgColor={COLORS.purple}
              rot={2.5}
              phase={1.3}
            />
          </div>
          <StickerText
            text="CANTIK"
            start={fCantik}
            size={168}
            variant="outlined"
            fillColor={COLORS.pinkSoft}
            rot={-3}
            phase={2.2}
          />
        </div>
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles + Bouncy Heart Sticker */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={10}
        phase={2.8}
        pointerEvents="none"
      >
        <div
          style={{
            position: "absolute",
            right: 118,
            top: 255 + Math.sin(frame * 0.18) * 10,
            transform: `scale(${heartSp.toFixed(3)}) rotate(14deg)`,
          }}
        >
          <HeartVectorSticker size={104} fill={COLORS.pink} rot={0} />
        </div>
        <SparkleCluster
          points={[
            { x: 165, y: 310, size: 74, color: COLORS.tinyAccentGold, orbitR: 18 },
            { x: 910, y: 390, size: 64, color: COLORS.white, orbitR: 18 },
            { x: 185, y: 980, size: 60, color: COLORS.lavender, orbitR: 16 },
            { x: 900, y: 940, size: 78, color: COLORS.tinyAccentGold, orbitR: 18 },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

/**
 * Enriched Vertical Shifting Photo Panel Stack reacting to SceneShell camera tilt & beats!
 */
const EnrichedPanelStackViewport: React.FC<{
  panels: NonNullable<SceneProps["line"]["photo"]>[];
  totalShiftPx: number;
  panelHeight: number;
}> = ({ panels, totalShiftPx, panelHeight }) => {
  const frame = useCurrentFrame();
  const cam = useSceneCam();
  const borderPhaseRot = Math.sin((frame / 32) * Math.PI * 2 + 0.8) * 1.5;
  const shadowX = (-cam.ry * 1.5 + 10).toFixed(1);
  const shadowY = (cam.rx * 1.5 + 22).toFixed(1);
  const handleScale = (1 + cam.beatPulse * 0.16).toFixed(3);

  return (
    <div
      style={{
        position: "absolute",
        left: 165,
        top: 230,
        width: 750,
        height: panelHeight,
        transformStyle: "preserve-3d",
        transform: `rotateY(${(cam.ry * 0.35).toFixed(2)}deg) rotateX(${(cam.rx * 0.3).toFixed(2)}deg)`,
      }}
    >
      {/* Contact shadow shifting opposite tilt */}
      <div
        style={{
          position: "absolute",
          inset: 10,
          borderRadius: 46,
          backgroundColor: "rgba(44, 26, 74, 0.22)",
          transform: `translate3d(${shadowX}px, ${shadowY}px, -18px)`,
          boxShadow: "0 18px 36px rgba(44, 26, 74, 0.25)",
          pointerEvents: "none",
        }}
      />
      {/* Out-of-phase colored border rotating 1.5° */}
      <div
        style={{
          position: "absolute",
          inset: -2,
          borderRadius: 48,
          border: `10px solid ${COLORS.purple}`,
          boxShadow: "11px 13px 0 rgba(27,27,27,0.3)",
          transform: `rotateZ(${borderPhaseRot.toFixed(2)}deg)`,
          pointerEvents: "none",
          boxSizing: "border-box",
        }}
      />
      {/* Inner Masked Photo Reel */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 42,
          backgroundColor: COLORS.white,
          padding: 8,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 34,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              transform: `translateY(${(-totalShiftPx).toFixed(1)}px)`,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {panels.map((p, idx) => (
              <div
                key={idx}
                style={{
                  width: 734,
                  height: panelHeight,
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <Img
                  src={staticFile(p.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: p.objectPosition,
                    transform: `scale(${((p.zoom ?? 1.05) + frame * 0.0005).toFixed(4)})`,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Beat-pulsing '+' corner handles */}
      {[
        { left: -20, top: -20 },
        { right: -20, bottom: -20 },
      ].map((pos, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            ...pos,
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: COLORS.white,
            border: `4px solid ${COLORS.ink}`,
            boxShadow: "4px 4px 0 rgba(27,27,27,0.3)",
            transform: `scale(${handleScale})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 30,
            fontWeight: 800,
            color: COLORS.purple,
          }}
        >
          +
        </div>
      ))}
    </div>
  );
};

/**
 * SCENE 11 (`panelStack`): 35.07 - 39.27s — CHORUS: "Kan ku beri SEGALANYA apa yang ku punya"
 * Chorus Intensity = 1.5 + strong-beat zoom punches + vertical photo reel (f1->f6->f8)
 * Exits via smooth 20f pull-back (`z: 1 -> 0.85` + blur) into Outro!
 */
export const PanelStackChorusScene: React.FC<SceneProps> = ({ line, world }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fKan = localFrameAt(w[0].start, world.seqFromFrame, fps);
  const fKu = localFrameAt(w[1].start, world.seqFromFrame, fps);
  const fBeri = localFrameAt(w[2].start, world.seqFromFrame, fps);
  const fSegalanya = localFrameAt(w[3].start, world.seqFromFrame, fps);
  const fApa = localFrameAt(w[4].start, world.seqFromFrame, fps);
  const fYang = localFrameAt(w[5].start, world.seqFromFrame, fps);
  const fKu2 = localFrameAt(w[6].start, world.seqFromFrame, fps);
  const fPunya = localFrameAt(w[7].start, world.seqFromFrame, fps);

  const panels = [line.photo, ...(line.extraPhotos ?? [])].filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  const panelHeight = 760;
  const shift1 = interpolate(frame, [fSegalanya - 4, fSegalanya + 11], [0, 1], {
    ...clamp,
    easing: EZ.inOutQuint,
  });
  const shift2 = interpolate(frame, [fApa - 4, fApa + 11], [0, 1], {
    ...clamp,
    easing: EZ.inOutQuint,
  });
  const totalShiftPx = (shift1 + shift2) * panelHeight;

  const heartSp = spring({ frame: Math.max(0, frame - fPunya), fps, config: SPR.pop });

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
      {/* LAYER 1 (-300): Cream Grid + Speed Lines + Chorus Flash */}
      <Layer depth={-300} from={world.from} toward={world.toward} enter={world.enter} exit={world.exit} idle={0}>
        <PopGridBackground theme={line.bgTheme} />
        <SpeedLines color={COLORS.lavender} opacity={0.28} inner={0.34} />
        <Flash at={0} peak={0.32} />
        <Flash at={fSegalanya} peak={0.28} />
      </Layer>

      {/* LAYER 2 (0): Enriched 3D Photo Panel Stack (foto1 -> foto6 -> foto8) */}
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
        <EnrichedPanelStackViewport
          panels={panels}
          totalShiftPx={totalShiftPx}
          panelHeight={panelHeight}
        />
      </Layer>

      {/* LAYER 3 (+60): Chorus Lyrics */}
      <Layer
        depth={60}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={3}
        idle={5}
        phase={1.6}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1055,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", gap: 18 }}>
            <StickerText text="Kan" start={fKan} size={66} variant="flatPurple" rot={-2} phase={0.2} />
            <StickerText text="ku" start={fKu} size={66} variant="flatPurple" rot={1} phase={0.8} />
            <StickerText
              text="beri"
              start={fBeri}
              size={68}
              variant="inverted"
              bgColor={COLORS.pink}
              rot={2}
              phase={1.4}
            />
          </div>

          <StickerText
            text="SEGALANYA"
            start={fSegalanya}
            size={104}
            variant="outlined"
            fillColor={COLORS.lavenderSoft}
            rot={-2.5}
            phase={2.0}
          />

          <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
            <StickerText text="apa" start={fApa} size={58} variant="white3d" rot={-1.5} phase={0.5} />
            <StickerText text="yang" start={fYang} size={58} variant="white3d" rot={1} phase={1.1} />
            <StickerText text="ku" start={fKu2} size={58} variant="white3d" rot={-1} phase={1.7} />
            <StickerText
              text="PUNYA"
              start={fPunya}
              size={64}
              variant="inverted"
              bgColor={COLORS.purple}
              rot={2.5}
              phase={2.4}
            />
          </div>
        </div>
      </Layer>

      {/* LAYER 4 (+140): Orbiting Sparkles & Hearts */}
      <Layer
        depth={140}
        from={world.from}
        toward={world.toward}
        enter={world.enter}
        exit={world.exit}
        stagger={5}
        idle={9}
        phase={2.9}
        pointerEvents="none"
      >
        <div
          style={{
            position: "absolute",
            left: 112,
            top: 215 + Math.sin(frame * 0.16) * 10,
            transform: `scale(${heartSp.toFixed(3)}) rotate(-16deg)`,
          }}
        >
          <HeartVectorSticker size={96} fill={COLORS.lavender} rot={0} />
        </div>
        <SparkleCluster
          points={[
            { x: 920, y: 260, size: 68, color: COLORS.tinyAccentGold, orbitR: 16 },
            { x: 145, y: 950, size: 58, color: COLORS.pink, orbitR: 16 },
            { x: 925, y: 940, size: 62, color: COLORS.white, orbitR: 15 },
          ]}
        />
      </Layer>
    </SceneShell>
  );
};

/**
 * SCENE 12 (`outro`): Empty cinematic fade (blur + darken + vignette) — ZERO TEXT! (SKILL.md §14.6)
 * Smoothly pulls back (scale 1.08 -> 0.90) with growing blur, darkness, and deep plum vignette.
 */
export const OutroScene: React.FC<SceneProps> = ({ line }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const p = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    ...clamp,
    easing: EZ.inOutCubic,
  });
  const enterOp = interpolate(frame, [2, 20], [0, 1], {
    ...clamp,
    easing: EZ.inOutCubic,
  });
  const pullScale = interpolate(p, [0, 1], [1.08, 0.90]);
  const blurPx = interpolate(p, [0, 1], [4, 26]);
  const darkOp = interpolate(p, [0, 1], [0.18, 0.95]);

  return (
    <AbsoluteFill
      style={{
        opacity: Number(enterOp.toFixed(3)),
        overflow: "hidden",
      }}
    >
      {line.photo && (
        <Img
          src={staticFile(line.photo.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: line.photo.objectPosition,
            filter: `blur(${blurPx.toFixed(1)}px) saturate(${(0.85 - p * 0.45).toFixed(2)})`,
            transform: `scale(${pullScale.toFixed(4)})`,
          }}
        />
      )}
      {/* Darkening Veil */}
      <AbsoluteFill
        style={{
          backgroundColor: "#140E1E",
          opacity: Number(darkOp.toFixed(3)),
        }}
      />
      {/* Deep Radial Vignette (zero text!) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(20,14,30,0) 22%, rgba(12,8,20,0.88) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
