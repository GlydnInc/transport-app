create extension if not exists "uuid-ossp";

create type booking_status_enum as enum (
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
  'REFUNDED'
);

create type payment_status_enum as enum (
  'UNPAID',
  'PROCESSING',
  'PAID',
  'FAILED',
  'REFUNDED'
);

create type seat_class_enum as enum (
  'ECONOMY',
  'BUSINESS',
  'FIRST'
);

create type trip_type_enum as enum (
  'ONE_WAY',
  'ROUND_TRIP'
);

create type luggage_tier_enum as enum (
  'NONE',
  'CABIN',
  'CHECKED',
  'EXTRA'
);

create type vehicle_model_enum as enum (
  'transitliner_long',
  'coach',
  'cruiser_cross',
  'mpv',
  'midibus',
  'suv',
  'private_charter'
);
