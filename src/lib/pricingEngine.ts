export enum SeatClass {
  ECONOMY = 'ECONOMY',
  BUSINESS = 'BUSINESS',
  FIRST = 'FIRST'
}

export enum TripType {
  ONE_WAY = 'ONE_WAY',
  ROUND_TRIP = 'ROUND_TRIP'
}

export enum LuggageTier {
  NONE = 'NONE',
  CABIN = 'CABIN',
  CHECKED = 'CHECKED',
  EXTRA = 'EXTRA'
}

export enum VehicleModel {
  TRANSITLINER_LONG = 'transitliner_long',
  COACH = 'coach',
  CRUISER_CROSS = 'cruiser_cross',
  MPV = 'mpv',
  MIDIBUS = 'midibus',
  SUV = 'suv',
  PRIVATE_CHARTER = 'private_charter'
}

export interface AdminOverrides {
  base_fare_economy_kobo: number;
  base_fare_business_kobo: number;
  base_fare_first_kobo: number;
  base_fare_premium_kobo: number;
  surcharge_7d_bps: number;
  surcharge_24h_additional_bps: number;
  traffic_rate_kobo_per_min: number;
  app_fee_bps: number;
  vat_bps: number;
}

export const DEFAULT_OVERRIDES: AdminOverrides = {
  base_fare_economy_kobo: 195000,
  base_fare_business_kobo: 455000,
  base_fare_first_kobo: 1040000,
  base_fare_premium_kobo: 1950000,
  surcharge_7d_bps: 3000,
  surcharge_24h_additional_bps: 2500,
  traffic_rate_kobo_per_min: 2750,
  app_fee_bps: 1500,
  vat_bps: 750
};

export interface FareRequest {
  seatClass: SeatClass;
  tripType: TripType;
  luggageTier: LuggageTier;
  vehicleModel: VehicleModel;
  passengerCount: number;
}

export function computeFare(input: FareRequest, overrides: AdminOverrides = DEFAULT_OVERRIDES) {
  let base = overrides.base_fare_economy_kobo;
  if (input.seatClass === SeatClass.BUSINESS) base = overrides.base_fare_business_kobo;
  if (input.seatClass === SeatClass.FIRST) base = overrides.base_fare_first_kobo;

  // Volumetric scale luggage fees
  let luggageFee = 0;
  if (input.luggageTier === 'CABIN') luggageFee = 15000;
  if (input.luggageTier === 'CHECKED') luggageFee = 35000;
  if (input.luggageTier === 'EXTRA') luggageFee = 55000;

  const subtotal = (base * input.passengerCount) + luggageFee;
  const surcharge = Math.round(subtotal * (overrides.surcharge_7d_bps / 10000));
  const total = subtotal + surcharge;

  return {
    fareKobo: total,
    breakdown: {
      baseFareKobo: subtotal,
      surchargeKobo: surcharge,
      luggageFeeKobo: luggageFee,
      totalKobo: total
    }
  };
}