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
import { useCamera3D } from "../lib/camera3d";
import { clamp, EZ } from "../lib/easing";
import { SPR } from "../lib/springs";
import { COLORS, FONTS } from "../lib/theme";
import { localOnset } from "../lib/timing";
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
 * REVISION #5 & #7:
 * - Cloud vector & ALL laughing emojis completely removed!
 * - Replaced with a clean 3D-tilted editorial pop card (foto8), subtle pastel ribbon bands,
 *   twinkling 4-point sparkles in 3D parallax, and crisp kinetic typography.
 */
export const LaughingSkyScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [11, -11],
    rotX: [-5, 6],
    rotZ: [1.6, -1.6],
    translateZ: [-24, 50],
    scale: [1.0, 1.05],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fLangit = localOnset(w[0].start, line.start, fps);
  const fMenertawakan = localOnset(w[1].start, line.start, fps);

  const ribbonSlide = interpolate(frame, [0, 110], [-80, 60], {
    ...clamp,
    easing: EZ.inOutCubic,
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} />
        {/* Subtle decorative pastel diagonal band behind the 3D card */}
        <div
          style={{
            position: "absolute",
            left: -140,
            right: -140,
            top: 470,
            height: 220,
            backgroundColor: COLORS.lavenderSoft,
            opacity: 0.65,
            borderTop: `5px solid ${COLORS.white}`,
            borderBottom: `5px solid ${COLORS.white}`,
            transform: `rotate(-8deg) translateX(${ribbonSlide.toFixed(1)}px)`,
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: cam.stageTransform,
          transformStyle: "preserve-3d",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Clean 3D Floating Portrait Card (foto8) */}
        {line.photo && (
          <div style={{ position: "absolute", top: 270 }}>
            <PhotoStickerCard
              photo={line.photo}
              width={560}
              height={610}
              borderColor={COLORS.lavender}
              rot={2.5}
              rotY={cam.rotY * 0.45}
              rotX={cam.rotX * 0.35}
              enterFrame={0}
              showHandles
              kenBurnsTo={1.08}
            />
          </div>
        )}

        {/* Crisp Safe-Zone Kinetic Typography ("LANGIT" / "MENERTAWAKANKU") */}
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
          />
          <StickerText
            text="MENERTAWAKANKU"
            start={fMenertawakan}
            size={64}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={2.2}
          />
        </div>
      </AbsoluteFill>

      {/* Soft 3D Foreground Sparkles (zero laughing emojis!) */}
      <AbsoluteFill style={{ transform: cam.fgParallaxTransform, pointerEvents: "none" }}>
        <SparkleCluster
          points={[
            { x: 170, y: 340, size: 64, color: COLORS.white },
            { x: 915, y: 420, size: 58, color: COLORS.pink },
            { x: 185, y: 1290, size: 54, color: COLORS.lavender },
            { x: 900, y: 1255, size: 62, color: COLORS.tinyAccentGold },
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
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
 * SCENE 8 (`heartSteal`): 24.10 - 27.70s — "Kau mencuuuuriii..."
 * REVISIONS #4 & #7:
 * - Progressive elongated vocal typography ("KAU" + stretching "MENCUUUURIII")
 * - Silky 3D camera sweep on foto6 (no JJ) + cursor smoothly pulling heart off-frame!
 */
export const HeartStealScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [-10, 12],
    rotX: [6, -4],
    rotZ: [-1.4, 1.8],
    translateZ: [-22, 52],
    scale: [1.0, 1.05],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fKau = localOnset(w[0].start, line.start, fps);
  const fMencuri = localOnset(w[1].start, line.start, fps);

  // Hand arrives at heart, grabs it, then pulls heart smoothly off right edge
  const grabFrame = fMencuri + 14;
  const pullP = interpolate(frame, [grabFrame, grabFrame + 54], [0, 1], {
    ...clamp,
    easing: EZ.inOutQuint,
  });

  const heartX = interpolate(pullP, [0, 1], [540, 1190]);
  const heartY = interpolate(pullP, [0, 0.5, 1], [1280, 1215, 1150]);
  const heartRot = interpolate(pullP, [0, 1], [-8, 26]);

  const handApproachX = interpolate(frame, [0, grabFrame], [1040, 560], {
    ...clamp,
    easing: EZ.outExpo,
  });
  const handX = frame < grabFrame ? handApproachX : heartX + 20;
  const handY = frame < grabFrame ? 1305 : heartY + 28;

  const miniHearts = [
    { x: 175, y: 1320, s: 62, fill: COLORS.lavender, delay: 6 },
    { x: 300, y: 1450, s: 52, fill: COLORS.peach, delay: 14 },
    { x: 870, y: 310, s: 70, fill: COLORS.white, delay: 10 },
  ];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: cam.stageTransform,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Radiant smiling photo (foto6) floating in smooth 3D */}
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
              rotY={cam.rotY * 0.4}
              rotX={cam.rotX * 0.35}
              enterFrame={0}
            />
          </div>
        )}

        {/* Gently bobbing background mini-hearts */}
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

        {/* Sustained Elongated Lyrics: "KAU" + streaming "MENCUUUURIII" */}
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
          <StickerText text="KAU" start={fKau} size={80} variant="flatPurple" rot={-3} />
          <ElongatedLyricText
            letters={MENCURI_LETTERS}
            start={fMencuri}
            size={82}
            fillColor={COLORS.cream}
            stretchColor={COLORS.lavenderSoft}
            rot={2.2}
          />
        </div>

        {/* Heart being gently dragged off-screen by cursor hand */}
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
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 9 (`pendulumBurst`): 27.70 - 31.90s — "Hatiku, mimpiku, semua RINDUKU"
 * REVISION #6 & #7:
 * - 3 distinct photos enter ONE BY ONE synced to HATIKU (foto2), MIMPIKU (foto7), and RINDUKU (foto4)!
 * - Dynamic 3D entrance choreography:
 *   1) HATIKU: Card 1 swings in via 3D left flip while camera banks smoothly left
 *   2) MIMPIKU: Card 2 arcs in via 3D right flip while camera pans smoothly right
 *   3) SEMUA -> RINDUKU: Card 3 launches center-front from 3D depth as Cards 1 & 2 gracefully fan outward
 *      into a 3-card 3D trophy bouquet + hero RINDUKU & sparkles!
 */
