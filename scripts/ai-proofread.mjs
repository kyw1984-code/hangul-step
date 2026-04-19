#!/usr/bin/env node
/**
 * AI proofread all sentences in services/seed.ts using Claude Opus 4.7.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=sk-ant-... node scripts/ai-proofread.mjs
 *
 * Options (env):
 *   MODEL              — Claude model ID (default: claude-opus-4-7)
 *   BATCH_SIZE         — sentences per API call (default: 20)
 *   OUTPUT_PATH        — where to write proofread results (default: ./output/proofread.json)
 *   START_FROM         — skip to this batch index (for resume after failure)
 *   ANTHROPIC_API_KEY  — required
 *
 * The script uses prompt caching: the system prompt (review criteria, vocabulary
 * context) is cached at 5-minute TTL, so repeated batches hit the cache and cost
 * ~10% of uncached input. Total cost for 290 sentences ≈ $1-2 USD.
 *
 * Output shape (output/proofread.json):
 *   {
 *     model: "claude-opus-4-7",
 *     completedAt: "2026-04-18T...",
 *     stats: { total, ok, needs_fix, major_issue },
 *     reviews: [
 *       { id, original_hangul, original_formality, original_translation_en,
 *         status, issue, suggested_hangul, suggested_translation_en, confidence }
 *     ]
 *   }
 *
 * After running, use `node scripts/apply-proofread.mjs` to merge suggestions
 * back into seed.ts (auto-applies confidence >= 0.8 by default).
 */

import Anthropic from '@anthropic-ai/sdk';
import fs from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL = process.env.MODEL ?? 'claude-opus-4-7';
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE ?? '20', 10);
const OUTPUT_PATH =
  process.env.OUTPUT_PATH ?? path.resolve(__dirname, '../output/proofread.json');
const START_FROM = parseInt(process.env.START_FROM ?? '0', 10);

const SYSTEM_PROMPT = `You are a Korean language teacher reviewing sentences for a mobile app that teaches Korean to English-speaking beginners (TOPIK Level 1).

For each sentence, evaluate four dimensions:

1. **Grammar and naturalness** — Is the Korean grammatically correct and what a native speaker would actually say? Overly textbook-like phrasings or awkward word order should be flagged.

2. **Formality consistency** — The sentence is tagged as one of:
   - "banmal" (반말): casual speech between close friends/family. Avoid honorifics.
   - "haeyo" (해요체): everyday polite speech. Most common form.
   - "hapsyo" (합쇼체): formal/deferential speech. Business/official contexts.
   Confirm the verb endings, particles, and pronouns match the tag. A banmal sentence ending in "-ㅂ니다" is a mismatch.

3. **Translation accuracy** — Does the English translation convey the Korean meaning and tone? Does it preserve the formality level (e.g., "Hi!" for banmal vs "Hello." for haeyo)?

4. **Learner appropriateness** — Is this suitable for a TOPIK 1 learner? Extremely rare vocabulary or complex grammar structures should be flagged as "major_issue" even if correct.

**Output for each sentence:**
- **status**: "ok" | "needs_fix" | "major_issue"
  - "ok": no changes needed
  - "needs_fix": small improvement would help (confidence > 0.7 typically)
  - "major_issue": serious problem requiring rewrite (confidence may be lower)
- **issue**: one-sentence explanation of the problem, or empty string if status=ok
- **suggested_hangul**: improved Korean version (must preserve original formality tag); echo original if status=ok
- **suggested_translation_en**: improved English translation; echo original if status=ok
- **confidence**: 0.0–1.0, how certain you are that the suggested version is actually better

**Rules:**
- Preserve the original formality level. Do not "upgrade" banmal to haeyo.
- Be conservative: only flag real issues. Over-correction is worse than under-correction for beginner content.
- For K-drama slang (대박, 화이팅, 사랑해) — these are intentionally informal. Don't flag them.
- Respond ONLY with the JSON structure specified in the output schema. No preamble, no markdown.`;

