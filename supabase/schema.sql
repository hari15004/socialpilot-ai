-- SocialPilot AI: durable Meta webhook inbox
-- Run this once in Supabase SQL Editor.

create table if not exists public.meta_webhook_events (
  id bigint generated always as identity primary key,
  event_key text not null unique,
  platform text not null,
  event_type text not null,
  account_id text,
  comment_id text,
  media_id text,
  comment_text text,
  commenter_id text,
  commenter_username text,
  parent_comment_id text,
  media_product_type text,
  event_timestamp timestamptz,
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_status text not null default 'pending'
    check (processing_status in ('pending', 'processing', 'replied', 'needs_human', 'failed'))
);

create index if not exists meta_webhook_events_pending_idx
  on public.meta_webhook_events (received_at)
  where processing_status = 'pending';

create index if not exists meta_webhook_events_media_idx
  on public.meta_webhook_events (media_id);

alter table public.meta_webhook_events enable row level security;

-- No public/anon policies are created. Only the server-side service role
-- (stored in Vercel environment variables) can write/read this inbox.
