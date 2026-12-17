-- ============================================================================
-- Portfolio Felipe Rojas — Supabase Schema & RLS Security Setup
-- ============================================================================
-- Run this script directly in the Supabase SQL Editor.
-- It is idempotent and safe to re-run.
-- ============================================================================

-- 1. Ensure pgcrypto is available for gen_random_uuid()
create extension if not exists "pgcrypto";

-- 2. Create contact_messages table with strict validation constraints
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now(),

  constraint contact_messages_name_check
    check (char_length(trim(name)) between 1 and 120),
  constraint contact_messages_email_check
    check (
      char_length(trim(email)) between 3 and 254
      and trim(email) ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'
    ),
  constraint contact_messages_subject_check
    check (char_length(trim(subject)) between 1 and 200),
  constraint contact_messages_message_check
    check (char_length(trim(message)) between 1 and 5000)
);

-- 3. Index for browsing recent submissions efficiently in the Supabase Dashboard
create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

-- 4. Enable Row Level Security (RLS)
alter table public.contact_messages enable row level security;

-- 5. Harden table-level privileges (least privilege: INSERT only for public/anon/authenticated)
revoke all on table public.contact_messages from public, anon, authenticated;
grant insert on table public.contact_messages to anon, authenticated;

-- 6. Idempotent INSERT-only RLS policy
-- NOTE: Intentionally NO SELECT, UPDATE, or DELETE policies are created for
-- `public`, `anon`, or `authenticated` roles. Only `service_role` and
-- Supabase Dashboard administrators can read or manage submitted messages.
drop policy if exists "Allow anonymous contact form inserts" on public.contact_messages;

create policy "Allow anonymous contact form inserts"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 1 and 120
    and char_length(trim(email)) between 3 and 254
    and trim(email) ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]{2,}$'
    and char_length(trim(subject)) between 1 and 200
    and char_length(trim(message)) between 1 and 5000
  );
