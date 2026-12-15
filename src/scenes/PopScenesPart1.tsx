import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
} from "remotion";
import { Line } from "../data/song";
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
  LipstickVectorSticker,
  LipsVectorSticker,
  PhotoStickerCard,
  StickerText,
} from "../components/ui/PopStickers";

export type SceneProps = { line: Line };

/**
 * SCENE 1 (`avatarSwing`): 0.00 - 2.27s Intro — Pendulum circular avatar (foto8) + assumed title badge
 * Silky 3D camera dolly-in (no harsh JJ beat bounce).
 */
export const AvatarSwingScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [-8, 7],
    rotX: [5, -2],
    rotZ: [-1.2, 1.0],
    translateZ: [-35, 38],
    scale: [1.0, 1.04],
  });
  const { frame, fps } = cam;
  const t = frame / fps;
  // Exact pendulum formula from SKILL.md §9.9
  const swingDeg = 18 * Math.cos(t * 2.1 * Math.PI) * Math.exp(-t * 0.85);
  const cardPop = spring({ frame: frame - 8, fps, config: SPR.pop });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} />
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
        {/* Pendulum string + circular avatar hanging from top */}
        <div
          style={{
            position: "absolute",
            top: -10,
            left: "50%",
            transformOrigin: "top center",
            transform: `translateX(-50%) rotate(${swingDeg.toFixed(2)}deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 14,
              height: 410,
              backgroundColor: COLORS.purple,
              borderLeft: `4px solid ${COLORS.ink}`,
              borderRight: `4px solid ${COLORS.ink}`,
            }}
          />
          {line.photo && (
            <div
              style={{
                width: 470,
                height: 470,
                borderRadius: "50%",
                border: `12px solid ${COLORS.white}`,
                outline: `6px solid ${COLORS.ink}`,
                boxShadow: "12px 14px 0 rgba(27,27,27,0.28)",
                overflow: "hidden",
                marginTop: -12,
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
                  transform: `scale(${line.photo.zoom ?? 1.05})`,
                }}
              />
            </div>
          )}
        </div>

        {/* Sweet Title Sticker Card below */}
        <div
          style={{
            position: "absolute",
            top: 1080,
            transform: `scale(${(0.7 + cardPop * 0.3).toFixed(4)}) rotate(-2.5deg)`,
            backgroundColor: COLORS.white,
            border: `6px solid ${COLORS.ink}`,
            borderRadius: 34,
            padding: "26px 52px",
            boxShadow: `10px 12px 0 ${COLORS.purple}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.chunky,
              fontWeight: 800,
              fontSize: 64,
              color: COLORS.purple,
              whiteSpace: "nowrap",
            }}
          >
            Karena Kamu Cantik
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 2 (`sign`): 2.27 - 5.83s — "Bukan karena make up di wajahmu"
 * 3D camera orbit + swinging signpost flipping MAKE UP -> di WAJAHMU + foto1 sticker card
 */
