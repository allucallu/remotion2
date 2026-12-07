import React from "react";
import { AbsoluteFill } from "remotion";
import { Boil } from "../components/Boil";
import { COLORS, TIME_FONT_FAMILY, UI_FONT_FAMILY } from "../config";
import { Character } from "./Character";
import type { PoseName } from "./poses";

export interface CharacterSheetProps {
  /** Toggle hand-drawn <Boil> filter on/off while inspecting the model sheet */
  enableBoil?: boolean;
  /** Toggle 8 fps idle loops on poses */
  enableIdle?: boolean;
}

interface PoseTileSpec {
  pose: PoseName;
  label: string;
  sublabel: string;
  idle: boolean;
  scale?: number;
  offsetY?: number;
}

const SHEET_TILES: readonly PoseTileSpec[] = [
  {
    pose: "sitting",
    label: "sitting",
    sublabel: "Duduk memeluk lutut",
    idle: true,
    scale: 0.9,
    offsetY: 14,
  },
  {
    pose: "standing",
    label: "standing",
    sublabel: "Berdiri santai",
    idle: true,
    scale: 0.9,
    offsetY: 14,
  },
  {
    pose: "waving",
    label: "waving",
    sublabel: "Melambai",
    idle: true,
    scale: 0.9,
    offsetY: 14,
  },
  {
    pose: "walkingA",
    label: "walking (Frame 1)",
    sublabel: "Siklus jalan — langkah 1",
    idle: false,
    scale: 0.88,
    offsetY: 12,
  },
  {
    pose: "walkingB",
    label: "walking (Frame 2)",
    sublabel: "Siklus jalan — langkah 2",
    idle: false,
    scale: 0.88,
    offsetY: 12,
  },
  {
    pose: "walking",
    label: "walking (4-Step)",
    sublabel: "Loop 4 langkah • 8 fps",
    idle: true,
    scale: 0.88,
    offsetY: 12,
  },
  {
    pose: "listening",
    label: "listening",
    sublabel: "Tangan ke kepala",
    idle: true,
    scale: 0.9,
    offsetY: 14,
  },
  {
    pose: "lying",
    label: "lying",
    sublabel: "Berbaring santai",
    idle: true,
    scale: 0.86,
    offsetY: -8,
  },
  {
    pose: "jumping",
    label: "jumping",
    sublabel: "Lompat / senang",
    idle: true,
    scale: 0.86,
    offsetY: 26,
  },
];

export const CharacterSheet: React.FC<CharacterSheetProps> = ({
  enableBoil = true,
  enableIdle = true,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.frameBg,
        padding: "44px 40px 40px 40px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        fontFamily: UI_FONT_FAMILY,
      }}
    >
      {/* Crisp header (not affected by Boil) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          paddingBottom: 20,
          marginBottom: 24,
          borderBottom: `3px solid ${COLORS.ink}`,
        }}
      >
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: COLORS.ink,
          }}
        >
          CHARACTER SHEET
        </div>
        <div
          style={{
            fontFamily: TIME_FONT_FAMILY,
            fontSize: 22,
            color: COLORS.inkMuted,
          }}
        >
          8 FPS STEPPED • MONOCHROME DOODLE • HALO #999
        </div>
      </div>

      {/* 3x3 pose showcase grid */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(3, 1fr)",
          gap: 22,
        }}
      >
        {SHEET_TILES.map((tile) => (
          <div
            key={tile.label}
            style={{
              border: `2.5px solid ${COLORS.ink}`,
              borderRadius: 24,
              backgroundColor: COLORS.frameBg,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 12px 20px 12px",
              boxSizing: "border-box",
              overflow: "hidden",
              position: "relative",
            }}
          >
            {/* Subtle ground/baseline guide line */}
            <div
              style={{
                position: "absolute",
                left: 28,
                right: 28,
                bottom: 108,
                height: 2,
                backgroundColor: "#E5E5E5",
              }}
            />

            {/* Character wrapped in <Boil> */}
            <div
              style={{
                flex: 1,
                width: "100%",
                transform: `translateY(${tile.offsetY ?? 0}px)`,
              }}
            >
              <Boil enabled={enableBoil}>
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Character
                    pose={tile.pose}
                    enableIdle={enableIdle && tile.idle}
                    scale={tile.scale ?? 0.88}
                  />
                </div>
              </Boil>
            </div>

            {/* Clean non-boiled pose label */}
            <div
              style={{
                textAlign: "center",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  fontFamily: TIME_FONT_FAMILY,
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.ink,
                  lineHeight: 1.2,
                }}
              >
                {tile.label}
              </div>
              <div
                style={{
                  fontSize: 18,
                  color: COLORS.inkMuted,
                  marginTop: 4,
                  lineHeight: 1.2,
                }}
              >
                {tile.sublabel}
              </div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
