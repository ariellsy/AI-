create schema if not exists private;
create table private.membership_admin_settings (email text primary key);
alter table private.membership_admin_settings enable row level security;
revoke all on private.membership_admin_settings from public,anon,authenticated;
create policy deny_direct_access on private.membership_admin_settings as restrictive for all to anon,authenticated using(false) with check(false);
create table public.membership_applications (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now() + interval '1 year'),
 name text not null check (char_length(trim(name)) between 1 and 80),
 phone text not null check (phone ~ '^\+?[0-9() -]{8,20}$' and char_length(regexp_replace(phone,'[^0-9]','','g')) >= 8),
 email text check (email is null or (char_length(email)<=254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')),
 interests text not null default '' check (char_length(interests)<=100),
 privacy_consent boolean not null check (privacy_consent),
 marketing_consent boolean not null default false,
 status text not null default 'new' check (status in ('new','contacted','completed'))
);
create index membership_applications_created_at_idx on public.membership_applications(created_at desc);
create index membership_applications_expires_at_idx on public.membership_applications(expires_at);
create index membership_applications_status_idx on public.membership_applications(status,created_at desc);
alter table public.membership_applications enable row level security;
revoke all on public.membership_applications from anon,authenticated;
grant insert(id,name,phone,email,interests,privacy_consent,marketing_consent) on public.membership_applications to anon;
grant select on public.membership_applications to authenticated;
grant update(status) on public.membership_applications to authenticated;
create function private.is_membership_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from auth.users u join private.membership_admin_settings a on lower(u.email)=lower(a.email) where u.id=(select auth.uid()) and u.email_confirmed_at is not null);
$$;
revoke all on function private.is_membership_admin() from public,anon;
grant usage on schema private to authenticated;
grant execute on function private.is_membership_admin() to authenticated;
create policy applicant_insert on public.membership_applications for insert to anon with check (privacy_consent=true and status='new');
create policy admin_read on public.membership_applications for select to authenticated using ((select private.is_membership_admin()) and expires_at>now());
create policy admin_update on public.membership_applications for update to authenticated using ((select private.is_membership_admin()) and expires_at>now()) with check ((select private.is_membership_admin()) and expires_at>now());
create extension if not exists pg_cron;
select cron.schedule('membership-retention-cleanup','0 * * * *',$$delete from public.membership_applications where expires_at<=now()$$);