export const SignScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [10, -10],
    rotX: [5, -4],
    rotZ: [-1.4, 1.5],
    translateZ: [-18, 45],
    scale: [1.0, 1.05],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fBukan = localOnset(w[0].start, line.start, fps);
  const fKarena = localOnset(w[1].start, line.start, fps);
  const fMakeUp = localOnset(w[2].start, line.start, fps);
  const fDi = localOnset(w[3].start, line.start, fps);
  const fWajahmu = localOnset(w[4].start, line.start, fps);

  // Sign word flip edge-on (scaleX 1 -> 0 -> 1 over 8 frames per SKILL.md §9.10)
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

  const wobbleRot = Math.sin(frame * 0.14) * 3.0;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} />
      </AbsoluteFill>
      <Flash at={fMakeUp} peak={0.2} />

      <AbsoluteFill
        style={{
          transform: cam.stageTransform,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Top photo sticker card gliding smoothly in 3D */}
        {line.photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 230,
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
              rotY={cam.rotY * 0.35}
              rotX={cam.rotX * 0.35}
              enterFrame={0}
            />
          </div>
        )}

        {/* Cute vector lips & lipstick accents flanking the photo */}
        <div style={{ position: "absolute", left: 82, top: 240 }}>
          <LipsVectorSticker size={136} rot={-16} />
        </div>
        <div style={{ position: "absolute", right: 76, top: 720 }}>
          <LipstickVectorSticker size={134} rot={18} />
        </div>

        {/* Lead words "Bukan karena" */}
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
          <StickerText text="Bukan" start={fBukan} size={74} variant="flatPurple" rot={-2} />
          <StickerText text="karena" start={fKarena} size={74} variant="flatPurple" rot={2} />
        </div>

        {/* Swinging Signpost Pole + Flipping Sign Board (MAKE UP -> di WAJAHMU) */}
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
                <StickerText
                  text="di"
                  start={fDi}
                  size={66}
                  variant="white3d"
                  rot={-3}
                />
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
          {/* Signpost Pole */}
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
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 3 (`pill`): 5.83 - 9.53s — "Atau lipstik merah itu"
 * Cream pill stack on peach grid + vector lipstick sticker + CursorHand clicking pills.
 * Cleanly centered 4 pills (parenthetical "(di bibirmu)" removed per revision #1).
 */
export const PillStackScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [-10, 9],
    rotX: [-4, 5],
    rotZ: [1.5, -1.5],
    translateZ: [-12, 42],
    scale: [1.0, 1.04],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fAtau = localOnset(w[0].start, line.start, fps);
  const fLipstik = localOnset(w[1].start, line.start, fps);
  const fMerah = localOnset(w[2].start, line.start, fps);
  const fItu = localOnset(w[3].start, line.start, fps);

  const pills = [
    { text: "ATAU", start: fAtau, clickAt: -999, rot: -2.5 },
    { text: "LIPSTIK", start: fLipstik, clickAt: fLipstik + 4, rot: 2.2 },
    { text: "MERAH", start: fMerah, clickAt: fMerah + 4, rot: -2.4 },
    { text: "ITU", start: fItu, clickAt: -999, rot: 2.0 },
  ];

  // Cursor flies smoothly to click LIPSTIK then glides down to click MERAH
  const curX = interpolate(
    frame,
    [0, fLipstik + 2, fMerah - 2, fMerah + 4, fItu + 12],
    [980, 680, 660, 690, 960],
    { ...clamp, easing: EZ.outExpo }
  );
  const curY = interpolate(
    frame,
    [0, fLipstik + 2, fMerah - 2, fMerah + 4, fItu + 12],
    [1420, 770, 790, 995, 1300],
    { ...clamp, easing: EZ.outExpo }
  );

  const activeClick = frame < fMerah ? fLipstik + 4 : fMerah + 4;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} />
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
        {/* Cute Vector Lipstick & Lips stickers flanking the pills */}
        <div style={{ position: "absolute", left: 86, top: 370 }}>
          <LipstickVectorSticker size={146} rot={-18} />
        </div>
        <div style={{ position: "absolute", right: 76, top: 1120 }}>
          <LipsVectorSticker size={144} rot={14} />
        </div>

        {/* Vertical Stack of 4 Cream Pills flipping to Purple/LipRed on Cursor Click */}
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
                  transform: `scale(${(0.65 + pop * 0.35).toFixed(4)}) scaleY(${squashY.toFixed(3)}) rotate(${p.rot}deg)`,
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

        {/* Hand Pointer Cursor */}
        <CursorHand x={curX} y={curY} clickAt={activeClick} size={86} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 4 (`photoFrame`): 9.53 - 13.17s — "Lembut hati tutur kata"
 * Rounded photo frame (foto2) with '+' handles + heart icon inside pill + silky 3D camera orbit
 */
