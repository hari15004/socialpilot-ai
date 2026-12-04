# SocialPilot AI

A post-aware social inbox and automation dashboard.

## Product principles
- Replies must use the exact post/reel context and verified post-specific knowledge.
- Never invent prices, sizes, availability, delivery details, or policies.
- Generate a public comment reply and a related DM only where the platform's official APIs permit it.
- Use official platform APIs and webhooks only. No scraping, session-cookie automation, or API-limit bypasses.

## Current status
This repository starts with the Next.js dashboard foundation. Platform integrations, database persistence, post knowledge management, and AI reply generation are not connected yet.

## Meta webhook (connectivity stage)

The callback URL is https://YOUR-VERCEL-DOMAIN/api/webhooks/meta.

Set these Vercel environment variables before configuring the Meta webhook:
- META_APP_SECRET: the Meta app secret (keep private).
- META_WEBHOOK_VERIFY_TOKEN: a long random string you create; use the exact same value in Meta's webhook verification form.

The GET endpoint handles Meta's webhook challenge. The POST endpoint validates X-Hub-Signature-256 using the app secret and acknowledges valid events. This is only the secure connectivity foundation: events are not yet saved or replied to. Do not enable live automation until durable storage, event processing, and human-safe reply rules are implemented.

After adding/changing environment variables, redeploy the Vercel project.

## Local development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill only credentials for approved integrations.

## Deployment
Import this repository into Vercel. The dashboard can run on Vercel's free tier subject to its current usage limits. Webhook and platform API availability, account eligibility, quotas, and messaging permissions are controlled by each platform. A free deployment cannot guarantee unlimited or always-on processing.

## Platform notes
- Instagram and Facebook: Meta app review, account type, permissions, and webhook setup may be required.
- YouTube: official APIs support comment workflows; YouTube does not provide a general creator-to-viewer DM API.
- TikTok: API access and messaging/comment capabilities depend on approved products and permissions.
