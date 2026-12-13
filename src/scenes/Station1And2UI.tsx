import React from "react";
import { interpolate } from "remotion";
import {
  EASINGS,
  PALETTE,
  PHOTOS,
  STATION_BY_ID,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import {
  ChatBubble3D,
  ChatPhotoCard3D,
  FrostedSearchUI3D,
  StationAnchor3D,
} from "../components/SocialUIPrimitives";

interface StationProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STASIUN 1 (00:00 - 05:70) & STASIUN 2 (05:70 - 18:50):
 * - Stasiun 1: 3D Tilted Frosted Search Bar UI typing "Yang ditunggu" + springing dropdowns "kini telah / DATANG!"
 * - Stasiun 2: Real 3D Vertical Scrolling Chat Thread (Y = 0 -> 820 -> 1640) where WorldCamera glides down
 *   and orbits rotY (-18 -> +18 -> -16 -> 0 deg), chasing incoming/outgoing bubbles & 1:1 Photo Chat Cards!
 * - Ends with Z-Axis Zoom-Through (scale 0.90 -> 3.25x) diving through foto5 into Station 3 Social Feed!
 */
export const Station1And2UI: React.FC<StationProps> = ({ frame, cam }) => {
  // Luminous Frosted Lavender-Sky Portal expanding out of foto5 during Zoom-Through (f1092..f1109)
  const portalP = interpolate(frame, [1092, 1109], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  return (
    <>
      {/* STASIUN 1 (0, 0): 3D Soft Search Bar UI (00:00 - 05:70) */}
      {frame <= 360 && (
        <StationAnchor3D station={STATION_BY_ID.ui_search} cam={cam}>
          <FrostedSearchUI3D frame={frame} avatarSlot={PHOTOS.foto6} />
        </StationAnchor3D>
      )}

      {/* STASIUN 2A (1480, 0): 3D Chat Cluster 1 — "Yang menunggu / lagi senyum-senyum" + foto6 1:1 */}
      {frame >= 328 && frame <= 660 && (
        <StationAnchor3D station={STATION_BY_ID.ui_chat_1} cam={cam}>
          <div
            style={{
              width: 680,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Fixed Top Bubble Slot */}
            <div
              style={{
                width: "100%",
                height: 112,
                marginBottom: 18,
                display: "flex",
                alignItems: "flex-end",
              }}
            >
              <ChatBubble3D
                side="incoming"
                tone="white"
                frame={frame}
                startFrame={370}
                avatarSlot={PHOTOS.foto6}
                words={[
                  { text: "Yang", startFrame: 372, endFrame: 384, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 46 },
                  { text: "menunggu", startFrame: 384, endFrame: 456, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 48 },
                ]}
              />
            </div>

            {/* Fixed Center 1:1 Photo Chat Card Slot (0px vertical shift!) */}
            <div
              style={{
                height: 410,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChatPhotoCard3D
                slot={PHOTOS.foto6}
                frame={frame}
                startFrame={348}
                photoSize={370}
                align="left"
                reactionColor={PALETTE.roseDeep}
              />
            </div>

            {/* Fixed Bottom Outgoing Bubble Slot */}
            <div
              style={{
                width: "100%",
                height: 118,
                marginTop: 18,
                display: "flex",
                alignItems: "flex-start",
              }}
            >
              <ChatBubble3D
                side="outgoing"
                tone="periwinkle"
                frame={frame}
                startFrame={454}
                words={[
                  { text: "lagi", startFrame: 456, endFrame: 482, role: "serif", accentColor: PALETTE.slateNavy, fontSize: 44 },
                  { text: "senyum-senyum", startFrame: 482, endFrame: 570, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 44 },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* STASIUN 2B (1480, 820): 3D Chat Cluster 2 — "Sebenarnya hati / tak sabar berjumpa" + foto7 1:1 */}
      {frame >= 540 && frame <= 930 && (
        <StationAnchor3D station={STATION_BY_ID.ui_chat_2} cam={cam}>
          <div
            style={{
              width: 680,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Fixed Top Incoming Bubble Slot */}
            <div
              style={{
                width: "100%",
                height: 112,
                marginBottom: 18,
                display: "flex",
                alignItems: "flex-end",
              }}
            >
              <ChatBubble3D
                side="incoming"
                tone="white"
                frame={frame}
                startFrame={577}
                avatarSlot={PHOTOS.foto7}
                words={[
                  { text: "Sebenarnya", startFrame: 579, endFrame: 674, role: "ui", accentColor: PALETTE.periwinkleDeep, fontSize: 44 },
                  { text: "hati", startFrame: 674, endFrame: 736, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 48 },
                ]}
              />
            </div>

            {/* Fixed Center 1:1 Photo Chat Card Slot */}
            <div
              style={{
                height: 410,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChatPhotoCard3D
                slot={PHOTOS.foto7}
                frame={frame}
                startFrame={584}
                photoSize={370}
                align="right"
                reactionColor={PALETTE.periwinkleDeep}
              />
            </div>

            {/* Fixed Bottom Outgoing Peach-Pink Bubble Slot */}
            <div
              style={{
                width: "100%",
                height: 118,
                marginTop: 18,
                display: "flex",
                alignItems: "flex-start",
              }}
            >
              <ChatBubble3D
                side="outgoing"
                tone="peach"
                frame={frame}
                startFrame={734}
                words={[
                  { text: "tak", startFrame: 736, endFrame: 749, role: "ui", fontSize: 42 },
                  { text: "sabar", startFrame: 749, endFrame: 774, role: "ui", accentColor: PALETTE.roseDeep, fontSize: 44 },
                  { text: "berjumpa", startFrame: 774, endFrame: 852, role: "display", accentColor: PALETTE.roseDeep, fontSize: 48 },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* STASIUN 2C (1480, 1640): 3D Chat Cluster 3 — "Namun ada sesuatu / yang buat tertunda" + foto5 -> ZOOM-THROUGH 3.25x! */}
      {frame >= 820 && frame <= 1114 && (
        <StationAnchor3D station={STATION_BY_ID.ui_chat_3} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 680,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Fixed Top Incoming Bubble Slot */}
            <div
              style={{
                width: "100%",
                height: 112,
                marginBottom: 18,
                display: "flex",
                alignItems: "flex-end",
              }}
            >
              <ChatBubble3D
                side="incoming"
                tone="white"
                frame={frame}
                startFrame={853}
                avatarSlot={PHOTOS.foto5}
                words={[
                  { text: "Namun", startFrame: 855, endFrame: 910, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 44 },
                  { text: "ada", startFrame: 910, endFrame: 929, role: "ui", fontSize: 42 },
                  { text: "sesuatu", startFrame: 929, endFrame: 1002, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 46 },
                ]}
              />
            </div>

            {/* Fixed Center 1:1 Photo Chat Card Slot (Zoom-Through Portal Target!) */}
            <div
              style={{
                height: 410,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChatPhotoCard3D
                slot={PHOTOS.foto5}
                frame={frame}
                startFrame={862}
                photoSize={370}
                align="center"
                reactionColor={PALETTE.roseDeep}
              />
            </div>

            {/* Fixed Bottom Outgoing Bubble Slot */}
            <div
              style={{
                width: "100%",
                height: 118,
                marginTop: 18,
                display: "flex",
                alignItems: "flex-start",
              }}
            >
              <ChatBubble3D
                side="outgoing"
                tone="periwinkle"
                frame={frame}
                startFrame={1000}
                words={[
                  { text: "yang", startFrame: 1002, endFrame: 1023, role: "serif", fontSize: 44 },
                  { text: "buat", startFrame: 1023, endFrame: 1041, role: "ui", fontSize: 42 },
                  { text: "tertunda", startFrame: 1041, endFrame: 1112, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 48 },
                ]}
              />
            </div>

            {/* Frosted Pastel Glass Portal blooming out of foto5 during Z-Zoom-Through (f1092..f1109) */}
            {portalP > 0.002 && frame < 1112 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 240,
                  height: 240,
                  marginLeft: -120,
                  marginTop: -120,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${PALETTE.cloudLavender} 0%, ${PALETTE.softPeriwinkle} 78%)`,
                  border: `10px solid ${PALETTE.pureWhite}`,
                  boxShadow: "0 0 65px rgba(184, 206, 255, 0.85)",
                  transform: `scale(${interpolate(portalP, [0, 1], [0.06, 3.2]).toFixed(3)})`,
                  pointerEvents: "none",
                }}
              />
            )}
          </div>
        </StationAnchor3D>
      )}
    </>
  );
};
