-- Migration: 20260622000019_b12_glydn_locations.sql
-- Step 20 / B12: glydn_locations table + minimal Nigeria MVP seed
-- Full 774-LGA seed = Phase 2. MVP: 36 states + FCT + major motor parks for top routes.

CREATE TABLE IF NOT EXISTS glydn_locations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  short_name      text,
  location_type   text NOT NULL,  -- STATE | LGA | MOTOR_PARK | BOARDING_POINT | DESTINATION
  state_code      text,
  lga_name        text,
  latitude        numeric(10, 7),
  longitude       numeric(10, 7),
  is_active       boolean NOT NULL DEFAULT true,
  region_code     text NOT NULL DEFAULT 'NG',
  search_vector   tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(name, '') || ' ' || coalesce(short_name, '') || ' ' || coalesce(lga_name, ''))
  ) STORED,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS glydn_locations_search_idx
  ON glydn_locations USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS glydn_locations_type_active_idx
  ON glydn_locations (location_type, is_active);

ALTER TABLE glydn_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "glydn_locations_public_read" ON glydn_locations;
CREATE POLICY "glydn_locations_public_read"
  ON glydn_locations FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "glydn_locations_admin_all" ON glydn_locations;
CREATE POLICY "glydn_locations_admin_all"
  ON glydn_locations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role IN ('super', 'lead', 'admin', 'staff')
    )
  );

-- ─── Seed: 36 States + FCT ────────────────────────────────────────────────────
INSERT INTO glydn_locations (name, short_name, location_type, state_code, latitude, longitude) VALUES
  ('Abia', 'AB', 'STATE', 'AB', 5.4527, 7.5248),
  ('Adamawa', 'AD', 'STATE', 'AD', 9.3265, 12.3984),
  ('Akwa Ibom', 'AK', 'STATE', 'AK', 5.0076, 7.8537),
  ('Anambra', 'AN', 'STATE', 'AN', 6.2101, 6.9347),
  ('Bauchi', 'BA', 'STATE', 'BA', 10.3158, 9.8442),
  ('Bayelsa', 'BY', 'STATE', 'BY', 4.7719, 6.0699),
  ('Benue', 'BE', 'STATE', 'BE', 7.1906, 8.1299),
  ('Borno', 'BO', 'STATE', 'BO', 11.8846, 13.1520),
  ('Cross River', 'CR', 'STATE', 'CR', 5.9631, 8.3311),
  ('Delta', 'DE', 'STATE', 'DE', 5.6799, 5.9860),
  ('Ebonyi', 'EB', 'STATE', 'EB', 6.2649, 8.0137),
  ('Edo', 'ED', 'STATE', 'ED', 6.5244, 5.8987),
  ('Ekiti', 'EK', 'STATE', 'EK', 7.7190, 5.3110),
  ('Enugu', 'EN', 'STATE', 'EN', 6.4583, 7.5464),
  ('Federal Capital Territory', 'FCT', 'STATE', 'FC', 8.8897, 7.1860),
  ('Gombe', 'GO', 'STATE', 'GO', 10.2791, 11.1672),
  ('Imo', 'IM', 'STATE', 'IM', 5.5720, 7.0588),
  ('Jigawa', 'JI', 'STATE', 'JI', 12.2280, 9.5616),
  ('Kaduna', 'KD', 'STATE', 'KD', 10.5222, 7.4383),
  ('Kano', 'KN', 'STATE', 'KN', 12.0022, 8.5919),
  ('Katsina', 'KT', 'STATE', 'KT', 12.9816, 7.6191),
  ('Kebbi', 'KB', 'STATE', 'KB', 12.4539, 4.1975),
  ('Kogi', 'KO', 'STATE', 'KO', 7.7337, 6.6906),
  ('Kwara', 'KW', 'STATE', 'KW', 8.9669, 4.5874),
  ('Lagos', 'LA', 'STATE', 'LA', 6.5244, 3.3792),
  ('Nasarawa', 'NA', 'STATE', 'NA', 8.4994, 8.1997),
  ('Niger', 'NI', 'STATE', 'NI', 9.9309, 5.5983),
  ('Ogun', 'OG', 'STATE', 'OG', 7.1608, 3.3490),
  ('Ondo', 'ON', 'STATE', 'ON', 7.2500, 5.1950),
  ('Osun', 'OS', 'STATE', 'OS', 7.5629, 4.5200),
  ('Oyo', 'OY', 'STATE', 'OY', 7.8500, 3.9300),
  ('Plateau', 'PL', 'STATE', 'PL', 9.2182, 9.5179),
  ('Rivers', 'RI', 'STATE', 'RI', 4.8396, 6.9112),
  ('Sokoto', 'SO', 'STATE', 'SO', 13.0622, 5.2339),
  ('Taraba', 'TA', 'STATE', 'TA', 7.8694, 11.3594),
  ('Yobe', 'YO', 'STATE', 'YO', 12.2939, 11.4390),
  ('Zamfara', 'ZA', 'STATE', 'ZA', 12.1702, 6.6617)
