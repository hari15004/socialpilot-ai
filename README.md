# SocialPilot AI

A post-aware social inbox and automation dashboard.

## Product principles
- Replies must use the exact post/reel context and verified post-specific knowledge.
- Never invent prices, sizes, availability, delivery details, or policies.
- Generate a public comment reply and a related DM only where the platform's official APIs permit it.
- Use official platform APIs and webhooks only. No scraping, session-cookie automation, or API-limit bypasses.

## Current status
- Next.js dashboard foundation is deployed on Vercel.
- Meta webhook GET verification and POST signature validation are implemented.
- Instagram comment webhook events are now captured in a private Supabase inbox with duplicate-event protection.
- Automatic replies are intentionally not enabled yet. The post knowledge base, safe reply decision logic, and Graph API reply sender must be connected and tested before activation.

## Meta webhook

Callback URL: https://YOUR-VERCEL-DOMAIN/api/webhooks/meta

Required Vercel environment variables:
- META_APP_SECRET: Meta app secret (keep private).
- META_WEBHOOK_VERIFY_TOKEN: same value entered in Meta webhook verification.
- SUPABASE_URL: Supabase project URL.
- SUPABASE_SERVICE_ROLE_KEY: Supabase service-role key (server-only; never expose in browser code).

### Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy the project URL and service-role key into Vercel Environment Variables.
4. Redeploy Vercel after adding the variables.

The webhook verifies Meta's HMAC signature, extracts Instagram `comments` events, ignores comments authored by the connected account, and stores events idempotently. It does not publish replies yet.

Meta may require App Review/Advanced Access and the connected account's required permissions before live comment notifications are delivered. Subscribe to the Instagram `comments` webhook field in the Meta dashboard.

## Local development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill only credentials for approved integrations.

## Deployment
Import this repository into Vercel. The dashboard can run on Vercel's free tier subject to its current usage limits. Platform API availability, account eligibility, quotas, and messaging permissions are controlled by each platform. A free deployment cannot guarantee unlimited or always-on processing.

## Platform notes
- Instagram and Facebook: Meta app review, account type, permissions, and webhook setup may be required.
- YouTube: official APIs support comment workflows; YouTube does not provide a general creator-to-viewer DM API.
- TikTok: API access and messaging/comment capabilities depend on approved products and permissions.
