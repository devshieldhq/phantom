-- PHANTOM report intake and Data API access for the core community MVP.
-- Applied to project xsnmteskpdguamrofsfx as phantom_reports_and_core_access.

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid references public.messages(id) on delete cascade,
  archive_entry_id uuid references public.archive_entries(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 80),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  constraint report_has_target check (
    (message_id is not null and archive_entry_id is null) or
    (message_id is null and archive_entry_id is not null)
  )
);

create index if not exists content_reports_status_created_idx
  on public.content_reports(status, created_at desc);
create index if not exists content_reports_reporter_idx
  on public.content_reports(reporter_id, created_at desc);

alter table public.content_reports enable row level security;

drop policy if exists "members can submit reports" on public.content_reports;
drop policy if exists "reporters can view own reports" on public.content_reports;

create policy "members can submit reports" on public.content_reports
  for insert to authenticated
  with check (reporter_id = (select auth.uid()));

create policy "reporters can view own reports" on public.content_reports
  for select to authenticated
  using (reporter_id = (select auth.uid()));

grant select, insert on public.content_reports to authenticated;
grant select on public.rooms, public.room_members, public.messages, public.profiles, public.archive_entries to anon, authenticated;
grant insert on public.room_members, public.messages, public.archive_entries to authenticated;
grant delete on public.room_members to authenticated;
grant update on public.profiles, public.archive_entries to authenticated;
