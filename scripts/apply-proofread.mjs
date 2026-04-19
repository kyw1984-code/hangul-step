#!/usr/bin/env node
/**
 * Apply AI proofread suggestions back into services/seed.ts.
 *
 * Usage:
 *   node scripts/apply-proofread.mjs                  # dry-run (prints plan)
 *   node scripts/apply-proofread.mjs --apply          # actually modify seed.ts
 *   MIN_CONFIDENCE=0.9 node scripts/apply-proofread.mjs --apply
 *
 * Options (env):
 *   PROOFREAD_PATH    — input JSON (default: ./output/proofread.json)
 *   MIN_CONFIDENCE    — only auto-apply suggestions at or above this confidence (default: 0.8)
 *   REPORT_PATH       — where to write the low-confidence review list (default: ./output/proofread-review.md)
 *
 * The script:
 *   1. Loads the proofread JSON from the AI review
 *   2. For each review with status != "ok" AND confidence >= MIN_CONFIDENCE:
 *      replaces the matching sentence's `hangul` and `translation_en` in seed.ts
 *   3. Writes a review markdown for low-confidence items, so the user can
 *      manually evaluate and apply them if desired
 *   4. A backup of seed.ts is saved as seed.ts.bak before --apply
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROOFREAD_PATH =
  process.env.PROOFREAD_PATH ?? path.resolve(__dirname, '../output/proofread.json');
const REPORT_PATH =
  process.env.REPORT_PATH ?? path.resolve(__dirname, '../output/proofread-review.md');
const MIN_CONFIDENCE = parseFloat(process.env.MIN_CONFIDENCE ?? '0.8');
const APPLY = process.argv.includes('--apply');

function escapeSingleQuotes(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function main() {
  const seedPath = path.resolve(__dirname, '../services/seed.ts');
  const source = await fs.readFile(seedPath, 'utf8');
  const proofread = JSON.parse(await fs.readFile(PROOFREAD_PATH, 'utf8'));

  const autoApply = [];
  const needsReview = [];

  for (const r of proofread.reviews) {
    if (r.status === 'ok') continue;
    if (r.confidence >= MIN_CONFIDENCE) {
      autoApply.push(r);
    } else {
      needsReview.push(r);
    }
  }

  console.log(
    `📋 ${proofread.reviews.length} reviews · ${autoApply.length} auto-applicable (≥${MIN_CONFIDENCE}) · ${needsReview.length} needs manual review`,
  );

  if (!APPLY) {
    console.log('\n🔍 Dry run — no changes made. Run with --apply to modify seed.ts.');
    console.log('\nFirst 10 auto-applicable changes:');
    for (const r of autoApply.slice(0, 10)) {
      console.log(`\n  ${r.id} [${r.status}, confidence ${r.confidence.toFixed(2)}]`);
      console.log(`    issue: ${r.issue}`);
      console.log(`    was:  ${r.original_hangul} / "${r.original_translation_en}"`);
      console.log(`    new:  ${r.suggested_hangul} / "${r.suggested_translation_en}"`);
    }
    if (autoApply.length > 10) {
      console.log(`\n  ...and ${autoApply.length - 10} more.`);
    }
    return;
  }

  // Back up seed.ts
  await fs.copyFile(seedPath, `${seedPath}.bak`);

  // Apply changes
  let updated = source;
  let applied = 0;
  for (const r of autoApply) {
    const oldHangul = escapeSingleQuotes(r.original_hangul);
    const newHangul = escapeSingleQuotes(r.suggested_hangul);
    const oldTrans = escapeSingleQuotes(r.original_translation_en);
    const newTrans = escapeSingleQuotes(r.suggested_translation_en);

    const idMatch = new RegExp(`\\{\\s*id:\\s*'${r.id}'[^}]*\\}`);
    const before = updated;
    updated = updated.replace(idMatch, (match) => {
      let next = match;
      if (oldHangul !== newHangul) {
        next = next.replace(`hangul: '${oldHangul}'`, `hangul: '${newHangul}'`);
      }
      if (oldTrans !== newTrans) {
        next = next.replace(
          `translation_en: '${oldTrans}'`,
          `translation_en: '${newTrans}'`,
        );
      }
      return next;
    });

    if (updated !== before) applied++;
    else console.warn(`  ⚠️  could not find/replace ${r.id}`);
  }

  await fs.writeFile(seedPath, updated);
  console.log(`\n✅ Applied ${applied}/${autoApply.length} changes to ${seedPath}`);
  console.log(`   Backup: ${seedPath}.bak`);

  // Write review markdown for low-confidence items
  const lines = [
    '# AI Proofread — Manual Review Needed',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Threshold: confidence < ${MIN_CONFIDENCE}`,
    `Count: ${needsReview.length}`,
    '',
    '| id | status | confidence | issue | original → suggested |',
    '|----|--------|-----------:|-------|----------------------|',
  ];
  for (const r of needsReview) {
    const origin = `\`${r.original_hangul}\` / "${r.original_translation_en}"`;
    const suggest = `\`${r.suggested_hangul}\` / "${r.suggested_translation_en}"`;
    lines.push(
      `| ${r.id} | ${r.status} | ${r.confidence.toFixed(2)} | ${r.issue.replace(/\|/g, '\\|')} | ${origin} → ${suggest} |`,
    );
  }
  await fs.mkdir(path.dirname(REPORT_PATH), { recursive: true });
  await fs.writeFile(REPORT_PATH, lines.join('\n'));
  console.log(`   Manual review list: ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
