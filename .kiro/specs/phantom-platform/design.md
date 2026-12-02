# PHANTOM Platform Design

## Product intent

PHANTOM brings the social pattern of Bulletin Board Systems into a modern community network. People choose focused rooms, contribute to conversations, and preserve useful knowledge in a searchable archive. The product deliberately avoids an algorithmic infinite feed.

## Main application

- Next.js App Router renders the landing page, authentication routes, and community workspace.
- Supabase Auth provides member identity.
- Supabase Postgres stores profiles, rooms, memberships, messages, archive entries, and content reports.
- Row Level Security is the authorization boundary for database access.
- Supabase Realtime streams new room messages to connected members.
- Render hosts the public application.

The browser UI is not the security boundary. Membership and content permissions must remain enforced by database policies. Secret credentials stay on the server.

## Guest demonstration

The `/demo` route is an isolated, browser-only preview. It uses clearly identified sample rooms, sample conversations, and sample field notes. Guest messages, memberships, and saved notes are temporary local state. They are not written to Supabase and must never be presented as live community activity.

The guided tour demonstrates three product ideas:
1. Join a focused room.
2. Contribute a message to that room.
3. Open and save a useful field note.

The preview must not claim that messages are encrypted, that sample member counts are live, or that local guest actions are persistent.

## Interaction principles

- Every primary demo action should produce a visible state change.
- A guest must join a room before sending a message in it.
- Archive search should filter the sample notes.
- Field notes should be readable and savable within the guest session.
- The demo should explain how to enter the authenticated main network.
- Controls should remain keyboard accessible and usable on narrow screens.

## Known boundaries

The guest preview is not a substitute for end-to-end verification of authentication, database permissions, realtime delivery, moderation, or persistence. Those require testing against the deployed Supabase-backed application.
