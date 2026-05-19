-- Migration: 004_rpc_functions_and_rls.sql

-- ─── RPC: decrement_seats ─────────────────────────────────────────────────────

create or replace function decrement_seats(p_route_id uuid, p_count integer)
returns void language plpgsql security definer as $$
begin
  update routes
  set available_seats = available_seats - p_count
  where id = p_route_id
    and available_seats >= p_count
    and active = true;

  -- If no row was updated, seats were insufficient or route inactive
  if not found then
    raise exception 'SEATS_UNAVAILABLE'
      using hint = 'Route has insufficient seats or is inactive.';
  end if;
end;
$$;

-- ─── RPC: increment_seats ─────────────────────────────────────────────────────

create or replace function increment_seats(p_route_id uuid, p_count integer)
returns void language plpgsql security definer as $$
begin
  update routes
  set available_seats = available_seats + p_count
  where id = p_route_id;

  if not found then
    raise exception 'ROUTE_NOT_FOUND'
      using hint = 'Route ID does not exist.';
  end if;
end;
$$;

-- ─── RLS: Enable on all tables ────────────────────────────────────────────────

alter table admin_overrides enable row level security;
alter table routes          enable row level security;
alter table profiles        enable row level security;
alter table bookings        enable row level security;

-- ─── RLS: admin_overrides ─────────────────────────────────────────────────────

-- Only service role can mutate; authenticated users can read
create policy "admin_overrides_read"
  on admin_overrides for select
  to authenticated
  using (true);

create policy "admin_overrides_service_write"
  on admin_overrides for all
  to service_role
  using (true)
  with check (true);

-- ─── RLS: routes ──────────────────────────────────────────────────────────────

create policy "routes_read_active"
  on routes for select
  to authenticated
  using (active = true);

create policy "routes_service_write"
  on routes for all
  to service_role
  using (true)
  with check (true);

-- ─── RLS: profiles ────────────────────────────────────────────────────────────

create policy "profiles_read_own"
  on profiles for select
  to authenticated
  using (id = auth.uid());

create policy "profiles_update_own"
  on profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles_service_write"
  on profiles for all
  to service_role
  using (true)
  with check (true);

-- ─── RLS: bookings ────────────────────────────────────────────────────────────

create policy "bookings_read_own"
  on bookings for select
  to authenticated
  using (user_id = auth.uid());

create policy "bookings_insert_own"
  on bookings for insert
  to authenticated
  with check (user_id = auth.uid());

-- Users may only cancel their own PENDING bookings directly;
-- all other status transitions go through service_role (server actions)
create policy "bookings_update_own_pending"
  on bookings for update
  to authenticated
  using (user_id = auth.uid() and booking_status = 'PENDING')
  with check (user_id = auth.uid());

create policy "bookings_service_write"
  on bookings for all
  to service_role
  using (true)
  with check (true);
