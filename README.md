# Hangul Step

Korean vocabulary and sentence learning app. TOPIK Level 1 + K-drama phrases with spaced repetition.

## Stack
- **Expo SDK 54** · React Native 0.81 · TypeScript · Expo Router
- **NativeWind** · Zustand · TanStack Query
- **expo-sqlite** (SRS) · AsyncStorage (Zustand persist)
- **expo-speech-recognition** (pronunciation) · **expo-audio** / **expo-speech** (TTS)
- **RevenueCat** + **Supabase** (scaffolded, env-gated)

## Dev quickstart

```bash
npm install
npx expo start
```

Pronunciation scoring and scheduled notifications require a **dev build**, not Expo Go.

```bash
npm run ios
npm run android
npm run web             # limited — expo-sqlite WASM has known issues (ERR-006)
```

## Scripts

| Command | What it does |
|---------|-------------|
| `npm start` | Metro + dev menu |
| `npm run ios` / `android` | Native build and run |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `expo lint` |
| `npm test` | Jest unit tests (SRS, XP, seed integrity) |
| `npm run test:watch` | Jest watch mode |
| `npm run format` | Prettier write |

## Project layout

```
app/                    Expo Router screens
  (tabs)/               Home · Learn · Review · Explore · Profile
  lesson/[id].tsx
  review/session.tsx
  pronunciation/[id].tsx
  paywall.tsx · onboarding.tsx · age-gate.tsx · feedback.tsx
components/             Reusable UI
constants/              palette, xp curve, srs params, formality
hooks/                  use-palette, use-premium, use-db-bootstrap
services/               db, srs, lessons, profile, account, notifications, tts
stores/                 Zustand (settings, subscription)
supabase/               schema.sql (cloud sync)
scripts/                TTS generation, AI proofread, apply
docs/                   Legal drafts, store listing, deep links
landing/                Next.js marketing + waitlist
__tests__/              Jest unit tests
directives/             Phase-by-phase implementation SOPs
```

## Configuration

Copy `.env.example` → `.env`:
- `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` — cloud sync
- `EXPO_PUBLIC_RC_IOS_API_KEY` / `_ANDROID_` — RevenueCat billing
- `EXPO_PUBLIC_MIXPANEL_TOKEN` / `SENTRY_DSN` — production analytics
- `GEMINI_API_KEY` — TTS asset generation (server-side)
- `ANTHROPIC_API_KEY` — AI proofreading (server-side)

The app runs fully offline without any of these — they gate specific features.

## Content pipeline

```bash
# AI proofread seed Korean sentences
ANTHROPIC_API_KEY=sk-ant-... node scripts/ai-proofread.mjs
node scripts/apply-proofread.mjs --apply

# Gemini 3.1 Flash TTS audio for every word + sentence
GEMINI_API_KEY=... R2_BASE_URL=https://cdn.example.com/tts \
  node scripts/generate-tts.mjs
```

## Documentation

See `directives/` for phase-by-phase implementation notes:
- `phase-0-setup.md` — Expo + NativeWind + Supabase schema
- `phase-1-mvp.md` — Core learning loop + SRS
- `phase-2-monetization-speech.md` — Paywall, XP, pronunciation
- `phase-3-content-beta.md` — 30 lessons, analytics, notifications
- `phase-4-launch-prep.md` — Age gate, account deletion, legal, landing

See `docs/` for:
- `legal/` — Privacy, Terms, COPPA notice (drafts)
- `store/app-store-listing.md` — ASO + screenshots plan
- `deep-links.md` — Deep link routes + universal links roadmap

## License

Proprietary — © Shoktree.
