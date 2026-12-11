#!/usr/bin/env node
/**
 * Zero-dependency Node.js (v18+) frame QA auditor for Remotion mograph videos and stills.
 * Requires only `ffmpeg` and `ffprobe` in PATH.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function resolveBinary(name) {
  const probe = spawnSync(name, ['-version'], { stdio: 'ignore' });
  if (!probe.error) return name;
  const ext = process.platform === 'win32' ? '.exe' : '';
  const remotionDir = path.resolve(process.cwd(), 'node_modules', '@remotion');
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (!entry.startsWith('compositor-')) continue;
      const candidate = path.join(remotionDir, entry, `${name}${ext}`);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return name;
}

const FFMPEG_BIN = resolveBinary('ffmpeg');
const FFPROBE_BIN = resolveBinary('ffprobe');

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngRgba(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47) {
    throw new Error(`Not a valid PNG: ${filePath}`);
  }
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  const idatChunks = [];
  let pos = 8;
  while (pos + 12 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const dataStart = pos + 8;
    const dataEnd = dataStart + len;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    pos = dataEnd + 4;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format (bitDepth=${bitDepth}, colorType=${colorType}) in ${filePath}`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const unfilt = Buffer.alloc(height * stride);
  let src = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[src++];
    const rowOff = y * stride;
    const prevOff = (y - 1) * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[src++];
      const a = x >= bpp ? unfilt[rowOff + x - bpp] : 0;
      const b = y > 0 ? unfilt[prevOff + x] : 0;
      const c = x >= bpp && y > 0 ? unfilt[prevOff + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paethPredictor(a, b, c)) & 0xff;
      unfilt[rowOff + x] = recon;
    }
  }
  const rgba = Buffer.alloc(width * height * 4);
  if (bpp === 4) {
    unfilt.copy(rgba);
  } else {
    for (let i = 0, j = 0; i < unfilt.length; i += 3, j += 4) {
      rgba[j] = unfilt[i];
      rgba[j + 1] = unfilt[i + 1];
      rgba[j + 2] = unfilt[i + 2];
      rgba[j + 3] = 255;
    }
  }
  return { width, height, rgba };
}

let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([lenBuf, body, crcBuf]);
}

function encodePngRgb(width, height, rgb) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  const stride = width * 3;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function downsampleRgbaToGray(img, sw, sh) {
  const gray = Buffer.alloc(sw * sh);
  const { width, height, rgba } = img;
  for (let y = 0; y < sh; y++) {
    const sy = Math.min(height - 1, Math.floor(((y + 0.5) * height) / sh));
    for (let x = 0; x < sw; x++) {
      const sx = Math.min(width - 1, Math.floor(((x + 0.5) * width) / sw));
      const idx = (sy * width + sx) * 4;
      gray[y * sw + x] = Math.round(0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]);
    }
  }
  return gray;
}

function buildContactSheetNode(decodedImages, sheetPath) {
  const cols = 4;
  const rows = Math.ceil(decodedImages.length / cols);
  const pad = 6;
  const first = decodedImages[0];
  const tileW = 270;
  const tileH = Math.round((first.height / first.width) * tileW) & ~1;
  const outW = cols * tileW + (cols + 1) * pad;
  const outH = rows * tileH + (rows + 1) * pad;
  const rgb = Buffer.alloc(outW * outH * 3);
  // Fill padding background 0x161616
  rgb.fill(0x16);

  const isPortrait = first.height > first.width;
  const bx1 = Math.round(tileW * (isPortrait ? 0.06 : 0.08));
  const by1 = Math.round(tileH * (isPortrait ? 0.10 : 0.08));
  const bx2 = Math.round(tileW * (isPortrait ? 0.88 : 0.92));
  const by2 = Math.round(tileH * (isPortrait ? 0.82 : 0.92));
  const boxT = 2;

  for (let idx = 0; idx < decodedImages.length; idx++) {
    const img = decodedImages[idx];
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = pad + col * (tileW + pad);
    const oy = pad + row * (tileH + pad);

    for (let y = 0; y < tileH; y++) {
      const sy = Math.min(img.height - 1, Math.floor(((y + 0.5) * img.height) / tileH));
      for (let x = 0; x < tileW; x++) {
        const sx = Math.min(img.width - 1, Math.floor(((x + 0.5) * img.width) / tileW));
        const sIdx = (sy * img.width + sx) * 4;
        const dIdx = ((oy + y) * outW + (ox + x)) * 3;
        let r = img.rgba[sIdx];
        let g = img.rgba[sIdx + 1];
        let b = img.rgba[sIdx + 2];

        const onHoriz = (x >= bx1 && x <= bx2) && ((y >= by1 && y < by1 + boxT) || (y <= by2 && y > by2 - boxT));
        const onVert = (y >= by1 && y <= by2) && ((x >= bx1 && x < bx1 + boxT) || (x <= bx2 && x > bx2 - boxT));
        if (onHoriz || onVert) {
          r = Math.round(r * 0.1 + 255 * 0.9);
          g = Math.round(g * 0.1);
          b = Math.round(b * 0.1);
        }
        rgb[dIdx] = r;
        rgb[dIdx + 1] = g;
        rgb[dIdx + 2] = b;
      }
    }
  }
  fs.writeFileSync(sheetPath, encodePngRgb(outW, outH, rgb));
}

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
  const res = spawnSync(FFPROBE_BIN, [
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

  const res = spawnSync(FFMPEG_BIN, [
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

  const sheetRes = spawnSync(FFMPEG_BIN, [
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
  const decodedCache = [];

  for (let i = 0; i < files.length; i++) {
    const p = files[i];
    if (i === 0) firstDims = probeMedia(p);
    const res = spawnSync(FFMPEG_BIN, [
      '-v', 'error', '-i', p, '-vf', `scale=${sw}:${sh},format=gray`, '-f', 'rawvideo', 'pipe:1',
    ], { maxBuffer: 16 * 1024 * 1024 });
    let grayBuf = null;
    if (res.status === 0 && res.stdout && res.stdout.length >= sw * sh) {
      grayBuf = res.stdout;
    } else if (/\.png$/i.test(p)) {
      const img = decodePngRgba(p);
      decodedCache[i] = img;
      grayBuf = downsampleRgbaToGray(img, sw, sh);
    }
    if (!grayBuf) continue;
    const voids = checkEdgeVoidGray(grayBuf, 0, sw, sh, ignoreLetterbox);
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

  const sheetRes = spawnSync(FFMPEG_BIN, [
    '-v', 'error', '-y', ...inputs,
    '-filter_complex', filterParts.join(';'),
    '-map', '[out]', '-frames:v', '1', sheetPath,
  ], { encoding: 'utf8' });
  if (sheetRes.status !== 0) {
    // Pure Node PNG fallback when bundled ffmpeg lacks drawbox/tile filters
    const imgs = subset.map((f, idx) => decodedCache[idx] || decodePngRgba(f));
    buildContactSheetNode(imgs, sheetPath);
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
