# Deep Linking — Hangul Step

Scheme: **`hangulstep://`** (registered in `app.json` → `expo.scheme`).
Universal Links / App Links: **not configured** (Phase 5 — requires `associatedDomains` entitlement + `apple-app-site-association` and `.well-known/assetlinks.json` on hangulstep.app).

## Supported routes

Expo Router maps every file under `app/` to a URL path. All these work as deep links today (in dev build and production):

| URL | Screen | Notes |
|-----|--------|-------|
| `hangulstep://` | Home tab | Default entry |
| `hangulstep://learn` | Learn tab | |
| `hangulstep://review` | Review tab | |
| `hangulstep://explore` | Explore tab | |
| `hangulstep://profile` | Profile tab | |
| `hangulstep://lesson/{id}` | Lesson detail | e.g. `hangulstep://lesson/l-01-greetings` |
| `hangulstep://review/session` | Review session | Starts an SRS session immediately |
| `hangulstep://pronunciation/{id}` | Pronunciation practice | Matches lesson ID |
| `hangulstep://paywall` | Paywall modal | Direct entry point for promo campaigns |
| `hangulstep://onboarding` | Onboarding flow | Blocked by `OnboardingGate` if already complete |
| `hangulstep://age-gate` | Age gate | Blocked if already verified |
| `hangulstep://feedback` | Feedback modal | |

## Testing locally

**iOS Simulator:**
```bash
xcrun simctl openurl booted 'hangulstep://lesson/l-05-sino-numbers'
```

**Android emulator / USB device:**
```bash
adb shell am start -W -a android.intent.action.VIEW -d 'hangulstep://paywall' com.anonymous.hangulstep
```

**Expo dev client:**
```bash
npx expo start
# Press 'i' or 'a' to open, then from another terminal:
npx uri-scheme open 'hangulstep://review/session' --ios     # or --android
```

## Gotchas

1. **OnboardingGate in `app/_layout.tsx`** forces users through age-gate + onboarding before any other route. A deep link to `/lesson/...` on first launch still goes through onboarding — by design.
2. **Lesson IDs must be valid SEED_LESSONS IDs** — an unknown ID renders a loading spinner indefinitely. Future: add a 404 fallback to `app/lesson/[id].tsx`.
3. **Push notifications** — once `services/notifications.ts#scheduleDailyReminder` is tapped, the app opens at its last route; to route to Review, set `data: { url: 'hangulstep://review' }` in the notification content (requires adding a tap handler via `Notifications.addNotificationResponseReceivedListener`).

## Universal Links (Phase 5, before launch)

When routing `https://hangulstep.app/lesson/...` to the app:

- **iOS:** add `"associatedDomains": ["applinks:hangulstep.app"]` to `app.json` → `ios`, publish `https://hangulstep.app/.well-known/apple-app-site-association` (served as `application/json`, no redirects, no `.json` extension).
- **Android:** add an `intent-filter` with `android:autoVerify="true"` via `expo-android-intent-filters` plugin, publish `https://hangulstep.app/.well-known/assetlinks.json`.
- Landing page (`landing/`) must serve these files from `public/.well-known/`.
