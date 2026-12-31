do $$ begin
  create type public.reservation_status as enum ('new', 'confirmed', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.reservation_location as enum ('bhavanipuram', 'autonagar');
exception when duplicate_object then null; end $$;

create sequence if not exists public.reservation_number_seq start 3001;

create table if not exists public.table_reservations (
  id uuid primary key default gen_random_uuid(),
  number bigint not null unique default nextval('public.reservation_number_seq'),
  status public.reservation_status not null default 'new',
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  phone text not null check (char_length(phone) between 6 and 32),
  email text not null default '' check (char_length(email) <= 200),
  party_size smallint not null check (party_size between 1 and 30),
  location public.reservation_location not null,
  reserved_date date not null,
  reserved_time text not null check (reserved_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  notes text not null default '' check (char_length(notes) <= 500),
  client_ip_hash text,
  idempotency_key uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists table_reservations_created_idx on public.table_reservations (created_at desc);
create index if not exists table_reservations_status_idx on public.table_reservations (status);
create index if not exists table_reservations_date_idx on public.table_reservations (reserved_date, reserved_time);
create index if not exists table_reservations_ip_idx on public.table_reservations (client_ip_hash, created_at desc);

drop trigger if exists table_reservations_touch on public.table_reservations;
create trigger table_reservations_touch before update on public.table_reservations
  for each row execute function private.touch_updated_at();

create or replace function private.check_reservation_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status and not (
       (old.status = 'new'       and new.status in ('confirmed', 'cancelled'))
    or (old.status = 'confirmed' and new.status in ('completed', 'cancelled'))
  ) then
    raise exception 'invalid reservation status change: % -> %', old.status, new.status
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function private.check_reservation_status() from public, anon, authenticated;

drop trigger if exists table_reservations_status_flow on public.table_reservations;
create trigger table_reservations_status_flow before update of status on public.table_reservations
  for each row execute function private.check_reservation_status();

revoke all on table public.table_reservations from anon, authenticated, public;

grant select on table public.table_reservations to authenticated;
grant update (status) on table public.table_reservations to authenticated;
grant all on table public.table_reservations to service_role;
grant usage, select on sequence public.reservation_number_seq to service_role;

alter table public.table_reservations enable row level security;

drop policy if exists "reservations admin read" on public.table_reservations;
create policy "reservations admin read" on public.table_reservations
  for select to authenticated using ((select private.is_admin()));

drop policy if exists "reservations admin update" on public.table_reservations;
create policy "reservations admin update" on public.table_reservations
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));