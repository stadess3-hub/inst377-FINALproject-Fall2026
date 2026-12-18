begin;
create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  breed_id text not null check (char_length(breed_id) between 1 and 30),
  breed_name text not null check (char_length(breed_name) between 1 and 150),
  image_url text,
  created_at timestamptz not null default now(),
  primary key (user_id, breed_id)
);
alter table public.favorites enable row level security;
revoke all on public.favorites from anon, authenticated;
grant select, insert, delete on public.favorites to authenticated;
create policy "Read own favorites" on public.favorites for select to authenticated using ((select auth.uid()) = user_id);
create policy "Save own favorites" on public.favorites for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Remove own favorites" on public.favorites for delete to authenticated using ((select auth.uid()) = user_id);
commit;
