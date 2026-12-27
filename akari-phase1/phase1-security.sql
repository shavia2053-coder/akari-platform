-- Run once in the EXISTING Akari project's SQL Editor after taking a backup.
-- Idempotent; preserves all existing student_state rows and user IDs.
begin;
create table if not exists public.student_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.student_state enable row level security;
revoke all on public.student_state from anon, public;
grant select, insert, update, delete on public.student_state to authenticated;
drop policy if exists "Read own state" on public.student_state;
drop policy if exists "Insert own state" on public.student_state;
drop policy if exists "Update own state" on public.student_state;
drop policy if exists "Delete own state" on public.student_state;
create policy "Read own state" on public.student_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own state" on public.student_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own state" on public.student_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own state" on public.student_state for delete to authenticated using ((select auth.uid()) = user_id);
-- Abort instead of silently overriding any additional custom policies.
do $$ begin
 if exists (select 1 from pg_policies where schemaname='public' and tablename='student_state'
    and policyname not in ('Read own state','Insert own state','Update own state','Delete own state')) then
   raise exception 'Unexpected student_state policy; review manually before applying security migration.';
 end if;
end $$;
commit;
select policyname, cmd, roles from pg_policies where schemaname='public' and tablename='student_state' order by policyname;
