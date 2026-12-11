export interface CamWaypoint {
  frame: number;
  x: number;
  y: number;
  scale: number;
  rotZ: number;
  rotX?: number;
  rotY?: number;
  /** "whip" for aggressive inter-station travel (800-1500px), "drift" for continuous reading motion */
  mode?: "whip" | "drift";
}

export interface WorldStation {
  id: string;
  x: number;
  y: number;
  enterFrame: number;
  exitFrame: number;
  /** World-space rotation of the station poster itself */
  angleDeg: number;
  /** Editorial metadata stamped in World Space next to the station (flies off-screen with camera) */
  tag?: string;
}

/**
 * 22 World-Space Stations spread across a ~5800 x 8600 px continuous zine poster canvas.
 * Zero stations overlap at (0,0); consecutive stations sit 1050px-1550px apart.
 */
export const WORLD_STATIONS: WorldStation[] = [
  { id: "w0_opener",      x: 0,    y: 0,     enterFrame: 0,    exitFrame: 86,   angleDeg: -4,  tag: "SIDE A // 01" },
  { id: "w1_pulse",       x: 1180, y: -340,  enterFrame: 86,   exitFrame: 169,  angleDeg: 9,   tag: "86 BPM" },
  { id: "w2_now_zoom",    x: 1180, y: -1460, enterFrame: 169,  exitFrame: 204,  angleDeg: -10, tag: "DROP >>>" },
  { id: "w3_c1_wanna",    x: 2520, y: -1460, enterFrame: 203,  exitFrame: 271,  angleDeg: 5,   tag: "01 // DROP" },
  { id: "w4_c1_ever",     x: 3860, y: -740,  enterFrame: 271,  exitFrame: 374,  angleDeg: -7,  tag: "EVER" },
  { id: "w5_c1_yeahs",    x: 3480, y: 580,   enterFrame: 374,  exitFrame: 444,  angleDeg: 11,  tag: "YEAH ×2" },
  { id: "w6_c1_somebody", x: 4920, y: 680,   enterFrame: 444,  exitFrame: 510,  angleDeg: -5,  tag: "KEY // 01" },
  { id: "w7_c1_you",      x: 4920, y: 1780,  enterFrame: 510,  exitFrame: 540,  angleDeg: 8,   tag: "TO YOU" },
  { id: "w8_c2_marquee",  x: 3420, y: 2180,  enterFrame: 540,  exitFrame: 637,  angleDeg: -8,  tag: "REPRISE" },
  { id: "w9_c2_ever",     x: 2080, y: 1640,  enterFrame: 637,  exitFrame: 710,  angleDeg: 7,   tag: "3D TILT" },
  { id: "w10_c2_yeahs",   x: 1820, y: 2960,  enterFrame: 710,  exitFrame: 776,  angleDeg: -11, tag: "HIT // 02" },
  { id: "w11_c2_payoff",  x: 440,  y: 3180,  enterFrame: 776,  exitFrame: 898,  angleDeg: 4,   tag: "ZOOM THRU" },
  { id: "w12_b_every",    x: -920, y: 3920,  enterFrame: 898,  exitFrame: 977,  angleDeg: -7,  tag: "INVERT" },
  { id: "w13_b_billion",  x: -920, y: 5140,  enterFrame: 977,  exitFrame: 1050, angleDeg: 6,   tag: "CROSS OUT" },
  { id: "w14_b_look",     x: 520,  y: 5420,  enterFrame: 1050, exitFrame: 1128, angleDeg: -8,  tag: "FAST CUT" },
  { id: "w15_b_dontcare", x: 1960, y: 4900,  enterFrame: 1128, exitFrame: 1199, angleDeg: 8,   tag: "SLAM 0.94" },
  { id: "w16_f_cause",    x: 3380, y: 4680,  enterFrame: 1199, exitFrame: 1308, angleDeg: -6,  tag: "ANTHEM" },
  { id: "w17_f_ever",     x: 4720, y: 3960,  enterFrame: 1308, exitFrame: 1378, angleDeg: 9,   tag: "RISER" },
  { id: "w18_f_yeahs",    x: 4720, y: 5280,  enterFrame: 1378, exitFrame: 1447, angleDeg: -10, tag: "PRE-PEAK" },
  { id: "w19_f_somebody", x: 3300, y: 6300,  enterFrame: 1447, exitFrame: 1510, angleDeg: -4,  tag: "MAX 1.00" },
  { id: "w20_f_you",      x: 1860, y: 6620,  enterFrame: 1510, exitFrame: 1556, angleDeg: 6,   tag: "CLIMAX" },
  { id: "w21_outro",      x: 520,  y: 7240,  enterFrame: 1556, exitFrame: 1835, angleDeg: -4,  tag: "FIN // ZINE" },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 45-Waypoint Continuous WorldCamera Choreography.
 * - Every transition between stations travels 1060px-1550px in 8-12 frames with Easing.bezier(0.85, 0, 0.15, 1)
 *   OR punches scale 1.0 -> 3.4x/3.6x for true Z-axis zoom-throughs.
 * - Every hold segment drifts 40px-100px + 6%-14% scale + 3-12 deg rotation (zero dead frames!).
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // W0: Opener "YEAH / YOU" (f0..f76) -> Whip-Pan Right +1180px into W1 (f76..f86)
  { frame: 0,    x: -45,  y: 35,    scale: 0.90, rotZ: -7,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 76,   x: 35,   y: -20,   scale: 1.08, rotZ: -1,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W1: Pulse "LISTEN / READY?" (f86..f159) -> Whip-Pan Up -1120px into W2 (f159..f169)
  { frame: 86,   x: 1145, y: -315,  scale: 1.02, rotZ: 13,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 159,  x: 1215, y: -375,  scale: 1.18, rotZ: 6,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W2: Pre-drop "NOW!" (f169..f188) -> Z-Axis Zoom-Through scale 3.45x (f188..f202) -> Snap into W3 (f203)
  { frame: 169,  x: 1180, y: -1460, scale: 1.04, rotZ: -14, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 187,  x: 1180, y: -1460, scale: 0.90, rotZ: -18, rotX: 0,  rotY: 0,   mode: "whip" }, // anticipation pull-back
  { frame: 202,  x: 1180, y: -1460, scale: 3.45, rotZ: -2,  rotX: 0,  rotY: 0,   mode: "whip" }, // zoom-through NOW!

  // W3: DROP 1 "ALL I / WANNA BE" (f203..f261) -> Diagonal Whip-Pan (+1340, +720) into W4 (f261..f271)
  { frame: 203,  x: 2520, y: -1460, scale: 1.38, rotZ: 14,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 215,  x: 2500, y: -1450, scale: 1.04, rotZ: 5,   rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 261,  x: 2560, y: -1480, scale: 1.14, rotZ: 1,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W4: "EVER" Ribbon Piercing (f271..f364) -> Vertical Whip-Pan Down +1320px into W5 (f364..f374)
  { frame: 271,  x: 3830, y: -760,  scale: 0.98, rotZ: -13, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 364,  x: 3905, y: -710,  scale: 1.16, rotZ: -4,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W5: "YEAH! / YEAH!" with +16 -> -12 deg snap swing at f408 -> Whip-Pan Right +1440px into W6 (f434..f444)
  { frame: 374,  x: 3440, y: 540,   scale: 1.06, rotZ: 16,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 405,  x: 3465, y: 565,   scale: 1.14, rotZ: 12,  rotX: 0,  rotY: 0,   mode: "whip" },
  { frame: 413,  x: 3530, y: 615,   scale: 1.18, rotZ: -12, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 434,  x: 3555, y: 635,   scale: 1.24, rotZ: -8,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W6: Obsidian Flip "SOMEBODY" (f444..f500) -> Vertical Whip-Pan Down +1100px into W7 (f500..f510)
  { frame: 444,  x: 4885, y: 660,   scale: 0.94, rotZ: -11, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 500,  x: 4950, y: 705,   scale: 1.14, rotZ: -2,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W7: "to YOU" (f510..f530) -> Long Horizontal Whip-Pan Left -1500px into W8 (f530..f542)
  { frame: 510,  x: 4910, y: 1765,  scale: 1.16, rotZ: 12,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 530,  x: 4940, y: 1805,  scale: 1.26, rotZ: 5,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W8: Chorus 2 Marquee Storm with 3D Orbit-Tilt (f542..f627) -> Diagonal Whip-Pan (-1340, -540) into W9
  { frame: 542,  x: 3440, y: 2180,  scale: 0.96, rotZ: -14, rotX: 6,  rotY: -14, mode: "drift" },
  { frame: 627,  x: 3385, y: 2165,  scale: 1.10, rotZ: -4,  rotX: -4, rotY: 12,  mode: "whip" },

  // W9: Chorus 2 "EVER" 3D Card (f637..f700) -> Whip-Pan Down +1320px into W10 (f700..f710)
  { frame: 637,  x: 2050, y: 1625,  scale: 1.02, rotZ: 13,  rotX: 10, rotY: -12, mode: "drift" },
  { frame: 700,  x: 2115, y: 1665,  scale: 1.18, rotZ: 3,   rotX: -4, rotY: 10,  mode: "whip" },

  // W10: Vermilion Flip "YEAH / YEAH" + 28 deg snap swing (f710..f766) -> Whip-Pan Left -1380px into W11
  { frame: 710,  x: 1790, y: 2940,  scale: 1.04, rotZ: -15, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 742,  x: 1815, y: 2960,  scale: 1.12, rotZ: -11, rotX: 0,  rotY: 0,   mode: "whip" },
  { frame: 750,  x: 1850, y: 2995,  scale: 1.18, rotZ: 15,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 766,  x: 1870, y: 3010,  scale: 1.24, rotZ: 11,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W11: "SOMEBODY" + 3D Floor Echo (f776..f878) -> Z-Axis Zoom-Through 3.60x (f878..f897)
  { frame: 776,  x: 465,  y: 3165,  scale: 0.96, rotZ: 11,  rotX: 6,  rotY: -8,  mode: "drift" },
  { frame: 876,  x: 425,  y: 3195,  scale: 1.14, rotZ: 1,   rotX: 2,  rotY: 4,   mode: "whip" },
  { frame: 897,  x: 440,  y: 3180,  scale: 3.60, rotZ: -6,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W12: Dark Inversion "EVERYBODY'S" (f898..f967) -> Vertical Whip-Pan Down +1220px into W13 (f967..f977)
  { frame: 898,  x: -920, y: 3920,  scale: 1.38, rotZ: -16, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 912,  x: -935, y: 3915,  scale: 1.02, rotZ: -9,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 967,  x: -895, y: 3945,  scale: 1.14, rotZ: -2,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W13: "BILLIONAIRE" X-Slash (f977..f1040) -> Whip-Pan Right +1440px into W14 (f1040..f1050)
  { frame: 977,  x: -945, y: 5120,  scale: 0.96, rotZ: 13,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1040, x: -885, y: 5165,  scale: 1.18, rotZ: 2,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W14: Fast Cut "LOOK AT YOU" (f1050..f1120) -> Diagonal Whip-Pan (+1440, -520) into W15 (f1120..f1131)
  { frame: 1050, x: 485,  y: 5400,  scale: 1.00, rotZ: -14, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1120, x: 565,  y: 5445,  scale: 1.22, rotZ: 6,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W15: Vermilion Slam "I JUST DON'T CARE." (f1131..f1189) -> Whip-Pan Right +1420px into W16 (f1189..f1199)
  { frame: 1131, x: 1960, y: 4900,  scale: 1.32, rotZ: 15,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1146, x: 1950, y: 4895,  scale: 1.04, rotZ: 6,   rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1189, x: 1995, y: 4920,  scale: 1.14, rotZ: -2,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W16: Final Anthem "'Cause ALL I / WANNA BE" (f1199..f1298) -> Diagonal Whip-Pan (+1340, -720) into W17
  { frame: 1199, x: 3345, y: 4675,  scale: 0.98, rotZ: -14, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1298, x: 3425, y: 4695,  scale: 1.16, rotZ: -3,  rotX: 0,  rotY: 0,   mode: "whip" },

  // W17: "EVER" + Ribbon Piercing (f1308..f1368) -> Vertical Whip-Pan Down +1320px into W18 (f1368..f1378)
  { frame: 1308, x: 4685, y: 3945,  scale: 1.02, rotZ: 15,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1368, x: 4755, y: 3990,  scale: 1.20, rotZ: 4,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W18: Obsidian Riser "YEAH! / YEAH!" + Anticipation pullback -> Explosion Whip-Pan (-1420, +1020) into W19!
  { frame: 1378, x: 4700, y: 5260,  scale: 1.06, rotZ: -15, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1416, x: 4740, y: 5295,  scale: 1.18, rotZ: 14,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1451, x: 4720, y: 5280,  scale: 0.86, rotZ: 18,  rotX: 0,  rotY: 0,   mode: "whip" }, // anticipation pull-back

  // W19: MAX PEAK VERMILION CLIMAX "SOMEBODY" (f1463..f1501) -> Whip-Pan Left -1440px into W20 (f1501..f1510)
  { frame: 1463, x: 3300, y: 6300,  scale: 1.44, rotZ: -17, rotX: 6,  rotY: 0,   mode: "drift" },
  { frame: 1476, x: 3290, y: 6295,  scale: 1.04, rotZ: -6,  rotX: 4,  rotY: 0,   mode: "drift" },
  { frame: 1501, x: 3330, y: 6320,  scale: 1.14, rotZ: -1,  rotX: 2,  rotY: 0,   mode: "whip" },

  // W20: Monumental "to YOU" + 3D Floor Echo (f1510..f1546) -> Diagonal Whip-Pan (-1340, +620) into W21
  { frame: 1510, x: 1860, y: 6620,  scale: 1.24, rotZ: 13,  rotX: 4,  rotY: 0,   mode: "drift" },
  { frame: 1546, x: 1895, y: 6640,  scale: 1.10, rotZ: 4,   rotX: 0,  rotY: 0,   mode: "whip" },

  // W21: Outro "YEAH YOU!" + wide continuous editorial pull-out to f1835 (zero dead frames)
  { frame: 1556, x: 560,  y: 7220,  scale: 1.12, rotZ: -12, rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1652, x: 520,  y: 7240,  scale: 1.02, rotZ: -3,  rotX: 0,  rotY: 0,   mode: "drift" },
  { frame: 1835, x: 430,  y: 7315,  scale: 0.86, rotZ: 4,   rotX: 0,  rotY: 0,   mode: "drift" },
];
