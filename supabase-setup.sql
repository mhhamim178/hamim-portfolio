-- 1) Create a table for the portfolio's editable content.
create table if not exists public.portfolio_content (
  id integer primary key check (id = 1),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

-- Visitors can read the public portfolio content.
drop policy if exists "Public can read portfolio" on public.portfolio_content;
create policy "Public can read portfolio"
on public.portfolio_content for select
to anon, authenticated
using (true);

-- IMPORTANT: Replace this email with the email address you will use for admin login.
-- Only that signed-in account can insert or update the portfolio content.
drop policy if exists "Only portfolio owner can insert" on public.portfolio_content;
create policy "Only portfolio owner can insert"
on public.portfolio_content for insert
to authenticated
with check ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "Only portfolio owner can update" on public.portfolio_content;
create policy "Only portfolio owner can update"
on public.portfolio_content for update
to authenticated
using ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL')
with check ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

-- Initial row. The website also has fallback content in content.js.
insert into public.portfolio_content (id, content)
values (1, '{}'::jsonb)
on conflict (id) do nothing;
