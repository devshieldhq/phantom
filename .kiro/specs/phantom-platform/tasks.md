# Build Tasks — execution order

## Sprint 0: boot
- [x] Install dependencies and verify Next.js production build.
- [x] Configure dedicated PHANTOM Supabase project and Render environment variables.
- [x] Add schema migrations and RLS policies.

## Sprint 1: core community
- [x] Profiles and email magic-link authentication foundation.
- [x] Rooms schema, seed rooms, and live public room directory.
- [x] Membership join/leave using authenticated Supabase operations.
- [x] Messages schema and room-scoped Supabase Realtime subscription.
- [x] Room chat UI with database persistence and reload recovery.

## Sprint 2: archive and safety
- [x] Archive schema, create/list/search public entries.
- [x] Report content intake with reporter-only RLS visibility.
- [ ] Moderator review queue and removal actions.
- [ ] Server-enforced rate limits and upload validation.

## Sprint 3: differentiation
- [ ] Offline public archive cache and IndexedDB draft queue.
- [ ] AI summary adapter and attribution.
- [ ] Turn-based multiplayer terminal game.

## Final
- [ ] Mobile and accessibility pass.
- [ ] Test auth, RLS, realtime, reporting, and offline cases end-to-end.
- [ ] Verify deployment and record a clean demo.
- [ ] Update Devpost story, architecture, and demo links.

> Items marked complete have been implemented in code/schema; end-to-end browser verification is still required before calling the MVP competition-ready.
