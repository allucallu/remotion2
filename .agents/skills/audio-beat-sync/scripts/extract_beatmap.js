#!/usr/bin/env node
/**
 * Zero-dependency Node.js (v18+) beatmap extractor for Remotion MV production.
 * Requires only `ffmpeg` and `ffprobe` in PATH.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = { fps: 60, minBpm: 75, maxBpm: 175, lyrics: null, audio: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--audio') { args.audio = v; i++; }
    else if (k === '--fps') { args.fps = Number(v); i++; }
    else if (k === '--min-bpm') { args.minBpm = Number(v); i++; }
    else if (k === '--max-bpm') { args.maxBpm = Number(v); i++; }
    else if (k === '--lyrics') { args.lyrics = v; i++; }
    else if (k === '--out') { args.out = v; i++; }
  }
  if (!args.audio || !args.out) {
    console.error('Usage: node extract_beatmap.mjs --audio <file> --out <beatmap.json> [--fps 60] [--lyrics timestamp.json]');
    process.exit(1);
  }
  return args;
}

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

function parseWavPcm16Mono(buf) {
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    return null;
  }
  let offset = 12;
  let channels = 1;
  let bitsPerSample = 16;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    const dataStart = offset + 8;
    if (id === 'fmt ' && dataStart + 16 <= buf.length) {
      channels = buf.readUInt16LE(dataStart + 2) || 1;
      bitsPerSample = buf.readUInt16LE(dataStart + 14) || 16;
    } else if (id === 'data') {
      const byteLen = size === 0xffffffff || dataStart + size > buf.length ? buf.length - dataStart : size;
      const bytesPerSample = Math.max(1, bitsPerSample >> 3);
      const totalSamples = Math.floor(byteLen / (bytesPerSample * channels));
      const out = new Float32Array(totalSamples);
      if (bitsPerSample === 16) {
        for (let i = 0; i < totalSamples; i++) {
          let sum = 0;
          for (let c = 0; c < channels; c++) {
            sum += buf.readInt16LE(dataStart + (i * channels + c) * 2) / 32768;
          }
          out[i] = sum / channels;
        }
        return out;
      }
      return null;
    }
    if (size === 0xffffffff) break;
    offset = dataStart + size + (size & 1);
  }
  return null;
}

function decodeAudioPcm(audioPath, sr = 22050) {
  const maxBuffer = 256 * 1024 * 1024;
  const attempts = [
    ['-v', 'error', '-i', audioPath, '-ac', '1', '-ar', String(sr), '-f', 'f32le', 'pipe:1'],
    ['-v', 'error', '-i', audioPath, '-af', 'pan=mono|c0=0.5*c0+0.5*c1', '-ar', String(sr), '-f', 'f32le', 'pipe:1'],
    ['-v', 'error', '-i', audioPath, '-af', 'aformat=sample_fmts=fltp:channel_layouts=mono', '-ar', String(sr), '-f', 'f32le', 'pipe:1'],
  ];

  let lastErr = '';
  for (const cmd of attempts) {
    const res = spawnSync(FFMPEG_BIN, cmd, { maxBuffer });
    if (res.status === 0 && res.stdout && res.stdout.length > 0) {
      const buf = res.stdout;
      return new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 4));
    }
    lastErr = res.stderr ? res.stderr.toString('utf8') : '';
  }

  // Fallback for stripped ffmpeg builds (e.g. Remotion bundled compositor): decode via 16-bit PCM WAV
  const wavRes = spawnSync(
    FFMPEG_BIN,
    ['-v', 'error', '-i', audioPath, '-ac', '1', '-ar', String(sr), '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1'],
    { maxBuffer }
  );
  if (wavRes.status === 0 && wavRes.stdout && wavRes.stdout.length > 44) {
    const parsed = parseWavPcm16Mono(wavRes.stdout);
    if (parsed && parsed.length > 0) return parsed;
  }

  // Fallback: decode native channels without layout conversion and average in JS
  const probe = spawnSync(FFPROBE_BIN, [
    '-v', 'error', '-select_streams', 'a:0',
    '-show_entries', 'stream=channels', '-of', 'default=nw=1:nk=1', audioPath,
  ], { encoding: 'utf8' });
  const ch = /^\d+$/.test((probe.stdout || '').trim()) ? Number(probe.stdout.trim()) : 2;
  const res = spawnSync(FFMPEG_BIN, ['-v', 'error', '-i', audioPath, '-ar', String(sr), '-f', 'f32le', 'pipe:1'], { maxBuffer });
  if (res.status !== 0 || !res.stdout || res.stdout.length === 0) {
    throw new Error(`ffmpeg failed: ${lastErr || (res.stderr ? res.stderr.toString('utf8') : 'unknown error')}`);
  }
  const raw = new Float32Array(res.stdout.buffer, res.stdout.byteOffset, Math.floor(res.stdout.byteLength / 4));
  const frames = Math.floor(raw.length / ch);
  const mono = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let c = 0; c < ch; c++) sum += raw[i * ch + c];
    mono[i] = sum / ch;
  }
  return mono;
}

// In-place radix-2 Cooley-Tukey FFT
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }
}

function computeBandOnsets(samples, sr, nFft = 1024, hop = 256) {
  const numFrames = 1 + Math.max(0, Math.floor((samples.length - nFft) / hop));
  if (numFrames < 4) throw new Error('Audio too short for spectral analysis.');

  const win = new Float32Array(nFft);
  for (let i = 0; i < nFft; i++) win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (nFft - 1)));

  const half = nFft >> 1;
  const binHz = sr / nFft;
  const lowStart = Math.max(1, Math.floor(25 / binHz));
  const lowEnd = Math.min(half, Math.ceil(170 / binHz));
  const highStart = Math.max(1, Math.floor(1200 / binHz));
  const highEnd = Math.min(half, Math.ceil(6500 / binHz));

  const lowEnergy = new Float32Array(numFrames);
  const highEnergy = new Float32Array(numFrames);
  const rms = new Float32Array(numFrames);
  const times = new Float32Array(numFrames);

  const re = new Float32Array(nFft);
  const im = new Float32Array(nFft);

  for (let f = 0; f < numFrames; f++) {
    const start = f * hop;
    times[f] = start / sr;
    let sumSq = 0;
    for (let i = 0; i < nFft; i++) {
      const val = samples[start + i] * win[i];
      re[i] = val;
      im[i] = 0;
      sumSq += val * val;
    }
    rms[f] = Math.sqrt(sumSq / nFft + 1e-12);
    fft(re, im);

    let lowSum = 0;
    for (let b = lowStart; b <= lowEnd; b++) lowSum += Math.hypot(re[b], im[b]);
    let highSum = 0;
    for (let b = highStart; b <= highEnd; b++) highSum += Math.hypot(re[b], im[b]);
    lowEnergy[f] = lowSum;
    highEnergy[f] = highSum;
  }

  const flux = (arr) => {
    const out = new Float32Array(arr.length);
    let mx = 0;
    for (let i = 1; i < arr.length; i++) {
      const d = Math.max(0, arr[i] - arr[i - 1]);
      out[i] = d;
      if (d > mx) mx = d;
    }
    if (mx > 1e-9) {
      for (let i = 0; i < out.length; i++) out[i] /= mx;
    }
    return out;
  };

  const lowFlux = flux(lowEnergy);
  const highFlux = flux(highEnergy);
  const fullFlux = new Float32Array(numFrames);
  for (let i = 0; i < numFrames; i++) fullFlux[i] = 0.65 * lowFlux[i] + 0.35 * highFlux[i];

  return { times, lowFlux, highFlux, fullFlux, rms };
}

function estimateBpm(fullFlux, sr, hop, minBpm, maxBpm) {
  const n = fullFlux.length;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += fullFlux[i];
  mean /= n;

  const env = new Float32Array(n);
  let variance = 0;
  for (let i = 0; i < n; i++) {
    env[i] = fullFlux[i] - mean;
    variance += env[i] * env[i];
  }
  if (Math.sqrt(variance / n) < 1e-6) return 120.0;

  const fpsEnv = sr / hop;
  const minLag = Math.max(1, Math.round((fpsEnv * 60) / maxBpm));
  const maxLag = Math.min(n - 2, Math.round((fpsEnv * 60) / minBpm));
  if (maxLag <= minLag) return 120.0;

  let bestLag = minLag;
  let bestScore = -Infinity;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    for (let i = 0; i < n - lag; i++) sum += env[i] * env[i + lag];
    if (sum > bestScore) {
      bestScore = sum;
      bestLag = lag;
    }
  }
  return Number(((60 * fpsEnv) / bestLag).toFixed(2));
}

function pickPeaks(times, env, minGapSec, threshZ = 1.2) {
  let mean = 0;
  for (let i = 0; i < env.length; i++) mean += env[i];
  mean /= env.length;
  let vSum = 0;
  for (let i = 0; i < env.length; i++) vSum += (env[i] - mean) ** 2;
  const std = Math.sqrt(vSum / env.length);
  const thresh = mean + threshZ * std;

  const peaks = [];
  let lastT = -999;
  for (let i = 1; i < env.length - 1; i++) {
    const v = env[i];
    if (v > thresh && v >= env[i - 1] && v >= env[i + 1]) {
      const t = times[i];
      if (t - lastT >= minGapSec) {
        peaks.push([t, v]);
        lastT = t;
      }
    }
  }
  return peaks;
}

function detectDrops(times, rms, fps) {
  const dt = times.length > 1 ? times[1] - times[0] : 0.0116;
  const preN = Math.max(4, Math.round(1.2 / dt));
  const postN = Math.max(4, Math.round(0.6 / dt));
  const sorted = Array.from(rms).sort((a, b) => a - b);
  const globalMed = sorted[Math.floor(sorted.length / 2)] + 1e-6;

  const drops = [];
  let lastT = -999;
  for (let i = preN; i < rms.length - postN; i++) {
    let preSum = 0;
    for (let j = i - preN; j < i; j++) preSum += rms[j];
    let postSum = 0;
    for (let j = i; j < i + postN; j++) postSum += rms[j];
    const preE = preSum / preN + 1e-6;
    const postE = postSum / postN;
    const ratio = postE / preE;
    if (ratio >= 1.65 && postE > 1.15 * globalMed) {
      const t = times[i];
      if (t - lastT >= 2.5) {
        drops.push({
          sec: Number(t.toFixed(3)),
          frame: Math.round(t * fps),
          energyJump: Number(ratio.toFixed(2)),
        });
        lastT = t;
      }
    }
  }
  return drops;
}

function alignLyrics(lyricsPath, fps, beatFrames) {
  const raw = JSON.parse(fs.readFileSync(lyricsPath, 'utf8'));
  const items = Array.isArray(raw) ? raw : (raw.lyrics || raw.segments || []);
  return items.map((entry) => {
    const text = String(entry.text || '').trim();
    const s = Number(entry.startSec ?? entry.start ?? 0);
    const e = Number(entry.endSec ?? entry.end ?? (s + 0.5));
    const sf = Math.round(s * fps);
    const ef = Math.max(sf + 1, Math.round(e * fps));
    let nearest = sf;
    if (beatFrames.length > 0) {
      nearest = beatFrames.reduce((best, bf) => (Math.abs(bf - sf) < Math.abs(best - sf) ? bf : best), beatFrames[0]);
    }
    return {
      text,
      startSec: Number(s.toFixed(3)),
      endSec: Number(e.toFixed(3)),
      startFrame: sf,
      endFrame: ef,
      durationFrames: ef - sf,
      nearestBeatFrame: nearest,
    };
  });
}

function main() {
  const args = parseArgs(process.argv);
  const sr = 22050;
  const samples = decodeAudioPcm(args.audio, sr);
  const durationSec = samples.length / sr;
  const { times, lowFlux, highFlux, fullFlux, rms } = computeBandOnsets(samples, sr);
  const bpm = estimateBpm(fullFlux, sr, 256, args.minBpm, args.maxBpm);
  const beatInterval = 60 / bpm;
  const minGap = Math.max(0.14, beatInterval * 0.42);

  const kickPeaks = pickPeaks(times, lowFlux, minGap, 1.15);
  const snarePeaks = pickPeaks(times, highFlux, minGap, 1.35);

  const beats = [];
  for (const [t, strength] of kickPeaks) {
    beats.push({
      sec: Number(t.toFixed(3)),
      frame: Math.round(t * args.fps),
      type: 'kick',
      strength: Number(strength.toFixed(3)),
    });
  }
  const kickTimes = beats.map((b) => b.sec);
  for (const [t, strength] of snarePeaks) {
    if (kickTimes.some((kt) => Math.abs(t - kt) < 0.06)) continue;
    beats.push({
      sec: Number(t.toFixed(3)),
      frame: Math.round(t * args.fps),
      type: 'snare',
      strength: Number(strength.toFixed(3)),
    });
  }
  beats.sort((a, b) => a.sec - b.sec);

  const drops = detectDrops(times, rms, args.fps);
  const payload = {
    meta: {
      audioFile: path.basename(args.audio),
      durationSec: Number(durationSec.toFixed(3)),
      fps: args.fps,
      durationInFrames: Math.round(durationSec * args.fps),
      bpm,
      beatIntervalSec: Number(beatInterval.toFixed(3)),
    },
    drops,
    beats,
  };

  if (args.lyrics) {
    payload.lyrics = alignLyrics(args.lyrics, args.fps, beats.map((b) => b.frame));
  }

  fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
  fs.writeFileSync(args.out, JSON.stringify(payload, null, 2), 'utf8');
  console.log(
    `Saved ${args.out}: duration=${payload.meta.durationSec}s ` +
    `(${payload.meta.durationInFrames} frames @ ${args.fps}fps), ` +
    `bpm=${bpm}, beats=${beats.length}, drops=${drops.length}`
  );
}

main();
