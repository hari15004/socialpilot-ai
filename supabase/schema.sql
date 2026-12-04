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

-- Verified, post-specific reply knowledge. FAQ answers are manually approved facts;
-- the webhook only replies when exactly one enabled keyword rule matches.
create table if not exists public.instagram_post_knowledge (
  id bigint generated always as identity primary key,
  media_id text not null unique,
  account_id text,
  post_label text not null,
  product_name text,
  verified_facts jsonb not null default '{}'::jsonb,
  faq jsonb not null default '[]'::jsonb,
  reply_tone text not null default 'friendly',
  allow_public_replies boolean not null default false,
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists instagram_post_knowledge_account_idx
  on public.instagram_post_knowledge(account_id);
alter table public.instagram_post_knowledge enable row level security;

create table if not exists public.socialpilot_automation_settings (
  id boolean primary key default true check (id = true),
  instagram_comment_replies_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.socialpilot_automation_settings (id, instagram_comment_replies_enabled)
values (true, false)
on conflict (id) do nothing;
alter table public.socialpilot_automation_settings enable row level security;

alter table public.meta_webhook_events
  add column if not exists reply_text text,
  add column if not exists reply_sent_at timestamptz,
  add column if not exists error_code text;
