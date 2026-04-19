# Hangul Step — Landing Page

Marketing + waitlist capture for Hangul Step, deployed to Vercel.

## Stack
- Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS
- Vercel deployment (zero-config)

## Dev
```bash
cd landing
npm install
npm run dev           # localhost:3000
```

## Environment
Set on Vercel project (or `.env.local` for dev):

| Key | Required | Purpose |
|---|---|---|
| `WAITLIST_WEBHOOK_URL` | production only | POST endpoint that accepts `{email, source, submittedAt}`. Swap in Resend / Mailchimp / ConvertKit / a Supabase Edge Function. |

Without the env var the API route accepts submissions and logs to the server console — useful for local dev, not acceptable in production.

## Deploy
```bash
# From the repo root
vercel link           # pick the landing project
vercel --prod
```

Or: push to the configured GitHub branch — Vercel auto-builds.

## Customization notes
- Copy / ASO messaging lives in `src/app/page.tsx`. Keep the hero under 9 words.
- Privacy and Terms pages are **not** scaffolded yet — link them to Notion / a static route once legal review is complete (`docs/legal/` in the parent repo has the drafts).
- OG image (`/og-image.png`) needs to be exported at 1200×630. Use the same gradient + hero text as the site.
- The `50% off launch week` promise in the copy must be matched by a real App Store promo code at release. Coordinate with `docs/store/app-store-listing.md` promotional text.

## Not included (intentional)
- Analytics (add Plausible or GA4 via a snippet in `layout.tsx` before launch)
- A/B testing (use Vercel's feature flags if needed)
- Blog / CMS (out of Phase 4 scope)
