#!/usr/bin/env node
/**
 * Generates Korean TTS audio for every word and sentence in the seed file
 * using Gemini 3.1 Flash TTS.
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/generate-tts.mjs
 *
 * Options (env):
 *   MODEL           — Gemini model ID (default: gemini-3.1-flash-tts-preview)
 *   VOICE_NAME      — Prebuilt voice (default: Kore). All voices use English
 *                     names but work with any supported language including
 *                     Korean. Other options: Puck, Charon, Zephyr, Fenrir, etc.
 *   OUTPUT_DIR      — where to write WAV files (default: ./output/tts)
 *   MANIFEST_OUT    — manifest JSON path (default: ./output/tts/manifest.json)
 *   R2_BASE_URL     — if set, manifest URLs use this prefix instead of file://
 *   DELAY_MS        — per-request delay to stay under rate limits (default: 250)
 *   START_FROM      — skip to this queue index (resume after failure)
 *   GEMINI_API_KEY  — required
 *
 * Output: 24 kHz mono 16-bit PCM wrapped in a minimal WAV header.
 * Format is chosen because Gemini TTS returns raw PCM — WAV keeps it playable
 * without an encoder dependency. Swap to MP3 with ffmpeg if CDN egress matters.
 */

import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL = process.env.MODEL ?? 'gemini-3.1-flash-tts-preview';
const VOICE_NAME = process.env.VOICE_NAME ?? 'Kore';
const OUTPUT_DIR = process.env.OUTPUT_DIR ?? path.resolve(__dirname, '../output/tts');
const MANIFEST_OUT = process.env.MANIFEST_OUT ?? path.join(OUTPUT_DIR, 'manifest.json');
const R2_BASE_URL = process.env.R2_BASE_URL ?? null;
const DELAY_MS = parseInt(process.env.DELAY_MS ?? '250', 10);
const START_FROM = parseInt(process.env.START_FROM ?? '0', 10);

const SAMPLE_RATE = 24000;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;

async function loadSeed() {
  const seedPath = path.resolve(__dirname, '../services/seed.ts');
  const source = await fs.readFile(seedPath, 'utf8');

  const wordsMatch = source.match(/SEED_WORDS:\s*SeedWord\[\]\s*=\s*\[([\s\S]*?)\n\];/);
  const sentencesMatch = source.match(/SEED_SENTENCES:\s*SeedSentence\[\]\s*=\s*\[([\s\S]*?)\n\];/);
  if (!wordsMatch || !sentencesMatch) {
    throw new Error('Could not locate SEED_WORDS/SEED_SENTENCES in services/seed.ts');
  }

  const parseEntries = (body, keys) => {
    const items = [];
    const objectRegex = /\{[^{}]*\}/g;
    for (const m of body.matchAll(objectRegex)) {
      const obj = {};
      for (const key of keys) {
        const reg = new RegExp(`${key}:\\s*'((?:[^'\\\\]|\\\\.)*)'`);
        const hit = m[0].match(reg);
        if (hit) obj[key] = hit[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
      }
      if (obj.id && obj.hangul) items.push(obj);
    }
    return items;
  };

  const words = parseEntries(wordsMatch[1], ['id', 'hangul']);
  const sentences = parseEntries(sentencesMatch[1], ['id', 'hangul']);
  return { words, sentences };
}

/**
 * Wraps raw PCM buffer in a WAV header (RIFF/WAVE/fmt/data chunks).
 * Gemini TTS returns little-endian PCM — matches WAV natively.
 */
function wrapPcmInWav(pcm, sampleRate = SAMPLE_RATE, channels = CHANNELS, bitsPerSample = BITS_PER_SAMPLE) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);                 // fmt chunk size
  header.writeUInt16LE(1, 20);                  // PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
}

async function synthesize(client, text, retries = 5) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await client.models.generateContent({
        model: MODEL,
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: VOICE_NAME },
            },
          },
        },
      });

      const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!data) throw new Error('No audio inline data in response');
      return Buffer.from(data, 'base64');
    } catch (err) {
      const msg = String(err.message ?? err);
      const is429 = msg.match(/quota|rate|429/i);
      if (is429 && attempt < retries) {
        // 에러 메시지에서 retryDelay 파싱, 없으면 60초 대기
        const secondsMatch = msg.match(/"retryDelay":\s*"(\d+)s"/);
        const waitSec = secondsMatch ? parseInt(secondsMatch[1], 10) + 3 : 65;
        console.warn(`    ⏳ Rate limited. ${waitSec}초 대기 후 재시도 (${attempt + 1}/${retries})...`);
        await sleep(waitSec * 1000);
      } else {
        throw err;
      }
    }
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY environment variable is required.');
    console.error('   Get a key: https://aistudio.google.com/app/apikey');
    process.exit(1);
  }

  const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const { words, sentences } = await loadSeed();
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const queue = [
    ...words.map((w) => ({ type: 'word', id: w.id, text: w.hangul })),
    ...sentences.map((s) => ({ type: 'sentence', id: s.id, text: s.hangul })),
  ];

  console.log(`🎙  Synthesizing ${queue.length} clips with ${MODEL} (voice: ${VOICE_NAME})`);
  console.log(`    Format: ${SAMPLE_RATE / 1000} kHz mono ${BITS_PER_SAMPLE}-bit PCM → WAV`);
  if (START_FROM > 0) console.log(`    Resuming from index ${START_FROM}`);
  console.log();

  const manifest = {
    model: MODEL,
    voice: VOICE_NAME,
    format: 'wav',
    sampleRate: SAMPLE_RATE,
    channels: CHANNELS,
    bitsPerSample: BITS_PER_SAMPLE,
    entries: {},
  };

  let ok = 0;
  let failed = 0;

  for (let i = START_FROM; i < queue.length; i++) {
    const item = queue[i];
    const fileName = `${item.type}-${item.id}.wav`;
    const outPath = path.join(OUTPUT_DIR, fileName);

    try {
      const pcm = await synthesize(client, item.text);
      const wav = wrapPcmInWav(pcm);
      await fs.writeFile(outPath, wav);
      const assetUrl = R2_BASE_URL ? `${R2_BASE_URL}/${fileName}` : `file://${outPath}`;
      manifest.entries[`${item.type}:${item.id}`] = assetUrl;
      ok++;
      console.log(`  [${i + 1}/${queue.length}] ${item.type} ${item.id} → ${fileName} (${(wav.length / 1024).toFixed(1)} KB)`);
    } catch (err) {
      failed++;
      console.warn(`  [${i + 1}/${queue.length}] ❌ ${item.id}: ${err.message}`);
      if (String(err.message).match(/quota|rate|429/i)) {
        console.warn(`    Rate limited — resume with START_FROM=${i}`);
        break;
      }
    }

    if (DELAY_MS > 0 && i < queue.length - 1) await sleep(DELAY_MS);
  }

  await fs.writeFile(MANIFEST_OUT, JSON.stringify(manifest, null, 2));

  console.log();
  console.log(`✅ Done. ${ok} succeeded, ${failed} failed.`);
  console.log(`   Manifest: ${MANIFEST_OUT}`);
  if (!R2_BASE_URL) {
    console.log();
    console.log('   Next steps:');
    console.log(`   1. Upload ${OUTPUT_DIR} to Cloudflare R2 (or CDN of choice)`);
    console.log('   2. Re-run with R2_BASE_URL=https://cdn.example.com/tts to regenerate manifest with public URLs');
    console.log('   3. Merge manifest into Supabase: UPDATE words SET audio_url = ... FROM manifest.entries');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
