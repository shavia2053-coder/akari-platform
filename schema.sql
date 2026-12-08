create table if not exists public.student_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.student_state enable row level security;
revoke all on public.student_state from anon;
grant select, insert, update, delete on public.student_state to authenticated;
create policy "Read own state" on public.student_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own state" on public.student_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own state" on public.student_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own state" on public.student_state for delete to authenticated using ((select auth.uid()) = user_id);
