# K-Culture Theme Roadmap

Lesson 29 ("K-Drama Must-Know Phrases") is the only K-culture lesson in the beta. Expanding this theme is a **v1.1 priority** per 기획서 §4.4 (Differentiation: K-Content Integration).

## Planned lessons (v1.1 release target)

| Order | Lesson | Theme | Hook |
|-------|--------|-------|------|
| 31 | K-Drama reactions (대박, 진짜, 미쳤어) | k-culture | Most-used 15 exclamations in K-dramas |
| 32 | K-Pop lyrics building blocks | k-culture | Common grammatical patterns in 1st-gen K-pop songs |
| 33 | Cafe Korean (주문/결제 상황) | daily-life | Ordering at a café — tailored for Seoul visit prep |
| 34 | Seoul transit (지하철, 버스, 택시) | travel | Real station/stop names + polite speech |
| 35 | Convenience store (편의점) | daily-life | GS25 / CU / 7-Eleven essentials |
| 36 | Shopping haggling (흥정) | shopping | Namdaemun / Dongdaemun market phrases |
| 37 | Honorifics deep-dive (존댓말 심화) | grammar | -시-, -(으)세요, -드리다 common honorifics |
| 38 | Weather small talk | daily-life | 3 politeness levels for every season |
| 39 | Crush / dating vocabulary | k-culture | K-drama romance staples (썸, 고백, 사귀자) |
| 40 | Workplace Korean basics | work | Boss/colleague/customer speech switching |

## Content sources to curate

- **K-drama reactions**: scrape top-100 phrases by frequency from drama subtitle corpora (e.g., OpenSubtitles Korean)
- **K-pop grammar**: MelOn top-100 lyric analysis (licensed)
- **Cafe/transit**: field recordings from Seoul (already collected by team)

## Licensing constraints

Per `docs/legal/privacy-policy.md` and 기획서 §9 (K-content copyright risk):
- Do **not** embed drama clips or song audio in the app
- K-culture lessons use **original sentences inspired by** drama/pop conventions
- When K-drama clips eventually land (v1.2+), they must be licensed (JustWatch, CJ ENM direct)

## Implementation plan (per new lesson)

1. Add 5 words to `SEED_WORDS` with `category: 'k-culture'`
2. Add 10 sentences to `SEED_SENTENCES` in 3 politeness levels
3. Add lesson entry to `SEED_LESSONS` with `theme: 'k-culture'`
4. Update `SEED_VERSION` in `services/seed.ts` (auto-computed from counts)
5. Run `npm test -- seed-integrity` to verify
6. Regenerate TTS with `node scripts/generate-tts.mjs`
7. AI-proofread new sentences with `node scripts/ai-proofread.mjs`
