-- Run in the Supabase SQL editor for a new guestbook.
create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null default '',
  drawing text,
  created_at timestamptz not null default now()
);

alter table public.guestbook_entries enable row level security;

grant select, insert on public.guestbook_entries to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'guestbook_entries'
      and policyname = 'Read guestbook entries'
  ) then
    create policy "Read guestbook entries" on public.guestbook_entries
      for select to anon, authenticated using (true);
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'guestbook_entries'
      and policyname = 'Add guestbook entries'
  ) then
    create policy "Add guestbook entries" on public.guestbook_entries
      for insert to anon, authenticated with check (
        char_length(name) between 1 and 60
        and char_length(message) <= 500
        and (drawing is null or (
          char_length(drawing) <= 240000
          and drawing like 'data:image/png;base64,%'
        ))
        and (char_length(trim(message)) > 0 or drawing is not null)
      );
  end if;
end
$$;