export const PendulumBurstScene: React.FC<SceneProps> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = line.words;
  const fHatiku = localOnset(w[0].start, line.start, fps);
  const fMimpiku = localOnset(w[1].start, line.start, fps);
  const fSemua = localOnset(w[2].start, line.start, fps);
  const fRinduku = localOnset(w[3].start, line.start, fps);

  const photo1 = line.photo; // HATIKU -> foto2
  const photo2 = line.extraPhotos?.[0]; // MIMPIKU -> foto7
  const photo3 = line.extraPhotos?.[1]; // RINDUKU -> foto4

  // Individual springs for each photo entrance + bouquet fan-out on RINDUKU
  const sp1 = spring({ frame: Math.max(0, frame - fHatiku), fps, config: SPR.pop });
  const sp2 = spring({ frame: Math.max(0, frame - fMimpiku), fps, config: SPR.pop });
  const sp3 = spring({ frame: Math.max(0, frame - fRinduku), fps, config: SPR.pop });
  const fanOut = spring({ frame: Math.max(0, frame - fRinduku), fps, config: SPR.snappy });

  // Silky 3D camera tracking each photo card as it enters, then pushing in for the 3-card finale
  const camRotY = interpolate(
    frame,
    [0, fHatiku + 12, fMimpiku + 12, fSemua + 10, fRinduku + 26],
    [10, 8, -9, -2, 0],
    { ...clamp, easing: EZ.inOutCubic }
  );
  const camRotX = interpolate(
    frame,
    [0, fMimpiku, fRinduku, fRinduku + 28],
    [6, 3, 5, -2],
    { ...clamp, easing: EZ.inOutCubic }
  );
  const camX = interpolate(
    frame,
    [0, fHatiku + 12, fMimpiku + 12, fSemua + 12, fRinduku + 24],
    [40, 34, -34, 0, 0],
    { ...clamp, easing: EZ.inOutCubic }
  );
  const camZ = interpolate(
    frame,
    [0, fMimpiku, fRinduku, fRinduku + 32],
    [-25, 0, 10, 52],
    { ...clamp, easing: EZ.inOutCubic }
  );
  const breathY = Math.sin((frame / fps) * 1.8) * 6;

  // Card 1 ("HATIKU"): 3D left unfold -> fans cleanly wide left when Card 3 arrives so face stays visible!
  const c1X = interpolate(sp1, [0, 1], [-320, -165]) - fanOut * 135;
  const c1Y = interpolate(sp1, [0, 1], [60, 16]) + fanOut * 42;
  const c1Z = interpolate(sp1, [0, 1], [-180, 0]) - fanOut * 65;
  const c1RotY = interpolate(sp1, [0, 1], [-78, -10]) - fanOut * 8;
  const c1RotZ = interpolate(sp1, [0, 1], [-18, -7]) - fanOut * 8;

  // Card 2 ("MIMPIKU"): 3D right arc-flip -> fans cleanly wide right when Card 3 arrives so face stays visible!
  const c2X = interpolate(sp2, [0, 1], [340, 165]) + fanOut * 135;
  const c2Y = interpolate(sp2, [0, 1], [-40, 22]) + fanOut * 38;
  const c2Z = interpolate(sp2, [0, 1], [-180, 16]) - fanOut * 60;
  const c2RotY = interpolate(sp2, [0, 1], [82, 10]) + fanOut * 8;
  const c2RotZ = interpolate(sp2, [0, 1], [18, 7]) + fanOut * 8;

  // Card 3 ("RINDUKU"): 3D heroic rise center-front
  const c3Y = interpolate(sp3, [0, 1], [210, -18]);
  const c3Z = interpolate(sp3, [0, 1], [-140, 48]);
  const c3RotX = interpolate(sp3, [0, 1], [44, 0]);
  const c3Scale = interpolate(sp3, [0, 1], [0.64, 1.0]);

  const stageTransform = [
    "perspective(1200px)",
    `translate3d(${camX.toFixed(1)}px, ${breathY.toFixed(1)}px, ${camZ.toFixed(1)}px)`,
    `rotateX(${camRotX.toFixed(2)}deg)`,
    `rotateY(${camRotY.toFixed(2)}deg)`,
  ].join(" ");

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translate3d(${(-camX * 0.4).toFixed(1)}px, 0px, 0px) scale(1.06)`,
        }}
      >
        <PopGridBackground theme={line.bgTheme} />
        <SpeedLines color={COLORS.purple} opacity={0.2} inner={0.34} />
      </AbsoluteFill>
      <Flash at={fRinduku} peak={0.22} />

      <AbsoluteFill
        style={{
          transform: stageTransform,
          transformStyle: "preserve-3d",
        }}
      >
        {/* 3-Card 3D Fan Showcase synced one-by-one to HATIKU, MIMPIKU, RINDUKU */}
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
          {/* Photo 1: HATIKU (foto2) */}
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
              />
            </div>
          )}

          {/* Photo 2: MIMPIKU (foto7) */}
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
              />
            </div>
          )}

          {/* Photo 3: RINDUKU Hero Center-Front (foto4) */}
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
              />
            </div>
          )}
        </div>

        {/* Diagonal Stair-Step Stickers ("HATIKU" -> "MIMPIKU") */}
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 890,
          }}
        >
          <StickerText
            text="HATIKU"
            start={fHatiku}
            size={80}
            variant="inverted"
            bgColor={COLORS.pink}
            rot={-3.5}
          />
        </div>
        <div
          style={{
            position: "absolute",
            right: 96,
            top: 1000,
          }}
        >
          <StickerText
            text="MIMPIKU"
            start={fMimpiku}
            size={80}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={3.2}
          />
        </div>

        {/* Hero Section Climax: "semua" + GIANT HERO "RINDUKU" */}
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
          <StickerText text="semua" start={fSemua} size={66} variant="flatPurple" rot={-2} />
          <StickerText
            text="RINDUKU"
            start={fRinduku}
            size={144}
            variant="outlined"
            fillColor={COLORS.cream}
            rot={-2.5}
          />
        </div>
      </AbsoluteFill>

      {/* Sparkles blooming on RINDUKU */}
      {frame >= fRinduku && (
        <SparkleCluster
          points={[
            { x: 155, y: 295, size: 62, color: COLORS.tinyAccentGold },
            { x: 925, y: 310, size: 68, color: COLORS.white },
            { x: 165, y: 790, size: 54, color: COLORS.pink },
            { x: 915, y: 785, size: 58, color: COLORS.tinyAccentGold },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 10 (`closeup`): 31.90 - 35.07s — CHORUS: "Karena kamu CANTIK"
 * REVISION #7: Zero JJ beat bounce! Replaced with a glamorous silky 3D cinematic arc push-in
 * around sparkling close-up photo (foto3) + giant CANTIK sticker.
 */
export const CloseupChorusScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [-13, 9],
    rotX: [7, -4],
    rotZ: [-2.0, 1.4],
    translateZ: [-38, 78],
    scale: [1.0, 1.07],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fKarena = localOnset(w[0].start, line.start, fps);
  const fKamu = localOnset(w[1].start, line.start, fps);
  const fCantik = localOnset(w[2].start, line.start, fps);

  const heartSp = spring({ frame: Math.max(0, frame - fCantik), fps, config: SPR.pop });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} showGrid={false} />
        <SpeedLines color={COLORS.pink} opacity={0.26} inner={0.36} />
      </AbsoluteFill>
      <Flash at={fCantik} peak={0.22} />

      <AbsoluteFill
        style={{
          transform: cam.stageTransform,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Sparkling Close-Up Portrait gliding in silky 3D arc (foto3) */}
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
              rotY={cam.rotY * 0.45}
              rotX={cam.rotX * 0.35}
              enterFrame={0}
              kenBurnsTo={1.08}
            />
          </div>
        )}

        {/* Cute Bouncy Heart Sticker Accent on CANTIK */}
        <div
          style={{
            position: "absolute",
            right: 120,
            top: 245,
            transform: `scale(${heartSp.toFixed(3)}) rotate(14deg)`,
          }}
        >
          <HeartVectorSticker size={104} fill={COLORS.pink} rot={0} />
        </div>

        {/* Chorus Lyrics: "Karena kamu" + GIANT HERO STICKER "CANTIK" */}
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
            <StickerText text="Karena" start={fKarena} size={74} variant="white3d" rot={-2} />
            <StickerText
              text="kamu"
              start={fKamu}
              size={74}
              variant="inverted"
              bgColor={COLORS.purple}
              rot={2.5}
            />
          </div>
          <StickerText
            text="CANTIK"
            start={fCantik}
            size={168}
            variant="outlined"
            fillColor={COLORS.pinkSoft}
            rot={-3}
          />
        </div>
      </AbsoluteFill>

      {/* Foreground 3D Parallax Sparkles */}
      <AbsoluteFill style={{ transform: cam.fgParallaxTransform, pointerEvents: "none" }}>
        <SparkleCluster
          points={[
            { x: 165, y: 310, size: 74, color: COLORS.tinyAccentGold },
            { x: 910, y: 380, size: 64, color: COLORS.white },
            { x: 185, y: 980, size: 60, color: COLORS.lavender },
            { x: 900, y: 940, size: 78, color: COLORS.tinyAccentGold },
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 11 (`panelStack`): 35.07 - 39.27s — CHORUS: "Kan ku beri SEGALANYA apa yang ku punya"
 * REVISION #7: Smooth 3D perspective camera orbit over vertical shifting photo panels
 * (foto1 -> foto6 -> foto8) — zero JJ shake!
 */
export const PanelStackChorusScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [11, -10],
    rotX: [-5, 5],
    rotZ: [1.8, -1.6],
    translateZ: [-24, 54],
    scale: [1.0, 1.05],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fKan = localOnset(w[0].start, line.start, fps);
  const fKu = localOnset(w[1].start, line.start, fps);
  const fBeri = localOnset(w[2].start, line.start, fps);
  const fSegalanya = localOnset(w[3].start, line.start, fps);
  const fApa = localOnset(w[4].start, line.start, fps);
  const fYang = localOnset(w[5].start, line.start, fps);
  const fKu2 = localOnset(w[6].start, line.start, fps);
  const fPunya = localOnset(w[7].start, line.start, fps);

  const panels = [line.photo, ...(line.extraPhotos ?? [])].filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  // Silky smooth vertical panel stack shift synced to phrase peaks (fSegalanya & fApa)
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
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} />
        <SpeedLines color={COLORS.lavender} opacity={0.24} inner={0.34} />
      </AbsoluteFill>
      <Flash at={fSegalanya} peak={0.2} />

      <AbsoluteFill
        style={{
          transform: cam.stageTransform,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Vertical Stacked Shifting Photo Viewport floating in 3D space */}
        <div
          style={{
            position: "absolute",
            left: 165,
            top: 230,
            width: 750,
            height: panelHeight,
            borderRadius: 46,
            border: `11px solid ${COLORS.purple}`,
            boxShadow: `${(12 - cam.rotY * 0.4).toFixed(1)}px ${(14 + cam.rotX * 0.4).toFixed(1)}px 0 rgba(27,27,27,0.3)`,
            overflow: "hidden",
            backgroundColor: COLORS.white,
            transform: `rotateY(${(cam.rotY * 0.35).toFixed(2)}deg) rotateX(${(cam.rotX * 0.3).toFixed(2)}deg)`,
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
                  width: 750,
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
                    transform: `scale(${((p.zoom ?? 1.05) * 1.04).toFixed(3)})`,
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Floating Heart Sticker on final climax */}
        <div
          style={{
            position: "absolute",
            left: 112,
            top: 215,
            transform: `scale(${heartSp.toFixed(3)}) rotate(-16deg)`,
          }}
        >
          <HeartVectorSticker size={96} fill={COLORS.lavender} rot={0} />
        </div>

        {/* Lower Chorus Lyrics: "Kan ku beri / SEGALANYA / apa yang ku punya" */}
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
            <StickerText text="Kan" start={fKan} size={66} variant="flatPurple" rot={-2} />
            <StickerText text="ku" start={fKu} size={66} variant="flatPurple" rot={1} />
            <StickerText
              text="beri"
              start={fBeri}
              size={68}
              variant="inverted"
              bgColor={COLORS.pink}
              rot={2}
            />
          </div>

          <StickerText
            text="SEGALANYA"
            start={fSegalanya}
            size={104}
            variant="outlined"
            fillColor={COLORS.lavenderSoft}
            rot={-2.5}
          />

          <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
            <StickerText text="apa" start={fApa} size={58} variant="white3d" rot={-1.5} />
            <StickerText text="yang" start={fYang} size={58} variant="white3d" rot={1} />
            <StickerText text="ku" start={fKu2} size={58} variant="white3d" rot={-1} />
            <StickerText
              text="PUNYA"
              start={fPunya}
              size={64}
              variant="inverted"
              bgColor={COLORS.purple}
              rot={2.5}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 12 (`outro`): 39.27 - 40.00s — Soft blur-to-dark fade following audio fade-out + small credit line
 */
export const OutroScene: React.FC<SceneProps> = ({ line }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeToDark = interpolate(frame, [0, durationInFrames - 2], [0.25, 0.92], clamp);
  const blurPx = interpolate(frame, [0, durationInFrames], [6, 22], clamp);
  const creditOp = interpolate(frame, [0, 6, durationInFrames - 5, durationInFrames], [0, 1, 1, 0.25], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1B1526", overflow: "hidden" }}>
      {line.photo && (
        <Img
          src={staticFile(line.photo.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: line.photo.objectPosition,
            filter: `blur(${blurPx.toFixed(1)}px) saturate(0.7)`,
            transform: "scale(1.08)",
          }}
        />
      )}
      <AbsoluteFill
        style={{
          backgroundColor: "#1B1526",
          opacity: Number(fadeToDark.toFixed(3)),
        }}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: Number(creditOp.toFixed(3)),
        }}
      >
        <span
          style={{
            fontFamily: FONTS.display,
            fontWeight: 600,
            fontSize: 42,
            letterSpacing: "0.06em",
            color: COLORS.pinkSoft,
            whiteSpace: "nowrap",
          }}
        >
          Karena Kamu Cantik
        </span>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
