#!/usr/bin/env node
/**
 * Zero-dependency Node.js (v18+) frame QA auditor for Remotion mograph videos and stills.
 * Requires only `ffmpeg` and `ffprobe` in PATH.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = { video: null, stillsDir: null, beatmap: null, outDir: 'qa_output', ignoreLetterbox: false };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--video') { args.video = argv[++i]; }
    else if (k === '--stills-dir') { args.stillsDir = argv[++i]; }
    else if (k === '--beatmap') { args.beatmap = argv[++i]; }
    else if (k === '--out-dir') { args.outDir = argv[++i]; }
    else if (k === '--ignore-letterbox') { args.ignoreLetterbox = true; }
  }
  if ((!args.video && !args.stillsDir) || (args.video && args.stillsDir)) {
    console.error('Usage: node audit_frames.mjs (--video <file.mp4> | --stills-dir <dir>) [--beatmap beatmap.json] [--out-dir qa_output] [--ignore-letterbox]');
    process.exit(1);
  }
  return args;
}

function probeMedia(filePath) {
  const res = spawnSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,r_frame_rate,nb_frames,duration',
    '-of', 'json', filePath,
  ], { encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`ffprobe failed: ${res.stderr}`);
  const stream = (JSON.parse(res.stdout).streams || [])[0];
  if (!stream) throw new Error(`No video stream found in ${filePath}`);
  let fps = 30;
  if (stream.r_frame_rate && stream.r_frame_rate.includes('/')) {
    const [num, den] = stream.r_frame_rate.split('/').map(Number);
    if (den > 0) fps = num / den;
  }
  const width = Number(stream.width);
  const height = Number(stream.height);
  const nbFrames = Number(stream.nb_frames) || Math.round((Number(stream.duration) || 0) * fps);
  return { width, height, fps, nbFrames };
}

function checkEdgeVoidGray(buf, offset, w, h, ignoreLetterbox) {
  const totalPixels = w * h;
  let sum = 0;
  for (let i = 0; i < totalPixels; i++) sum += buf[offset + i];
  if (sum / totalPixels < 22) return []; // Skip intentionally dark / fade-to-black frames

  const stripX = Math.max(3, Math.round(w * 0.02));
  const stripY = Math.max(3, Math.round(h * 0.02));
  const flagged = [];

  // Left & Right strips
  let leftDark = 0;
  let rightDark = 0;
  const sideTotal = h * stripX;
  for (let y = 0; y < h; y++) {
    const row = offset + y * w;
    for (let x = 0; x < stripX; x++) {
      if (buf[row + x] < 8) leftDark++;
      if (buf[row + (w - 1 - x)] < 8) rightDark++;
    }
  }
  if (leftDark / sideTotal > 0.85) flagged.push('left');
  if (rightDark / sideTotal > 0.85) flagged.push('right');

  if (!ignoreLetterbox) {
    let topDark = 0;
    let botDark = 0;
    const tbTotal = w * stripY;
    for (let y = 0; y < stripY; y++) {
      const topRow = offset + y * w;
      const botRow = offset + (h - 1 - y) * w;
      for (let x = 0; x < w; x++) {
        if (buf[topRow + x] < 8) topDark++;
        if (buf[botRow + x] < 8) botDark++;
      }
    }
    if (topDark / tbTotal > 0.85) flagged.push('top');
    if (botDark / tbTotal > 0.85) flagged.push('bottom');
  }
  return flagged;
}

function safeZoneBoxFilter(width, height) {
  if (height > width) {
    // 9:16 TikTok / Reels safe zone (10% top, 18% bottom, 6% left, 12% right)
    return 'drawbox=x=iw*0.06:y=ih*0.10:w=iw*0.82:h=ih*0.72:color=red@0.9:t=3';
  }
  // 1:1 or 16:9 standard 8% margin
  return 'drawbox=x=iw*0.08:y=ih*0.08:w=iw*0.84:h=ih*0.84:color=red@0.9:t=3';
}

function auditVideo(videoPath, beatmapPath, outDir, ignoreLetterbox) {
  const { width, height, fps } = probeMedia(videoPath);
  const sw = 160;
  const sh = 160;
  const frameBytes = sw * sh;

  const res = spawnSync('ffmpeg', [
    '-v', 'error', '-i', videoPath,
    '-vf', `scale=${sw}:${sh},format=gray`,
    '-f', 'rawvideo', 'pipe:1',
  ], { maxBuffer: 512 * 1024 * 1024 });

  if (res.status !== 0 || !res.stdout) {
    throw new Error(`ffmpeg decode failed: ${res.stderr ? res.stderr.toString('utf8') : 'unknown'}`);
  }

  const raw = res.stdout;
  const totalFrames = Math.floor(raw.length / frameBytes);
  const edgeVoidHits = [];
  const deadSegments = [];
  let deadRunStart = null;

  for (let idx = 0; idx < totalFrames; idx++) {
    const off = idx * frameBytes;
    const voids = checkEdgeVoidGray(raw, off, sw, sh, ignoreLetterbox);
    if (voids.length > 0) {
      edgeVoidHits.push({ frame: idx, sec: Number((idx / fps).toFixed(3)), edges: voids });
    }
    if (idx > 0) {
      const prevOff = (idx - 1) * frameBytes;
      let diffSum = 0;
      for (let p = 0; p < frameBytes; p++) diffSum += Math.abs(raw[off + p] - raw[prevOff + p]);
      const delta = diffSum / frameBytes;
      if (delta < 0.35) {
        if (deadRunStart === null) deadRunStart = idx - 1;
      } else if (deadRunStart !== null) {
        const dur = (idx - deadRunStart) / fps;
        if (dur > 0.35) {
          deadSegments.push({ startFrame: deadRunStart, endFrame: idx, durationSec: Number(dur.toFixed(3)) });
        }
        deadRunStart = null;
      }
    }
  }
  if (deadRunStart !== null) {
    const dur = (totalFrames - deadRunStart) / fps;
    if (dur > 0.35) {
      deadSegments.push({ startFrame: deadRunStart, endFrame: totalFrames, durationSec: Number(dur.toFixed(3)) });
    }
  }

  // Pick up to 12 sample frames for the annotated safe-zone contact sheet
  const sampleSet = new Set();
  if (beatmapPath && fs.existsSync(beatmapPath)) {
    const bm = JSON.parse(fs.readFileSync(beatmapPath, 'utf8'));
    for (const d of (bm.drops || []).slice(0, 4)) sampleSet.add(Math.min(totalFrames - 1, Number(d.frame)));
    const beats = bm.beats || [];
    const step = Math.max(1, Math.floor(beats.length / 8));
    for (let i = 0; i < beats.length; i += step) sampleSet.add(Math.min(totalFrames - 1, Number(beats[i].frame)));
  }
  while (sampleSet.size < Math.min(12, totalFrames)) {
    const idx = Math.floor((sampleSet.size / 12) * Math.max(1, totalFrames - 1));
    sampleSet.add(idx);
  }
  const sampleList = Array.from(sampleSet).sort((a, b) => a - b).slice(0, 12);

  fs.mkdirSync(outDir, { recursive: true });
  const sheetPath = path.join(outDir, 'qa_contact_sheet.png');
  const selectExpr = sampleList.map((f) => `eq(n\\,${f})`).join('+');
  const cols = 4;
  const rows = Math.ceil(sampleList.length / cols);
  const vf = [
    `select='${selectExpr}'`,
    safeZoneBoxFilter(width, height),
    'scale=270:-2',
    `tile=${cols}x${rows}:padding=6:color=0x161616`,
  ].join(',');

  const sheetRes = spawnSync('ffmpeg', [
    '-v', 'error', '-y', '-i', videoPath,
    '-vf', vf, '-vsync', 'vfr', '-frames:v', '1', sheetPath,
  ], { encoding: 'utf8' });
  if (sheetRes.status !== 0) {
    throw new Error(`Contact sheet generation failed: ${sheetRes.stderr}`);
  }

  const report = {
    mode: 'video',
    source: path.basename(videoPath),
    resolution: `${width}x${height}`,
    fps: Number(fps.toFixed(2)),
    totalFrames,
    edgeVoidCount: edgeVoidHits.length,
    edgeVoidSamples: edgeVoidHits.slice(0, 20),
    deadSegments,
    contactSheet: path.resolve(sheetPath),
    passed: edgeVoidHits.length === 0 && deadSegments.length === 0,
  };
  const reportPath = path.join(outDir, 'qa_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(`QA complete: passed=${report.passed}, edgeVoids=${edgeVoidHits.length}, deadSegments=${deadSegments.length}`);
  console.log(`Report: ${path.resolve(reportPath)}`);
  console.log(`Sheet:  ${path.resolve(sheetPath)}`);
}

function auditStills(stillsDir, outDir, ignoreLetterbox) {
  const files = fs.readdirSync(stillsDir)
    .filter((f) => /\.(png|jpe?g)$/i.test(f))
    .sort()
    .map((f) => path.join(stillsDir, f));
  if (files.length === 0) throw new Error(`No PNG/JPG files found in ${stillsDir}`);

  const sw = 160;
  const sh = 160;
  const edgeVoidHits = [];
  let firstDims = { width: 1080, height: 1920 };

  for (let i = 0; i < files.length; i++) {
    const p = files[i];
    if (i === 0) firstDims = probeMedia(p);
    const res = spawnSync('ffmpeg', [
      '-v', 'error', '-i', p, '-vf', `scale=${sw}:${sh},format=gray`, '-f', 'rawvideo', 'pipe:1',
    ], { maxBuffer: 16 * 1024 * 1024 });
    if (res.status !== 0 || !res.stdout || res.stdout.length < sw * sh) continue;
    const voids = checkEdgeVoidGray(res.stdout, 0, sw, sh, ignoreLetterbox);
    if (voids.length > 0) edgeVoidHits.push({ file: path.basename(p), edges: voids });
  }

  fs.mkdirSync(outDir, { recursive: true });
  const sheetPath = path.join(outDir, 'qa_contact_sheet.png');
  const subset = files.slice(0, 12);
  const cols = 4;
  const rows = Math.ceil(subset.length / cols);

  const inputs = [];
  for (const f of subset) inputs.push('-i', f);
  const box = safeZoneBoxFilter(firstDims.width, firstDims.height);
  const filterParts = subset.map((_, idx) => `[${idx}:v]${box},scale=270:-2[v${idx}]`);
  const concatIn = subset.map((_, idx) => `[v${idx}]`).join('');
  filterParts.push(`${concatIn}concat=n=${subset.length}:v=1:a=0,tile=${cols}x${rows}:padding=6:color=0x161616[out]`);

  const sheetRes = spawnSync('ffmpeg', [
    '-v', 'error', '-y', ...inputs,
    '-filter_complex', filterParts.join(';'),
    '-map', '[out]', '-frames:v', '1', sheetPath,
  ], { encoding: 'utf8' });
  if (sheetRes.status !== 0) {
    throw new Error(`Stills contact sheet failed: ${sheetRes.stderr}`);
  }

  const report = {
    mode: 'stills',
    stillsCount: files.length,
    edgeVoidCount: edgeVoidHits.length,
    edgeVoidSamples: edgeVoidHits,
    contactSheet: path.resolve(sheetPath),
    passed: edgeVoidHits.length === 0,
  };
  const reportPath = path.join(outDir, 'qa_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(`Stills QA complete: count=${files.length}, edgeVoids=${edgeVoidHits.length}`);
  console.log(`Report: ${path.resolve(reportPath)}`);
  console.log(`Sheet:  ${path.resolve(sheetPath)}`);
}

function main() {
  const args = parseArgs(process.argv);
  if (args.video) auditVideo(args.video, args.beatmap, args.outDir, args.ignoreLetterbox);
  else auditStills(args.stillsDir, args.outDir, args.ignoreLetterbox);
}

main();
