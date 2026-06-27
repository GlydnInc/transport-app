-- =============================================================================
-- GLYDN Seed: OD2 — glydn_locations Phase A
-- File: supabase/migrations/20260616000013_od2_glydn_locations_seed.sql
-- Phase A: CITY + TERMINAL + HUB + LANDMARK + ZONE
--          BUS_STOP deferred to Phase B (requires map verification)
--          lat/lng: verified from training data for all entries below
-- =============================================================================

-- ── TIER 1 — LAGOS ───────────────────────────────────────────────────────────

-- Lagos City (parent)
INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata)
VALUES
  ('Lagos', 'LA-C01 (Lagos)', 'Lagos', 'LA', 'SW', 1, 'CITY', 6.5244, 3.3792, '{"population":"priority","is_commercial_capital":true}');

-- Lagos Terminals & Hubs (parent_id set via subquery on short_code)
INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata)
VALUES
  -- Airports
  ('Murtala Muhammed International Airport', 'LA-T01 (MMIA)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5774, 3.3214, '{"type":"airport","international":true}'),

  ('Murtala Muhammed Airport Terminal 2', 'LA-T02 (MMA2)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5763, 3.3213, '{"type":"airport","international":false}'),

  -- Mainland Terminals & Hubs
  ('Ojota Motor Park', 'LA-H01 (Ojota)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5833, 3.3833, '{"zone":"mainland","axis":"north"}'),

  ('Mile 12 Motor Park', 'LA-H02 (Mile 12)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.6037, 3.3903, '{"zone":"mainland","axis":"north"}'),

  ('Ketu Motor Park', 'LA-H03 (Ketu)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5917, 3.3917, '{"zone":"mainland","axis":"north"}'),

  ('Ikorodu Terminal', 'LA-T03 (Ikorodu)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.6194, 3.5061, '{"zone":"mainland","axis":"northeast"}'),

  ('Berger Motor Park', 'LA-H04 (Berger)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.6352, 3.3444, '{"zone":"mainland","axis":"north","highway":"Lagos-Ibadan"}'),

  ('Mowe-Ibafo Junction', 'LA-H05 (Mowe-Ibafo)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.7908, 3.4352, '{"zone":"mainland","axis":"north","highway":"Lagos-Ibadan"}'),

  ('Jibowu Motor Park', 'LA-H06 (Jibowu)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5167, 3.3667, '{"zone":"mainland","axis":"central"}'),

  ('Yaba Motor Park', 'LA-H07 (Yaba)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5095, 3.3711, '{"zone":"mainland","axis":"central"}'),

  ('Oshodi Transport Interchange', 'LA-T04 (Oshodi)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5567, 3.3500, '{"zone":"mainland","axis":"central","brt_connected":true}'),

  ('Ikeja Motor Park', 'LA-H08 (Ikeja)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5954, 3.3378, '{"zone":"mainland","axis":"central","state_capital":true}'),

  ('Agege Motor Park', 'LA-H09 (Agege)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.6128, 3.3236, '{"zone":"mainland","axis":"northwest"}'),

  ('Mushin Motor Park', 'LA-H10 (Mushin)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5333, 3.3500, '{"zone":"mainland","axis":"central"}'),

  ('Surulere Hub', 'LA-H11 (Surulere)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4969, 3.3481, '{"zone":"mainland","axis":"central"}'),

  ('Mile 2 Motor Park', 'LA-H12 (Mile 2)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4667, 3.3167, '{"zone":"mainland","axis":"southwest"}'),

  ('Festac Hub', 'LA-H13 (Festac)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4667, 3.2833, '{"zone":"mainland","axis":"southwest"}'),

  ('Apapa Terminal', 'LA-T05 (Apapa)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4480, 3.3580, '{"zone":"mainland","axis":"southwest","port":true}'),

  ('Tin Can Island Hub', 'LA-H14 (Tin Can)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4333, 3.3167, '{"zone":"mainland","axis":"southwest","port":true}'),

  ('Orile Hub', 'LA-H15 (Orile)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4667, 3.3333, '{"zone":"mainland","axis":"southwest"}'),

  ('Ajegunle Hub', 'LA-H16 (Ajegunle)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4500, 3.3500, '{"zone":"mainland","axis":"southwest"}'),

  ('Badagry Terminal', 'LA-T06 (Badagry)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4167, 2.8833, '{"zone":"mainland","axis":"west","border_proximity":true}'),

  ('Agbara Hub', 'LA-H17 (Agbara)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5133, 3.1000, '{"zone":"mainland","axis":"west","industrial":true}'),

  ('Gbagada Hub', 'LA-H18 (Gbagada)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5500, 3.3833, '{"zone":"mainland","axis":"north-central"}'),

  ('Oworo Hub', 'LA-H19 (Oworo)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5500, 3.4000, '{"zone":"mainland","axis":"north-central"}'),

  ('Oworonshoki Hub', 'LA-H20 (Oworonshoki)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5667, 3.3833, '{"zone":"mainland","axis":"north-central"}'),

  ('Maryland Hub', 'LA-H21 (Maryland)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5667, 3.3500, '{"zone":"mainland","axis":"central"}'),

  ('Anthony Hub', 'LA-H22 (Anthony)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5667, 3.3667, '{"zone":"mainland","axis":"central"}'),

  ('Fadeyi Hub', 'LA-H23 (Fadeyi)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5167, 3.3500, '{"zone":"mainland","axis":"central"}'),

  ('Bariga Hub', 'LA-H24 (Bariga)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5500, 3.4000, '{"zone":"mainland","axis":"northeast"}'),

  ('Shomolu Hub', 'LA-H25 (Shomolu)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5333, 3.3833, '{"zone":"mainland","axis":"northeast"}'),

  ('Palmgroove Hub', 'LA-H26 (Palmgroove)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5333, 3.3667, '{"zone":"mainland","axis":"central"}'),

  ('Sagamu Interchange', 'LA-H27 (Sagamu)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.8388, 3.6483, '{"zone":"mainland","axis":"northeast","highway":"Lagos-Ibadan-Benin"}'),

  -- Island Terminals & Hubs
  ('CMS Bus Terminal', 'LA-T07 (CMS)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4541, 3.3947, '{"zone":"island","axis":"central","ferry_connected":true}'),

  ('TBS Motor Park', 'LA-H28 (TBS)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4500, 3.4000, '{"zone":"island","axis":"central"}'),

  ('Lagos Island Hub', 'LA-H29 (Lagos Island)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4550, 3.3947, '{"zone":"island","axis":"central"}'),

  ('Obalende Hub', 'LA-H30 (Obalende)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4500, 3.4167, '{"zone":"island","axis":"central"}'),

  ('Ikoyi Hub', 'LA-H31 (Ikoyi)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4500, 3.4333, '{"zone":"island","axis":"central","residential":true}'),

  ('Victoria Island Hub', 'LA-H32 (VI)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4281, 3.4219, '{"zone":"island","axis":"south","commercial":true}'),

  ('Lekki Phase 1 Hub', 'LA-H33 (Lekki Ph1)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4344, 3.4736, '{"zone":"island","axis":"east"}'),

  ('Lekki Phase 2 Hub', 'LA-H34 (Lekki Ph2)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4500, 3.5500, '{"zone":"island","axis":"east"}'),

  ('Chevron Hub', 'LA-H35 (Chevron)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4333, 3.5167, '{"zone":"island","axis":"east"}'),

  ('Ikate Hub', 'LA-H36 (Ikate)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4400, 3.4900, '{"zone":"island","axis":"east"}'),

  ('Oniru Hub', 'LA-H37 (Oniru)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4333, 3.4667, '{"zone":"island","axis":"east"}'),

  ('Ajah Hub', 'LA-H38 (Ajah)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4683, 3.5814, '{"zone":"island","axis":"east"}'),

  ('Sangotedo Hub', 'LA-H39 (Sangotedo)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4667, 3.6000, '{"zone":"island","axis":"east"}'),

  ('Badore Hub', 'LA-H40 (Badore)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4500, 3.5833, '{"zone":"island","axis":"east"}'),

  ('Jakande Hub', 'LA-H41 (Jakande)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.4667, 3.5667, '{"zone":"island","axis":"east"}'),

  ('Ibeju-Lekki Hub', 'LA-H42 (Ibeju-Lekki)', 'Lagos', 'LA', 'SW', 1, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5000, 3.7167, '{"zone":"island","axis":"far-east","industrial":true}'),

  ('Epe Terminal', 'LA-T08 (Epe)', 'Lagos', 'LA', 'SW', 1, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'LA-C01 (Lagos)'),
   6.5833, 3.9833, '{"zone":"island","axis":"far-east"}');

-- ── TIER 2 — ABUJA ───────────────────────────────────────────────────────────

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata)
VALUES
  ('Abuja', 'AB-C01 (Abuja)', 'FCT', 'AB', 'NC', 2, 'CITY', 9.0765, 7.3986, '{"is_federal_capital":true}');

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata)
VALUES
  ('Nnamdi Azikiwe International Airport', 'AB-T01 (NAIA)', 'FCT', 'AB', 'NC', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0068, 7.2632, '{"type":"airport","international":true}'),

  ('Utako Motor Park', 'AB-H01 (Utako)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0833, 7.4667, '{"axis":"central"}'),

  ('Nyanya Motor Park', 'AB-H02 (Nyanya)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   8.9833, 7.4333, '{"axis":"east"}'),

  ('Kubwa Hub', 'AB-H03 (Kubwa)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.1500, 7.3167, '{"axis":"northwest"}'),

  ('Gwagwalada Terminal', 'AB-T02 (Gwagwalada)', 'FCT', 'AB', 'NC', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   8.9417, 7.0917, '{"axis":"southwest"}'),

  ('Zuba Hub', 'AB-H04 (Zuba)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.1167, 7.2000, '{"axis":"northwest","highway":"Abuja-Kaduna"}'),

  ('Karu Hub', 'AB-H05 (Karu)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   8.9667, 7.4500, '{"axis":"east"}'),

  ('Lugbe Hub', 'AB-H06 (Lugbe)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   8.9833, 7.3167, '{"axis":"south"}'),

  ('Wuse Zone 4 Hub', 'AB-H07 (Wuse Z4)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0667, 7.4667, '{"axis":"central"}'),

  ('Area 1 Hub', 'AB-H08 (Area 1)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0500, 7.4833, '{"axis":"central"}'),

  ('Garki Hub', 'AB-H09 (Garki)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0333, 7.4833, '{"axis":"central"}'),

  ('Maitama Hub', 'AB-H10 (Maitama)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0833, 7.5000, '{"axis":"north","residential":true}'),

  ('Jabi Hub', 'AB-H11 (Jabi)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0833, 7.4500, '{"axis":"northwest"}'),

  ('Berger Abuja Hub', 'AB-H12 (Berger)', 'FCT', 'AB', 'NC', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'AB-C01 (Abuja)'),
   9.0667, 7.3833, '{"axis":"west"}');

-- ── TIER 2 — PORT HARCOURT ───────────────────────────────────────────────────

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata)
VALUES
  ('Port Harcourt', 'PH-C01 (Port Harcourt)', 'Rivers', 'PH', 'SS', 2, 'CITY', 4.8156, 7.0498, '{"oil_capital":true}');

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata)
VALUES
  ('Port Harcourt International Airport', 'PH-T01 (PHIA)', 'Rivers', 'PH', 'SS', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   5.0155, 6.9496, '{"type":"airport","international":true}'),

  ('Mile 3 Motor Park', 'PH-H01 (Mile 3)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.8333, 7.0167, '{"axis":"central"}'),

  ('Rumuola Hub', 'PH-H02 (Rumuola)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.8500, 7.0167, '{"axis":"central"}'),

  ('Rumuokoro Hub', 'PH-H03 (Rumuokoro)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.8833, 7.0333, '{"axis":"north"}'),

  ('Trans Amadi Hub', 'PH-H04 (Trans Amadi)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.8500, 7.0000, '{"axis":"west","industrial":true}'),

  ('Garrison Hub', 'PH-H05 (Garrison)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.8167, 7.0333, '{"axis":"central"}'),

  ('Eleme Junction', 'PH-H06 (Eleme)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.7667, 7.1167, '{"axis":"east","petrochemical":true}'),

  ('Choba Hub', 'PH-H07 (Choba)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.9000, 6.9833, '{"axis":"north"}'),

  ('Eneka Hub', 'PH-H08 (Eneka)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.9167, 7.0000, '{"axis":"north"}'),

  ('Igwuruta Hub', 'PH-H09 (Igwuruta)', 'Rivers', 'PH', 'SS', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   5.0000, 6.9833, '{"axis":"north"}'),

  ('Waterlines Terminal', 'PH-T02 (Waterlines)', 'Rivers', 'PH', 'SS', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'PH-C01 (Port Harcourt)'),
   4.7833, 7.0167, '{"axis":"south","water_transport":true}');

-- ── TIER 2 — KANO ────────────────────────────────────────────────────────────

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata)
VALUES
  ('Kano', 'KN-C01 (Kano)', 'Kano', 'KN', 'NW', 2, 'CITY', 12.0022, 8.5920, '{"commercial_north":true}');

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata)
VALUES
  ('Mallam Aminu Kano International Airport', 'KN-T01 (MAKIA)', 'Kano', 'KN', 'NW', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0476, 8.5246, '{"type":"airport","international":true}'),

  ('Kano Central Motor Park', 'KN-H01 (Central Park)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0000, 8.5167, '{"axis":"central"}'),

  ('Sabon Gari Hub', 'KN-H02 (Sabon Gari)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0000, 8.5333, '{"axis":"central"}'),

  ('Fagge Hub', 'KN-H03 (Fagge)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0000, 8.5000, '{"axis":"west"}'),

  ('Yankaba Hub', 'KN-H04 (Yankaba)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0167, 8.5500, '{"axis":"east"}'),

  ('Sharada Hub', 'KN-H05 (Sharada)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0333, 8.5667, '{"axis":"northeast","industrial":true}'),

  ('Kano Terminus', 'KN-T02 (Terminus)', 'Kano', 'KN', 'NW', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0500, 8.5167, '{"axis":"north","rail_connected":true}'),

  ('Rijiyar Zaki Hub', 'KN-H06 (Rijiyar Zaki)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   11.9833, 8.5167, '{"axis":"south"}'),

  ('Tarauni Hub', 'KN-H07 (Tarauni)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0500, 8.5833, '{"axis":"east"}'),

  ('Gwale Hub', 'KN-H08 (Gwale)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   11.9833, 8.4833, '{"axis":"southwest"}'),

  ('Dawakin Tofa Hub', 'KN-H09 (Dawakin Tofa)', 'Kano', 'KN', 'NW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'KN-C01 (Kano)'),
   12.0667, 8.4000, '{"axis":"northwest"}');

-- ── TIER 2 — IBADAN ──────────────────────────────────────────────────────────

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata)
VALUES
  ('Ibadan', 'IB-C01 (Ibadan)', 'Oyo', 'IB', 'SW', 2, 'CITY', 7.3775, 3.9470, '{"largest_city_area":true}');

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata)
VALUES
  ('Challenge Motor Park', 'IB-H01 (Challenge)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.3833, 3.9000, '{"axis":"central"}'),

  ('New Garage Terminal', 'IB-T01 (New Garage)', 'Oyo', 'IB', 'SW', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.3667, 3.9167, '{"axis":"central"}'),

  ('Iwo Road Hub', 'IB-H02 (Iwo Road)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.4000, 3.9000, '{"axis":"north","highway":"Ibadan-Iwo"}'),

  ('Ojoo Hub', 'IB-H03 (Ojoo)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.4333, 3.9167, '{"axis":"north"}'),

  ('Bodija Hub', 'IB-H04 (Bodija)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.4167, 3.9167, '{"axis":"north-central"}'),

  ('Dugbe Hub', 'IB-H05 (Dugbe)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.3833, 3.9167, '{"axis":"central","commercial":true}'),

  ('Mokola Hub', 'IB-H06 (Mokola)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.4000, 3.9000, '{"axis":"central"}'),

  ('Agodi Hub', 'IB-H07 (Agodi)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.4167, 3.9000, '{"axis":"central"}'),

  ('Ring Road Hub', 'IB-H08 (Ring Road)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.3833, 3.9333, '{"axis":"central"}'),

  ('Toll Gate Hub', 'IB-H09 (Toll Gate)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.3500, 3.9500, '{"axis":"south","highway":"Ibadan-Lagos"}'),

  ('Apata Hub', 'IB-H10 (Apata)', 'Oyo', 'IB', 'SW', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'IB-C01 (Ibadan)'),
   7.3667, 3.8833, '{"axis":"southwest"}');

-- ── TIER 2 — ENUGU ───────────────────────────────────────────────────────────

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata)
VALUES
  ('Enugu', 'EN-C01 (Enugu)', 'Enugu', 'EN', 'SE', 2, 'CITY', 6.4584, 7.5464, '{"coal_city":true}');

INSERT INTO public.glydn_locations
  (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata)
VALUES
  ('Akanu Ibiam International Airport', 'EN-T01 (AIIA)', 'Enugu', 'EN', 'SE', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4742, 7.5619, '{"type":"airport","international":true}'),

  ('Ogbete Motor Park', 'EN-H01 (Ogbete)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4500, 7.5333, '{"axis":"central"}'),

  ('New Market Hub', 'EN-H02 (New Market)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4500, 7.5167, '{"axis":"central"}'),

  ('Artisan Hub', 'EN-H03 (Artisan)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4333, 7.5167, '{"axis":"south"}'),

  ('Abakpa Hub', 'EN-H04 (Abakpa)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4833, 7.5667, '{"axis":"east"}'),

  ('Trans Ekulu Hub', 'EN-H05 (Trans Ekulu)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4667, 7.5500, '{"axis":"east","residential":true}'),

  ('Independence Layout Hub', 'EN-H06 (Indep Layout)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4500, 7.5000, '{"axis":"west","residential":true}'),

  ('9th Mile Corner Terminal', 'EN-T02 (9th Mile)', 'Enugu', 'EN', 'SE', 2, 'TERMINAL',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.5833, 7.4500, '{"axis":"north","highway":"Enugu-Onitsha"}'),

  ('Emene Hub', 'EN-H07 (Emene)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.5000, 7.6000, '{"axis":"east","industrial":true}'),

  ('Agbani Road Hub', 'EN-H08 (Agbani Road)', 'Enugu', 'EN', 'SE', 2, 'HUB',
   (SELECT id FROM public.glydn_locations WHERE short_code = 'EN-C01 (Enugu)'),
   6.4000, 7.5167, '{"axis":"south","highway":"Enugu-Abia"}');

-- ── TIER 3 — ALL REMAINING STATE CAPITALS (5-8 locations each) ───────────────

-- Abia (Umuahia)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Umuahia', 'AI-C01 (Umuahia)', 'Abia', 'AI', 'SE', 3, 'CITY', 5.5264, 7.4864, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Ubani Market Hub', 'AI-H01 (Ubani)', 'Abia', 'AI', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AI-C01 (Umuahia)'), 5.5333, 7.4833, '{}'),
  ('Umuahia Motor Park', 'AI-T01 (Umuahia Park)', 'Abia', 'AI', 'SE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'AI-C01 (Umuahia)'), 5.5167, 7.4833, '{}'),
  ('Aba Hub', 'AI-H02 (Aba)', 'Abia', 'AI', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AI-C01 (Umuahia)'), 5.1167, 7.3667, '{"commercial":true}'),
  ('Ariaria Hub', 'AI-H03 (Ariaria)', 'Abia', 'AI', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AI-C01 (Umuahia)'), 5.1333, 7.3833, '{}'),
  ('Osisioma Hub', 'AI-H04 (Osisioma)', 'Abia', 'AI', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AI-C01 (Umuahia)'), 5.0833, 7.3500, '{"industrial":true}');

-- Adamawa (Yola)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Yola', 'AD-C01 (Yola)', 'Adamawa', 'AD', 'NE', 3, 'CITY', 9.2035, 12.4954, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Yola Airport', 'AD-T01 (Yola Airport)', 'Adamawa', 'AD', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'AD-C01 (Yola)'), 9.2558, 12.4300, '{"type":"airport"}'),
  ('Jimeta Hub', 'AD-H01 (Jimeta)', 'Adamawa', 'AD', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AD-C01 (Yola)'), 9.2833, 12.4667, '{}'),
  ('Yola Motor Park', 'AD-T02 (Yola Park)', 'Adamawa', 'AD', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'AD-C01 (Yola)'), 9.2000, 12.5000, '{}'),
  ('Mubi Hub', 'AD-H02 (Mubi)', 'Adamawa', 'AD', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AD-C01 (Yola)'), 10.2667, 13.2667, '{}'),
  ('Numan Hub', 'AD-H03 (Numan)', 'Adamawa', 'AD', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AD-C01 (Yola)'), 9.4667, 12.0333, '{}');

-- Akwa Ibom (Uyo)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Uyo', 'AK-C01 (Uyo)', 'Akwa Ibom', 'AK', 'SS', 3, 'CITY', 5.0333, 7.9333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Victor Attah Airport', 'AK-T01 (VAA)', 'Akwa Ibom', 'AK', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'AK-C01 (Uyo)'), 5.0261, 7.8990, '{"type":"airport","international":true}'),
  ('Itam Hub', 'AK-H01 (Itam)', 'Akwa Ibom', 'AK', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AK-C01 (Uyo)'), 5.0167, 7.9167, '{"industrial":true}'),
  ('Uyo Motor Park', 'AK-T02 (Uyo Park)', 'Akwa Ibom', 'AK', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'AK-C01 (Uyo)'), 5.0333, 7.9333, '{}'),
  ('Eket Hub', 'AK-H02 (Eket)', 'Akwa Ibom', 'AK', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AK-C01 (Uyo)'), 4.6500, 7.9333, '{"oil":true}'),
  ('Ikot Ekpene Hub', 'AK-H03 (Ikot Ekpene)', 'Akwa Ibom', 'AK', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AK-C01 (Uyo)'), 5.1833, 7.7167, '{}');

-- Anambra (Awka)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Awka', 'AN-C01 (Awka)', 'Anambra', 'AN', 'SE', 3, 'CITY', 6.2128, 7.0678, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Awka Motor Park', 'AN-T01 (Awka Park)', 'Anambra', 'AN', 'SE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'AN-C01 (Awka)'), 6.2167, 7.0667, '{}'),
  ('Onitsha Hub', 'AN-H01 (Onitsha)', 'Anambra', 'AN', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AN-C01 (Awka)'), 6.1667, 6.7833, '{"largest_market":true}'),
  ('Upper Iweka Hub', 'AN-H02 (Upper Iweka)', 'Anambra', 'AN', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AN-C01 (Awka)'), 6.1667, 6.7833, '{"axis":"north"}'),
  ('Nnewi Hub', 'AN-H03 (Nnewi)', 'Anambra', 'AN', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AN-C01 (Awka)'), 5.9833, 6.9167, '{"industrial":true}'),
  ('Ekwulobia Hub', 'AN-H04 (Ekwulobia)', 'Anambra', 'AN', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'AN-C01 (Awka)'), 6.0833, 7.0833, '{}');

-- Bauchi
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Bauchi', 'BA-C01 (Bauchi)', 'Bauchi', 'BA', 'NE', 3, 'CITY', 10.3167, 9.8333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Bauchi Airport', 'BA-T01 (Bauchi Airport)', 'Bauchi', 'BA', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'BA-C01 (Bauchi)'), 10.4828, 9.7440, '{"type":"airport"}'),
  ('Bauchi Motor Park', 'BA-T02 (Bauchi Park)', 'Bauchi', 'BA', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'BA-C01 (Bauchi)'), 10.3167, 9.8333, '{}'),
  ('Gombe Road Hub', 'BA-H01 (Gombe Road)', 'Bauchi', 'BA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BA-C01 (Bauchi)'), 10.3333, 9.8500, '{}'),
  ('Misau Hub', 'BA-H02 (Misau)', 'Bauchi', 'BA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BA-C01 (Bauchi)'), 11.3167, 10.0000, '{}'),
  ('Azare Hub', 'BA-H03 (Azare)', 'Bauchi', 'BA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BA-C01 (Bauchi)'), 11.6833, 10.1833, '{}');

-- Bayelsa (Yenagoa)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Yenagoa', 'BY-C01 (Yenagoa)', 'Bayelsa', 'BY', 'SS', 3, 'CITY', 4.9247, 6.2676, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Yenagoa Motor Park', 'BY-T01 (Yenagoa Park)', 'Bayelsa', 'BY', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'BY-C01 (Yenagoa)'), 4.9247, 6.2676, '{}'),
  ('Kpansia Hub', 'BY-H01 (Kpansia)', 'Bayelsa', 'BY', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BY-C01 (Yenagoa)'), 4.9333, 6.2500, '{}'),
  ('Opolo Hub', 'BY-H02 (Opolo)', 'Bayelsa', 'BY', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BY-C01 (Yenagoa)'), 4.9167, 6.2667, '{}'),
  ('Brass Hub', 'BY-H03 (Brass)', 'Bayelsa', 'BY', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BY-C01 (Yenagoa)'), 4.3167, 6.2333, '{"oil":true}'),
  ('Sagbama Hub', 'BY-H04 (Sagbama)', 'Bayelsa', 'BY', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BY-C01 (Yenagoa)'), 5.1000, 6.0833, '{}');

-- Benue (Makurdi)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Makurdi', 'BE-C01 (Makurdi)', 'Benue', 'BE', 'NC', 3, 'CITY', 7.7333, 8.5333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Makurdi Airport', 'BE-T01 (Makurdi Airport)', 'Benue', 'BE', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'BE-C01 (Makurdi)'), 7.7039, 8.6136, '{"type":"airport"}'),
  ('North Bank Hub', 'BE-H01 (North Bank)', 'Benue', 'BE', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BE-C01 (Makurdi)'), 7.7333, 8.5167, '{}'),
  ('Makurdi Motor Park', 'BE-T02 (Makurdi Park)', 'Benue', 'BE', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'BE-C01 (Makurdi)'), 7.7333, 8.5333, '{}'),
  ('Gboko Hub', 'BE-H02 (Gboko)', 'Benue', 'BE', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BE-C01 (Makurdi)'), 7.3167, 9.0000, '{}'),
  ('Otukpo Hub', 'BE-H03 (Otukpo)', 'Benue', 'BE', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BE-C01 (Makurdi)'), 7.1833, 8.1333, '{}');

-- Borno (Maiduguri)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Maiduguri', 'BO-C01 (Maiduguri)', 'Borno', 'BO', 'NE', 3, 'CITY', 11.8333, 13.1500, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Maiduguri Airport', 'BO-T01 (Maiduguri Airport)', 'Borno', 'BO', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'BO-C01 (Maiduguri)'), 11.8553, 13.0809, '{"type":"airport"}'),
  ('Monday Market Hub', 'BO-H01 (Monday Market)', 'Borno', 'BO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BO-C01 (Maiduguri)'), 11.8500, 13.1500, '{}'),
  ('Baga Road Hub', 'BO-H02 (Baga Road)', 'Borno', 'BO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BO-C01 (Maiduguri)'), 11.8667, 13.1333, '{}'),
  ('Gamboru Hub', 'BO-H03 (Gamboru)', 'Borno', 'BO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BO-C01 (Maiduguri)'), 12.3667, 14.2167, '{"border":true}'),
  ('Biu Hub', 'BO-H04 (Biu)', 'Borno', 'BO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'BO-C01 (Maiduguri)'), 10.6167, 12.2000, '{}');

-- Cross River (Calabar)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Calabar', 'CR-C01 (Calabar)', 'Cross River', 'CR', 'SS', 3, 'CITY', 4.9500, 8.3333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Margaret Ekpo Airport', 'CR-T01 (MEA)', 'Cross River', 'CR', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'CR-C01 (Calabar)'), 4.9760, 8.3472, '{"type":"airport","international":true}'),
  ('Murtala Muhammed Highway Hub', 'CR-H01 (MM Highway)', 'Cross River', 'CR', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'CR-C01 (Calabar)'), 4.9500, 8.3333, '{}'),
  ('Calabar Motor Park', 'CR-T02 (Calabar Park)', 'Cross River', 'CR', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'CR-C01 (Calabar)'), 4.9500, 8.3167, '{}'),
  ('Ikom Hub', 'CR-H02 (Ikom)', 'Cross River', 'CR', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'CR-C01 (Calabar)'), 5.9667, 8.7167, '{}'),
  ('Ogoja Hub', 'CR-H03 (Ogoja)', 'Cross River', 'CR', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'CR-C01 (Calabar)'), 6.6667, 8.8000, '{}');

-- Delta (Asaba)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Asaba', 'DE-C01 (Asaba)', 'Delta', 'DE', 'SS', 3, 'CITY', 6.2000, 6.7333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Asaba Airport', 'DE-T01 (Asaba Airport)', 'Delta', 'DE', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'DE-C01 (Asaba)'), 6.2042, 6.6627, '{"type":"airport","international":true}'),
  ('Asaba Motor Park', 'DE-T02 (Asaba Park)', 'Delta', 'DE', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'DE-C01 (Asaba)'), 6.2000, 6.7333, '{}'),
  ('Warri Hub', 'DE-H01 (Warri)', 'Delta', 'DE', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'DE-C01 (Asaba)'), 5.5167, 5.7500, '{"oil":true}'),
  ('Effurun Hub', 'DE-H02 (Effurun)', 'Delta', 'DE', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'DE-C01 (Asaba)'), 5.5500, 5.7833, '{}'),
  ('Sapele Hub', 'DE-H03 (Sapele)', 'Delta', 'DE', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'DE-C01 (Asaba)'), 5.9000, 5.6833, '{}'),
  ('Ughelli Hub', 'DE-H04 (Ughelli)', 'Delta', 'DE', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'DE-C01 (Asaba)'), 5.5000, 5.9833, '{}');

-- Ebonyi (Abakaliki)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Abakaliki', 'EB-C01 (Abakaliki)', 'Ebonyi', 'EB', 'SE', 3, 'CITY', 6.3249, 8.1137, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Abakaliki Motor Park', 'EB-T01 (Abakaliki Park)', 'Ebonyi', 'EB', 'SE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'EB-C01 (Abakaliki)'), 6.3249, 8.1137, '{}'),
  ('Ogoja Road Hub', 'EB-H01 (Ogoja Road)', 'Ebonyi', 'EB', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EB-C01 (Abakaliki)'), 6.3333, 8.1000, '{}'),
  ('Afikpo Hub', 'EB-H02 (Afikpo)', 'Ebonyi', 'EB', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EB-C01 (Abakaliki)'), 5.8833, 7.9333, '{}'),
  ('Onueke Hub', 'EB-H03 (Onueke)', 'Ebonyi', 'EB', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EB-C01 (Abakaliki)'), 6.1667, 8.0500, '{}'),
  ('Ishiagu Hub', 'EB-H04 (Ishiagu)', 'Ebonyi', 'EB', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EB-C01 (Abakaliki)'), 5.9667, 7.8167, '{}');

-- Edo (Benin City)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Benin City', 'ED-C01 (Benin City)', 'Edo', 'ED', 'SS', 3, 'CITY', 6.3350, 5.6270, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Benin Airport', 'ED-T01 (Benin Airport)', 'Edo', 'ED', 'SS', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'ED-C01 (Benin City)'), 6.3169, 5.5995, '{"type":"airport","international":true}'),
  ('Ugbowo Hub', 'ED-H01 (Ugbowo)', 'Edo', 'ED', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ED-C01 (Benin City)'), 6.3667, 5.6333, '{}'),
  ('New Benin Hub', 'ED-H02 (New Benin)', 'Edo', 'ED', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ED-C01 (Benin City)'), 6.3333, 5.6167, '{}'),
  ('Uselu Hub', 'ED-H03 (Uselu)', 'Edo', 'ED', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ED-C01 (Benin City)'), 6.3667, 5.6500, '{}'),
  ('Ekpoma Hub', 'ED-H04 (Ekpoma)', 'Edo', 'ED', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ED-C01 (Benin City)'), 6.7500, 6.1333, '{}'),
  ('Auchi Hub', 'ED-H05 (Auchi)', 'Edo', 'ED', 'SS', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ED-C01 (Benin City)'), 7.0667, 6.2667, '{}');

-- Ekiti (Ado Ekiti)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Ado Ekiti', 'EK-C01 (Ado Ekiti)', 'Ekiti', 'EK', 'SW', 3, 'CITY', 7.6167, 5.2167, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Ado Ekiti Motor Park', 'EK-T01 (Ado Park)', 'Ekiti', 'EK', 'SW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'EK-C01 (Ado Ekiti)'), 7.6167, 5.2167, '{}'),
  ('Fajuyi Hub', 'EK-H01 (Fajuyi)', 'Ekiti', 'EK', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EK-C01 (Ado Ekiti)'), 7.6333, 5.2333, '{}'),
  ('Ikere Hub', 'EK-H02 (Ikere)', 'Ekiti', 'EK', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EK-C01 (Ado Ekiti)'), 7.5000, 5.2333, '{}'),
  ('Ikole Hub', 'EK-H03 (Ikole)', 'Ekiti', 'EK', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EK-C01 (Ado Ekiti)'), 7.8167, 5.4833, '{}'),
  ('Aramoko Hub', 'EK-H04 (Aramoko)', 'Ekiti', 'EK', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'EK-C01 (Ado Ekiti)'), 7.6667, 5.0833, '{}');

-- Gombe
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Gombe', 'GO-C01 (Gombe)', 'Gombe', 'GO', 'NE', 3, 'CITY', 10.2833, 11.1667, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Gombe Airport', 'GO-T01 (Gombe Airport)', 'Gombe', 'GO', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'GO-C01 (Gombe)'), 10.2983, 11.1636, '{"type":"airport"}'),
  ('Gombe Motor Park', 'GO-T02 (Gombe Park)', 'Gombe', 'GO', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'GO-C01 (Gombe)'), 10.2833, 11.1667, '{}'),
  ('Tudun Wada Hub', 'GO-H01 (Tudun Wada)', 'Gombe', 'GO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'GO-C01 (Gombe)'), 10.2833, 11.1833, '{}'),
  ('Bajoga Hub', 'GO-H02 (Bajoga)', 'Gombe', 'GO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'GO-C01 (Gombe)'), 10.8833, 11.4167, '{}'),
  ('Kaltungo Hub', 'GO-H03 (Kaltungo)', 'Gombe', 'GO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'GO-C01 (Gombe)'), 9.8167, 11.3167, '{}');

-- Imo (Owerri)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Owerri', 'IM-C01 (Owerri)', 'Imo', 'IM', 'SE', 3, 'CITY', 5.4836, 7.0333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Sam Mbakwe Airport', 'IM-T01 (Sam Mbakwe)', 'Imo', 'IM', 'SE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'IM-C01 (Owerri)'), 5.4270, 7.0060, '{"type":"airport","international":true}'),
  ('Owerri Motor Park', 'IM-T02 (Owerri Park)', 'Imo', 'IM', 'SE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'IM-C01 (Owerri)'), 5.4836, 7.0333, '{}'),
  ('Ikenegbu Hub', 'IM-H01 (Ikenegbu)', 'Imo', 'IM', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'IM-C01 (Owerri)'), 5.4833, 7.0167, '{}'),
  ('Orlu Hub', 'IM-H02 (Orlu)', 'Imo', 'IM', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'IM-C01 (Owerri)'), 5.7833, 7.0333, '{}'),
  ('Okigwe Hub', 'IM-H03 (Okigwe)', 'Imo', 'IM', 'SE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'IM-C01 (Owerri)'), 5.8500, 7.3500, '{}');

-- Jigawa (Dutse)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Dutse', 'JI-C01 (Dutse)', 'Jigawa', 'JI', 'NW', 3, 'CITY', 11.7167, 9.3333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Dutse Motor Park', 'JI-T01 (Dutse Park)', 'Jigawa', 'JI', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'JI-C01 (Dutse)'), 11.7167, 9.3333, '{}'),
  ('Hadejia Hub', 'JI-H01 (Hadejia)', 'Jigawa', 'JI', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'JI-C01 (Dutse)'), 12.4500, 10.0500, '{}'),
  ('Gumel Hub', 'JI-H02 (Gumel)', 'Jigawa', 'JI', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'JI-C01 (Dutse)'), 12.6333, 9.3833, '{}'),
  ('Kazaure Hub', 'JI-H03 (Kazaure)', 'Jigawa', 'JI', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'JI-C01 (Dutse)'), 12.6667, 8.4167, '{}'),
  ('Birnin Kudu Hub', 'JI-H04 (Birnin Kudu)', 'Jigawa', 'JI', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'JI-C01 (Dutse)'), 11.4500, 9.4833, '{}');

-- Kaduna
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Kaduna', 'KD-C01 (Kaduna)', 'Kaduna', 'KD', 'NW', 3, 'CITY', 10.5222, 7.4383, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Kaduna Airport', 'KD-T01 (Kaduna Airport)', 'Kaduna', 'KD', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'KD-C01 (Kaduna)'), 10.6960, 7.3201, '{"type":"airport","international":true}'),
  ('Kawo Motor Park', 'KD-H01 (Kawo)', 'Kaduna', 'KD', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KD-C01 (Kaduna)'), 10.5667, 7.4333, '{}'),
  ('Barnawa Hub', 'KD-H02 (Barnawa)', 'Kaduna', 'KD', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KD-C01 (Kaduna)'), 10.4833, 7.4500, '{}'),
  ('Zaria Hub', 'KD-H03 (Zaria)', 'Kaduna', 'KD', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KD-C01 (Kaduna)'), 11.0667, 7.7000, '{"university":true}'),
  ('Kafanchan Hub', 'KD-H04 (Kafanchan)', 'Kaduna', 'KD', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KD-C01 (Kaduna)'), 9.5833, 8.3000, '{}'),
  ('Sabo Tasha Hub', 'KD-H05 (Sabo Tasha)', 'Kaduna', 'KD', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KD-C01 (Kaduna)'), 10.5000, 7.4167, '{}');

-- Kebbi (Birnin Kebbi)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Birnin Kebbi', 'KB-C01 (Birnin Kebbi)', 'Kebbi', 'KB', 'NW', 3, 'CITY', 12.4500, 4.1833, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Kebbi Airport', 'KB-T01 (Kebbi Airport)', 'Kebbi', 'KB', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'KB-C01 (Birnin Kebbi)'), 12.4583, 4.2319, '{"type":"airport"}'),
  ('Birnin Kebbi Motor Park', 'KB-T02 (Kebbi Park)', 'Kebbi', 'KB', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'KB-C01 (Birnin Kebbi)'), 12.4500, 4.1833, '{}'),
  ('Argungu Hub', 'KB-H01 (Argungu)', 'Kebbi', 'KB', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KB-C01 (Birnin Kebbi)'), 12.7333, 4.5333, '{}'),
  ('Yauri Hub', 'KB-H02 (Yauri)', 'Kebbi', 'KB', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KB-C01 (Birnin Kebbi)'), 11.8667, 4.9167, '{}'),
  ('Kamba Hub', 'KB-H03 (Kamba)', 'Kebbi', 'KB', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KB-C01 (Birnin Kebbi)'), 12.2667, 3.6667, '{}');

-- Kogi (Lokoja)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Lokoja', 'KO-C01 (Lokoja)', 'Kogi', 'KO', 'NC', 3, 'CITY', 7.7833, 6.7333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Lokoja Motor Park', 'KO-T01 (Lokoja Park)', 'Kogi', 'KO', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'KO-C01 (Lokoja)'), 7.7833, 6.7333, '{}'),
  ('Confluence Hub', 'KO-H01 (Confluence)', 'Kogi', 'KO', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KO-C01 (Lokoja)'), 7.8000, 6.7500, '{}'),
  ('Okene Hub', 'KO-H02 (Okene)', 'Kogi', 'KO', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KO-C01 (Lokoja)'), 7.5500, 6.2333, '{}'),
  ('Kabba Hub', 'KO-H03 (Kabba)', 'Kogi', 'KO', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KO-C01 (Lokoja)'), 7.8333, 6.0667, '{}'),
  ('Ankpa Hub', 'KO-H04 (Ankpa)', 'Kogi', 'KO', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KO-C01 (Lokoja)'), 7.3833, 7.6333, '{}');

-- Kwara (Ilorin)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Ilorin', 'KW-C01 (Ilorin)', 'Kwara', 'KW', 'NC', 3, 'CITY', 8.4966, 4.5426, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Ilorin Airport', 'KW-T01 (Ilorin Airport)', 'Kwara', 'KW', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'KW-C01 (Ilorin)'), 8.4402, 4.4939, '{"type":"airport","international":true}'),
  ('Mandate Hub', 'KW-H01 (Mandate)', 'Kwara', 'KW', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KW-C01 (Ilorin)'), 8.5000, 4.5500, '{}'),
  ('Ilorin Motor Park', 'KW-T02 (Ilorin Park)', 'Kwara', 'KW', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'KW-C01 (Ilorin)'), 8.4833, 4.5333, '{}'),
  ('Offa Hub', 'KW-H02 (Offa)', 'Kwara', 'KW', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KW-C01 (Ilorin)'), 8.1500, 4.7167, '{}'),
  ('Jebba Hub', 'KW-H03 (Jebba)', 'Kwara', 'KW', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'KW-C01 (Ilorin)'), 9.1333, 4.8167, '{"dam":true}');

-- Nasarawa (Lafia)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Lafia', 'NA-C01 (Lafia)', 'Nasarawa', 'NA', 'NC', 3, 'CITY', 8.4917, 8.5167, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Lafia Motor Park', 'NA-T01 (Lafia Park)', 'Nasarawa', 'NA', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'NA-C01 (Lafia)'), 8.4917, 8.5167, '{}'),
  ('Keffi Hub', 'NA-H01 (Keffi)', 'Nasarawa', 'NA', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NA-C01 (Lafia)'), 8.8500, 7.8667, '{}'),
  ('Akwanga Hub', 'NA-H02 (Akwanga)', 'Nasarawa', 'NA', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NA-C01 (Lafia)'), 8.9167, 8.4000, '{}'),
  ('Nasarawa Hub', 'NA-H03 (Nasarawa)', 'Nasarawa', 'NA', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NA-C01 (Lafia)'), 8.5500, 7.7167, '{}'),
  ('Wamba Hub', 'NA-H04 (Wamba)', 'Nasarawa', 'NA', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NA-C01 (Lafia)'), 8.9333, 8.6000, '{}');

-- Niger (Minna)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Minna', 'NI-C01 (Minna)', 'Niger', 'NI', 'NC', 3, 'CITY', 9.6139, 6.5569, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Minna Airport', 'NI-T01 (Minna Airport)', 'Niger', 'NI', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'NI-C01 (Minna)'), 9.6521, 6.4623, '{"type":"airport"}'),
  ('Minna Motor Park', 'NI-T02 (Minna Park)', 'Niger', 'NI', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'NI-C01 (Minna)'), 9.6139, 6.5569, '{}'),
  ('Suleja Hub', 'NI-H01 (Suleja)', 'Niger', 'NI', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NI-C01 (Minna)'), 9.1833, 7.1833, '{"gateway_abuja":true}'),
  ('Bida Hub', 'NI-H02 (Bida)', 'Niger', 'NI', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NI-C01 (Minna)'), 9.0833, 6.0167, '{}'),
  ('Kontagora Hub', 'NI-H03 (Kontagora)', 'Niger', 'NI', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'NI-C01 (Minna)'), 10.4000, 5.4667, '{}');

-- Ogun (Abeokuta)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Abeokuta', 'OG-C01 (Abeokuta)', 'Ogun', 'OG', 'SW', 3, 'CITY', 7.1475, 3.3619, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Abeokuta Motor Park', 'OG-T01 (Abeokuta Park)', 'Ogun', 'OG', 'SW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'OG-C01 (Abeokuta)'), 7.1475, 3.3619, '{}'),
  ('Lafenwa Hub', 'OG-H01 (Lafenwa)', 'Ogun', 'OG', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OG-C01 (Abeokuta)'), 7.1333, 3.3333, '{}'),
  ('Sagamu Hub', 'OG-H02 (Sagamu)', 'Ogun', 'OG', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OG-C01 (Abeokuta)'), 6.8388, 3.6483, '{"highway":"Lagos-Ibadan"}'),
  ('Ota Hub', 'OG-H03 (Ota)', 'Ogun', 'OG', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OG-C01 (Abeokuta)'), 6.6833, 3.2333, '{"industrial":true}'),
  ('Ijebu Ode Hub', 'OG-H04 (Ijebu Ode)', 'Ogun', 'OG', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OG-C01 (Abeokuta)'), 6.8167, 3.9333, '{}'),
  ('Ilaro Hub', 'OG-H05 (Ilaro)', 'Ogun', 'OG', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OG-C01 (Abeokuta)'), 6.8833, 3.0167, '{}');

-- Ondo (Akure)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Akure', 'ON-C01 (Akure)', 'Ondo', 'ON', 'SW', 3, 'CITY', 7.2526, 5.1932, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Akure Airport', 'ON-T01 (Akure Airport)', 'Ondo', 'ON', 'SW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'ON-C01 (Akure)'), 7.2467, 5.3010, '{"type":"airport"}'),
  ('Akure Motor Park', 'ON-T02 (Akure Park)', 'Ondo', 'ON', 'SW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'ON-C01 (Akure)'), 7.2526, 5.1932, '{}'),
  ('Ondo Town Hub', 'ON-H01 (Ondo Town)', 'Ondo', 'ON', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ON-C01 (Akure)'), 7.1000, 4.8333, '{}'),
  ('Owo Hub', 'ON-H02 (Owo)', 'Ondo', 'ON', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ON-C01 (Akure)'), 7.2000, 5.5833, '{}'),
  ('Ore Hub', 'ON-H03 (Ore)', 'Ondo', 'ON', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ON-C01 (Akure)'), 6.7500, 4.8667, '{"highway":"Lagos-Benin"}');

-- Osun (Osogbo)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Osogbo', 'OS-C01 (Osogbo)', 'Osun', 'OS', 'SW', 3, 'CITY', 7.7667, 4.5667, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Osogbo Motor Park', 'OS-T01 (Osogbo Park)', 'Osun', 'OS', 'SW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'OS-C01 (Osogbo)'), 7.7667, 4.5667, '{}'),
  ('Ilesha Hub', 'OS-H01 (Ilesha)', 'Osun', 'OS', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OS-C01 (Osogbo)'), 7.6333, 4.7333, '{}'),
  ('Ile Ife Hub', 'OS-H02 (Ile Ife)', 'Osun', 'OS', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OS-C01 (Osogbo)'), 7.4833, 4.5500, '{"university":true}'),
  ('Ede Hub', 'OS-H03 (Ede)', 'Osun', 'OS', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OS-C01 (Osogbo)'), 7.7333, 4.4333, '{}'),
  ('Iwo Hub', 'OS-H04 (Iwo)', 'Osun', 'OS', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OS-C01 (Osogbo)'), 7.6333, 4.1833, '{}');

-- Plateau (Jos)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Jos', 'PL-C01 (Jos)', 'Plateau', 'PL', 'NC', 3, 'CITY', 9.8965, 8.8583, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Yakubu Gowon Airport', 'PL-T01 (YGA)', 'Plateau', 'PL', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'PL-C01 (Jos)'), 9.8958, 8.9026, '{"type":"airport"}'),
  ('Jos Motor Park', 'PL-T02 (Jos Park)', 'Plateau', 'PL', 'NC', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'PL-C01 (Jos)'), 9.8965, 8.8583, '{}'),
  ('Terminus Hub', 'PL-H01 (Terminus)', 'Plateau', 'PL', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'PL-C01 (Jos)'), 9.9000, 8.8667, '{}'),
  ('Bukuru Hub', 'PL-H02 (Bukuru)', 'Plateau', 'PL', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'PL-C01 (Jos)'), 9.7833, 8.8500, '{}'),
  ('Barkin Ladi Hub', 'PL-H03 (Barkin Ladi)', 'Plateau', 'PL', 'NC', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'PL-C01 (Jos)'), 9.5333, 8.9000, '{}');

-- Sokoto
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Sokoto', 'SO-C01 (Sokoto)', 'Sokoto', 'SO', 'NW', 3, 'CITY', 13.0622, 5.2339, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Sadiq Abubakar Airport', 'SO-T01 (Sokoto Airport)', 'Sokoto', 'SO', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'SO-C01 (Sokoto)'), 12.9163, 5.2077, '{"type":"airport","international":true}'),
  ('Sokoto Motor Park', 'SO-T02 (Sokoto Park)', 'Sokoto', 'SO', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'SO-C01 (Sokoto)'), 13.0622, 5.2339, '{}'),
  ('Gawon Nama Hub', 'SO-H01 (Gawon Nama)', 'Sokoto', 'SO', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'SO-C01 (Sokoto)'), 13.0667, 5.2500, '{}'),
  ('Tambuwal Hub', 'SO-H02 (Tambuwal)', 'Sokoto', 'SO', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'SO-C01 (Sokoto)'), 12.4000, 4.6500, '{}'),
  ('Wurno Hub', 'SO-H03 (Wurno)', 'Sokoto', 'SO', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'SO-C01 (Sokoto)'), 13.2833, 5.4167, '{}');

-- Taraba (Jalingo)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Jalingo', 'TA-C01 (Jalingo)', 'Taraba', 'TA', 'NE', 3, 'CITY', 8.8833, 11.3667, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Jalingo Motor Park', 'TA-T01 (Jalingo Park)', 'Taraba', 'TA', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'TA-C01 (Jalingo)'), 8.8833, 11.3667, '{}'),
  ('Wukari Hub', 'TA-H01 (Wukari)', 'Taraba', 'TA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'TA-C01 (Jalingo)'), 7.8667, 9.7833, '{}'),
  ('Bali Hub', 'TA-H02 (Bali)', 'Taraba', 'TA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'TA-C01 (Jalingo)'), 7.8667, 11.5833, '{}'),
  ('Gembu Hub', 'TA-H03 (Gembu)', 'Taraba', 'TA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'TA-C01 (Jalingo)'), 6.7000, 11.2667, '{}'),
  ('Takum Hub', 'TA-H04 (Takum)', 'Taraba', 'TA', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'TA-C01 (Jalingo)'), 7.2667, 9.9833, '{}');

-- Yobe (Damaturu)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Damaturu', 'YO-C01 (Damaturu)', 'Yobe', 'YO', 'NE', 3, 'CITY', 11.7500, 11.9667, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Damaturu Airport', 'YO-T01 (Damaturu Airport)', 'Yobe', 'YO', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'YO-C01 (Damaturu)'), 11.7960, 11.9580, '{"type":"airport"}'),
  ('Damaturu Motor Park', 'YO-T02 (Damaturu Park)', 'Yobe', 'YO', 'NE', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'YO-C01 (Damaturu)'), 11.7500, 11.9667, '{}'),
  ('Potiskum Hub', 'YO-H01 (Potiskum)', 'Yobe', 'YO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'YO-C01 (Damaturu)'), 11.7000, 11.0667, '{"commercial":true}'),
  ('Gashua Hub', 'YO-H02 (Gashua)', 'Yobe', 'YO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'YO-C01 (Damaturu)'), 12.8667, 11.0500, '{}'),
  ('Nguru Hub', 'YO-H03 (Nguru)', 'Yobe', 'YO', 'NE', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'YO-C01 (Damaturu)'), 12.8833, 10.4500, '{}');

-- Zamfara (Gusau)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Gusau', 'ZA-C01 (Gusau)', 'Zamfara', 'ZA', 'NW', 3, 'CITY', 12.1667, 6.6667, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Gusau Airport', 'ZA-T01 (Gusau Airport)', 'Zamfara', 'ZA', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'ZA-C01 (Gusau)'), 12.1717, 6.6963, '{"type":"airport"}'),
  ('Gusau Motor Park', 'ZA-T02 (Gusau Park)', 'Zamfara', 'ZA', 'NW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'ZA-C01 (Gusau)'), 12.1667, 6.6667, '{}'),
  ('Kaura Namoda Hub', 'ZA-H01 (Kaura Namoda)', 'Zamfara', 'ZA', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ZA-C01 (Gusau)'), 12.5833, 6.5833, '{}'),
  ('Talata Mafara Hub', 'ZA-H02 (Talata Mafara)', 'Zamfara', 'ZA', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ZA-C01 (Gusau)'), 12.5500, 6.0667, '{}'),
  ('Zurmi Hub', 'ZA-H03 (Zurmi)', 'Zamfara', 'ZA', 'NW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'ZA-C01 (Gusau)'), 12.7667, 6.7833, '{}');

-- Oyo (Ibadan handled as Tier 2 above; Oyo Town as Tier 3)
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, lat, lng, metadata) VALUES
  ('Oyo Town', 'OY-C01 (Oyo Town)', 'Oyo', 'OY', 'SW', 3, 'CITY', 7.8500, 3.9333, '{}');
INSERT INTO public.glydn_locations (name, short_code, state, state_code, region, tier, location_type, parent_id, lat, lng, metadata) VALUES
  ('Oyo Motor Park', 'OY-T01 (Oyo Park)', 'Oyo', 'OY', 'SW', 3, 'TERMINAL', (SELECT id FROM public.glydn_locations WHERE short_code = 'OY-C01 (Oyo Town)'), 7.8500, 3.9333, '{}'),
  ('Ogbomosho Hub', 'OY-H01 (Ogbomosho)', 'Oyo', 'OY', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OY-C01 (Oyo Town)'), 8.1333, 4.2333, '{}'),
  ('Saki Hub', 'OY-H02 (Saki)', 'Oyo', 'OY', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OY-C01 (Oyo Town)'), 8.6667, 3.3833, '{}'),
  ('Iseyin Hub', 'OY-H03 (Iseyin)', 'Oyo', 'OY', 'SW', 3, 'HUB', (SELECT id FROM public.glydn_locations WHERE short_code = 'OY-C01 (Oyo Town)'), 7.9667, 3.5833, '{}');