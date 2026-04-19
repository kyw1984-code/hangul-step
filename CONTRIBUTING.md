# Contributing to Hangul Step

## Before you start

1. `npm install`
2. Copy `.env.example` → `.env` (leave values blank for local dev — the app runs offline)
3. Run `npm run typecheck && npm test` to confirm your environment is healthy

## Branch & commit hygiene

- Branch naming: `feature/short-name`, `fix/short-name`, `chore/short-name`
- Commit messages: imperative mood, present tense. Prefix with scope when helpful — `lesson: handle empty word list`
- Never commit `.env`, `service_account.json`, `*.p8`, or any key material
- Never commit generated TTS audio in `output/tts/` — upload to R2 and reference via `audio_url`

## Before opening a PR

Local checks (enforced in CI):

```bash
npm run typecheck       # tsc --noEmit
npm run lint            # expo lint
npm test                # jest
```

If you touched a screen, also run:

```bash
npx expo export --platform ios
npx expo export --platform android
```

to confirm both platforms bundle.

## Coding conventions

- **TypeScript strict mode.** No `any`. Use `interface` or `type`.
- **Styling:** `StyleSheet.create(…)` with the `usePalette()` + `makeStyles(palette)` pattern. No inline styles beyond `<View style={{ flex: 1 }}>`-style layout. No hardcoded hex colors — add a new token to `constants/palette.ts` if needed.
- **Colors on button text:** `'#ffffff'` is OK as a literal for text ON a colored button background since it stays white in both themes. Anywhere else, use palette tokens.
- **Services are stateless modules** exporting async functions. No React dependencies.
- **Hooks:** prefer TanStack Query for data fetching, Zustand for persisted settings.
- **Error handling:** use typed exceptions. Don't match error messages by string.
- **Imports:** use the `@/` path alias, not relative `../../`.

## Testing

Unit tests live in `__tests__/`. Focus areas:
- Pure logic in `constants/` (SRS algorithm, XP curve, formality helpers)
- Pure services (`services/limits.ts`, seed integrity)
- Business-critical flows end-to-end (covered by Maestro in `.maestro/` if present)

Skip tests for presentational components — Storybook or visual review catches those.

## Feature flags and gating

- **Premium features** are gated via `useIsPremium()` → routes to `/paywall`
- **Dev-only features** use `if (__DEV__)` checks
- **SDK-optional features** (Sentry, Mixpanel, RevenueCat) are env-gated — they no-op without credentials
- **Platform-specific** code uses `Platform.OS === 'ios'` checks, not separate files

## Adding a new screen

1. Create `app/my-screen.tsx` (or `app/my-group/my-screen.tsx`)
2. Register it in `app/_layout.tsx`'s `<Stack>` (for modal/card presentation)
3. Use `usePalette()` + `makeStyles(palette)` for theming
4. Add relevant events to `services/analytics.ts` (`EventName` union)
5. If premium-gated, wrap CTA with `useIsPremium()` check
6. Test deep-linking: `xcrun simctl openurl booted 'hangulstep://my-screen'`

## Adding new content

1. Edit `services/seed.ts` — add words, sentences, lessons
2. Update `SEED_VERSION` string (auto-computed from counts) triggers re-seeding on next app start
3. Run `npm test` to verify `seed-integrity.test.ts` passes (no broken refs, no duplicates)
4. If TTS is desired, regenerate with `node scripts/generate-tts.mjs`

## Error learning log

When you solve a tricky bug, append to the error log in the top-level `CLAUDE.md` if the fix is generalizable. Keep it at max 20 entries.

## Pre-commit

Husky + lint-staged run Prettier automatically. Install the hooks:

```bash
npm run prepare
```

## Questions

Open an issue or email support@hangulstep.app.
