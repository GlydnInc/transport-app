-- Migration: 003_create_profiles_and_bookings.sql

-- ─── Profiles ─────────────────────────────────────────────────────────────────

create table if not exists profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  phone         text,
  email         text unique,
  avatar_url    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on profiles
  for each row execute procedure touch_updated_at();

-- Auto-create profile row on new Supabase auth user
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ─── Bookings ─────────────────────────────────────────────────────────────────

create table if not exists bookings (
  id                uuid primary key default uuid_generate_v4(),
  user_id            uuid not null references profiles (id) on delete restrict,
  route_id           uuid not null references routes (id) on delete restrict,
  seat_class         seat_class_enum not null,
  trip_type          trip_type_enum not null,
  luggage_tier        luggage_tier_enum not null default 'NONE',
  passenger_count    integer not null default 1 check (passenger_count between 1 and 10),
  fare_kobo          integer not null check (fare_kobo > 0),
  breakdown          jsonb not null default '{}'::jsonb,
  booking_status     booking_status_enum not null default 'PENDING',
  payment_status     payment_status_enum not null default 'UNPAID',
  payment_reference  text unique,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_bookings_user_id
  on bookings (user_id);

create index if not exists idx_bookings_route_id
  on bookings (route_id);

create index if not exists idx_bookings_booking_status
  on bookings (booking_status);

create index if not exists idx_bookings_payment_reference
  on bookings (payment_reference)
  where payment_reference is not null;

create trigger bookings_updated_at
  before update on bookings
  for each row execute procedure touch_updated_at();