export const PhotoFrameScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [-11, 10],
    rotX: [6, -4],
    rotZ: [-1.5, 1.6],
    translateZ: [-22, 48],
    scale: [1.0, 1.05],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fLembut = localOnset(w[0].start, line.start, fps);
  const fHati = localOnset(w[1].start, line.start, fps);
  const fTutur = localOnset(w[2].start, line.start, fps);
  const fKata = localOnset(w[3].start, line.start, fps);

  const heartPop = spring({ frame: Math.max(0, frame - fHati), fps, config: SPR.pop });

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
        {/* Top Heart-in-Pill Badge ("Lembut HATI") */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 230,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 20,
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
            <StickerText text="Lembut" start={fLembut} size={64} variant="flatPurple" rot={0} />
            <StickerText text="HATI" start={fHati} size={74} variant="outlined" fillColor={COLORS.pink} rot={0} />
          </div>
        </div>

        {/* Rounded Photo Card with '+' Handles gliding smoothly in 3D (foto2) */}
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
              rotY={cam.rotY * 0.4}
              rotX={cam.rotX * 0.3}
              enterFrame={0}
              showHandles
            />
          </div>
        )}

        {/* Drop-in Caption below photo ("tutur KATA") */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1210,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 24,
          }}
        >
          <StickerText text="tutur" start={fTutur} size={78} variant="white3d" rot={-2} />
          <StickerText
            text="KATA"
            start={fKata}
            size={84}
            variant="inverted"
            bgColor={COLORS.purple}
            rot={3}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 5 (`search`): 13.17 - 17.07s — "Terciptalah cinta yang ku puja"
 * REVISIONS #2 & #3:
 * - Full lyric "Terciptalah cinta yang ku puja" typed progressively inside the search bar
 * - Zero duplicate lyrics above/below photos
 * - Rich 4-photo 2-column staggered Pinterest masonry filling the safe zone cleanly in 3D perspective
 */
