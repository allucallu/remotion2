import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, PLAYER_LAYOUT } from "../config";

export interface PlayerFrameProps {
  /** Scene content displayed inside the rounded top screen area */
  children?: React.ReactNode;
  /** Music player controls stack rendered below the content screen */
  controls?: React.ReactNode;
  /** Clip content inside the screen boundary; false lets seated legs overhang like referensi.png */
  clipScreen?: boolean;
}

export const PlayerFrame: React.FC<PlayerFrameProps> = ({
  children,
  controls,
  clipScreen = false,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvasBg,
        padding: `${PLAYER_LAYOUT.outerMarginY}px ${PLAYER_LAYOUT.outerMarginX}px`,
        boxSizing: "border-box",
      }}
    >
      {/* White rounded phone/iPod frame */}
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: COLORS.frameBg,
          borderRadius: PLAYER_LAYOUT.outerRadius,
          padding: `${PLAYER_LAYOUT.chassisInsetY}px ${PLAYER_LAYOUT.chassisInsetX}px`,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Crisp thin-line inner player chassis (no boil effect) */}
        <div
          style={{
            width: "100%",
            height: "100%",
            border: `${PLAYER_LAYOUT.strokeWidth}px solid ${COLORS.ink}`,
            borderRadius: PLAYER_LAYOUT.chassisRadius,
            paddingTop: PLAYER_LAYOUT.contentPaddingTop,
            paddingLeft: PLAYER_LAYOUT.contentPaddingX,
            paddingRight: PLAYER_LAYOUT.contentPaddingX,
            paddingBottom: 64,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Upper content screen box */}
          <div
            style={{
              width: "100%",
              height: PLAYER_LAYOUT.screenHeight,
              border: `${PLAYER_LAYOUT.strokeWidth}px solid ${COLORS.ink}`,
              borderRadius: PLAYER_LAYOUT.screenRadius,
              backgroundColor: COLORS.frameBg,
              position: "relative",
              overflow: clipScreen ? "hidden" : "visible",
              boxSizing: "border-box",
              flexShrink: 0,
            }}
          >
            {children}
          </div>

          {/* Lower player UI area */}
          <div
            style={{
              marginTop: PLAYER_LAYOUT.screenToProgressGap,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              flex: 1,
            }}
          >
            {controls}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
