# PHANTOM

### A little less feed. A lot more signal.

**PHANTOM resurrects the spirit of Bulletin Board Systems for the modern web.** It is a community first network built around intentional rooms, live conversations, and a shared knowledge archive, not an endless algorithmic feed.

## Visit PHANTOM

[**Open the live PHANTOM app**](https://phantom-gkn8.onrender.com)

[**Try the interactive demo**](https://phantom-gkn8.onrender.com/demo)

[View the source code](https://github.com/devshieldhq/phantom)

The demo is open to everyone. No account or setup is needed. Follow the guided tour to join a sample room, send a local message, and save a field note. Search the knowledge archive and explore the room directory. Demo activity is temporary, runs entirely in the browser, and is not stored in the main community database.

The main application is the live Supabase backed experience. Sign in is required for joining rooms, posting persistent messages, publishing archive entries, and reporting content.

## Product experience

- **Community rooms:** public spaces for introductions, building, discovery, and conversation.
- **Live conversations:** persistent room messages with Supabase Realtime updates.
- **Knowledge archive:** publish, browse, and search public entries worth preserving.
- **Community safety:** report messages and archive entries for moderation review.
- **Open entry:** try the interactive demo without creating an account.
- **Responsive interface:** a modern community workspace designed for desktop and mobile.

## Built with

- Next.js App Router, React, and TypeScript
- Tailwind CSS and Lucide icons
- Supabase Auth, Postgres, Row Level Security, and Realtime
- Render

## Local development

1. Install Node.js 20 or newer.
2. Clone this repository and install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local`.
4. Configure the public Supabase project values:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   # Optional legacy fallback when the publishable key is not set:
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

The interactive demo at `/demo` runs independently of Supabase configuration. The main application requires a configured Supabase project for its persistent features.

Apply the SQL migrations in `supabase/migrations` to a fresh Supabase project in order. Configure the Supabase Auth email provider and add local and deployed callback URLs to the allowed redirect URLs.

## Security

- Authorization is enforced through Supabase Row Level Security, not UI checks alone.
- Never expose service role or secret keys in browser code.
- `SUPABASE_SECRET_KEY` is server only.
- The public publishable key is preferred; the anon key is supported as a fallback.
- Public rooms and public archive entries are readable without signing in.
- Joining rooms, posting messages, publishing archive entries, and submitting reports require authentication.
- Keep private content out of public caches and offline storage.

## Kiro and project specifications

The root `.kiro` directory contains PHANTOM product steering, platform requirements, and the implementation task plan. See [the Kiro usage write-up](docs/kiro-usage.md) for an honest summary of the Kiro workflow and its limits. The [submission checklist](docs/submission-checklist.md) tracks remaining competition work.

## Current development status

The interactive demo is available without authentication. The main application includes the room directory, authentication foundation, room membership, persistent messages, realtime updates, public archive, and report intake.

Further work includes moderator review and removal tools, server enforced rate limits, offline archive and draft sync, AI assisted summaries, multiplayer experiences, and full end to end QA. The guest demo is a local preview; authentication, database permissions, realtime delivery, and moderation still require end to end verification.

## Competition build notes

PHANTOM is a modern resurrection of the Bulletin Board System: a place where people intentionally gather, exchange knowledge, and preserve useful information. The project keeps the social intimacy of early online communities while using a modern web stack.

See `.kiro/specs/phantom-platform` for product requirements and implementation notes.

## License

MIT. See [LICENSE](LICENSE).
