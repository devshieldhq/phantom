# PHANTOM
### The internet never really dies.

PHANTOM is a modern resurrection of Bulletin Board Systems (BBS): a community-first digital space with terminal-inspired rooms, live conversations, and a shared knowledge archive.

## What works in the current core build

- Public room directory backed by Supabase
- Email magic-link sign-in foundation and auth-aware UI
- Authenticated join/leave for public rooms
- Persistent room messages with Supabase Realtime updates
- Public knowledge archive: publish, browse, and search entries
- Content report intake for messages and archive entries
- Responsive terminal-inspired dashboard

**Still in progress:** moderator review/removal tools, server-enforced rate limits, offline archive and draft sync, AI summaries, multiplayer game, and full end-to-end QA.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS + Lucide
- Supabase Auth, Postgres, Row Level Security, and Realtime
- Render web service

## Local setup

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set the Supabase project URL and publishable key:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (preferred)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (optional fallback if the publishable key is not set)
5. Run `npm run dev`.

Apply the SQL migrations in `supabase/migrations` to a fresh Supabase project in order. Configure the Supabase Auth email provider and add your local/deployed callback URLs to the allowed redirect URLs.

## Security principles

- Enforce authorization with Supabase RLS, not UI checks alone.
- Never expose service-role or secret keys in browser code.
- Public rooms and public archive entries are readable without signing in.
- Joining rooms, posting messages, publishing archive entries, and submitting reports require authentication.
- Users can only view their own report submissions.
- Keep private content out of public caches and offline storage.

## Build plan

See [project tasks](.kiro/specs/phantom-platform/tasks.md) for current implementation status and remaining work.

## Deployment

PHANTOM is deployed on Render: https://phantom-gkn8.onrender.com