export const SearchScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [8, -8],
    rotX: [5, -3],
    rotZ: [1.0, -1.2],
    translateZ: [-18, 38],
    scale: [1.0, 1.04],
  });
  const { frame, fps } = cam;
  const w = line.words;
  const fTerciptalah = localOnset(w[0].start, line.start, fps);
  const fCinta = localOnset(w[1].start, line.start, fps);
  const fYang = localOnset(w[2].start, line.start, fps);
  const fKu = localOnset(w[3].start, line.start, fps);
  const fPuja = localOnset(w[4].start, line.start, fps);

  // Full lyric typed word-by-word inside search bar (starting right from "Terciptalah"!)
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

  // Smooth gentle upward glide of the 4-photo masonry feed (keeps top card borders unclipped!)
  const masonryScrollY = interpolate(frame, [0, 122], [44, -10], {
    ...clamp,
    easing: EZ.inOutCubic,
  });

  // Cursor approaches search button & taps cleanly when "puja" lands
  const curX = interpolate(frame, [fCinta, fPuja - 4, fPuja], [1030, 965, 938], {
    ...clamp,
    easing: EZ.outExpo,
  });
  const curY = interpolate(frame, [fCinta, fPuja - 4, fPuja], [880, 360, 315], {
    ...clamp,
    easing: EZ.outExpo,
  });

  const leftTop = line.photo;
  const rightTop = line.extraPhotos?.[0];
  const leftBottom = line.extraPhotos?.[1];
  const rightBottom = line.extraPhotos?.[2];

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
        {/* Clean Pastel Search Bar typing full lyric: "Terciptalah cinta yang ku puja" */}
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
          {/* Magnifier Icon inside circular pastel button */}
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

        {/* Full-Height 4-Photo Staggered Masonry Feed (zero repeated lyrics, fills frame cleanly!) */}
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
          {/* Left Masonry Column (foto4 + foto3) */}
          <div
            style={{
              transform: `translateY(${masonryScrollY.toFixed(1)}px)`,
              display: "flex",
              flexDirection: "column",
              gap: 32,
              paddingTop: 10,
            }}
          >
            {leftTop && (
              <PhotoStickerCard
                photo={leftTop}
                width={436}
                height={525}
                borderColor={COLORS.pink}
                rot={-2}
                rotY={4}
                enterFrame={4}
              />
            )}
            {leftBottom && (
              <PhotoStickerCard
                photo={leftBottom}
                width={436}
                height={525}
                borderColor={COLORS.peach}
                rot={1.8}
                rotY={4}
                enterFrame={18}
              />
            )}
          </div>

          {/* Right Masonry Column staggered lower (foto7 + foto1) */}
          <div
            style={{
              transform: `translateY(${(masonryScrollY + 86).toFixed(1)}px)`,
              display: "flex",
              flexDirection: "column",
              gap: 32,
              paddingTop: 10,
            }}
          >
            {rightTop && (
              <PhotoStickerCard
                photo={rightTop}
                width={436}
                height={525}
                borderColor={COLORS.lavender}
                rot={2}
                rotY={-4}
                enterFrame={10}
              />
            )}
            {rightBottom && (
              <PhotoStickerCard
                photo={rightBottom}
                width={436}
                height={525}
                borderColor={COLORS.pinkSoft}
                rot={-1.8}
                rotY={-4}
                enterFrame={24}
              />
            )}
          </div>
        </div>

        <CursorHand x={curX} y={curY} clickAt={fPuja} size={82} />
      </AbsoluteFill>

      {/* Foreground 3D Parallax Sparkles */}
      <AbsoluteFill style={{ transform: cam.fgParallaxTransform, pointerEvents: "none" }}>
        <SparkleCluster
          points={[
            { x: 112, y: 430, size: 54, color: COLORS.pink },
            { x: 968, y: 1475, size: 58, color: COLORS.lavender },
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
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
 * SCENE 6 (`burst`): 17.07 - 20.60s — "Tak peduuuuuliii..."
 * REVISIONS #4 & #7:
 * - Progressive elongated vocal typography ("PEDUUUULIII") stretching across the 2.9s sustain!
 * - Replaced JJ beat punch with silky 3D camera orbit & subtle parallax sparkles.
 */
export const BurstScene: React.FC<SceneProps> = ({ line }) => {
  const cam = useCamera3D({
    rotY: [-12, 11],
    rotX: [7, -5],
    rotZ: [-2.0, 2.0],
    translateZ: [-28, 58],
    scale: [1.0, 1.06],
  });
  const { fps } = cam;
  const w = line.words;
  const fTak = localOnset(w[0].start, line.start, fps);
  const fPeduli = localOnset(w[1].start, line.start, fps);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: cam.bgParallaxTransform }}>
        <PopGridBackground theme={line.bgTheme} showGrid={false} />
        <SpeedLines color={COLORS.purple} opacity={0.2} inner={0.32} />
      </AbsoluteFill>
      <Flash at={fPeduli} peak={0.2} />

      <AbsoluteFill
        style={{
          transform: cam.stageTransform,
          transformStyle: "preserve-3d",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Rounded Cute Pout Photo (foto5) gliding in 3D space */}
        {line.photo && (
          <div style={{ position: "absolute", top: 300 }}>
            <PhotoStickerCard
              photo={line.photo}
              width={560}
              height={590}
              borderColor={COLORS.white}
              rot={-3}
              rotY={cam.rotY * 0.45}
              rotX={cam.rotX * 0.35}
              enterFrame={0}
              kenBurnsTo={1.1}
            />
          </div>
        )}

        {/* Sustained Elongated Vocal Typography: "TAK" + streaming "PEDUUUULIII" */}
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
      </AbsoluteFill>

      {/* Soft Foreground 3D Parallax Sparkles */}
      <AbsoluteFill style={{ transform: cam.fgParallaxTransform, pointerEvents: "none" }}>
        <SparkleCluster
          points={[
            { x: 165, y: 340, size: 64, color: COLORS.white },
            { x: 910, y: 820, size: 60, color: COLORS.pink },
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
