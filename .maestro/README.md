# Maestro E2E flows

UI smoke tests for Hangul Step. Run against a simulator with the app installed.

## Install

```bash
curl -Ls "https://get.maestro.mobile.dev" | bash
```

## Run

```bash
# One flow
maestro test .maestro/onboarding.yaml

# All smoke flows
maestro test .maestro/
```

## Flows

| File | What it covers |
|------|----------------|
| `onboarding.yaml` | Age gate → 4-step onboarding → Home rendered |
| `lesson-complete.yaml` | Open first lesson → "Mark complete" → back to home |
| `review-session.yaml` | Start review session → reveal + grade 3 cards |
| `paywall.yaml` | Profile → Upgrade CTA → Restore purchases fallback |

## CI

Maestro has a cloud runner (`maestro cloud`) that can run on PR. Not wired
in this repo yet — Phase 5 if needed. The local flows are enough to verify
regressions before a manual EAS submit.

## Gotcha

Flows depend on seed data. If you alter the first lesson's name or button
text, update `lesson-complete.yaml` accordingly.