ON CONFLICT DO NOTHING;

-- ─── Seed: Major Motor Parks (top MVP corridors) ──────────────────────────────
INSERT INTO glydn_locations (name, short_name, location_type, state_code, lga_name, latitude, longitude) VALUES
  -- Lagos
  ('Ojota Motor Park', 'Ojota', 'MOTOR_PARK', 'LA', 'Kosofe', 6.5850, 3.3864),
  ('Mile 2 Motor Park', 'Mile 2', 'MOTOR_PARK', 'LA', 'Amuwo-Odofin', 6.4706, 3.3040),
  ('Fadeyi Motor Park', 'Fadeyi', 'MOTOR_PARK', 'LA', 'Lagos Island', 6.5109, 3.3700),
  ('Berger Motor Park', 'Berger Lagos', 'MOTOR_PARK', 'LA', 'Kosofe', 6.6140, 3.3680),
  -- Abuja
  ('Utako Motor Park', 'Utako', 'MOTOR_PARK', 'FC', 'Abuja Municipal', 9.0840, 7.4706),
  ('Jabi Motor Park', 'Jabi', 'MOTOR_PARK', 'FC', 'Abuja Municipal', 9.0705, 7.4226),
  ('Mararaba Motor Park', 'Mararaba', 'MOTOR_PARK', 'NA', 'Karu', 8.8823, 7.5309),
  -- Kano
  ('Kano Central Motor Park', 'Kano Central', 'MOTOR_PARK', 'KN', 'Kano Municipal', 12.0022, 8.5919),
  ('Tundun Wada Motor Park', 'Tundun Wada', 'MOTOR_PARK', 'KN', 'Fagge', 11.9942, 8.5195),
  -- Port Harcourt
  ('Rumuola Motor Park', 'Rumuola PH', 'MOTOR_PARK', 'RI', 'Port Harcourt', 4.8141, 7.0134),
  ('Mile 3 Motor Park Port Harcourt', 'Mile 3 PH', 'MOTOR_PARK', 'RI', 'Port Harcourt', 4.8006, 6.9998),
  -- Enugu
  ('Enugu Metro Motor Park', 'Enugu Metro', 'MOTOR_PARK', 'EN', 'Enugu North', 6.4483, 7.4968),
  -- Ibadan
  ('Challenge Motor Park Ibadan', 'Challenge Ibadan', 'MOTOR_PARK', 'OY', 'Ibadan Southwest', 7.3775, 3.8969),
  ('New Garage Motor Park Ibadan', 'New Garage', 'MOTOR_PARK', 'OY', 'Ibadan Southwest', 7.3792, 3.9046),
  -- Benin City
  ('Uselu Motor Park', 'Uselu', 'MOTOR_PARK', 'ED', 'Egor', 6.3618, 5.6454),
  -- Owerri
  ('Owerri Motor Park', 'Owerri Central', 'MOTOR_PARK', 'IM', 'Owerri Municipal', 5.4836, 7.0338),
  -- Kaduna
  ('Kawo Motor Park Kaduna', 'Kawo', 'MOTOR_PARK', 'KD', 'Kaduna North', 10.5562, 7.4373),
  -- Warri
  ('Effurun Motor Park', 'Effurun', 'MOTOR_PARK', 'DE', 'Uvwie', 5.5734, 5.7895),
  -- Calabar
  ('Calabar Motor Park', 'Calabar Central', 'MOTOR_PARK', 'CR', 'Calabar Municipal', 4.9502, 8.3227),
  -- Makurdi
  ('Wadata Motor Park Makurdi', 'Wadata', 'MOTOR_PARK', 'BE', 'Makurdi', 7.7359, 8.5222)
ON CONFLICT DO NOTHING;