create table if not exists admin_overrides (
  id                          text primary key default 'singleton',
  base_fare_economy_kobo      integer not null default 195000,
  base_fare_business_kobo     integer not null default 455000,
  base_fare_first_kobo        integer not null default 1040000,
  base_fare_premium_kobo      integer not null default 1950000,
  surcharge_7d_bps            integer not null default 3000,
  surcharge_24h_additional_bps integer not null default 2500,
  traffic_rate_kobo_per_min   integer not null default 2750,
  app_fee_bps                 integer not null default 1500,
  vat_bps                     integer not null default 750,
  updated_at                  timestamptz not null default now(),
  constraint admin_overrides_singleton check (id = 'singleton')
);

-- Seed the singleton row on first migration
insert into admin_overrides (id) values ('singleton')
on conflict (id) do nothing;

-- ─── Routes ───────────────────────────────────────────────────────────────────

create table if not exists routes (
  id                      uuid primary key default uuid_generate_v4(),
  origin                  text not null,
  destination             text not null,
  distance_km              numeric(8,2) not null check (distance_km > 0),
  estimated_duration_min  integer not null check (estimated_duration_min > 0),
  vehicle_model           vehicle_model_enum not null,
  available_seats         integer not null default 0 check (available_seats >= 0),
  departure_time          timestamptz not null,
  active                  boolean not null default true,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index if not exists idx_routes_active
  on routes (active);

create index if not exists idx_routes_departure
  on routes (departure_time);

create index if not exists idx_routes_origin_destination
  on routes (origin, destination);

-- Auto-update updated_at on routes
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger routes_updated_at
  before update on routes
  for each row execute procedure touch_updated_at();