async function loadSentences() {
  const seedPath = path.resolve(__dirname, '../services/seed.ts');
  const source = await fs.readFile(seedPath, 'utf8');

  const sentencesMatch = source.match(/SEED_SENTENCES:\s*SeedSentence\[\]\s*=\s*\[([\s\S]*?)\n\];/);
  if (!sentencesMatch) {
    throw new Error('Could not locate SEED_SENTENCES in services/seed.ts');
  }

  const sentences = [];
  const objectRegex = /\{[^{}]*\}/g;
  for (const m of sentencesMatch[1].matchAll(objectRegex)) {
    const obj = {};
    for (const key of ['id', 'hangul', 'formality', 'translation_en']) {
      const reg = new RegExp(`${key}:\\s*'((?:[^'\\\\]|\\\\.)*)'`);
      const hit = m[0].match(reg);
      if (hit) obj[key] = hit[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
    }
    if (obj.id && obj.hangul && obj.formality && obj.translation_en) {
      sentences.push(obj);
    }
  }
  return sentences;
}

async function reviewBatch(client, batch) {
  const userContent = batch
    .map(
      (s) =>
        `- id: ${s.id}\n  hangul: ${s.hangul}\n  formality: ${s.formality}\n  translation_en: ${s.translation_en}`,
    )
    .join('\n');

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: `Review the following ${batch.length} sentences:\n\n${userContent}`,
      },
    ],
    output_config: {
      format: {
        type: 'json_schema',
        schema: {
          type: 'object',
          properties: {
            reviews: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  status: { type: 'string', enum: ['ok', 'needs_fix', 'major_issue'] },
                  issue: { type: 'string' },
                  suggested_hangul: { type: 'string' },
                  suggested_translation_en: { type: 'string' },
                  confidence: { type: 'number' },
                },
                required: [
                  'id',
                  'status',
                  'issue',
                  'suggested_hangul',
                  'suggested_translation_en',
                  'confidence',
                ],
                additionalProperties: false,
              },
            },
          },
          required: ['reviews'],
          additionalProperties: false,
        },
      },
    },
  });

  const textBlock = response.content.find((b) => b.type === 'text');
  if (!textBlock) throw new Error('No text block in response');

  const parsed = JSON.parse(textBlock.text);
  return {
    reviews: parsed.reviews,
    usage: response.usage,
  };
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('❌ ANTHROPIC_API_KEY environment variable is required.');
    process.exit(1);
  }

  const client = new Anthropic();
  const sentences = await loadSentences();
  console.log(`📖 Loaded ${sentences.length} sentences from seed.ts`);
  console.log(`🤖 Model: ${MODEL}, batch size: ${BATCH_SIZE}, resume from: ${START_FROM}\n`);

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });

  const sentenceById = new Map(sentences.map((s) => [s.id, s]));
  const batches = [];
  for (let i = 0; i < sentences.length; i += BATCH_SIZE) {
    batches.push(sentences.slice(i, i + BATCH_SIZE));
  }

  const allReviews = [];
  let totalCacheRead = 0;
  let totalCacheWrite = 0;
  let totalInput = 0;
  let totalOutput = 0;

  for (let i = START_FROM; i < batches.length; i++) {
    const batch = batches[i];
    process.stdout.write(
      `  [${i + 1}/${batches.length}] ${batch.length} sentences (${batch[0].id}...${batch[batch.length - 1].id}) → `,
    );
    try {
      const { reviews, usage } = await reviewBatch(client, batch);
      allReviews.push(...reviews);
      totalCacheRead += usage.cache_read_input_tokens ?? 0;
      totalCacheWrite += usage.cache_creation_input_tokens ?? 0;
      totalInput += usage.input_tokens ?? 0;
      totalOutput += usage.output_tokens ?? 0;

      const flagged = reviews.filter((r) => r.status !== 'ok').length;
      console.log(`${reviews.length} reviewed, ${flagged} flagged`);
    } catch (err) {
      console.log('failed');
      console.error(`  ⚠️  batch ${i + 1} error: ${err.message}`);
      console.error(`     Resume with START_FROM=${i} to continue from this batch.`);
      break;
    }
  }

  const enriched = allReviews.map((r) => {
    const original = sentenceById.get(r.id);
    return {
      ...r,
      original_hangul: original?.hangul ?? null,
      original_formality: original?.formality ?? null,
      original_translation_en: original?.translation_en ?? null,
    };
  });

  const stats = {
    total: enriched.length,
    ok: enriched.filter((r) => r.status === 'ok').length,
    needs_fix: enriched.filter((r) => r.status === 'needs_fix').length,
    major_issue: enriched.filter((r) => r.status === 'major_issue').length,
    high_confidence_fixes: enriched.filter(
      (r) => r.status !== 'ok' && r.confidence >= 0.8,
    ).length,
  };

  await fs.writeFile(
    OUTPUT_PATH,
    JSON.stringify(
      {
        model: MODEL,
        completedAt: new Date().toISOString(),
        stats,
        usage: {
          cache_read_input_tokens: totalCacheRead,
          cache_creation_input_tokens: totalCacheWrite,
          input_tokens: totalInput,
          output_tokens: totalOutput,
        },
        reviews: enriched,
      },
      null,
      2,
    ),
  );

  console.log('\n📊 Summary');
  console.log(`   Total reviewed: ${stats.total}`);
  console.log(`   OK: ${stats.ok} (${((stats.ok / stats.total) * 100).toFixed(0)}%)`);
  console.log(`   Needs fix: ${stats.needs_fix}`);
  console.log(`   Major issue: ${stats.major_issue}`);
  console.log(`   Auto-applicable (confidence ≥ 0.8): ${stats.high_confidence_fixes}`);
  console.log('\n💰 Token usage');
  console.log(`   Uncached input: ${totalInput.toLocaleString()}`);
  console.log(`   Cache write:    ${totalCacheWrite.toLocaleString()} (first batch)`);
  console.log(`   Cache read:     ${totalCacheRead.toLocaleString()} (cheap)`);
  console.log(`   Output:         ${totalOutput.toLocaleString()}`);
  console.log(`\n✅ Results written to ${OUTPUT_PATH}`);
  console.log(`   Next: node scripts/apply-proofread.mjs`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
