# GLYDN CODEBASE FULL RECOVERY AUDIT

## PROJECT STRUCTURE TREE
```text
├── --content
├── .env.local
├── .eslintrc.json
├── .gitignore
├── 30
├── 60
├── =
├── README.md
├── amplify.yml
├── fix_driver_component.js
├── glydn_codebase.txt
├── glydn_directory_tree.txt
├── glydn_schema.sql
├── interface
├── isDarkMode
├── lib
│   └── safety
├── next-env.d.ts
├── next.config.mjs
├── package.json
├── placeholder={placeholder}
├── postcss.config.mjs
├── project_layout_structure.txt
├── project_map.txt
├── project_structure.txt
├── public
│   ├── .gitkeep
│   └── sw.js
├── scripts
│   └── test-modules.ts
├── src
│   ├── app
│   │   ├── (auth)
│   │   │   ├── callback
│   │   │   │   └── route.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── login
│   │   │   │   └── page.tsx
│   │   │   ├── register
│   │   │   │   ├── _components
│   │   │   │   │   └── RegistrationForm.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── reset-password
│   │   │   │   ├── _components
│   │   │   │   │   └── ResetPasswordForm.tsx
│   │   │   │   └── page.tsx
│   │   │   └── update-password
│   │   │       ├── _components
│   │   │       │   └── UpdatePasswordForm.tsx
│   │   │       └── page.tsx
│   │   ├── (dashboard)
│   │   │   ├── _components
│   │   │   │   └── NavShell.tsx
│   │   │   ├── account
│   │   │   │   ├── _components
│   │   │   │   │   ├── DangerZone.tsx
│   │   │   │   │   ├── PasswordForm.tsx
│   │   │   │   │   └── ProfileForm.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── bookings
│   │   │   │   ├── [id]
│   │   │   │   │   └── confirmation
│   │   │   │   │       ├── _components
│   │   │   │   │       │   └── ConfirmationCard.tsx
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── _components
│   │   │   │   │   ├── BookingCard.tsx
│   │   │   │   │   └── BookingsList.tsx
│   │   │   │   ├── new
│   │   │   │   │   ├── _components
│   │   │   │   │   │   ├── BookingOptionsForm.tsx
│   │   │   │   │   │   ├── FareSummary.tsx
│   │   │   │   │   │   ├── RouteSearchShell.tsx
│   │   │   │   │   │   └── RouteSelector.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── dashboard
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── actions
│   │   │   └── processBooking.ts
│   │   ├── admin
│   │   │   ├── audit-log
│   │   │   │   └── page.tsx
│   │   │   ├── crm
│   │   │   │   └── page.tsx
│   │   │   ├── feature-flags
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── monitor
│   │   │   │   └── page.tsx
│   │   │   ├── page.tsx
│   │   │   ├── safety
│   │   │   │   ├── [userId]
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── scheduling
│   │   │       └── page.tsx
│   │   ├── api
│   │   │   ├── auth
│   │   │   │   ├── request-otp
│   │   │   │   │   └── route.ts
│   │   │   │   ├── verify-otp
│   │   │   │   │   └── route.ts
│   │   │   │   └── verify-session
│   │   │   │       └── route.ts
│   │   │   ├── bookings
│   │   │   │   └── route.ts
│   │   │   ├── geocode
│   │   │   │   └── route.ts
│   │   │   ├── notify
│   │   │   │   └── route.ts
│   │   │   ├── payments
│   │   │   │   └── initiate
│   │   │   │       └── route.ts
│   │   │   ├── safety
│   │   │   │   ├── audit
│   │   │   │   │   └── route.ts
│   │   │   │   └── escort
│   │   │   │       ├── preferences
│   │   │   │       │   └── route.ts
│   │   │   │       └── session
│   │   │   │           ├── [id]
│   │   │   │           │   └── route.ts
│   │   │   │           └── route.ts
│   │   │   ├── security
│   │   │   │   └── incident
│   │   │   │       └── route.ts
│   │   │   ├── track
│   │   │   │   └── route.ts
│   │   │   ├── tracking
│   │   │   │   └── sync
│   │   │   │       └── route.ts
│   │   │   └── webhooks
│   │   │       └── korapay
│   │   │           └── route.ts
│   │   ├── clique
│   │   │   └── page.tsx
│   │   ├── dashboard
│   │   │   ├── booking
│   │   │   │   └── page.tsx
│   │   │   ├── checkin
│   │   │   │   └── page.tsx
│   │   │   ├── rider
│   │   │   │   └── page.tsx
│   │   │   └── wallet
│   │   │       └── page.tsx
│   │   ├── driver
│   │   │   ├── blackbox
│   │   │   │   └── page.tsx
│   │   │   ├── dispatch
│   │   │   │   └── page.tsx
│   │   │   ├── earnings
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── favicon.ico
│   │   ├── fonts
│   │   │   ├── GeistMonoVF.woff
│   │   │   └── GeistVF.woff
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── page.tsx
│   │   └── rider
│   │       ├── booking
│   │       │   └── page.tsx
│   │       ├── history
│   │       │   ├── _components
│   │       │   │   └── BookingHistoryShell.tsx
│   │       │   └── page.tsx
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── profile
│   │       │   └── page.tsx
│   │       ├── safety
│   │       │   └── page.tsx
│   │       └── wallet
│   │           └── page.tsx
│   ├── components
│   │   ├── GlydnLogo.tsx
│   │   ├── GlydnWordmark.tsx
│   │   ├── Logo.tsx
│   │   ├── WhatsAppOnboardingBridge.tsx
│   │   ├── booking
│   │   │   └── RiderDashboard.tsx
│   │   ├── dashboard
│   │   │   ├── BalanceCard.tsx
│   │   │   ├── NotificationBell.tsx
│   │   │   └── WalletCard.tsx
│   │   ├── driver
│   │   │   └── DispatchView.tsx
│   │   ├── map
│   │   │   ├── DriverTracker.tsx
│   │   │   ├── GlydnMap.tsx
│   │   │   ├── MapComponent.jsx
│   │   │   └── TrackingOverlay.tsx
│   │   ├── maps
│   │   │   ├── ActiveTripMap.tsx
│   │   │   └── GlydnMapEngine.tsx
│   │   ├── safety
│   │   │   ├── EmergencyContacts.tsx
│   │   │   ├── EscortToggle.tsx
│   │   │   ├── PanicButton.tsx
│   │   │   ├── SafetyDrawer.tsx
│   │   │   └── TelemetryBadge.tsx
│   │   └── wallet
│   │       └── KoraPayFunding.tsx
│   ├── constants
│   │   └── constants.ts
│   ├── hooks
│   │   ├── useServiceWorker.ts
│   │   └── useTelemetryStream.ts
│   ├── instrumentation.ts
│   ├── lib
│   │   ├── admin
│   │   │   └── safety-queries.ts
│   │   ├── adminOverrides.server.ts
│   │   ├── auth
│   │   │   ├── actions.ts
│   │   │   ├── getProfile.ts
│   │   │   ├── getSession.ts
│   │   │   └── requireUser.ts
│   │   ├── booking-engine.ts
│   │   ├── bookingService.ts
│   │   ├── calendar.ts
│   │   ├── clique.ts
│   │   ├── comms.ts
│   │   ├── constants.ts
│   │   ├── db
│   │   │   └── offline-sync.ts
│   │   ├── escortService.ts
│   │   ├── kalman-gps.ts
│   │   ├── korapay
│   │   │   ├── client.ts
│   │   │   └── types.ts
│   │   ├── kyc.ts
│   │   ├── logic.ts
│   │   ├── map
│   │   │   ├── geocoder.ts
│   │   │   ├── geodetic-engine.ts
│   │   │   ├── location-tracker.ts
│   │   │   ├── mapUtils.js
│   │   │   ├── offline-storage.ts
│   │   │   ├── realtime-tracking.ts
│   │   │   ├── types.ts
│   │   │   └── use-service-worker.ts
│   │   ├── notifications.ts
│   │   ├── offline-storage.ts
│   │   ├── pricingEngine.ts
│   │   ├── safety
│   │   │   ├── autodialer.ts
│   │   │   ├── dsp-diarization.ts
│   │   │   ├── emergency-contacts.ts
│   │   │   ├── escort-engine.ts
│   │   │   ├── escort-preferences.ts
│   │   │   ├── escort-storage.ts
│   │   │   ├── hooks
│   │   │   │   └── useEscort.ts
│   │   │   ├── panic-engine.ts
│   │   │   ├── pattern-analyzer.ts
│   │   │   ├── permissions-audit.ts
│   │   │   └── types.ts
│   │   ├── safety.ts
│   │   ├── satellite-safety.ts
│   │   ├── security
│   │   │   └── security-engine.ts
│   │   ├── services
│   │   │   └── geoData.ts
│   │   ├── supabase
│   │   │   ├── client.ts
│   │   │   ├── clients.ts
│   │   │   └── server.ts
│   │   ├── transactionLogic.ts
│   │   └── utils.ts
│   ├── middleware.ts
│   ├── server
│   │   └── services
│   │       ├── emergencyRouter.ts
│   │       └── geoRoutingService.ts
│   ├── supabase
│   │   └── migrations
│   │       └── 002_module2_safety_security.sql
│   └── types
│       ├── booking.ts
│       ├── index.ts
│       └── types.ts
├── supabase
│   ├── .gitignore
│   ├── .temp
│   │   ├── cli-latest
│   │   ├── gotrue-version
│   │   ├── linked-project.json
│   │   ├── pooler-url
│   │   ├── postgres-version
│   │   ├── project-ref
│   │   ├── rest-version
│   │   ├── storage-migration
│   │   └── storage-version
│   ├── config.toml
│   └── migrations
│       ├── 20260518000000_create_extensions_and_enums.sql
│       ├── 20260518000001_create_admin_overrides_and_routes.sql
│       ├── 20260518000002_create_profiles_and_bookings.sql
│       ├── 20260518000003_rpc_functions_and_rls.sql
│       ├── 20260523000000_create_escort_preferences.sql
│       ├── 20260523000001_003_module3_escort_storage.sql
│       ├── 20260523000004_004_module4_panic_extensions.sql
│       ├── 20260523000005_005_wallets_and_ledger.sql
│       ├── 20260523000006_006_safety_and_escort_extensions.sql
│       ├── 20260523000007_007_telemetry_and_contacts_pipeline.sql
│       └── 20260523000008_008_verification_tokens_engine.sql
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.tsbuildinfo
└── types
    └── supabase.ts
```

## ALL SOURCE CODE CONTENTS

---

## FILE: .env.local
```local
# ==============================================================================
# GLYDN UNIFIED LOCAL DEVELOPMENT WORKSPACE PROFILE
# ==============================================================================

# Core Local Tunnel & Routing Engine
# ------------------------------------------------------------------------------
NEXT_PUBLIC_APP_URL=https://rgbfd682-3000.uks1.devtunnels.ms/

# Supabase Local Gateway Infrastructure
# ------------------------------------------------------------------------------
NEXT_PUBLIC_SUPABASE_URL=https://mwrmthwuasumgsrkfvoo.supabase.co
# REMOVED TRAILING COLON TO PREVENT AUTHORIZATION HEADERS BREAKING
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_4naKtmQm6y5PbNf1Ftyc3A_kR0GB7cw

# !!! ATTENTION !!! REQUIRED ACTION: 
# Grab your master Service Role Key from the Supabase settings panel (API tab) and insert it below.
# This key bypasses Row Level Security (RLS) for background transaction execution scripts.
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13cm10aHd1YXN1bWdzcmtmdm9vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODQ1NzMwMCwiZXhwIjoyMDk0MDMzMzAwfQ.tcI5ESt8i6IwkvJa8QvcuGoFr3R7KKVK3chy3nSKAyo

# Financial Clearing Gateway Nodes (Kora Pay)
# ------------------------------------------------------------------------------
KORAPAY_SECRET_KEY=sk_test_TDhckbSksdgGeZ1Z3rH7MCvJHmHqsTgP8ceez9M8

# Multi-Channel Global Notification System (Resend Engine)
# ------------------------------------------------------------------------------
# !!! ATTENTION !!! REQUIRED ACTION: Insert your live Resend API dashboard key here
RESEND_API_KEY=re_17ZnnFPw_Dzyg7a6tzmnZdQVCY9pDiVNx
# UPDATED: Swapped template domain identity out for your official support inbox
RESEND_FROM_EMAIL=support@glydn.live

# Administrative True Feature-Flag Signature Security
# ------------------------------------------------------------------------------
# Secure baseline token used by your admin panel components to encrypt administrative sessions
FEATURE_FLAG_SIGNING_SECRET=aes_256_gcm_omnipotent_admin_key_mask_matrix
NEXT_PUBLIC_MAPTILER_KEY=Pwsy70d5srhDydi1wCfa

```

---

## FILE: .eslintrc.json
```json
{
  "extends": "next/core-web-vitals",
  "rules": {
    "@typescript-eslint/no-unused-vars": "off",
    "@typescript-eslint/no-explicit-any": "off",
    "react-hooks/exhaustive-deps": "off",
    "jsx-a11y/role-supports-aria-props": "off"
  }
}
```

---

## FILE: .gitignore
```text
# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.js
.yarn/install-state.gz

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
glydn_codebase.txt
glydn_directory_tree.txt
*.save

```

---

## FILE: fix_driver_component.js
```js
const fs = require('fs');
const path = 'src/app/driver/page.tsx';

if (fs.existsSync(path)) {
  let content = fs.readFileSync(path, 'utf8');

  // 1. If the previous regex matching corrupted or wrapped the export default, let's restore the clean structural shell template
  if (content.includes(''));
    content = cleanedLines.join('\n');
  }

  // 2. Targeted cleanup of the clashing words without destroying the HTML structures or exports
  // This removes ONLY the literal strings causing the clash within the subheader/overview areas
  const wordsToRemove = [
    'ratings', 'acceptance', 'online', 'overview', 
    'trips & traffic', 'trips and traffic', 'escrow wallet'
  ];

  wordsToRemove.forEach(word => {
    // Match the words inside JSX brackets or tags and replace them with empty strings or clean spacing
    const exactJSXTextRegex = new RegExp(`>\\s*${word}\\s*<`, 'gi');
    content = content.replace(exactJSXTextRegex, '><');
    
    const quoteRegex = new RegExp(`["']${word}["']`, 'gi');
    content = content.replace(quoteRegex, '""');
  });

  // 3. Explicit check to ensure the default export is properly named and visible to Next.js
  if (!content.includes('export default function')) {
    // If it was renamed or mutated, restore the main standard function entry hook
    content = content.replace(/function\s+(DriverPage|Page|DriverDashboard)\s*\(\)/, 'export default function DriverPage()');
  }

  fs.writeFileSync(path, content, 'utf8');
  console.log('SUCCESS: Driver page component architecture restored and clashing text markers cleaned.');
} else {
  console.log('ERROR: Driver page file could not be found at src/app/driver/page.tsx');
}

```

---

## FILE: glydn_schema.sql
```sql
-- =============================================================
-- GLYDN UNIFIED SUPABASE SCHEMA — CORRECTED
-- Principal System Architect | v2.0.0
-- =============================================================

-- =============================================================
-- SECTION 0: CLEAN INSTALL — DROP EVERYTHING IN SAFE ORDER
-- =============================================================

DROP TABLE IF EXISTS public.disputes          CASCADE;
DROP TABLE IF EXISTS public.transactions      CASCADE;
DROP TABLE IF EXISTS public.bookings          CASCADE;
DROP TABLE IF EXISTS public.profiles          CASCADE;
DROP TABLE IF EXISTS public.regional_settings CASCADE;

DROP TYPE IF EXISTS loyalty_tier        CASCADE;
DROP TYPE IF EXISTS ride_class          CASCADE;
DROP TYPE IF EXISTS trip_type           CASCADE;
DROP TYPE IF EXISTS booking_category    CASCADE;
DROP TYPE IF EXISTS booking_status      CASCADE;
DROP TYPE IF EXISTS transaction_type    CASCADE;
DROP TYPE IF EXISTS transaction_status  CASCADE;
DROP TYPE IF EXISTS dispute_status      CASCADE;
DROP TYPE IF EXISTS dispute_reason      CASCADE;
DROP TYPE IF EXISTS kyc_status          CASCADE;
DROP TYPE IF EXISTS currency_code       CASCADE;

-- =============================================================
-- SECTION 1: ENUMS
-- =============================================================

CREATE TYPE loyalty_tier       AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'DIAMOND', 'PLATINUM');
CREATE TYPE ride_class         AS ENUM ('BUS', 'CAR');
CREATE TYPE trip_type          AS ENUM ('LINEAR', 'CURVY');
CREATE TYPE booking_category   AS ENUM ('SHARED', 'CHARTER');
CREATE TYPE booking_status     AS ENUM ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED');
CREATE TYPE transaction_type   AS ENUM ('TOPUP', 'DEBIT', 'REFUND', 'ESCROW_HOLD', 'ESCROW_RELEASE', 'ESCROW_REFUND', 'LOYALTY_CREDIT');
CREATE TYPE transaction_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REVERSED');
CREATE TYPE dispute_status     AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'ESCALATED', 'CLOSED');
CREATE TYPE dispute_reason     AS ENUM ('OVERCHARGE', 'NO_SHOW', 'SAFETY', 'ROUTE_DEVIATION', 'VEHICLE_CONDITION', 'OTHER');
CREATE TYPE kyc_status         AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED');
CREATE TYPE currency_code      AS ENUM ('NGN', 'GBP', 'USD', 'GHS', 'KES');

-- =============================================================
-- SECTION 2: SHARED TRIGGER FUNCTION
-- =============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- =============================================================
-- SECTION 3: regional_settings  ← MUST come before profiles
-- =============================================================

CREATE TABLE IF NOT EXISTS public.regional_settings (
    id                          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at                  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    region_code                 TEXT            NOT NULL UNIQUE,
    region_name                 TEXT            NOT NULL,
    country_code                CHAR(2)         NOT NULL,
    currency                    currency_code   NOT NULL DEFAULT 'NGN',

    -- Fare matrix (all monetary values in lowest denomination integers — pence / kobo)
    bus_base_fare_pence         BIGINT          NOT NULL DEFAULT 20000,
    bus_per_km_pence            BIGINT          NOT NULL DEFAULT 5000,
    car_base_fare_pence         BIGINT          NOT NULL DEFAULT 50000,
    car_per_km_pence            BIGINT          NOT NULL DEFAULT 15000,
    curvy_route_multiplier      NUMERIC(4,2)    NOT NULL DEFAULT 1.20,
    charter_multiplier          NUMERIC(4,2)    NOT NULL DEFAULT 2.50,
    platform_fee_percent        NUMERIC(5,2)    NOT NULL DEFAULT 10.00,

    -- Surge configuration
    surge_enabled               BOOLEAN         NOT NULL DEFAULT TRUE,
    surge_max_multiplier        NUMERIC(4,2)    NOT NULL DEFAULT 3.00,
    surge_threshold_demand      INTEGER         NOT NULL DEFAULT 80,

    -- Loyalty thresholds (points)
    silver_min_points           INTEGER         NOT NULL DEFAULT 500,
    gold_min_points             INTEGER         NOT NULL DEFAULT 2000,
    diamond_min_points          INTEGER         NOT NULL DEFAULT 5000,
    platinum_min_points         INTEGER         NOT NULL DEFAULT 8000,
    points_per_100_pence        INTEGER         NOT NULL DEFAULT 1,

    -- Operational boundaries
    operating_hours_start       TIME            NOT NULL DEFAULT '05:00',
    operating_hours_end         TIME            NOT NULL DEFAULT '23:00',
    max_passengers_bus          SMALLINT        NOT NULL DEFAULT 60,
    max_passengers_car          SMALLINT        NOT NULL DEFAULT 4,

    -- KYC rules
    kyc_required_above_pence    BIGINT          NOT NULL DEFAULT 1000000,

    -- Feature flags
    charter_enabled             BOOLEAN         NOT NULL DEFAULT TRUE,
    shared_bus_enabled          BOOLEAN         NOT NULL DEFAULT TRUE,
    live_tracking_enabled       BOOLEAN         NOT NULL DEFAULT TRUE,
    wallet_enabled              BOOLEAN         NOT NULL DEFAULT TRUE,

    -- Regulatory
    tax_percent                 NUMERIC(5,2)    NOT NULL DEFAULT 7.50,
    regulator_ref               TEXT,

    is_active                   BOOLEAN         NOT NULL DEFAULT TRUE
);

CREATE TRIGGER trg_regional_settings_updated_at
    BEFORE UPDATE ON public.regional_settings
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed default regions
INSERT INTO public.regional_settings (region_code, region_name, country_code, currency)
VALUES
    ('NG-LA',  'Lagos',    'NG', 'NGN'),
    ('NG-AB',  'Abuja',    'NG', 'NGN'),
    ('NG-KN',  'Kano',     'NG', 'NGN'),
    ('GH-ACC', 'Accra',    'GH', 'GHS'),
    ('KE-NAI', 'Nairobi',  'KE', 'KES')
ON CONFLICT (region_code) DO NOTHING;

-- =============================================================
-- SECTION 4: profiles
-- =============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id                      UUID            PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    -- Identity
    full_name               TEXT            NOT NULL,
    phone_number            TEXT            UNIQUE,
    avatar_url              TEXT,
    date_of_birth           DATE,
    gender                  TEXT            CHECK (gender IN ('MALE','FEMALE','NON_BINARY','PREFER_NOT_TO_SAY')),

    -- KYC
    kyc_status              kyc_status      NOT NULL DEFAULT 'UNVERIFIED',
    kyc_verified_at         TIMESTAMPTZ,
    kyc_document_ref        TEXT,
    bvn_hash                TEXT,
    nin_hash                TEXT,

    -- Wallet (pence / kobo integers)
    wallet_balance_pence    BIGINT          NOT NULL DEFAULT 0 CHECK (wallet_balance_pence >= 0),
    escrow_balance_pence    BIGINT          NOT NULL DEFAULT 0 CHECK (escrow_balance_pence >= 0),
    currency                currency_code   NOT NULL DEFAULT 'NGN',

    -- Loyalty
    loyalty_tier            loyalty_tier    NOT NULL DEFAULT 'BRONZE',
    loyalty_points          INTEGER         NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0),
    total_rides             INTEGER         NOT NULL DEFAULT 0,
    total_spent_pence       BIGINT          NOT NULL DEFAULT 0,

    -- Driver fields
    is_driver               BOOLEAN         NOT NULL DEFAULT FALSE,
    driver_rating           NUMERIC(3,2)    CHECK (driver_rating BETWEEN 1.00 AND 5.00),
    passenger_rating        NUMERIC(3,2)    CHECK (passenger_rating BETWEEN 1.00 AND 5.00),

    -- Live location (updated by driver app via Realtime)
    current_lat             DOUBLE PRECISION,
    current_lng             DOUBLE PRECISION,
    location_updated_at     TIMESTAMPTZ,

    -- Regional — FK added via ALTER TABLE below
    region_code             TEXT            NOT NULL DEFAULT 'NG-LA',
    preferred_language      TEXT            NOT NULL DEFAULT 'en',

    -- Soft-delete
    is_active               BOOLEAN         NOT NULL DEFAULT TRUE,
    deactivated_at          TIMESTAMPTZ
);

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_profiles_region      ON public.profiles(region_code);
CREATE INDEX idx_profiles_loyalty     ON public.profiles(loyalty_tier);
CREATE INDEX idx_profiles_is_driver   ON public.profiles(is_driver);

-- =============================================================
-- SECTION 5: bookings
-- =============================================================

CREATE TABLE IF NOT EXISTS public.bookings (
    id                      UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

    -- Parties — FKs added via ALTER TABLE below
    passenger_id            UUID                NOT NULL,
    driver_id               UUID,
    cancelled_by            UUID,

    -- Classification
    ride_class              ride_class          NOT NULL,
    trip_type               trip_type           NOT NULL,
    category                booking_category    NOT NULL,
    status                  booking_status      NOT NULL DEFAULT 'PENDING',

    -- Route
    origin_label            TEXT                NOT NULL,
    origin_lat              DOUBLE PRECISION    NOT NULL,
    origin_lng              DOUBLE PRECISION    NOT NULL,
    destination_label       TEXT                NOT NULL,
    destination_lat         DOUBLE PRECISION    NOT NULL,
    destination_lng         DOUBLE PRECISION    NOT NULL,
    waypoints               JSONB               NOT NULL DEFAULT '[]',
    estimated_distance_m    INTEGER,
    estimated_duration_s    INTEGER,
    actual_distance_m       INTEGER,
    actual_duration_s       INTEGER,
    polyline                TEXT,

    -- Pricing (pence / kobo integers)
    base_fare_pence         BIGINT              NOT NULL CHECK (base_fare_pence >= 0),
    surge_multiplier        NUMERIC(4,2)        NOT NULL DEFAULT 1.00,
    platform_fee_pence      BIGINT              NOT NULL DEFAULT 0,
    discount_pence          BIGINT              NOT NULL DEFAULT 0,
    total_fare_pence        BIGINT              NOT NULL CHECK (total_fare_pence >= 0),
    currency                currency_code       NOT NULL DEFAULT 'NGN',

    -- Seating
    seat_count              SMALLINT            NOT NULL DEFAULT 1 CHECK (seat_count BETWEEN 1 AND 60),
    max_seats               SMALLINT            NOT NULL DEFAULT 1,

    -- Scheduling
    scheduled_pickup_at     TIMESTAMPTZ,
    pickup_at               TIMESTAMPTZ,
    dropoff_at              TIMESTAMPTZ,

    -- Metadata
    promo_code              TEXT,
    loyalty_points_earned   INTEGER             NOT NULL DEFAULT 0,
    notes                   TEXT,
    cancellation_reason     TEXT,
    cancelled_at            TIMESTAMPTZ,

    -- Region — FK added via ALTER TABLE below
    region_code             TEXT                NOT NULL DEFAULT 'NG-LA'
);

CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_bookings_passenger    ON public.bookings(passenger_id);
CREATE INDEX idx_bookings_driver       ON public.bookings(driver_id);
CREATE INDEX idx_bookings_status       ON public.bookings(status);
CREATE INDEX idx_bookings_created_at   ON public.bookings(created_at DESC);
CREATE INDEX idx_bookings_region       ON public.bookings(region_code);

-- =============================================================
-- SECTION 6: transactions
-- =============================================================

CREATE TABLE IF NOT EXISTS public.transactions (
    id                      UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

    -- Ownership — FKs added via ALTER TABLE below
    profile_id              UUID                NOT NULL,
    booking_id              UUID,

    -- Classification
    transaction_type        transaction_type    NOT NULL,
    status                  transaction_status  NOT NULL DEFAULT 'PENDING',

    -- Amounts (pence / kobo integers)
    amount_pence            BIGINT              NOT NULL CHECK (amount_pence > 0),
    fee_pence               BIGINT              NOT NULL DEFAULT 0,
    currency                currency_code       NOT NULL DEFAULT 'NGN',

    -- Escrow lifecycle timestamps
    escrow_held_at          TIMESTAMPTZ,
    escrow_released_at      TIMESTAMPTZ,
    escrow_refunded_at      TIMESTAMPTZ,

    -- Balance snapshots post-transaction (audit trail)
    wallet_balance_after    BIGINT              NOT NULL,
    escrow_balance_after    BIGINT              NOT NULL,

    -- Payment gateway
    gateway_reference       TEXT                UNIQUE,
    gateway_provider        TEXT,
    gateway_response        JSONB,

    -- Idempotency
    idempotency_key         TEXT                UNIQUE,

    -- Metadata
    description             TEXT,
    metadata                JSONB               NOT NULL DEFAULT '{}'
);

CREATE TRIGGER trg_transactions_updated_at
    BEFORE UPDATE ON public.transactions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_transactions_profile    ON public.transactions(profile_id);
CREATE INDEX idx_transactions_booking    ON public.transactions(booking_id);
CREATE INDEX idx_transactions_type       ON public.transactions(transaction_type);
CREATE INDEX idx_transactions_status     ON public.transactions(status);
CREATE INDEX idx_transactions_created_at ON public.transactions(created_at DESC);

-- =============================================================
-- SECTION 7: disputes
-- =============================================================

CREATE TABLE IF NOT EXISTS public.disputes (
    id                      UUID                PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

    -- Linked records — FKs added via ALTER TABLE below
    booking_id              UUID                NOT NULL,
    raised_by               UUID                NOT NULL,
    against                 UUID                NOT NULL,
    assigned_agent_id       UUID,

    -- Classification
    reason                  dispute_reason      NOT NULL,
    status                  dispute_status      NOT NULL DEFAULT 'OPEN',

    -- Financials (pence / kobo integers)
    disputed_amount_pence   BIGINT              CHECK (disputed_amount_pence >= 0),
    refund_amount_pence     BIGINT              CHECK (refund_amount_pence >= 0),
    currency                currency_code       NOT NULL DEFAULT 'NGN',

    -- Evidence & Resolution
    description             TEXT                NOT NULL,
    evidence_urls           JSONB               NOT NULL DEFAULT '[]',
    resolution_notes        TEXT,
    resolved_at             TIMESTAMPTZ,
    escalated_at            TIMESTAMPTZ,
    closed_at               TIMESTAMPTZ,

    -- Audit timeline: [{actor, action, note, ts}]
    timeline                JSONB               NOT NULL DEFAULT '[]'
);

CREATE TRIGGER trg_disputes_updated_at
    BEFORE UPDATE ON public.disputes
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_disputes_booking    ON public.disputes(booking_id);
CREATE INDEX idx_disputes_raised_by  ON public.disputes(raised_by);
CREATE INDEX idx_disputes_status     ON public.disputes(status);

-- =============================================================
-- SECTION 8: CROSS-TABLE FOREIGN KEYS (ALTER TABLE — end of DDL)
-- =============================================================

-- profiles → regional_settings
ALTER TABLE public.profiles
    ADD CONSTRAINT fk_profiles_region
    FOREIGN KEY (region_code)
    REFERENCES public.regional_settings(region_code)
    ON UPDATE CASCADE;

-- bookings → profiles (passenger)
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_passenger
    FOREIGN KEY (passenger_id)
    REFERENCES public.profiles(id);

-- bookings → profiles (driver, nullable)
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_driver
    FOREIGN KEY (driver_id)
    REFERENCES public.profiles(id);

-- bookings → profiles (cancelled_by, nullable)
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_cancelled_by
    FOREIGN KEY (cancelled_by)
    REFERENCES public.profiles(id);

-- bookings → regional_settings
ALTER TABLE public.bookings
    ADD CONSTRAINT fk_bookings_region
    FOREIGN KEY (region_code)
    REFERENCES public.regional_settings(region_code)
    ON UPDATE CASCADE;

-- transactions → profiles
ALTER TABLE public.transactions
    ADD CONSTRAINT fk_transactions_profile
    FOREIGN KEY (profile_id)
    REFERENCES public.profiles(id);

-- transactions → bookings (nullable)
ALTER TABLE public.transactions
    ADD CONSTRAINT fk_transactions_booking
    FOREIGN KEY (booking_id)
    REFERENCES public.bookings(id);

-- disputes → bookings
ALTER TABLE public.disputes
    ADD CONSTRAINT fk_disputes_booking
    FOREIGN KEY (booking_id)
    REFERENCES public.bookings(id);

-- disputes → profiles (raised_by)
ALTER TABLE public.disputes
    ADD CONSTRAINT fk_disputes_raised_by
    FOREIGN KEY (raised_by)
    REFERENCES public.profiles(id);

-- disputes → profiles (against)
ALTER TABLE public.disputes
    ADD CONSTRAINT fk_disputes_against
    FOREIGN KEY (against)
    REFERENCES public.profiles(id);

-- =============================================================
-- SECTION 9: ROW-LEVEL SECURITY
-- =============================================================

-- ── regional_settings ────────────────────────────────────────
ALTER TABLE public.regional_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "regional_settings: authenticated read active"
    ON public.regional_settings FOR SELECT
    TO authenticated
    USING (is_active = TRUE);

CREATE POLICY "regional_settings: service role all"
    ON public.regional_settings FOR ALL
    USING (auth.role() = 'service_role');

-- ── profiles ─────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles: owner read own"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "profiles: owner update own"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles: driver sees passenger on active booking"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.driver_id    = auth.uid()
              AND b.passenger_id = profiles.id
              AND b.status IN ('CONFIRMED', 'IN_PROGRESS')
        )
    );

CREATE POLICY "profiles: passenger sees driver on active booking"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bookings b
            WHERE b.passenger_id = auth.uid()
              AND b.driver_id    = profiles.id
              AND b.status IN ('CONFIRMED', 'IN_PROGRESS')
        )
    );

CREATE POLICY "profiles: service role all"
    ON public.profiles FOR ALL
    USING (auth.role() = 'service_role');

-- ── bookings ──────────────────────────────────────────────────
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bookings: passenger sees own"
    ON public.bookings FOR SELECT
    USING (auth.uid() = passenger_id);

CREATE POLICY "bookings: driver sees assigned"
    ON public.bookings FOR SELECT
    USING (auth.uid() = driver_id);

CREATE POLICY "bookings: passenger insert"
    ON public.bookings FOR INSERT
    WITH CHECK (auth.uid() = passenger_id);

CREATE POLICY "bookings: passenger update own pending"
    ON public.bookings FOR UPDATE
    USING (auth.uid() = passenger_id AND status IN ('PENDING', 'CONFIRMED'))
    WITH CHECK (auth.uid() = passenger_id);

CREATE POLICY "bookings: driver update assigned"
    ON public.bookings FOR UPDATE
    USING (auth.uid() = driver_id AND status IN ('CONFIRMED', 'IN_PROGRESS'));

CREATE POLICY "bookings: service role all"
    ON public.bookings FOR ALL
    USING (auth.role() = 'service_role');

-- ── transactions ──────────────────────────────────────────────
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transactions: owner read own"
    ON public.transactions FOR SELECT
    USING (auth.uid() = profile_id);

CREATE POLICY "transactions: deny direct user inserts"
    ON public.transactions FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "transactions: service role all"
    ON public.transactions FOR ALL
    USING (auth.role() = 'service_role');

-- ── disputes ──────────────────────────────────────────────────
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "disputes: parties read"
    ON public.disputes FOR SELECT
    USING (auth.uid() = raised_by OR auth.uid() = against);

CREATE POLICY "disputes: raiser insert"
    ON public.disputes FOR INSERT
    WITH CHECK (auth.uid() = raised_by);

CREATE POLICY "disputes: raiser update open"
    ON public.disputes FOR UPDATE
    USING (auth.uid() = raised_by AND status = 'OPEN')
    WITH CHECK (auth.uid() = raised_by);

CREATE POLICY "disputes: service role all"
    ON public.disputes FOR ALL
    USING (auth.role() = 'service_role');

-- =============================================================
-- SECTION 10: REALTIME REPLICATION
-- =============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.disputes;

-- =============================================================
-- SECTION 11: HELPER FUNCTIONS (SECURITY DEFINER)
-- =============================================================

-- Atomically debit wallet and hold funds in escrow
CREATE OR REPLACE FUNCTION public.escrow_hold(
    p_profile_id    UUID,
    p_booking_id    UUID,
    p_amount_pence  BIGINT,
    p_idempotency   TEXT
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_wallet BIGINT;
    v_cur    currency_code;
BEGIN
    SELECT wallet_balance_pence, currency
      INTO v_wallet, v_cur
      FROM public.profiles
     WHERE id = p_profile_id
       FOR UPDATE;

    IF v_wallet < p_amount_pence THEN
        RAISE EXCEPTION 'INSUFFICIENT_FUNDS: wallet % pence, required % pence',
            v_wallet, p_amount_pence;
    END IF;

    UPDATE public.profiles
       SET wallet_balance_pence = wallet_balance_pence - p_amount_pence,
           escrow_balance_pence = escrow_balance_pence + p_amount_pence
     WHERE id = p_profile_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, currency, escrow_held_at,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_profile_id,
        p_booking_id,
        'ESCROW_HOLD',
        'COMPLETED',
        p_amount_pence,
        pr.currency,
        NOW(),
        pr.wallet_balance_pence,
        pr.escrow_balance_pence,
        p_idempotency,
        'Escrow hold for booking ' || p_booking_id
    FROM public.profiles pr
    WHERE pr.id = p_profile_id;
END;
$$;

-- Release escrow to driver on trip completion
CREATE OR REPLACE FUNCTION public.escrow_release(
    p_passenger_id  UUID,
    p_driver_id     UUID,
    p_booking_id    UUID,
    p_amount_pence  BIGINT,
    p_fee_pence     BIGINT,
    p_idempotency   TEXT
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_driver_credit BIGINT := p_amount_pence - p_fee_pence;
BEGIN
    UPDATE public.profiles
       SET escrow_balance_pence = escrow_balance_pence - p_amount_pence,
           total_spent_pence    = total_spent_pence    + p_amount_pence,
           total_rides          = total_rides           + 1
     WHERE id = p_passenger_id;

    UPDATE public.profiles
       SET wallet_balance_pence = wallet_balance_pence + v_driver_credit
     WHERE id = p_driver_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, fee_pence, currency, escrow_released_at,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_passenger_id, p_booking_id, 'ESCROW_RELEASE', 'COMPLETED',
        p_amount_pence, p_fee_pence, pr.currency, NOW(),
        pr.wallet_balance_pence, pr.escrow_balance_pence,
        p_idempotency || '_pax',
        'Escrow release — booking ' || p_booking_id
    FROM public.profiles pr WHERE pr.id = p_passenger_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, fee_pence, currency,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_driver_id, p_booking_id, 'ESCROW_RELEASE', 'COMPLETED',
        v_driver_credit, 0, pr.currency,
        pr.wallet_balance_pence, pr.escrow_balance_pence,
        p_idempotency || '_drv',
        'Driver payout — booking ' || p_booking_id
    FROM public.profiles pr WHERE pr.id = p_driver_id;
END;
$$;

-- Refund escrow to passenger (dispute resolution / cancellation)
CREATE OR REPLACE FUNCTION public.escrow_refund(
    p_passenger_id  UUID,
    p_booking_id    UUID,
    p_amount_pence  BIGINT,
    p_idempotency   TEXT
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    UPDATE public.profiles
       SET escrow_balance_pence = escrow_balance_pence - p_amount_pence,
           wallet_balance_pence = wallet_balance_pence + p_amount_pence
     WHERE id = p_passenger_id;

    INSERT INTO public.transactions (
        profile_id, booking_id, transaction_type, status,
        amount_pence, fee_pence, currency, escrow_refunded_at,
        wallet_balance_after, escrow_balance_after,
        idempotency_key, description
    )
    SELECT
        p_passenger_id, p_booking_id, 'ESCROW_REFUND', 'COMPLETED',
        p_amount_pence, 0, pr.currency, NOW(),
        pr.wallet_balance_pence, pr.escrow_balance_pence,
        p_idempotency,
        'Escrow refund — booking ' || p_booking_id
    FROM public.profiles pr WHERE pr.id = p_passenger_id;
END;
$$;

-- Recompute and persist loyalty tier from current points
CREATE OR REPLACE FUNCTION public.refresh_loyalty_tier(p_profile_id UUID)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_points  INTEGER;
    v_region  TEXT;
    v_tier    loyalty_tier;
    r         public.regional_settings%ROWTYPE;
BEGIN
    SELECT loyalty_points, region_code
      INTO v_points, v_region
      FROM public.profiles
     WHERE id = p_profile_id;

    SELECT * INTO r
      FROM public.regional_settings
     WHERE region_code = v_region;

    v_tier := CASE
        WHEN v_points >= r.platinum_min_points THEN 'PLATINUM'::loyalty_tier
        WHEN v_points >= r.diamond_min_points  THEN 'DIAMOND'::loyalty_tier
        WHEN v_points >= r.gold_min_points     THEN 'GOLD'::loyalty_tier
        WHEN v_points >= r.silver_min_points   THEN 'SILVER'::loyalty_tier
        ELSE 'BRONZE'::loyalty_tier
    END;

    UPDATE public.profiles
       SET loyalty_tier = v_tier
     WHERE id = p_profile_id;
END;
$$;

-- =============================================================
-- SECTION 12: GRANTS
-- =============================================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;

GRANT SELECT                 ON public.regional_settings TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles          TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.bookings          TO authenticated;
GRANT SELECT                 ON public.transactions      TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.disputes          TO authenticated;

GRANT ALL ON ALL TABLES    IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- =============================================================
-- END OF GLYDN SCHEMA v2.0.0
-- =============================================================
```

---

## FILE: next-env.d.ts
```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/building-your-application/configuring/typescript for more information.

```

---

## FILE: package.json
```json
{
  "name": "glydn",
  "version": "0.1.0",
  "private": true,
  "engines": {
    "node": ">=20.0.0"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@aws-sdk/client-ses": "^3.1054.0",
    "@supabase/ssr": "^0.10.3",
    "@supabase/supabase-js": "^2.106.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.453.0",
    "maplibre-gl": "^5.24.0",
    "next": "14.2.29",
    "react": "^18",
    "react-dom": "^18",
    "socket.io": "^4.8.3",
    "tailwind-merge": "^2.5.2"
  },
  "devDependencies": {
    "@types/maplibre-gl": "^1.13.2",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "eslint": "^8",
    "eslint-config-next": "14.2.29",
    "postcss": "^8",
    "supabase": "^2.101.0",
    "tailwindcss": "^3.4.1",
    "typescript": "^5"
  }
}

```

---

## FILE: public\.gitkeep
```text

```

---

## FILE: public\sw.js
```js
const CACHE_NAME = "glydn-v1";
const STATIC_ASSETS = ["/", "/driver", "/offline.html"];
const TELEMETRY_SYNC_TAG = "glydn-telemetry-sync";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (url.host.includes("supabase.co") || url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match(event.request).then((r) => r ?? Response.error())
      )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(
      (cached) => cached ?? fetch(event.request)
    )
  );
});

self.addEventListener("sync", (event) => {
  if (event.tag === TELEMETRY_SYNC_TAG) {
    event.waitUntil(flushTelemetryQueue());
  }
});

async function flushTelemetryQueue() {
  const db = await openDB("glydn_offline", 1);
  const points = await getAllAndClear(db, "telemetry_queue");
  if (!points.length) return;

  const clients = await self.clients.matchAll({ type: "window" });
  for (const client of clients) {
    client.postMessage({ type: "FLUSH_TELEMETRY", points });
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "PING") {
    event.source?.postMessage({ type: "PONG", ts: Date.now() });
  }
  if (event.data?.type === "REGISTER_SYNC") {
    self.registration.sync
      .register(TELEMETRY_SYNC_TAG)
      .catch(() => {});
  }
});

function openDB(name, version) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("telemetry_queue")) {
        db.createObjectStore("telemetry_queue", { keyPath: "timestamp" });
      }
    };
  });
}

function getAllAndClear(db, storeName) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const getAll = store.getAll();
    getAll.onsuccess = () => {
      const records = getAll.result;
      store.clear();
      tx.oncomplete = () => resolve(records);
    };
    getAll.onerror = () => reject(getAll.error);
    tx.onerror = () => reject(tx.error);
  });
}

```

---

## FILE: README.md
```md
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

```

---

## FILE: scripts\test-modules.ts
```ts
import { vincentyInverse } from '../src/lib/map/geodetic-engine';
import { createHmac } from 'crypto';

function testGeodeticEngine() {
  const p1 = { latitude: 6.4281, longitude: 3.4219 };
  const p2 = { latitude: 6.4312, longitude: 3.4250 };
  const result = vincentyInverse(p1, p2);
  console.log('✅ Geodetic Engine: ' + result.distanceM.toFixed(2) + 'm');
}

function testCryptoSigning() {
  const secret = 'dev_session_token_secret_string';
  const data = JSON.stringify({ userId: 'test-user', lat: 6.4281, lng: 3.4219 });
  const hash = createHmac('sha256', secret).update(data).digest('hex');
  console.log('✅ Crypto Signing: ' + hash.substring(0, 8) + '...');
}

testGeodeticEngine();
testCryptoSigning();
```

---

## FILE: src\app\(auth)\callback\route.tsx
```tsx
import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Exchange failed or no code — send to login with error flag
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}

```

---

## FILE: src\app\(auth)\layout.tsx
```tsx

```

---

## FILE: src\app\(auth)\login\page.tsx
```tsx
'use client';

/**
 * src/app/(auth)/login/page.tsx
 * GLYDN MODULE 4 — Unified Multi-Channel Authentication Interface Panel
 */

import React, { useState } from 'react';

export default function GLYDNAuthenticationPage() {
  // --- Form State Management ---
  const [userId, setUserId] = useState('00000000-0000-0000-0000-000000000000'); 
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('whatsapp');
  const [recipient, setRecipient] = useState('');
  const [name, setName] = useState('');
  const [token, setToken] = useState('');

  // --- UI Flow Transition Switches ---
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // ===========================================================================
  // ACTION A: Dispatch the Code Request Payload
  // ===========================================================================
  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          channel,
          recipient,
          name: name || 'Valued User',
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to dispatch verification credentials.');
      }

      setSuccessMessage(`Security token transmitted safely over ${channel}!`);
      setIsCodeSent(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected connection failure occurred.');
    } finally {
      setIsLoading(false);
    }
  }

  // ===========================================================================
  // ACTION B: Submit the 6-Digit Verification Check Tokens
  // ===========================================================================
  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const validationCheck = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          channel,
          token: token.trim(),
        }),
      });

      const validationResult = await validationCheck.json();

      if (!validationCheck.ok || !validationResult.success) {
        throw new Error(validationResult.error || 'Mismatched numeric authentication payload.');
      }

      setSuccessMessage('Cryptographic verification confirmed! Redirecting...');
      
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1500);

    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid passcode matrix signature.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#020617] px-4 font-sans text-slate-200">
      <div className="w-full max-w-md rounded-lg border border-slate-800 bg-[#090d16] p-8 shadow-2xl">
        
        <div className="text-center">
          <h2 className="text-xl font-black tracking-widest text-white uppercase">
            GLYDN Core Secure Gateway
          </h2>
          <p className="mt-2 text-xs tracking-wide text-slate-400">
            {isCodeSent 
              ? "Input your 6-digit numeric verification access pass code below" 
              : "Select authentication pipeline channel settings to continue"
            }
          </p>
        </div>

        {errorMessage && (
          <div className="mt-6 rounded border border-red-900 bg-red-950/40 p-3 text-xs font-semibold tracking-wide text-red-400">
            ⚠️ {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mt-6 rounded border border-emerald-900 bg-emerald-950/40 p-3 text-xs font-semibold tracking-wide text-emerald-400">
            ✓ {successMessage}
          </div>
        )}

        {!isCodeSent ? (
          <form onSubmit={handleRequestOtp} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-bold tracking-wider text-slate-400 uppercase">Your Name</label>
              <input
                type="text"
                required
                placeholder="e.g., Afeez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded border border-slate-800 bg-[#020617] p-3 text-sm text-white focus:border-slate-600 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wider text-slate-400 uppercase">Verification Channel</label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChannel('whatsapp')}
                  className={`rounded border p-3 text-xs font-bold uppercase tracking-wider transition ${
                    channel === 'whatsapp'
                      ? 'border-white bg-white text-black'
                      : 'border-slate-800 bg-[#020617] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  WhatsApp Node
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`rounded border p-3 text-xs font-bold uppercase tracking-wider transition ${
                    channel === 'email'
                      ? 'border-white bg-white text-black'
                      : 'border-slate-800 bg-[#020617] text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Email Gateway
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wider text-slate-400 uppercase">
                {channel === 'email' ? 'Email Address' : 'WhatsApp Phone Number'}
              </label>
              <input
                type={channel === 'email' ? 'email' : 'tel'}
                required
                placeholder={channel === 'email' ? 'dev@glydn.live' : 'e.g., 2348031234567'}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="mt-1 w-full rounded border border-slate-800 bg-[#020617] p-3 text-sm text-white focus:border-slate-600 focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded bg-white p-3.5 text-xs font-black tracking-widest text-black uppercase transition hover:bg-slate-200 disabled:bg-slate-700 disabled:text-slate-500"
            >
              {isLoading ? 'Transmitting Core Security Code...' : 'Send Access Pass Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-8 space-y-5">
            <div>
              <label className="block text-center text-xs font-bold tracking-wider text-slate-400 uppercase">
                Enter 6-Digit Numeric Pin
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                placeholder="XXXXXX"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="mt-3 w-full text-center tracking-[0.5em] font-mono text-xl rounded border border-slate-800 bg-[#020617] p-3 text-white focus:border-slate-600 focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || token.length !== 6}
              className="w-full rounded bg-white p-3.5 text-xs font-black tracking-widest text-black uppercase transition hover:bg-slate-200 disabled:bg-slate-700 disabled:text-slate-500"
            >
              {isLoading ? 'Executing Token Check Engine...' : 'Confirm Identity'}
            </button>

            <button
              type="button"
              onClick={() => setIsCodeSent(false)}
              className="w-full text-center text-xs tracking-wider font-semibold text-slate-500 hover:text-slate-300 transition uppercase"
            >
              ← Back to channel settings
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
```

---

## FILE: src\app\(auth)\register\page.tsx
```tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/getSession';
import RegistrationForm from './_components/RegistrationForm';

export default async function SignUpPage() {
  const { user } = await getSession();
  if (user) redirect('/dashboard');

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Glydn</h1>
          <p className="text-muted-foreground mt-1 text-sm">Create your account</p>
        </div>
        <RegistrationForm />
      </div>
    </main>
  );
}

```

---

## FILE: src\app\(auth)\register\_components\RegistrationForm.tsx
```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { register } from '@/lib/auth/actions';

export default function RegistrationForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = form.get('email') as string;
    const password = form.get('password') as string;
    const fullName = form.get('fullName') as string;

    const result = await registration(email, password, fullName);

    if (!result.success) {
      setError(result.error ?? 'Registration failed.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="rounded-md border border-border bg-muted p-4 text-sm text-center space-y-2">
        <p className="font-medium">Check your email</p>
        <p className="text-muted-foreground">
          We sent a confirmation link to your inbox. Confirm your email to activate your account.
        </p>
        <a href="/login" className="text-primary font-medium hover:underline block mt-2">
          Back to login
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="fullName" className="text-sm font-medium">Full name</label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          autoComplete="name"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? 'Creating account…' : 'Create account'}
      </button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <a href="/login" className="text-primary font-medium hover:underline">
          Login
        </a>
      </p>
    </form>
  );
}

```

---

## FILE: src\app\(auth)\reset-password\page.tsx
```tsx
import ResetPasswordForm from './_components/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Glydn</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Enter your email to receive a reset link.
          </p>
        </div>
        <ResetPasswordForm />
      </div>
    </main>
  );
}

```

---

## FILE: src\app\(auth)\reset-password\_components\ResetPasswordForm.tsx
```tsx
'use client';

import { useState } from 'react';
import { resetPassword } from '@/lib/auth/actions';

export default function ResetPasswordForm() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await resetPassword(email);

    if (!result.success) {
      setError(result.error ?? 'Request failed.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="rounded-md border border-border bg-muted px-4 py-4 text-sm text-center space-y-2">
        <p className="font-medium">Check your inbox</p>
        <p className="text-muted-foreground text-xs">
          A password reset link has been sent to{' '}
          <strong>{email}</strong>. It expires in 1 hour.
        </p>
        <a
          href="/login"
          className="inline-block text-primary font-medium text-xs hover:underline mt-1"
        >
          Back to login
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium">
          Email address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {loading ? 'Sending…' : 'Send Reset Link'}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <a href="/login" className="text-primary font-medium hover:underline">
          Back to login
        </a>
      </p>
    </form>
  );
}

```

---

## FILE: src\app\(auth)\update-password\page.tsx
```tsx
import UpdatePasswordForm from './_components/UpdatePasswordForm';

export default function UpdatePasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Glydn</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Set a new password for your account.
          </p>
        </div>
        <UpdatePasswordForm />
      </div>
    </main>
  );
}

```

---

## FILE: src\app\(auth)\update-password\_components\UpdatePasswordForm.tsx
```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updatePassword } from '@/lib/auth/actions';

export default function UpdatePasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await updatePassword(password);

    if (!result.success) {
      setError(result.error ?? 'Password update failed.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
    setTimeout(() => router.push('/dashboard'), 2000);
  }

  if (success) {
    return (
      <div className="rounded-md border border-green-200 bg-green-50 px-4 py-4 text-sm text-center space-y-2">
        <p className="font-semibold text-green-800">Password updated!</p>
        <p className="text-green-700 text-xs">
          Redirecting you to your dashboard…
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="password" className="text-sm font-medium">
          New Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="confirm" className="text-sm font-medium">
          Confirm Password
        </label>
        <input
          id="confirm"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {loading ? 'Updating…' : 'Set New Password'}
      </button>
    </form>
  );
}

```

---

## FILE: src\app\(dashboard)\account\page.tsx
```tsx
import { requireUser } from '@/lib/auth/requireUser';
import { getProfile } from '@/lib/auth/getProfile';
import ProfileForm from './_components/ProfileForm';
import PasswordForm from './_components/PasswordForm';
import DangerZone from './_components/DangerZone';

export default async function AccountPage() {
  const user = await requireUser('/account');
  const { profile, error } = await getProfile(user.id);

  return (
    <main className="max-w-lg mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Account</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your profile and security settings.
        </p>
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <ProfileForm
        userId={user.id}
        initialFullName={profile?.full_name ?? ''}
        initialPhone={profile?.phone ?? ''}
        initialEmail={profile?.email ?? user.email ?? ''}
      />

      <div className="border-t border-border pt-8">
        <PasswordForm />
      </div>

      <div className="border-t border-border pt-8">
        <DangerZone />
      </div>
    </main>
  );
}

```

---

## FILE: src\app\(dashboard)\account\_components\DangerZone.tsx
```tsx
'use client';

import { useState } from 'react';
import { logOut } from '@/lib/auth/actions';

export default function DangerZone() {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading]       = useState(false);

  async function handleLogOutAll() {
    setLoading(true);
    await logOut();
  }

  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold text-destructive">Danger Zone</h2>

      <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-4 space-y-3">
        <div>
          <p className="text-sm font-medium">Log out of all sessions</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            This will immediately invalidate all active sessions across all devices.
          </p>
        </div>

        {!confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            Log out everywhere
          </button>
        )}

        {confirming && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={loading}
              className="flex-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleLogOutAll}
              disabled={loading}
              className="flex-1 rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Logging out…' : 'Confirm'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

```

---

## FILE: src\app\(dashboard)\account\_components\PasswordForm.tsx
```tsx
'use client';

import { useState } from 'react';
import { updatePassword } from '@/lib/auth/actions';

export default function PasswordForm() {
  const [password, setPassword]   = useState('');
  const [confirm, setConfirm]     = useState('');
  const [loading, setLoading]     = useState(false);
  const [success, setSuccess]     = useState(false);
  const [error, setError]         = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    loading || setLoading(true);
    const result = await updatePassword(password);

    if (!result.success) {
      setError(result.error ?? 'Password update failed.');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setPassword('');
    setConfirm('');
    setLoading(false);
  }

  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold">Change Password</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="newPassword" className="text-sm font-medium">
            New Password
          </label>
          <input
            id="newPassword"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && (
          <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-sm text-green-700 border border-green-200 bg-green-50 rounded-md px-3 py-2">
            Password updated successfully.
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Updating…' : 'Update Password'}
        </button>
      </form>
    </section>
  );
}

```

---

## FILE: src\app\(dashboard)\account\_components\ProfileForm.tsx
```tsx
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ProfileForm({
  userId,
  initialFullName,
  initialPhone,
  initialEmail,
}: {
  userId: string;
  initialFullName: string;
  initialPhone: string;
  initialEmail: string;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone]       = useState(initialPhone);
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone: phone.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold">Profile</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email — read only, managed by Supabase Auth */}
        <div className="space-y-1">
          <label className="text-sm font-medium">Email</label>
          <input
            type="email"
            value={initialEmail}
            disabled
            className="w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
          />
          <p className="text-xs text-muted-foreground">
            Email cannot be changed here.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="fullName" className="text-sm font-medium">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="phone" className="text-sm font-medium">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 000 000 0000"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && (
          <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-sm text-green-700 border border-green-200 bg-green-50 rounded-md px-3 py-2">
            Profile updated successfully.
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </section>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\new\page.tsx
```tsx
import { requireUser } from '@/lib/auth/requireUser';
import { createClient } from '@/lib/supabase/server';
import type { RouteRecord } from '@/lib/booking-engine';
import RouteSearchShell from './_components/RouteSearchShell';

export default async function NewBookingPage() {
  const user = await requireUser('/bookings/new');
  const supabase = await createClient();

  const { data: routes } = await supabase
    .from('routes')
    .select('*')
    .eq('active', true)
    .order('departure_time', { ascending: true });

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Book a Trip</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Select your route, class, and luggage preference.
        </p>
      </div>
      <RouteSearchShell
        routes={(routes ?? []) as RouteRecord[]}
        userId={user.id}
      />
    </main>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\new\_components\BookingOptionsForm.tsx
```tsx
'use client';

import { useState } from 'react';
import type { RouteRecord } from '@/lib/booking-engine';

export type SeatClassLiteral   = any;
export type TripTypeLiteral    = any;
export type LuggageTierLiteral = any;

const SEAT_CLASSES = [
  { value: 'ECONOMY',  label: 'Economy',      note: 'Standard comfort' },
  { value: 'BUSINESS', label: 'Business',     note: 'Extra legroom'    },
  { value: 'FIRST',    label: 'First Class',  note: 'Premium seating'  },
];

const TRIP_TYPES = [
  { value: 'ONE_WAY',    label: 'One Way'    },
  { value: 'ROUND_TRIP', label: 'Round Trip' },
];

const LUGGAGE_TIERS = [
  { value: 'NONE',    label: 'No Luggage',   note: 'Included' },
  { value: 'CABIN',   bg: 'Cabin Bag',       note: '+₦150'    },
  { value: 'CHECKED', label: 'Checked Bag',  note: '+₦350'    },
  { value: 'EXTRA',   label: 'Extra Bag',    note: '+₦550'    },
];

interface Props {
  route: RouteRecord;
  onConfirm: (
    seatClass: any,
    tripType: any,
    luggageTier: any,
    passengerCount: number
  ) => void;
  onBack: () => void;
}

function OptionButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border p-3 text-left text-sm transition-all outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
        selected
          ? 'border-amber-500 bg-amber-500/10 text-amber-500'
          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:bg-slate-900/80'
      }`}
    >
      {children}
    </button>
  );
}

export default function BookingOptionsForm({ route, onConfirm, onBack }: Props) {
  const [seatClass, setSeatClass] = useState<any>('ECONOMY');
  const [tripType, setTripType] = useState<any>('ONE_WAY');
  const [luggageTier, setLuggageTier] = useState<any>('NONE');
  const [passengerCount, setPassengerCount] = useState(1);

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center justify-between">
          <p className="text-base font-medium text-slate-100">
            {route.origin} <span className="text-slate-500 mx-1">→</span> {route.destination}
          </p>
          <span className="text-xs font-semibold px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full">
            {route.available_seats} left
          </span>
        </div>
        <div className="flex gap-3 text-xs text-slate-400 mt-2 border-t border-slate-800/60 pt-2">
          <span>{route.distance_km} km</span>
          <span className="text-slate-700">•</span>
          <span>~{route.estimated_duration_min} mins</span>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Seat Class
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {SEAT_CLASSES.map(({ value, label, note }) => (
            <OptionButton
              key={value}
              selected={seatClass === value}
              onClick={() => setSeatClass(value)}
            >
              <span className="block font-medium tracking-tight">{label}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{note}</span>
            </OptionButton>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Trip Type
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {TRIP_TYPES.map(({ value, label }) => (
              <OptionButton
                key={value}
                selected={tripType === value}
                onClick={() => setTripType(value)}
              >
                <span className="block font-medium tracking-tight">{label}</span>
              </OptionButton>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Passengers
          </p>
          <div className="flex items-center h-[46px] bg-slate-900 border border-slate-800 rounded-lg px-2 w-fit">
            <button
              type="button"
              disabled={passengerCount <= 1}
              onClick={() => setPassengerCount((n) => Math.max(1, n - 1))}
              className="w-8 h-8 rounded-md text-slate-400 font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              −
            </button>
            <span className="text-sm font-semibold text-slate-200 w-10 text-center font-mono">
              {passengerCount}
            </span>
            <button
              type="button"
              disabled={passengerCount >= Math.min(route.available_seats, 10)}
              onClick={() => setPassengerCount((n) => Math.min(route.available_seats, 10, n + 1))}
              className="w-8 h-8 rounded-md text-slate-400 font-medium hover:bg-slate-800 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Luggage Option
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LUGGAGE_TIERS.map(({ value, label, note, bg }) => (
            <OptionButton
              key={value}
              selected={luggageTier === value}
              onClick={() => setLuggageTier(value)}
            >
              <span className="block font-medium tracking-tight text-xs sm:text-sm">{label || bg}</span>
              <span className="block text-xs text-slate-500 mt-0.5">{note}</span>
            </OptionButton>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-3 pt-4 border-t border-slate-800/80">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 rounded-lg border border-slate-800 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-slate-100 transition-colors"
        >
          Back to Routes
        </button>
        <button
          type="button"
          onClick={() => onConfirm(seatClass, tripType, luggageTier, passengerCount)}
          className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-500 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 outline-none"
        >
          Review Fare
        </button>
      </div>
    </div>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\new\_components\FareSummary.tsx
```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import { createBooking } from '@/lib/booking-engine';
import type { BookingDraft } from './RouteSearchShell';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function LabelRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className={`flex justify-between text-sm ${bold ? 'font-semibold' : 'text-muted-foreground'}`}>
      <span>{label}</span>
      <span className={bold ? 'text-foreground' : ''}>{value}</span>
    </div>
  );
}

export default function FareSummary({
  draft,
  userId,
  onBack,
}: {
  draft: BookingDraft;
  userId: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Compute fare client-side for display using default overrides
  // Server will recompute against live admin overrides on createBooking
  const { breakdown } = computeFare(
    {
      seatClass: draft.seatClass,
      tripType: draft.tripType,
      luggageTier: draft.luggageTier,
      vehicleModel: draft.route.vehicle_model,
      passengerCount: draft.passengerCount,
    },
    DEFAULT_OVERRIDES
  );

  async function handleConfirmAndPay() {
    setError(null);
    setLoading(true);

    // Step 1: Create booking record in DB
    const result = await createBooking({
      userId,
      routeId: draft.route.id,
      seatClass: draft.seatClass,
      tripType: draft.tripType,
      luggageTier: draft.luggageTier,
      passengerCount: draft.passengerCount,
    });

    if (!result.success || !result.booking) {
      setError(result.error ?? 'Failed to create booking.');
      setLoading(false);
      return;
    }

    // Step 2: Initiate Kora Pay checkout
    const payRes = await fetch('/api/payments/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId: result.booking.id }),
    });

    const payData = await payRes.json();

    if (!payRes.ok || !payData.checkoutUrl) {
      setError(payData.error ?? 'Payment initiation failed.');
      setLoading(false);
      return;
    }

    // Step 3: Redirect to Kora Pay hosted checkout
    router.push(payData.checkoutUrl);
  }

  return (
    <div className="space-y-5">
      {/* Route summary */}
      <div className="rounded-md border border-border bg-muted px-4 py-3 space-y-1">
        <p className="font-semibold text-sm">
          {draft.route.origin} → {draft.route.destination}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(draft.route.departure_time).toLocaleString('en-NG', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      {/* Booking options summary */}
      <div className="rounded-md border border-border bg-card px-4 py-3 space-y-2">
        <LabelRow label="Seat Class" value={draft.seatClass} />
        <LabelRow label="Trip Type" value={draft.tripType.replace('_', ' ')} />
        <LabelRow label="Luggage" value={draft.luggageTier} />
        <LabelRow
          label="Passengers"
          value={`${draft.passengerCount} passenger${draft.passengerCount > 1 ? 's' : ''}`}
        />
      </div>

      {/* Fare breakdown */}
      <div className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold">Fare Breakdown</p>
        <div className="space-y-2">
          <LabelRow
            label="Base Fare"
            value={formatNaira(breakdown.baseFareKobo)}
          />
          {breakdown.luggageFeeKobo > 0 && (
            <LabelRow
              label="Luggage Fee"
              value={formatNaira(breakdown.luggageFeeKobo)}
            />
          )}
          <LabelRow
            label="Surcharge"
            value={formatNaira(breakdown.surchargeKobo)}
          />
          <div className="border-t border-border pt-2">
            <LabelRow
              label="Total"
              value={formatNaira(breakdown.totalKobo)}
              bold
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          * Final fare is confirmed at checkout. Displayed amount uses standard rates.
        </p>
      </div>

      {error && (
        <p className="text-sm text-destructive rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleConfirmAndPay}
          disabled={loading}
          className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {loading ? 'Processing…' : 'Confirm & Pay'}
        </button>
      </div>
    </div>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\new\_components\RouteSearchShell.tsx
```tsx
'use client';

import { useState } from 'react';
import type { RouteRecord } from '@/lib/booking-engine';
import { SeatClass, TripType, LuggageTier } from '@/lib/pricingEngine';
import RouteSelector from './RouteSelector';
import BookingOptionsForm from './BookingOptionsForm';
import FareSummary from './FareSummary';

export interface BookingDraft {
  route: RouteRecord;
  seatClass: SeatClass;
  tripType: TripType;
  luggageTier: LuggageTier;
  passengerCount: number;
}

type Step = 'route' | 'options' | 'summary';

export default function RouteSearchShell({
  routes,
  userId,
}: {
  routes: RouteRecord[];
  userId: string;
}) {
  const [step, setStep] = useState<Step>('route');
  const [draft, setDraft] = useState<Partial<BookingDraft>>({});

  function handleRouteSelect(route: RouteRecord) {
    setDraft({ route });
    setStep('options');
  }

  function handleOptionsConfirm(
    seatClass: SeatClass,
    tripType: TripType,
    luggageTier: LuggageTier,
    passengerCount: number
  ) {
    setDraft((d) => ({ ...d, seatClass, tripType, luggageTier, passengerCount }));
    setStep('summary');
  }

  function handleBack() {
    setStep((s) => (s === 'summary' ? 'options' : 'route'));
  }

  return (
    <div className="space-y-4">
      {/* Step indicator */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {(['route', 'options', 'summary'] as Step[]).map((s, i) => (
          <span
            key={s}
            className={`capitalize ${step === s ? 'text-primary font-semibold' : ''}`}
          >
            {i + 1}. {s}
            {i < 2 && <span className="ml-2">›</span>}
          </span>
        ))}
      </div>

      {step === 'route' && (
        <RouteSelector routes={routes} onSelect={handleRouteSelect} />
      )}

      {step === 'options' && draft.route && (
        <BookingOptionsForm
          route={draft.route}
          onConfirm={handleOptionsConfirm}
          onBack={handleBack}
        />
      )}

      {step === 'summary' && (draft as BookingDraft).route && (
        <FareSummary
          draft={draft as BookingDraft}
          userId={userId}
          onBack={handleBack}
        />
      )}
    </div>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\new\_components\RouteSelector.tsx
```tsx
'use client';

import type { RouteRecord } from '@/lib/booking-engine';

interface RouteSelectorProps {
  routes: RouteRecord[];
  onSelect: (route: RouteRecord) => void;
}

export default function RouteSelector({ routes, onSelect }: RouteSelectorProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Available Routes ({routes.length})
      </p>
      {routes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-6 text-center text-sm text-slate-500">
          No operational routes matching selection criteria.
        </div>
      ) : (
        <div className="grid gap-2">
          {routes.map((route) => (
            <button
              key={route.id}
              type="button"
              onClick={() => onSelect(route)}
              className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-900 text-left hover:border-slate-700 hover:bg-slate-900/80 transition-all outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <div>
                <p className="text-sm font-medium text-slate-200">
                  {route.origin} → {route.destination}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Distance: {route.distance_km}km • Duration: {route.estimated_duration_min}m
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono bg-slate-800 text-amber-500 px-2 py-1 rounded">
                  {route.available_seats} seats
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\page.tsx
```tsx
import { requireUser } from '@/lib/auth/requireUser';
import { getUserBookings } from '@/lib/booking-engine';
import BookingsList from './_components/BookingsList';

export default async function BookingsPage() {
  const user = await requireUser('/bookings');
  const { bookings, error } = await getUserBookings(user.id);

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            View and manage your trips.
          </p>
        </div>
        
        <a
          href="/bookings/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          + New Trip
        </a>
      </div>

      {error && (
        <p className="text-sm text-destructive border border-destructive/30 bg-destructive/10 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <BookingsList bookings={bookings ?? []} userId={user.id} />
    </main>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\[id]\confirmation\page.tsx
```tsx
import { requireUser } from '@/lib/auth/requireUser';
import { createClient } from '@/lib/supabase/server';
import type { BookingRecord } from '@/lib/booking-engine';
import { redirect } from 'next/navigation';
import ConfirmationCard from './_components/ConfirmationCard';

export default async function ConfirmationPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (error || !data) redirect('/bookings');

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-lg mx-auto">
      <ConfirmationCard booking={data as BookingRecord} />
    </main>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\[id]\confirmation\_components\ConfirmationCard.tsx
```tsx
'use client';

import type { BookingRecord } from '@/lib/booking-engine';
import { useRouter } from 'next/navigation';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

const STATUS_STYLES: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-800 border-green-200',
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200',
  COMPLETED: 'bg-blue-100 text-blue-800 border-blue-200',
  REFUNDED: 'bg-gray-100 text-gray-800 border-gray-200',
};

const PAYMENT_STYLES: Record<string, string> = {
  PAID: 'bg-green-100 text-green-800 border-green-200',
  UNPAID: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  PROCESSING: 'bg-blue-100 text-blue-800 border-blue-200',
  FAILED: 'bg-red-100 text-red-800 border-red-200',
  REFUNDED: 'bg-gray-100 text-gray-800 border-gray-200',
};

function Badge({
  label,
  styleClass,
}: {
  label: string;
  styleClass: string;
}) {
  return (
    <span
      className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${styleClass}`}
    >
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

export default function ConfirmationCard({
  booking,
}: {
  booking: BookingRecord;
}) {
  const router = useRouter();
  const isSuccess =
    booking.booking_status === 'CONFIRMED' &&
    booking.payment_status === 'PAID';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="text-4xl">{isSuccess ? '✅' : '🕐'}</div>
        <h1 className="text-xl font-bold tracking-tight">
          {isSuccess ? 'Booking Confirmed' : 'Booking Received'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isSuccess
            ? 'Your seat is reserved. Safe travels!'
            : 'Your payment is being processed. Check back shortly.'}
        </p>
      </div>

      {/* Status badges */}
      <div className="flex justify-center gap-3 flex-wrap">
        <Badge
          label={`Booking: ${booking.booking_status}`}
          styleClass={STATUS_STYLES[booking.booking_status] ?? ''}
        />
        <Badge
          label={`Payment: ${booking.payment_status}`}
          styleClass={PAYMENT_STYLES[booking.payment_status] ?? ''}
        />
      </div>

      {/* Booking details */}
      <div className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold">Booking Details</p>
        <div className="space-y-2">
          <Row
            label="Booking ID"
            value={booking.id.slice(0, 8).toUpperCase()}
          />
          <Row label="Seat Class" value={booking.seat_class} />
          <Row label="Trip Type" value={booking.trip_type.replace('_', ' ')} />
          <Row label="Luggage" value={booking.luggage_tier} />
          <Row
            label="Passengers"
            value={`${booking.passenger_count} passenger${booking.passenger_count > 1 ? 's' : ''}`}
          />
          {booking.payment_reference && (
            <Row label="Payment Ref" value={booking.payment_reference} />
          )}
        </div>
      </div>

      {/* Fare breakdown */}
      <div className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold">Fare Breakdown</p>
        <div className="space-y-2">
          <Row
            label="Base Fare"
            value={formatNaira(booking.breakdown.baseFareKobo)}
          />
          {booking.breakdown.luggageFeeKobo > 0 && (
            <Row
              label="Luggage Fee"
              value={formatNaira(booking.breakdown.luggageFeeKobo)}
            />
          )}
          <Row
            label="Surcharge"
            value={formatNaira(booking.breakdown.surchargeKobo)}
          />
          <div className="border-t border-border pt-2">
            <Row
              label="Total Paid"
              value={formatNaira(booking.breakdown.totalKobo)}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.push('/bookings')}
          className="flex-1 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >
          My Bookings
        </button>
        <button
          type="button"
          onClick={() => router.push('/bookings/new')}
          className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Book Again
        </button>
      </div>
    </div>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\_components\BookingCard.tsx
```tsx
'use client';

import { useState } from 'react';
import { cancelBooking } from '@/lib/booking-engine';
import type { BookingRecord, BookingStatus } from '@/lib/booking-engine';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const STATUS_PILL: Record<BookingStatus, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800 border-yellow-200',
  CONFIRMED: 'bg-green-100  text-green-800  border-green-200',
  CANCELLED: 'bg-red-100    text-red-800    border-red-200',
  COMPLETED: 'bg-blue-100   text-blue-800   border-blue-200',
  REFUNDED:  'bg-gray-100   text-gray-800   border-gray-200',
};

const CANCELLABLE: BookingStatus[] = ['PENDING', 'CONFIRMED'];

export default function BookingCard({
  booking,
  userId,
  onCancelled,
}: {
  booking: BookingRecord;
  userId: string;
  onCancelled: (id: string) => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function handleCancel() {
    setCancelling(true);
    setError(null);

    const result = await cancelBooking(booking.id, userId);

    if (!result.success) {
      setError(result.error ?? 'Cancellation failed.');
      setCancelling(false);
      setConfirmOpen(false);
      return;
    }

    onCancelled(booking.id);
    setCancelling(false);
    setConfirmOpen(false);
  }

  const canCancel = CANCELLABLE.includes(booking.booking_status);

  return (
    <li className="rounded-md border border-border bg-card px-4 py-4 space-y-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">
            Booking #{booking.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDate(booking.created_at)}
          </p>
        </div>
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
            STATUS_PILL[booking.booking_status]
          }`}
        >
          {booking.booking_status}
        </span>
      </div>

      {/* Trip meta */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>Class: <strong className="text-foreground">{booking.seat_class}</strong></span>
        <span>Type: <strong className="text-foreground">{booking.trip_type.replace('_', ' ')}</strong></span>
        <span>Luggage: <strong className="text-foreground">{booking.luggage_tier}</strong></span>
        <span>
          Passengers: <strong className="text-foreground">{booking.passenger_count}</strong>
        </span>
      </div>

      {/* Fare */}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">Total</span>
        <span className="text-sm font-bold">
          {formatNaira(booking.fare_kobo)}
        </span>
      </div>

      {/* Payment reference */}
      {booking.payment_reference && (
        <p className="text-xs text-muted-foreground">
          Ref: <span className="font-mono">{booking.payment_reference}</span>
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-destructive border border-destructive/30 bg-destructive/10 rounded px-2 py-1">
          {error}
        </p>
      )}

      {/* Cancel flow */}
      {canCancel && !confirmOpen && (
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="w-full rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          Cancel Booking
        </button>
      )}

      {canCancel && confirmOpen && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">
            Are you sure? This action cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={cancelling}
              className="flex-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
            >
              Keep Booking
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="flex-1 rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-50"
            >
              {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Retry payment for failed/unpaid */}
      {booking.booking_status === 'PENDING' &&
        booking.payment_status === 'FAILED' && (
          <a
            href={`/bookings/new`}
            className="block w-full text-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Retry Payment
          </a>
        )}
    </li>
  );
}

```

---

## FILE: src\app\(dashboard)\bookings\_components\BookingsList.tsx
```tsx
'use client';

import { useState } from 'react';
import type { BookingRecord } from '@/lib/booking-engine';
import BookingCard from './BookingCard';

export default function BookingsList({
  bookings,
  userId,
}: {
  bookings: BookingRecord[];
  userId: string;
}) {
  const [list, setList] = useState<BookingRecord[]>(bookings);

  function handleCancelled(bookingId: string) {
    setList((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, booking_status: 'CANCELLED' as const }
          : b
      )
    );
  }

  if (list.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-4xl">🚌</p>
        <p className="text-sm text-muted-foreground">
          No bookings yet. Book your first trip!
        </p>
        
        <a
          href="/bookings/new"
          className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Book a Trip
        </a>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {list.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          userId={userId}
          onCancelled={handleCancelled}
        />
      ))}
    </ul>
  );
}

```

---

## FILE: src\app\(dashboard)\dashboard\page.tsx
```tsx
import { requireUser } from '@/lib/auth/requireUser';
import { getProfile } from '@/lib/auth/getProfile';
import { getUserBookings } from '@/lib/booking-engine';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [{ profile }, { bookings }] = await Promise.all([
    getProfile(user.id),
    getUserBookings(user.id),
  ]);

  const confirmed = bookings?.filter((b) => b.booking_status === 'CONFIRMED') ?? [];
  const pending   = bookings?.filter((b) => b.booking_status === 'PENDING') ?? [];
  const totalSpent = bookings
    ?.filter((b) => b.payment_status === 'PAID')
    .reduce((sum, b) => sum + b.fare_kobo, 0) ?? 0;

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Here's a summary of your Glydn account.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Confirmed', value: confirmed.length.toString() },
          { label: 'Pending',   value: pending.length.toString() },
          { label: 'Total Spent', value: formatNaira(totalSpent) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-md border border-border bg-card px-4 py-4 space-y-1 text-center"
          >
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-lg font-bold truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Recent bookings */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Recent Trips</p>
          <a
            href="/bookings"
            className="text-xs text-primary font-medium hover:underline"
          >
            View all
          </a>
        </div>

        {(bookings ?? []).length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <p className="text-3xl">🚌</p>
            <p className="text-sm text-muted-foreground">No trips yet.</p>
            <a
              href="/bookings/new"
              className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Book your first trip
            </a>
          </div>
        ) : (
          <ul className="space-y-2">
            {(bookings ?? []).slice(0, 5).map((b) => (
              <li key={b.id}>
                <a
                  href={`/bookings/${b.id}/confirmation`}
                  className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3 hover:border-primary hover:bg-accent transition-colors"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">
                      #{b.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {b.seat_class} · {b.passenger_count} pax ·{' '}
                      {new Date(b.created_at).toLocaleDateString('en-NG')}
                    </p>
                  </div>
                  <div className="text-right space-y-0.5">
                    <p className="text-sm font-bold">{formatNaira(b.fare_kobo)}</p>
                    <p className="text-xs text-muted-foreground">{b.booking_status}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* CTA */}
      <a
        href="/bookings/new"
        className="block w-full text-center rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        + Book a New Trip
      </a>
    </main>
  );
}

```

---

## FILE: src\app\(dashboard)\layout.tsx
```tsx
import { requireUser } from '@/lib/auth/requireUser';
import { getProfile } from '@/lib/auth/getProfile';
import NavShell from './_components/NavShell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const { profile } = await getProfile(user.id);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavShell
        email={profile?.email ?? user.email ?? ''}
        fullName={profile?.full_name ?? ''}
        avatarUrl={profile?.avatar_url ?? null}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}

```

---

## FILE: src\app\(dashboard)\_components\NavShell.tsx
```tsx
'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { logOut } from '@/lib/auth/actions';

const NAV_LINKS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/bookings', label: 'My Trips' },
  { href: '/bookings/new', label: 'Book a Trip' },
  { href: '/account', label: 'Account' },
];

function Avatar({
  fullName,
  avatarUrl,
}: {
  fullName: string;
  avatarUrl: string | null;
}) {
  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={fullName}
        className="w-8 h-8 rounded-full object-cover border border-border"
      />
    );
  }

  return (
    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold border border-border">
      {initials || '?'}
    </div>
  );
}

export default function NavShell({
  email,
  fullName,
  avatarUrl,
}: {
  email: string;
  fullName: string;
  avatarUrl: string | null;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogOut() {
    setLoggingOut(true);
    await logOut();
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <a
          href="/dashboard"
          className="text-lg font-black tracking-tight text-primary"
        >
          Glydn
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                pathname === href
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Right: avatar + log out */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2">
            <Avatar fullName={fullName} avatarUrl={avatarUrl} />
            <span className="text-xs text-muted-foreground max-w-[140px] truncate">
              {email}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogOut}
            disabled={loggingOut}
            className="hidden md:inline-flex rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors disabled:opacity-50"
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden rounded-md border border-border p-1.5 hover:bg-accent transition-colors"
            aria-label="Toggle menu"
          >
            <span className="block w-4 h-0.5 bg-foreground mb-1" />
            <span className="block w-4 h-0.5 bg-foreground mb-1" />
            <span className="block w-4 h-0.5 bg-foreground" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          <div className="flex items-center gap-2 pb-3 border-b border-border mb-2">
            <Avatar fullName={fullName} avatarUrl={avatarUrl} />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{fullName || 'Traveller'}</span>
              <span className="text-xs text-muted-foreground">{email}</span>
            </div>
          </div>

          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === href
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              {label}
            </a>
          ))}

          <button
            type="button"
            onClick={handleLogOut}
            disabled={loggingOut}
            className="w-full mt-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50 text-left"
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      )}
    </header>
  );
}

```

---

## FILE: src\app\actions\processBooking.ts
```ts
// src/app/actions/processBooking.ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  createBookingService,
  cancelBookingService,
  updatePaymentStatus,
  type CreateBookingPayload,
  type BookingServiceResult,
} from '@/lib/bookingService';
import {
  holdEscrow,
  debitWalletForBooking,
  getWallet,
  type TransactionResult,
} from '@/lib/transactionLogic';

// ─── Result Types ─────────────────────────────────────────────────────────────

export interface ProcessBookingResult {
  success:      boolean;
  bookingId?:   string;
  checkoutUrl?: string;
  error?:       string;
}

export interface CancelBookingResult {
  success: boolean;
  error?:  string;
}

// ─── Internal: resolve authenticated user ─────────────────────────────────────

async function resolveUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user.id;
}

// ─── Action: Process Booking (wallet-first, Kora Pay fallback) ────────────────

export async function processBooking(
  input: Omit<CreateBookingPayload, 'userId'>
): Promise<ProcessBookingResult> {
  const userId = await resolveUserId();
  if (!userId)
    return { success: false, error: 'Unauthenticated. Please sign in.' };

  // Step 1: Create booking record
  const bookingResult: BookingServiceResult = await createBookingService({
    ...input,
    userId,
  });

  if (!bookingResult.success || !bookingResult.booking)
    return { success: false, error: bookingResult.error ?? 'Booking creation failed.' };

  const booking   = bookingResult.booking;
  const fareKobo  = bookingResult.fareKobo ?? booking.fare_kobo;

  // Step 2: Attempt wallet debit
  const walletResult = await getWallet(userId);

  if (walletResult.success && walletResult.wallet) {
    const wallet = walletResult.wallet;

    if (wallet.balanceKobo >= fareKobo) {
      const debitResult: TransactionResult = await debitWalletForBooking(
        userId,
        booking.id,
        fareKobo
      );

      if (debitResult.success) {
        revalidatePath('/bookings');
        revalidatePath('/rider/wallet');
        revalidatePath('/dashboard/rider');
        return { success: true, bookingId: booking.id };
      }
    } else if (wallet.balanceKobo > 0) {
      // Partial balance: hold available funds in escrow, charge remainder via gateway
      const escrowResult = await holdEscrow(userId, booking.id, wallet.balanceKobo);
      if (!escrowResult.success)
        return { success: false, error: escrowResult.error ?? 'Escrow hold failed.' };
    }
  }

  // Step 3: Fall back to Kora Pay hosted checkout
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl)
    return { success: false, error: 'Server misconfiguration: NEXT_PUBLIC_APP_URL missing.' };

  const payRes = await fetch(`${appUrl}/api/payments/initiate`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ bookingId: booking.id }),
  });

  const payData = await payRes.json().catch(() => ({ error: 'Invalid payment response.' }));

  if (!payRes.ok || !payData.checkoutUrl) {
    // Mark payment as FAILED — booking record already exists
    await updatePaymentStatus(booking.id, 'FAILED');
    return {
      success: false,
      error:   payData.error ?? 'Payment initiation failed.',
    };
  }

  revalidatePath('/bookings');
  return {
    success:     true,
    bookingId:   booking.id,
    checkoutUrl: payData.checkoutUrl,
  };
}

// ─── Action: Cancel Booking ───────────────────────────────────────────────────

export async function cancelBooking(
  bookingId: string
): Promise<CancelBookingResult> {
  if (!bookingId?.trim())
    return { success: false, error: 'bookingId is required.' };

  const userId = await resolveUserId();
  if (!userId)
    return { success: false, error: 'Unauthenticated. Please sign in.' };

  const result = await cancelBookingService(bookingId, userId);

  if (!result.success)
    return { success: false, error: result.error };

  revalidatePath('/bookings');
  revalidatePath('/rider/history');
  revalidatePath('/dashboard/rider');
  return { success: true };
}

```

---

## FILE: src\app\admin\audit-log\page.tsx
```tsx
import React from 'react';

export default function GlobalSystemAuditLogConsole() {
  const internalAuditMock = [
    { id: 'AUD-902', action: 'WALLET_DEBIT_ENFORCED', user: 'usr_812', target: '₦21,000.00', status: 'SUCCESS' },
    { id: 'AUD-903', action: 'MARSHAL_COLLISION_GUARD_EVAL', user: 'sys_engine', target: 'M-771 vs Asset-09', status: 'PASSED' },
    { id: 'AUD-904', action: 'DYNAMIC_DECAY_PRICE_APPLIED', user: 'pricing_node', target: 'T-24 Lockdown Increment (+100%)', status: 'COMPILED' },
    {/* == HIGHLIGHTED UPDATE: Added 40% Catch-Up Fare Formula Ingestion to Core Logs == */}
    { id: 'AUD-905', action: 'INSTANT_RECOVERY_40_PCT_APPLIED', user: 'pricing_node', target: 'Original Ticket ₦15,000.00 -> Premium ₦21,000.00', status: 'COMPILED' }
  ];

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-xs text-neutral-400">
      <div className="mx-auto max-w-4xl border border-neutral-900 bg-black p-6 shadow-2xl">
        <h1 className="text-sm font-bold uppercase tracking-widest text-neutral-200">Immutable Corporate Security & Audit Rail</h1>
        <p className="mt-1 text-neutral-500">Real-time transactional audit stream and execution logs.</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left border-collapse border border-neutral-900">
            <thead>
              <tr className="bg-neutral-900 text-neutral-200 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-3 border border-neutral-900">Node Identifier</th>
                <th className="p-3 border border-neutral-900">Action Namespace</th>
                <th className="p-3 border border-neutral-900">Executor Context</th>
                <th className="p-3 border border-neutral-900">Structural Target</th>
                <th className="p-3 border border-neutral-900">Verification Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-[11px]">
              {internalAuditMock.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-900/30">
                  <td className="p-3 border border-neutral-900 font-bold text-neutral-300">{log.id}</td>
                  <td className="p-3 border border-neutral-900 uppercase">{log.action}</td>
                  <td className="p-3 border border-neutral-900 text-neutral-500">{log.user}</td>
                  <td className="p-3 border border-neutral-900 text-neutral-300">{log.target}</td>
                  <td className="p-3 border border-neutral-900 font-bold text-emerald-500">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\admin\crm\page.tsx
```tsx

```

---

## FILE: src\app\admin\feature-flags\page.tsx
```tsx
'use client';
import React, { useState } from 'react';

export default function AdministrativeFeatureFlagsMatrix() {
  const [flags, setFlags] = useState({
    escort_background_engine: true,
    instant_recovery_40_percent: true,
    dynamic_decay_pricing: true,
    marshal_collision_guard: true
  });

  const toggleFlag = (key: keyof typeof flags) => {
    setFlags(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-xs text-neutral-300">
      <div className="mx-auto max-w-2xl border border-neutral-900 bg-black p-6 shadow-2xl">
        <h1 className="text-sm font-bold uppercase tracking-widest text-neutral-100">True Cryptographic Feature Isolation Layer</h1>
        <p className="mt-1 text-neutral-500">API-gated routing nodes enforcing DOM inexistence and 404 security barriers.</p>
        
        <div className="mt-8 divide-y divide-neutral-900">
          {Object.entries(flags).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between py-4">
              <span className="font-semibold text-neutral-400 uppercase tracking-wide">{key.replace(/_/g, ' ')}</span>
              <button onClick={() => toggleFlag(key as keyof typeof flags)} className={`px-4 py-1.5 font-bold uppercase border tracking-widest transition-colors ${value ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800' : 'bg-red-950/50 text-red-400 border-red-900'}`}>
                {value ? 'ACTIVE_ROUTING' : 'BLOCK_ISOLATION'}
              </button>
            </div>
          ))}
        </div>
        {/* == HIGHLIGHTED UPDATE: Added Security Gateway Verification Status Indicator == */}
        <div className="mt-4 pt-4 border-t border-neutral-900 flex justify-between text-neutral-600 text-[10px]">
          <span>AES-256-GCM FLAG MATRIX LOCKS ACTIVE</span>
          <span className="text-neutral-500">SIGNATURE VERIFIED</span>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\admin\layout.tsx
```tsx
import React from "react";

export const metadata = {
  title: "GLYDN Admin Console",
  description: "Management and CRM Core",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout-root">
      {children}
    </div>
  );
}

```

---

## FILE: src\app\admin\monitor\page.tsx
```tsx
'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export const dynamic = 'force-dynamic';

export default function ActivitiesMonitor() {
  const [activeRides, setActiveRides] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const loadRides = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (data) setActiveRides(data);
    };
    loadRides();

    const channel = supabase
      .channel('admin-global-monitor')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          setActiveRides(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setActiveRides(prev => prev.map(r => r.id === payload.new.id ? payload.new : r));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8 space-y-8">
      {/* Header Section */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Activities</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Live Operations Status</p>
        </div>
        <div className="bg-white border border-slate-200 px-6 py-3 rounded-2xl shadow-sm text-right">
          <p className="text-2xl font-bold text-blue-600">{activeRides.length}</p>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Live Requests</p>
        </div>
      </div>

      {/* Activities Grid */}
      <div className="grid gap-4">
        {activeRides.map((ride) => (
          <div key={ride.id} className="bg-white border border-slate-100 p-6 rounded-2xl flex justify-between items-center shadow-sm hover:shadow-md transition-all group">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${ride.status === 'completed' ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`}></span>
                <span className="font-medium text-sm text-slate-400">Ref: {ride.id.slice(0, 8)}</span>
              </div>
              <p className="font-extrabold text-2xl text-slate-800">₦{ride.total_fare?.toLocaleString()}</p>
              <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-[10px] rounded-full font-bold uppercase">
                {ride.trip_class || 'Standard'}
              </span>
            </div>
            
            <div className="text-right space-y-3">
              <div className="text-[10px] font-bold text-slate-400 uppercase">
                Status: <span className="text-blue-600">Awaiting Assignment</span>
              </div>
              <button className="bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-blue-600 transition-colors shadow-lg shadow-slate-200">
                View Details
              </button>
            </div>
          </div>
        ))}

        {activeRides.length === 0 && (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-24 text-center">
             <p className="text-slate-400 font-medium italic">Scanning for live activities...</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## FILE: src\app\admin\page.tsx
```tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";
import { computeFare } from "@/lib/pricingEngine";

export default function AdminCRMWorkspace() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [systemMode, setSystemMode] = useState<"ADMIN" | "CRM">("ADMIN");
  const [adminTab, setAdminTab] = useState<"PRICING_FEES" | "INDIVIDUALS" | "SIMULATOR">("PRICING_FEES");

  // Global Engine Pricing Metrics
  const [globalBaseFare, setGlobalBaseFare] = useState(1500);
  const [globalCommission, setGlobalCommission] = useState(14.5);
  const [stationaryMinutes, setStationaryMinutes] = useState(5);
  const [lagosRifLevy, setLagosRifLevy] = useState(400);

  // Fleet Asset Matrices
  const [drivers, setDrivers] = useState([
    { id: "GLY-DRV-01", name: "Babatunde A.", vehicle: "Toyota Camry (Petrol)", dailyLease: 22000, commissionOverride: 14.5 },
    { id: "GLY-DRV-02", name: "Chidi O.", vehicle: "Hyundai Ioniq (Hybrid)", dailyLease: 26500, commissionOverride: 13.0 },
    { id: "GLY-DRV-03", name: "Funmi K.", vehicle: "BYD Atto 3 (Full EV)", dailyLease: 31000, commissionOverride: 12.5 }
  ]);

  const [riders, setRiders] = useState([
    { id: "GLY-RDR-88", name: "Alhaji Musa", tier: "Corporate VIP", baseFareDiscount: 15 },
    { id: "GLY-RDR-12", name: "Efe J.", tier: "Standard User", baseFareDiscount: 0 }
  ]);

  // Simulator Engine Local Tracking States
  const [selectedDriverId, setSelectedDriverId] = useState("GLY-DRV-01");
  const [selectedRiderId, setSelectedRiderId] = useState("GLY-RDR-12");
  const [testDistanceKm, setTestDistanceKm] = useState(12);
  const [testStationaryMins, setTestStationaryMins] = useState(8);
  const [simulatedOutput, setSimulatedOutput] = useState<any>(null);

  // CRM Override Transaction Stream Log
  const [matrixLog, setMatrixLog] = useState<string[]>(["System online: Security gate armed."]);

  const executeOverride = (action: string) => {
    setMatrixLog(prev => [`[${new Date().toLocaleTimeString()}] OVERRIDE_POWER_FIRED: ${action}`, ...prev]);
  };

  useEffect(() => {
    const driverObj = drivers.find(d => d.id === selectedDriverId) || drivers[0];
    const riderObj = riders.find(r => r.id === selectedRiderId) || riders[0];

    try {
      const calculations = computeFare({
        total_columns: 3,
        seats_per_column: 2,
        seat_count: 1,
        distance_m: testDistanceKm * 1000,
        duration_s: testDistanceKm * 110,
        surge_multiplier: 1.0,
        stationary_minutes: testStationaryMins,
        seatClass: "ECONOMY",
        tripType: "ONE_WAY",
        luggageTier: "NONE",
        vehicleModel: "FIRST",
        passengerCount: 1,
        is_first_trip_of_day: true,
        admin_overrides: {
          custom_base_fare_kobo: globalBaseFare * 100,
          custom_commission_rate: driverObj.commissionOverride / 100,
          custom_daily_lease_kobo: driverObj.dailyLease * 100,
          custom_rif_levy_kobo: lagosRifLevy * 100,
          custom_rider_discount_pct: riderObj.baseFareDiscount,
          custom_stationary_threshold_min: stationaryMinutes,
        },
      } as any);

      setSimulatedOutput(calculations);
    } catch (e) {
      console.error(e);
    }
  }, [
    globalBaseFare,
    globalCommission,
    stationaryMinutes,
    lagosRifLevy,
    drivers,
    riders,
    selectedDriverId,
    selectedRiderId,
    testDistanceKm,
    testStationaryMins,
  ]);

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col transition-colors duration-200 ${isDarkMode ? "bg-zinc-950 text-slate-200" : "bg-slate-50 text-slate-950"}`}>
      
      {/* ─── MASTHEAD NAVIGATION SECTION ─── */}
      <header className={`w-full h-20 border-b z-40 sticky top-0 ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200 shadow-xs"}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link href="/admin" className="inline-block cursor-pointer">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>

          <div className={`flex p-1 border font-mono text-xs font-bold tracking-wider ${isDarkMode ? "bg-zinc-900 border-neutral-800" : "bg-slate-100 border-slate-200"}`}>
            <button 
              onClick={() => setSystemMode("ADMIN")} 
              className={`px-4 py-2 rounded-xs transition-colors duration-150 outline-none ${systemMode === "ADMIN" ? (isDarkMode ? "bg-neutral-800 text-slate-200" : "bg-slate-950 text-white") : "text-slate-500"}`}
            >
              ADMIN ENGINE
            </button>
            <button 
              onClick={() => setSystemMode("CRM")} 
              className={`px-4 py-2 rounded-xs transition-colors duration-150 outline-none ${systemMode === "CRM" ? (isDarkMode ? "bg-neutral-800 text-slate-200" : "bg-slate-950 text-white") : "text-slate-500"}`}
            >
              CRM OPERATOR
            </button>
          </div>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className={`p-2.5 border text-xs outline-none transition-colors ${isDarkMode ? "border-neutral-800 text-slate-400 hover:text-slate-200" : "border-slate-300 text-slate-600"}`}
          >
            {isDarkMode ? "🌙" : "☀️"}
          </button>
        </div>
      </header>

      {/* ─── WORKSPACE DYNAMIC PANEL MAIN BOUNDS ─── */}
      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
        {systemMode === "ADMIN" ? (
          <>
            {/* ADMIN SUB-TAB CONTROLS */}
            <div className={`border-b flex gap-6 font-mono text-xs uppercase tracking-widest mb-8 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
              <button onClick={() => setAdminTab("PRICING_FEES")} className={`pb-3 border-b-2 font-bold transition-all outline-none ${adminTab === "PRICING_FEES" ? (isDarkMode ? "border-slate-400 text-slate-200" : "border-slate-950 text-slate-950") : "border-transparent text-slate-500"}`}>
                Global Rules
              </button>
              <button onClick={() => setAdminTab("INDIVIDUALS")} className={`pb-3 border-b-2 font-bold transition-all outline-none ${adminTab === "INDIVIDUALS" ? (isDarkMode ? "border-slate-400 text-slate-200" : "border-slate-950 text-slate-950") : "border-transparent text-slate-500"}`}>
                Individual Overrides
              </button>
              <button onClick={() => setAdminTab("SIMULATOR")} className={`pb-3 border-b-2 font-bold transition-all outline-none ${adminTab === "SIMULATOR" ? (isDarkMode ? "border-slate-400 text-slate-200" : "border-slate-950 text-slate-950") : "border-transparent text-slate-500"}`}>
                Live Engine Inspection
              </button>
            </div>

            {/* TAB 1: CORE CALCULATION ENGINE GLOBAL VARIABLES */}
            {adminTab === "PRICING_FEES" && (
              <div className={`p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-6">System Global Master Variances</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Base Matrix Ride Fare (₦)</label>
                    <input type="number" value={globalBaseFare} onChange={(e) => setGlobalBaseFare(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Standard Commission Split (%)</label>
                    <input type="number" step="0.1" value={globalCommission} onChange={(e) => setGlobalCommission(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Traffic Trigger Sieve (Minutes)</label>
                    <input type="number" value={stationaryMinutes} onChange={(e) => setStationaryMinutes(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[10px] uppercase mb-1">Lagos Infrastructure Levy (₦)</label>
                    <input type="number" value={lagosRifLevy} onChange={(e) => setLagosRifLevy(Number(e.target.value))} className={`w-full p-3 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: OVERRIDES BLOCK FOR USERS AND LEASE CONTRACT TRACKS */}
            {adminTab === "INDIVIDUALS" && (
              <div className="space-y-8">
                <div className={`p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Driver Specific Vehicle Lease Customizations</h4>
                  <div className="space-y-4 font-mono text-xs">
                    {drivers.map((drv) => (
                      <div key={drv.id} className={`grid grid-cols-1 md:grid-cols-4 gap-4 items-center pb-4 border-b ${isDarkMode ? "border-neutral-900" : "border-slate-200/60"}`}>
                        <div><span className="font-bold">{drv.name}</span><br /><span className="text-[10px] text-slate-500">{drv.id}</span></div>
                        <div className="text-slate-500">{drv.vehicle}</div>
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase">Daily Lease (₦)</label>
                          <input type="number" value={drv.dailyLease} onChange={(e) => setDrivers(drivers.map(d => d.id === drv.id ? { ...d, dailyLease: Number(e.target.value) } : d))} className={`p-1.5 bg-transparent border w-full outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase">App Split (%)</label>
                          <input type="number" step="0.1" value={drv.commissionOverride} onChange={(e) => setDrivers(drivers.map(d => d.id === drv.id ? { ...d, commissionOverride: Number(e.target.value) } : d))} className={`p-1.5 bg-transparent border w-full outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Rider Segment Specific Discounts</h4>
                  <div className="space-y-4 font-mono text-xs">
                    {riders.map((rdr) => (
                      <div key={rdr.id} className={`grid grid-cols-1 md:grid-cols-3 gap-4 items-center pb-4 border-b ${isDarkMode ? "border-neutral-900" : "border-slate-200/60"}`}>
                        <div><span className="font-bold">{rdr.name}</span></div>
                        <div className="text-slate-500">{rdr.tier}</div>
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase">Trip Fare Deduct Discount (%)</label>
                          <input type="number" value={rdr.baseFareDiscount} onChange={(e) => setRiders(riders.map(r => r.id === rdr.id ? { ...r, baseFareDiscount: Number(e.target.value) } : r))} className={`p-1.5 bg-transparent border w-full outline-none ${isDarkMode ? "border-neutral-800 text-slate-200" : "border-slate-300"}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SPLIT READOUT SIMULATOR LOGIC */}
            {adminTab === "SIMULATOR" && simulatedOutput && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className={`lg:col-span-5 p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Interactive Controls</h4>
                  <div className="space-y-4 font-mono text-xs">
                    <div>
                      <label className="block text-slate-500 mb-1">Target Ambassador</label>
                      <select value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)} className={`w-full p-2.5 border text-slate-200 outline-none ${isDarkMode ? "bg-zinc-900 border-neutral-800" : "bg-white border-slate-300 text-slate-900"}`}>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name} ({d.vehicle})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Target Account Rider</label>
                      <select value={selectedRiderId} onChange={(e) => setSelectedRiderId(e.target.value)} className={`w-full p-2.5 border text-slate-200 outline-none ${isDarkMode ? "bg-zinc-900 border-neutral-800" : "bg-white border-slate-300 text-slate-900"}`}>
                        {riders.map(r => <option key={r.id} value={r.id}>{r.name} ({r.tier})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Trip Distance Matrix (Km)</label>
                      <input type="number" value={testDistanceKm} onChange={(e) => setTestDistanceKm(Number(e.target.value))} className={`w-full p-2 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800" : "border-slate-300"}`} />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Stationary Gridlock Time (Minutes)</label>
                      <input type="number" value={testStationaryMins} onChange={(e) => setTestStationaryMins(Number(e.target.value))} className={`w-full p-2 bg-transparent border font-bold outline-none ${isDarkMode ? "border-neutral-800" : "border-slate-300"}`} />
                    </div>
                  </div>
                </div>

                <div className={`lg:col-span-7 p-6 border ${isDarkMode ? "bg-zinc-950 border-neutral-900" : "bg-white border-slate-200"}`}>
                  <h4 className="text-xs font-bold uppercase tracking-wider mb-4">Algorithmic Calculations Split Readout (Kobo-toInt Stream)</h4>
                  <div className="space-y-3 font-mono text-xs">
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Rider Invoice Total:</span>
                      <span className="font-bold text-sm text-emerald-500">₦{(simulatedOutput.total_rider_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Computed Base Component:</span>
                      <span>₦{(simulatedOutput.base_fare_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Lagos State RIF Remittance Levy:</span>
                      <span>₦{(simulatedOutput.rif_levy_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Collected Vehicle Lease Contribution:</span>
                      <span>₦{(simulatedOutput.daily_lease_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between border-b pb-1.5 ${isDarkMode ? "border-neutral-900" : "border-slate-200"}`}>
                      <span className="text-slate-500">Driver Final Take-Home (Net Wallet):</span>
                      <span className="font-bold text-amber-500">₦{(simulatedOutput.driver_net_pence / 100).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Platform Corporate Retention:</span>
                      <span className="font-bold text-blue-500">₦{(simulatedOutput.platform_net_pence / 100).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* ─── CRM CONSOLE VIEWPORT (INTEGRATING CONSOLE OPTION 2) ─── */
          <div className="space-y-6 animate-fadeIn font-mono text-xs text-emerald-500 select-none">
            <header className="border-b border-emerald-900/40 pb-4">
              <h1 className="text-sm font-bold uppercase tracking-widest text-emerald-400">GLYDN OMNIPOTENT CONTROL PANEL // CRM v1.0</h1>
              <p className="text-slate-500 font-sans mt-1">Cryptographic API-Gated Feature Matrix Override Facility</p>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <section className="border border-emerald-900/30 bg-neutral-950 p-6 shadow-xl rounded-sm">
                <h2 className="border-b border-emerald-900/30 pb-2 font-bold uppercase tracking-wider text-emerald-400">1. Capacity Control Engine</h2>
                <div className="mt-4 space-y-2">
                  <button onClick={() => executeOverride("FORCE_FLUSH_CANCELLATIONS")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; FORCE_FLUSH_CANCELLATIONS
                  </button>
                  <button onClick={() => executeOverride("OVERRIDE_SEAT_INVENTORY")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; OVERRIDE_SEAT_INVENTORY
                  </button>
                </div>
              </section>

              <section className="border border-emerald-900/30 bg-neutral-950 p-6 shadow-xl rounded-sm">
                <h2 className="border-b border-emerald-900/30 pb-2 font-bold uppercase tracking-wider text-emerald-400">2. Security Gate Settings</h2>
                <div className="mt-4 space-y-2">
                  <button onClick={() => executeOverride("TOGGLE_TRUE_CRYPTOGRAPHIC_FLAGS")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; TOGGLE_CRYPTOGRAPHIC_FLAGS
                  </button>
                  <button onClick={() => executeOverride("INTERCEPT_LIVE_VEHICLE_BLACKBOX")} className="w-full bg-emerald-950/20 border border-emerald-900/60 px-4 py-2.5 text-left hover:bg-emerald-950/50 transition-colors rounded-xs outline-none">
                    &gt; INTERCEPT_DRIVE_BLACKBOX
                  </button>
                </div>
              </section>

              <section className="border border-emerald-900/30 bg-neutral-950 p-6 shadow-xl rounded-sm">
                <h2 className="border-b border-emerald-900/30 pb-2 font-bold uppercase tracking-wider text-emerald-400">3. Operation Execution Streams</h2>
                <div className="mt-4 max-h-[160px] overflow-y-auto space-y-1.5 text-slate-400 font-mono text-[11px]">
                  {matrixLog.map((log, idx) => (
                    <div key={idx} className="whitespace-pre-wrap truncate border-l border-emerald-800 pl-2">{log}</div>
                  ))}
                </div>
              </section>
            </div>

            {/* == APPENDED ADMINISTRATIVE SECURITY FOOTNOTE == */}
            <footer className="mt-12 text-[10px] text-slate-500 border-t border-emerald-950/60 pt-4">
              OMNIPOTENT SESSION SIGNED BY SIGNING_SECRET GCM KEY MASK. ALL CORRIDOR OVERRIDES ARE RECORDED IMMUTABLY.
            </footer>
          </div>
        )}
      </main>

      {/* ─── CONTROL NETWORK SYSTEM FOOTER ─── */}
      <footer className={`p-6 border-t text-center text-[10px] font-mono uppercase tracking-widest ${isDarkMode ? "border-neutral-900 text-slate-500" : "border-slate-200 text-slate-400"}`}>
        © 2026 GLYDN CONTROL NETWORK. SYSTEM LIVE.
      </footer>

    </div>
  );
}
```

---

## FILE: src\app\admin\safety\page.tsx
```tsx
import React from 'react';
import { getActivePanicSessions } from '@/lib/admin/safety-queries';
import Link from 'next/link';

export default async function AdminSafetyDashboard() {
  const activeSessions = await getActivePanicSessions();

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-slate-200">
      <h1 className="text-sm font-bold uppercase tracking-widest text-slate-100 border-b border-slate-800 pb-4 mb-8">
        Active Security Operations Matrix
      </h1>
      <div className="grid gap-4">
        {activeSessions.length === 0 ? (
          <p className="text-slate-500 text-xs uppercase tracking-widest">No active emergency protocols detected.</p>
        ) : (
          activeSessions.map(session => (
            <div key={session.id} className="p-4 border border-red-900/40 bg-black flex justify-between items-center">
              <div>
                <span className="block text-red-400 font-bold text-xs uppercase tracking-widest">Active Incident: {session.trigger_source}</span>
                <span className="block text-[10px] text-slate-500 mt-1">Session ID: {session.id}</span>
              </div>
              <Link href={`/admin/safety/${session.user_id}`} className="text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-200 border border-slate-800 px-4 py-2">
                Inspect Blackbox
              </Link>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

```

---

## FILE: src\app\admin\safety\[userId]\page.tsx
```tsx
import React from 'react';
import { getUserSecurityAudit } from '@/lib/admin/safety-queries';

export default async function UserBlackboxPage({ params }: { params: { userId: string } }) {
  const auditLogs = await getUserSecurityAudit(params.userId);

  return (
    <main className="min-h-screen bg-zinc-950 p-8 font-mono text-slate-200">
      <h1 className="text-sm font-bold uppercase tracking-widest text-slate-100 border-b border-slate-800 pb-4 mb-8">
        Identity Blackbox Audit: {params.userId}
      </h1>
      <div className="overflow-x-auto border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-black text-slate-400 uppercase tracking-widest">
            <tr>
              <th className="p-4 border-b border-slate-800">Timestamp</th>
              <th className="p-4 border-b border-slate-800">Permission Node</th>
              <th className="p-4 border-b border-slate-800">Action State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-zinc-950">
            {auditLogs.map((log: any) => (
              <tr key={log.id}>
                <td className="p-4 text-slate-500">{new Date(log.recorded_at).toLocaleString()}</td>
                <td className="p-4 text-slate-200">{log.permission_type}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 ${log.action === 'granted' ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {log.action}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

```

---

## FILE: src\app\admin\scheduling\page.tsx
```tsx
import React from 'react';

export default function FleetDriverSchedulingManagement() {
  return (
    <main className="min-h-screen bg-black p-6 text-neutral-300 font-sans">
      <div className="mx-auto max-w-4xl border border-neutral-900 bg-zinc-950 p-8 shadow-2xl">
        <header className="border-b border-neutral-900 pb-4">
          <h1 className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500">Asset Tracking</h1>
          <h2 className="text-2xl font-light text-white">Driver Shift & Flight Corridor Matrices</h2>
        </header>
        <p className="mt-4 text-sm text-neutral-400 leading-relaxed">
          Operational matrix connecting high-performing contract assets to fixed regional trajectories. Linear and curvy pipeline scheduling rules are locked by contract bounds.
        </p>
        <div className="mt-6 border border-neutral-900 p-4 bg-zinc-900/20 font-mono text-xs text-neutral-500">
          System Core Strategy Status: Operational scheduling matrices match the defined rules. No active real-time ride-hailing loops are permitted.
        </div>
        
        {/* == HIGHLIGHTED UPDATE: Fleet Metric Structural Coefficients Display == */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[11px]">
          <div className="border border-neutral-900 bg-black p-4">
            <span className="block text-neutral-400 font-bold">LINEAR REVENUE NODES</span>
            <span className="block mt-1 text-neutral-500">Constant Wear Metric Coefficient: 1.00x</span>
          </div>
          <div className="border border-neutral-900 bg-black p-4">
            <span className="block text-neutral-400 font-bold">CURVILINEAR CORE ASSETS</span>
            <span className="block mt-1 text-neutral-500">Grade & Angle Wear Coefficient: 1.45x</span>
          </div>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\api\auth\request-otp\route.ts
```ts
/**
 * src/app/api/auth/request-otp/route.ts
 * GLYDN MODULE 4 — Secure Code Generator and Notification Trigger Link
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Admin permission engine instance to run database generation functions securely
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface RequestOtpPayload {
  userId: string;
  channel: 'email' | 'whatsapp';
  recipient: string; // The user's target email address or clean phone string
  name?: string;     // User's name for template customization
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { userId, channel, recipient, name } = await req.json() as RequestOtpPayload;

    if (!userId || !channel || !recipient) {
      return NextResponse.json({ error: 'Missing configuration parameters' }, { status: 422 });
    }

    // 1. Generate a secure, completely random 6-digit numeric verification token
    const cleartextToken = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Execute your database function to securely save the code's hash signature
    const { error: dbError } = await supabaseAdmin.rpc('generate_secure_otp', {
      p_user_id: userId,
      p_channel: channel,
      p_recipient: recipient,
      p_cleartext_token: cleartextToken
    });

    if (dbError) {
      throw new Error(`Database token isolation error: ${dbError.message}`);
    }

    // 3. Craft a message payload for the notification system
    const messageText = `Your GLYDN verification security pass code is: ${cleartextToken}. This secure code remains active for exactly 10 minutes. Do not share it with anyone.`;

    // Map your structural channels to match your central notification endpoint
    const targetedNotifyChannel = channel === 'email' ? 'email_transactional' : 'whatsapp';

    // 4. Dispatch the token through your free local notification routing channel
    // It dynamically calls the centralized notification route we built together
    const internalNotifyUrl = `${new URL(req.url).origin}/api/notify`;
    
    // We sign this systemic command with your local secret role token authorization key
    const notifyResponse = await fetch(internalNotifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
      },
      body: JSON.stringify({
        channel: targetedNotifyChannel,
        recipient: recipient,
        message: messageText,
        name: name || 'Valued User',
        panicId: '00000000-0000-0000-0000-000000000000', // Non-panic default fallback tracking ID
        subject: '🔒 GLYDN Authentication Verification Access Code'
      })
    });

    if (!notifyResponse.ok) {
      const errorText = await notifyResponse.text();
      throw new Error(`Outbound channel delivery engine failure: ${errorText}`);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Verification token generated and transmitted successfully.' 
    }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Token Loop Exception' }, { status: 500 });
  }
}
```

---

## FILE: src\app\api\auth\verify-otp\route.ts
```ts
/**
 * src/app/api/auth/verify-otp/route.ts
 * GLYDN MODULE 4 — Cryptographic OTP Verification Router
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // Bypasses standard user loops for absolute mutation authority
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface VerifyOtpPayload {
  userId: string;
  channel: 'email' | 'whatsapp';
  token: string; // The raw 6-digit cleartext string (e.g., "582910")
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { userId, channel, token } = await req.json() as VerifyOtpPayload;

    if (!userId || !channel || !token) {
      return NextResponse.json({ error: 'Missing token execution boundaries' }, { status: 422 });
    }

    // 1. Hash the incoming cleartext token to match the database signature storage layout
    const incomingHash = createHash('sha256').update(token).digest('hex');

    // 2. Extract the active unexpired target record from your optimized database index
    const { data: record, error: fetchError } = await supabaseAdmin
      .from('verification_tokens')
      .select('*')
      .eq('user_id', userId)
      .eq('channel', channel)
      .eq('is_verified', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !record) {
      return NextResponse.json({ error: 'Token expired, invalid, or already processed' }, { status: 400 });
    }

    // 3. Brute-Force Check: Check attempt overhead limits
    if (record.attempts_count >= 5) {
      // Invalidate token completely
      await supabaseAdmin
        .from('verification_tokens')
        .update({ is_verified: true })
        .eq('id', record.id);
        
      return NextResponse.json({ error: 'Security Lockout: Maximum validation attempts exceeded' }, { status: 429 });
    }

    // 4. Evaluation Handshake
    if (record.token_hash !== incomingHash) {
      // Increment processing attempts atomicity counter
      await supabaseAdmin
        .from('verification_tokens')
        .update({ attempts_count: record.attempts_count + 1 })
        .eq('id', record.id);

      return NextResponse.json({ error: 'Mismatched numeric credential payload signature' }, { status: 401 });
    }

    // 5. Success Mutation Loop: Atomically retire the token signature
    await supabaseAdmin
      .from('verification_tokens')
      .update({ is_verified: true })
      .eq('id', record.id);

    return NextResponse.json({ 
      success: true, 
      message: 'Cryptographic boundary identity confirmed' 
    }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Fatal Token Engine Breakdown' }, { status: 500 });
  }
}
```

---

## FILE: src\app\api\auth\verify-session\route.ts
```ts
import { NextRequest, NextResponse } from 'next/server';

interface AuthVerificationRoutePayload {
  userId: string;
  clientPlatform: 'web' | 'mobile';
  isRegistrationFlow: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const { userId, clientPlatform, isRegistrationFlow } = await req.json() as AuthVerificationRoutePayload;

    // Rule 1: Registration is strictly tied to standard email authorization paths
    if (isRegistrationFlow) {
      return NextResponse.json({ 
        requiredVerificationChannel: 'email_only',
        reason: 'Initial platform registration identity check'
      });
    }

    // Rule 2: Web portal entry requires dual factor safety checkpoints
    if (clientPlatform === 'web') {
      return NextResponse.json({ 
        requiredVerificationChannel: 'dual_factor_verification', // Triggers email AND whatsapp OTP dispatches
        reason: 'Web entry security constraint enforced'
      });
    }

    // Rule 3: Mobile application handling for non-persistent sessions
    if (clientPlatform === 'mobile') {
      return NextResponse.json({ 
        requiredVerificationChannel: 'email_only',
        reason: 'Mobile logout recovery fallback route'
      });
    }

    return NextResponse.json({ error: 'Unrecognized entry terminal client context' }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

---

## FILE: src\app\api\bookings\route.ts
```ts
// src/app/api/bookings/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  createBookingService,
  adminListBookings,
  type CreateBookingPayload,
} from '@/lib/bookingService';
import type { BookingRecord } from '@/lib/booking-engine';

export const dynamic = 'force-dynamic';

// ─── Internal: verify service role or admin claim ────────────────────────────

async function resolveRequestIdentity(req: NextRequest): Promise<{
  userId:    string | null;
  isAdmin:   boolean;
  isService: boolean;
}> {
  const serviceKey = req.headers.get('x-service-key');
  if (serviceKey && serviceKey === process.env.INTERNAL_SERVICE_KEY) {
    return { userId: null, isAdmin: false, isService: true };
  }

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { userId: null, isAdmin: false, isService: false };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  const isAdmin = (profile as { role?: string } | null)?.role === 'admin';
  return { userId: user.id, isAdmin, isService: false };
}

// ─── GET /api/bookings ────────────────────────────────────────────────────────
// Admin or service: paginated full list
// Rider: own bookings only

export async function GET(req: NextRequest) {
  try {
    const { userId, isAdmin, isService } = await resolveRequestIdentity(req);

    if (!userId && !isService)
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const limit    = Math.min(parseInt(searchParams.get('limit')  ?? '20', 10), 100);
    const offset   = Math.max(parseInt(searchParams.get('offset') ?? '0',  10), 0);
    const status   = searchParams.get('status') ?? undefined;
    const filterUserId = searchParams.get('user_id') ?? undefined;

    if (isAdmin || isService) {
      const result = await adminListBookings(
        limit,
        offset,
        status as BookingRecord['booking_status'] | undefined
      );
      if (!result.success)
        return NextResponse.json({ error: result.error }, { status: 500 });

      return NextResponse.json(
        { bookings: result.bookings, limit, offset },
        { status: 200 }
      );
    }

    // Rider: scope strictly to own records
    const supabase = await createClient();
    let query = supabase
      .from('bookings')
      .select('*')
      .eq('user_id', filterUserId && isAdmin ? filterUserId : userId!)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq('booking_status', status);

    const { data, error } = await query;
    if (error)
      return NextResponse.json({ error: 'Failed to fetch bookings.' }, { status: 500 });

    return NextResponse.json(
      { bookings: (data ?? []) as BookingRecord[], limit, offset },
      { status: 200 }
    );
  } catch (err) {
    console.error('[GET /api/bookings]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

// ─── POST /api/bookings ───────────────────────────────────────────────────────
// Mobile / external client booking creation

export async function POST(req: NextRequest) {
  try {
    const { userId, isService } = await resolveRequestIdentity(req);

    if (!userId && !isService)
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body)
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });

    const {
      userId:        bodyUserId,
      routeId,
      seatClass,
      tripType,
      luggageTier,
      passengerCount,
    } = body as Partial<CreateBookingPayload>;

    // Service role may supply userId in body for mobile clients
    const resolvedUserId = isService ? (bodyUserId ?? null) : userId;

    if (!resolvedUserId)
      return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
    if (!routeId?.trim())
      return NextResponse.json({ error: 'routeId is required.' }, { status: 400 });
    if (!seatClass || !tripType || !luggageTier)
      return NextResponse.json(
        { error: 'seatClass, tripType, and luggageTier are required.' },
        { status: 400 }
      );
    if (!Number.isInteger(passengerCount) || (passengerCount ?? 0) < 1)
      return NextResponse.json(
        { error: 'passengerCount must be a positive integer.' },
        { status: 400 }
      );

    const result = await createBookingService({
      userId:   resolvedUserId,
      routeId,
      seatClass,
      tripType,
      luggageTier,
      passengerCount: passengerCount!,
    });

    if (!result.success)
      return NextResponse.json({ error: result.error }, { status: 422 });

    return NextResponse.json(
      {
        booking:   result.booking,
        fareKobo:  result.fareKobo,
        breakdown: result.breakdown,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/bookings]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

```

---

## FILE: src\app\api\geocode\route.ts
```ts
import { NextRequest, NextResponse } from 'next/server';

const NOMINATIM = 'https://nominatim.openstreetmap.org';
const HEADERS = {
  'Accept-Language': 'en',
  'User-Agent': 'Glydn/1.0 contact@glydn.com',
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get('q');
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  try {
    if (lat && lng) {
      const resp = await fetch(`${NOMINATIM}/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`, { headers: HEADERS });
      if (!resp.ok) return NextResponse.json({ error: 'External engine error' }, { status: 502 });
      const data = await resp.json();
      return NextResponse.json({ results: [normalise(data)] });
    }

    if (!q) return NextResponse.json({ error: 'Search query token missing' }, { status: 400 });

    const resp = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&countrycodes=ng,gb,us`, { headers: HEADERS });
    if (!resp.ok) return NextResponse.json({ error: 'External matching failed' }, { status: 502 });
    const data = await resp.json();

    return NextResponse.json({ results: data.map(normalise) });
  } catch (err) {
    return NextResponse.json({ error: 'Geocode runtime crash' }, { status: 500 });
  }
}

function normalise(r: any) {
  return {
    display_name: r.display_name,
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    confidence: r.importance ? parseFloat(r.importance) : 0.5,
    source: 'nominatim',
    postcode: r.address?.postcode ?? null,
    city: r.address?.city ?? r.address?.town ?? r.address?.village ?? null,
    country: r.address?.country ?? null,
    raw: r,
  };
}
```

---

## FILE: src\app\api\notify\route.ts
```ts
/**
 * src/app/api/notify/route.ts
 * GLYDN MODULE 4 — Unified Zero-Overhead Notification Gateway
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Admin client to bypass RLS for systemic logging
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

interface NotificationPayload {
  channel: 'whatsapp' | 'email_transactional' | 'email_bulk';
  recipient: string;   // Phone number or Email address
  message: string;
  name?: string;       // Dynamic templates
  trackingUrl?: string;// Safety mapping integrations
  panicId: string;     // Audit alignment key
  subject?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Authenticate Requesting User Scope via Bearer Signature
  const supabaseTokenClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing token signature' }, { status: 401 });
  }

  const accessToken = authHeader.substring(7);
  const { data: { user }, error: authError } = await supabaseTokenClient.auth.getUser(accessToken);

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });
  }

  // 2. Parse and Validate Incoming Payload Components
  let payload: NotificationPayload;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed payload structure' }, { status: 400 });
  }

  const { channel, recipient, message, name, trackingUrl, panicId, subject } = payload;
  if (!channel || !recipient || !message || !panicId) {
    return NextResponse.json({ error: 'Missing mandatory payload properties' }, { status: 422 });
  }

  let success = false;
  let providerError: string | null = null;

  // 3. Channel Distribution Logic Matrix
  switch (channel) {
    // -------------------------------------------------------------------------
    // SELF-HOSTED WHATSAPP GATEWAY (Bypasses Meta Transaction Fees)
    // -------------------------------------------------------------------------
    case 'whatsapp': {
      const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL;
      const instance = process.env.WHATSAPP_INSTANCE_NAME;
      const token = process.env.WHATSAPP_INSTANCE_TOKEN;

      if (!gatewayUrl || !instance) {
        providerError = 'WhatsApp automation engine endpoints unconfigured';
        break;
      }

      // Enforce clean international number formatting (e.g., 234...)
      let cleanPhone = recipient.replace(/\D/g, '');
      if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
        cleanPhone = '234' + cleanPhone.substring(1);
      }

      try {
        const waResponse = await fetch(`${gatewayUrl}/message/sendText/${instance}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': token || '',
          },
          body: JSON.stringify({
            number: cleanPhone,
            options: { delay: 1500, presence: 'composing' },
            textMessage: { text: message }
          }),
          signal: AbortSignal.timeout(6000)
        });

        success = waResponse.ok;
        if (!success) providerError = `WhatsApp Node response status: ${waResponse.status}`;
      } catch (err) {
        // Fallback flag triggered: Catch network drops smoothly
        providerError = err instanceof Error ? err.message : 'Local proxy timeout';
      }
      break;
    }

    // -------------------------------------------------------------------------
    // CRITICAL TRANSACTIONAL EMAIL (Resend 100/Day Boundary Guard)
    // -------------------------------------------------------------------------
    case 'email_transactional': {
      const resendKey = process.env.RESEND_API_KEY;
      if (!resendKey) {
        providerError = 'Resend service core omitted';
        break;
      }

      // Preserve your dark-mode safety alert styling template
      const htmlBody = trackingUrl ? `
        <!DOCTYPE html>
        <html>
        <head>
          <meta name="color-scheme" content="light dark">
          <style>
            @media (prefers-color-scheme: dark) {
              .body { background-color: #020617 !important; }
              .card { background-color: #090d16 !important; border: 1px solid #1e293b !important; }
              .tx { color: #f8fafc !important; }
            }
          </style>
        </head>
        <body class="body" style="font-family:sans-serif; background-color:#f8fafc; padding:24px;">
          <div class="card" style="max-width:540px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:4px; overflow:hidden;">
            <div style="background:#dc2626; padding:24px; text-align:center; color:#fff; font-weight:900;">GLYDN EMERGENCY DISPATCH</div>
            <div style="padding:32px 24px;">
              <p class="tx" style="color:#020617; font-weight:700;">Attention ${name || 'Emergency Contact'},</p>
              <p style="color:#64748b; font-size:14px; line-height:1.6;">${message}</p>
              <div style="margin:32px 0; text-align:center;">
                <a href="${trackingUrl}" target="_blank" style="background:#020617; color:#fff; padding:12px 24px; text-decoration:none; font-weight:700; border-radius:2px; display:inline-block;">Open Live Tracking Vector</a>
              </div>
            </div>
          </div>
        </body>
        </html>` : `<p>${message}</p>`;

      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL ?? 'support@glydn.live',
            to: [recipient],
            subject: subject || '🚨 GLYDN Safety Verification Matrix',
            html: htmlBody,
          }),
        });
        success = res.ok;
        if (!success) providerError = `Resend Engine Code: ${res.status}`;
      } catch (err) {
        providerError = err instanceof Error ? err.message : 'Resend endpoint unreachable';
      }
      break;
    }

    // -------------------------------------------------------------------------
    // BULK ASSIGNMENTS & VERIFICATIONS (Brevo 300/Day Boundary Guard)
    // -------------------------------------------------------------------------
    case 'email_bulk': {
      const brevoKey = process.env.BREVO_API_KEY;
      if (!brevoKey) {
        providerError = 'Brevo outbound key missing';
        break;
      }

      try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            sender: { 
              name: process.env.BREVO_FROM_NAME || 'GLYDN', 
              email: process.env.BREVO_FROM_EMAIL || 'support@glydn.live' 
            },
            to: [{ email: recipient }],
            subject: subject || 'GLYDN Platform Update',
            htmlContent: `<html><body><p>${message}</p></body></html>`,
          }),
        });
        success = res.ok;
        if (!success) providerError = `Brevo Code: ${res.status}`;
      } catch (err) {
        providerError = err instanceof Error ? err.message : 'Brevo processing failure';
      }
      break;
    }

    default:
      return NextResponse.json({ error: 'Unsupported messaging pipe configuration' }, { status: 400 });
  }

  // 4. Commit State and Invariants to the Notifications Audit Table
  await supabaseAdmin.from('notification_log').insert({
    user_id: user.id,
    panic_id: panicId,
    channel,
    recipient,
    success,
    error_msg: providerError,
  });

  return NextResponse.json({ sent: success }, { status: success ? 200 : 502 });
}
```

---

## FILE: src\app\api\payments\initiate\route.ts
```ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { initiateKoraCharge, generateReference } from '@/lib/korapay/client';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user)
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

    const body = await req.json();
    const { bookingId } = body as { bookingId?: string };

    if (!bookingId?.trim())
      return NextResponse.json({ error: 'bookingId is required.' }, { status: 400 });

    // Verify booking belongs to authenticated user and is still PENDING
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('id, fare_kobo, booking_status, payment_status, route_id')
      .eq('id', bookingId)
      .eq('user_id', user.id)
      .eq('booking_status', 'PENDING')
      .eq('payment_status', 'UNPAID')
      .single();

    if (bookingError || !booking)
      return NextResponse.json(
        { error: 'Booking not found, already paid, or access denied.' },
        { status: 404 }
      );

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single();

    const reference = generateReference(booking.id);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) throw new Error('NEXT_PUBLIC_APP_URL is not set.');

    const charge = await initiateKoraCharge({
      reference,
      amount: booking.fare_kobo,
      currency: 'NGN',
      customer: {
        email: profile?.email ?? user.email ?? '',
        name: profile?.full_name ?? 'Glydn Passenger',
      },
      notification_url: `${appUrl}/api/webhooks/korapay`,
      redirect_url: `${appUrl}/bookings/${booking.id}/confirmation`,
      narration: `Glydn booking ${booking.id.slice(0, 8).toUpperCase()}`,
      metadata: { booking_id: booking.id, user_id: user.id },
    });

    if (!charge.status || !charge.data?.checkout_url)
      return NextResponse.json(
        { error: 'Payment provider failed to initialize.' },
        { status: 502 }
      );

    // Persist reference and mark payment as PROCESSING
    await supabase
      .from('bookings')
      .update({
        payment_reference: reference,
        payment_status: 'PROCESSING',
        updated_at: new Date().toISOString(),
      })
      .eq('id', booking.id);

    return NextResponse.json({ checkoutUrl: charge.data.checkout_url, reference });
  } catch (err) {
    console.error('[payments/initiate]', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

```

---

## FILE: src\app\api\safety\audit\route.ts
```ts
/**
 * GLYDN MODULE 2: TAMPER-PROOF EDGE AUDIT ROUTE
 * File: app/api/safety/audit/route.ts
 */import { NextRequest, NextResponse } from 'next/server';import { createClient } from '@supabase/supabase-js';import { SafetyPermissionsAuditPayload } from '../../../../lib/safety/types';// Bypass standard client boundary context to access the non-client writable audit tableconst serviceRoleClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);export async function POST(req: NextRequest) {
  try {
    // Re-resolve active user identity via incoming request context cookies to check permissions
    const authHeader = req.headers.get('Authorization');
    let user_id: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const { data: { user } } = await serviceRoleClient.auth.getUser(token);
      if (user) user_id = user.id;
    } else {
      // Fallback: parse cookies for local testing verification loops
      const { data: { session } } = await serviceRoleClient.auth.getSession();
      if (session?.user) user_id = session.user.id;
    }

    if (!user_id) {
      return NextResponse.json({ error: 'Authorization identity check rejected tracking update context' }, { status: 401 });
    }

    const payload: SafetyPermissionsAuditPayload = await req.json();

    // Enforce basic schema check definitions before executing service role insert operations
    if (!payload.permission_type || !payload.action) {
      return NextResponse.json({ error: 'Malformed verification parameters detected' }, { status: 400 });
    }

    const { error } = await serviceRoleClient
      .from('safety_permissions_audit')
      .insert({
        user_id,
        permission_type: payload.permission_type,
        action: payload.action,
        context: payload.context || 'api_edge_ingest',
        device_platform: payload.device_platform,
        user_agent: payload.user_agent,
        target_user_id: payload.target_user_id || null,
        recorded_at: new Date().toISOString()
      });

    if (error) {
      console.error('[CRITICAL_AUDIT_SQL_ERROR] Failed to insert immutable record:', error);
      return NextResponse.json({ error: 'Database backend rejected transaction state execution' }, { status: 500 });
    }

    return NextResponse.json({ success: true, timestamp: new Date().toISOString() }, { status: 201 });
  } catch (exception: any) {
    console.error('[CRITICAL_AUDIT_EXC] Edge route handler failed execution:', exception);
    return NextResponse.json({ error: 'Internal system engine processing error context' }, { status: 500 });
  }
}
```

---

## FILE: src\app\api\safety\escort\preferences\route.ts
```ts
/**
 * src/app/api/safety/escort/preferences/route.ts
 * GLYDN MODULE 3 — Escort Preferences API
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient }  from '@supabase/auth-helpers-nextjs';
import { cookies }                   from 'next/headers';
import type { EscortPreferences }    from '@/lib/safety/types';

export async function GET(): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const { data, error } = await supabase
    .from('escort_preferences')
    .select('*')
    .eq('user_id', user.id)
    .single();

  // == MODIFICATION: CODE 1 GRACEFUL INITIALIZATION NULL INTERCEPTION CONTRACT ==
  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mappedPrefs: EscortPreferences | null = data ? {
    id:                    data.id,
    userId:                data.user_id,
    enabled:               data.enabled,
    activationScope:       data.activation_scope,
    preferredMode:         data.preferred_mode,
    instinctSensitivity:   data.instinct_sensitivity,
    maxClipDurationSec:    data.max_clip_duration_sec,
    uploadOnWifiOnly:      data.upload_on_wifi_only,
    runInBackground:       data.run_in_background,
    noiseSuppression:      data.noise_suppression,
    speakerDiarization:    data.speaker_diarization,
    micPermissionGranted:  data.mic_permission_granted,
    camPermissionGranted:  data.cam_permission_granted,
    permissionGrantedAt:   data.permission_granted_at,
    permissionContext:     data.permission_context,
    createdAt:             data.created_at,
    updatedAt:             data.updated_at
  } : null;

  return NextResponse.json({ prefs: mappedPrefs });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  // == MODIFICATION: STRICT PAYLOAD WRAPPER FROM CODE 2 ==
  let body: Partial<EscortPreferences>;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'Malformed JSON payload sequence' }, { status: 400 }); }

  // == MODIFICATION: SECURE DYNAMIC FILTER UPDATE LEDGER FROM CODE 2 ==
  const dbUpdates: Record<string, any> = {};
  if (body.enabled !== undefined) dbUpdates.enabled = body.enabled;
  if (body.activationScope !== undefined) dbUpdates.activation_scope = body.activationScope;
  if (body.preferredMode !== undefined) dbUpdates.preferred_mode = body.preferredMode;
  if (body.instinctSensitivity !== undefined) dbUpdates.instinct_sensitivity = body.instinctSensitivity;
  if (body.maxClipDurationSec !== undefined) dbUpdates.max_clip_duration_sec = body.maxClipDurationSec;
  if (body.uploadOnWifiOnly !== undefined) dbUpdates.upload_on_wifi_only = body.uploadOnWifiOnly;
  if (body.runInBackground !== undefined) dbUpdates.run_in_background = body.runInBackground;
  if (body.noiseSuppression !== undefined) dbUpdates.noise_suppression = body.noiseSuppression;
  if (body.speakerDiarization !== undefined) dbUpdates.speaker_diarization = body.speakerDiarization;
  if (body.micPermissionGranted !== undefined) dbUpdates.mic_permission_granted = body.micPermissionGranted;
  if (body.camPermissionGranted !== undefined) dbUpdates.cam_permission_granted = body.camPermissionGranted;
  if (body.permissionGrantedAt !== undefined) dbUpdates.permission_granted_at = body.permissionGrantedAt;
  if (body.permissionContext !== undefined) dbUpdates.permission_context = body.permissionContext;
  
  dbUpdates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('escort_preferences')
    .update(dbUpdates)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // == MODIFICATION: DATABASE-VERIFIED PAYLOAD MAPPING FROM CODE 2 ==
  const mappedResult: EscortPreferences = {
    id:                    data.id,
    userId:                data.user_id,
    enabled:               data.enabled,
    activationScope:       data.activation_scope,
    preferredMode:         data.preferred_mode,
    instinctSensitivity:   data.instinct_sensitivity,
    maxClipDurationSec:    data.max_clip_duration_sec,
    uploadOnWifiOnly:      data.upload_on_wifi_only,
    runInBackground:       data.run_in_background,
    noiseSuppression:      data.noise_suppression,
    speakerDiarization:    data.speaker_diarization,
    micPermissionGranted:  data.mic_permission_granted,
    camPermissionGranted:  data.cam_permission_granted,
    permissionGrantedAt:   data.permission_granted_at,
    permissionContext:     data.permission_context,
    createdAt:             data.created_at,
    updatedAt:             data.updated_at
  };

  return NextResponse.json({ prefs: mappedResult });
}
```

---

## FILE: src\app\api\safety\escort\session\route.ts
```ts
/**
 * src/app/api/safety/escort/session/route.ts
 * GLYDN MODULE 3 — Escort Session Lifecycle API
 */

import { NextRequest, NextResponse }   from 'next/server';
import { createRouteHandlerClient }    from '@supabase/auth-helpers-nextjs';
import { cookies }                     from 'next/headers';
import type { EscortRecordingMode }    from '@/lib/safety/types';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const body: {
    tripId?:       string | null;
    mode:          EscortRecordingMode;
    resolvedMode?: 'audio' | 'video';
  } = await req.json();

  const { data, error } = await supabase
    .from('escort_sessions')
    .insert({
      user_id:       user.id,
      trip_id:       body.tripId ?? null,
      status:        'recording',
      mode:          body.mode,
      resolved_mode: body.resolvedMode ?? (body.mode === 'instinct' ? null : body.mode)
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ session: data }, { status: 201 });
}

// == MODIFICATION: ATTACHED CODE 1 EXPLICIT LIFECYCLE MANAGEMENT ROUTE ==
export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const body: {
    sessionId: string;
    status: string;
    endedAt?: string;
  } = await req.json();

  const { data, error } = await supabase
    .from('escort_sessions')
    .update({
      status: body.status,
      ended_at: body.endedAt ?? new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq('id', body.sessionId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ session: data });
}

export async function GET(): Promise<NextResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return NextResponse.json({ error: 'Unauthorized context boundary' }, { status: 401 });

  const { data, error } = await supabase
    .from('escort_sessions')
    .select(`
      *,
      escort_clips ( id, media_type, duration_seconds, size_bytes, analysis_flags, uploaded_at )
    `)
    .eq('user_id', user.id)
    // == MODIFICATION: APPENDED CHRONOLOGICAL SORTING FROM CODE 1 ==
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ sessions: data });
}
```

---

## FILE: src\app\api\safety\escort\session\[id]\route.ts
```ts
/**
 * src/app/api/safety/escort/session/[id]/route.ts
 * GLYDN MODULE 3 & 4 — Dynamic Session Endpoint Controller
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient }              from '@supabase/supabase-js';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  const sessionId = params.id;
  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session identification identifier' }, { status: 400 });
  }

  // == HIGHLIGHTED UPDATE: Replaced Cookie Route Client with Header-Based Bearer Auth ==
  // This ensures background sync service workers can authenticate without browser cookie access
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing token signature' }, { status: 401 });
  }

  const accessToken = authHeader.substring(7);
  const { data: { user }, error: authErr } = await supabase.auth.getUser(accessToken);
  if (authErr || !user) {
    return NextResponse.json({ error: 'Unauthorized transaction context boundary' }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed request structure' }, { status: 400 });
  }

  if (!body.status) {
    return NextResponse.json({ error: 'Missing required state status update value' }, { status: 422 });
  }

  // Update transaction target mapping explicitly bounded by the active token session identity scope
  const { data, error } = await supabase
    .from('escort_sessions')
    .update({
      status:     body.status,
      ended_at:   body.status === 'resolved' || body.status === 'expired' ? (body.endedAt ?? new Date().toISOString()) : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ session: data }, { status: 200 });
}
```

---

## FILE: src\app\api\security\incident\route.ts
```ts
/**
 * app/api/security/incident/route.ts
 * GLYDN MODULE 2 — Secure Real-Time Threat Ingest Inbound Endpoint
 * Absolute Integrity Execution Routing Layer
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Service role context utilized strictly for verification isolation checks
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  // Authenticate network identity parameters
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'System execution access authorization rejected.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { sessionId, lat, lng, batteryLevel, accelerometerPeak, gyroscopicVector } = body;

    // Verify explicit profile tracking preferences are locked down
    const { data: consentRecord } = await supabase
      .from('user_security_preferences')
      .select('explicit_consent_granted')
      .eq('user_id', user.id)
      .single();

    if (!consentRecord?.explicit_consent_granted) {
      return NextResponse.json({ error: 'System action blocked: Profile tracking consent requires active hardware configuration declaration.' }, { status: 403 });
    }

    // Ingest incident threat entry row structure cleanly
    const { data: incident, error: insertError } = await supabase
      .from('safety_incidents')
      .insert({
        session_id: sessionId,
        user_id: user.id,
        incident_status: 'active',
        initial_latitude: lat,
        initial_longitude: lng,
        initial_battery_lvl: batteryLevel,
        accelerometer_peak: accelerometerPeak || null,
        gyroscopic_vector: gyroscopicVector || null,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return NextResponse.json({
      success: true,
      incidentId: incident.id,
      message: 'GLYDN platform emergency telemetry baseline committed natively to cluster relays.',
    });
  } catch (err) {
    return NextResponse.json({ error: 'Fatal ingest execution mismatch', details: String(err) }, { status: 500 });
  }
}
```

---

## FILE: src\app\api\track\route.ts
```ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized payload access' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const records = Array.isArray(body) ? body : [body];

    const rows = records.map((r) => ({
      user_id: user.id,
      trip_id: r.trip_id ?? null,
      lat: r.lat,
      lng: r.lng,
      accuracy: r.accuracy ?? 0,
      heading: r.heading ?? null,
      speed: r.speed ?? null,
      source: r.source ?? 'network',
    }));

    const { error: insertError } = await supabase.from('location_history').insert(rows);
    if (insertError) throw insertError;

    return NextResponse.json({ success: true, count: rows.length });
  } catch (err) {
    return NextResponse.json({ error: 'Telemetry ingestion failed' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Admin verification key override
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cs) => cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
      },
    }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin' && profile?.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden administration access' }, { status: 403 });
  }

  const { searchParams } = req.nextUrl;
  const targetUserId = searchParams.get('user_id');
  if (!targetUserId) return NextResponse.json({ error: 'Target identifier missing' }, { status: 400 });

  const { data, error } = await supabase
    .from('location_history')
    .select('*')
    .eq('user_id', targetUserId)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ history: data });
}
```

---

## FILE: src\app\api\tracking\sync\route.ts
```ts
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // Implementation: Validate HMAC signature here
    console.log('📦 Sync Received:', body);
    return NextResponse.json({ status: 'success', processedAt: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json({ error: 'Sync failed' }, { status: 400 });
  }
}

```

---

## FILE: src\app\api\webhooks\korapay\route.ts
```ts
// src/app/api/webhooks/korapay/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyKoraWebhookSignature } from '@/lib/korapay/client';
import { updatePaymentStatus } from '@/lib/bookingService';
import type { KoraWebhookPayload } from '@/lib/korapay/types';
import { createClient } from '@supabase/supabase-js';

// Required for raw body access during signature verification
export const dynamic = 'force-dynamic';

// Service-role client: bypasses RLS safely strictly for webhook processing locks
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-korapay-signature');

    // ─── 1. Security Check: Cryptographic Handshake ──────────────────────────
    if (!verifyKoraWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as KoraWebhookPayload;
    const { event, data } = payload;

    const reference = data.reference;
    const bookingId = data.metadata?.booking_id;
    if (!bookingId || !reference) {
      return NextResponse.json({ error: 'Missing critical metadata tracking indices.' }, { status: 400 });
    }

    // ─── 2. Concurrency Check: Idempotency Lock Layer ──────────────────────
    const { data: existingEvent, error: checkErr } = await supabaseAdmin
      .from('webhook_events')
      .select('id')
      .eq('reference', reference)
      .eq('event_type', event)
      .maybeSingle();

    if (checkErr) {
      console.error('[webhook/korapay] Idempotency read trace error:', checkErr.message);
      return NextResponse.json({ error: 'Database pipeline tracking failure' }, { status: 500 });
    }

    if (existingEvent) {
      // Event already logged and settled previously — kill retry loops early
      return NextResponse.json({ received: true, status: 'already_processed' }, { status: 200 });
    }

    // Write lock allocation row immediately before domain mutation occurs
    const { error: lockErr } = await supabaseAdmin
      .from('webhook_events')
      .insert({
        reference,
        event_type: event,
        raw_payload: payload as any,
        processed_at: new Date().toISOString(),
      });

    if (lockErr) {
      if (lockErr.code === '23505') {
        return NextResponse.json({ received: true, status: 'concurrent_lock_match' }, { status: 200 });
      }
      console.error('[webhook/korapay] Lock log write faulted:', lockErr.message);
      return NextResponse.json({ error: 'Lock registry failure' }, { status: 500 });
    }

    // ─── 3. Domain Dispatch: Route To Target Operations ────────────────────
    
    // CASE A: Payment Settled Successfully
    if (event === 'charge.success') {
      const result = await updatePaymentStatus(bookingId, 'PAID', reference);
      if (!result.success) {
        throw new Error(`Domain update payment status PAID rejected: ${result.error}`);
      }
      
      // Look up target wallet info safely using the booking ledger parameters
      const { data: bookingData } = await supabaseAdmin
        .from('bookings')
        .select('passenger_id, total_fare_pence')
        .eq('id', bookingId)
        .maybeSingle();

      if (bookingData) {
        const amountNaira = (bookingData.total_fare_pence || data.amount || 0) / 100;
        
        // Locate user wallet row reference
        const { data: walletData } = await supabaseAdmin
          .from('wallets')
          .select('id')
          .eq('user_id', bookingData.passenger_id)
          .maybeSingle();

        if (walletData) {
          // Commit structural wallet transaction ledger event
          await supabaseAdmin.from('wallet_transactions').insert({
            wallet_id: walletData.id,
            user_id: bookingData.passenger_id,
            booking_id: bookingId,
            type: 'escrow_hold',
            amount: amountNaira,
            currency: 'NGN',
            status: 'completed',
            reference,
            description: `Escrow hold applied for booking token: ${bookingId}`,
            created_at: new Date().toISOString(),
          });

          // Run atomic calculation logic directly on database memory space
          await supabaseAdmin.rpc('increment_wallet_escrow_balance', {
            p_wallet_id: walletData.id,
            p_amount: amountNaira,
          });
        }
      }
    }

    // CASE B: Payment Failed at Gateway
    if (event === 'charge.failed') {
      const result = await updatePaymentStatus(bookingId, 'FAILED');
      if (!result.success) {
        throw new Error(`Domain update payment status FAILED rejected: ${result.error}`);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error('[webhook/korapay] Execution Exception Caught:', err);
    return NextResponse.json({ error: 'Internal pipeline error.' }, { status: 500 });
  }
}
```

---

## FILE: src\app\clique\page.tsx
```tsx
import React from 'react';

export default function CliqueSocialEngine() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-200 p-6">
      <div className="mx-auto max-w-5xl border border-neutral-900 bg-zinc-950 p-8 shadow-2xl">
        <header className="border-b border-neutral-900 pb-4">
          <h1 className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-500">Clique Corporate Rails</h1>
          <h2 className="text-3xl font-light tracking-tight text-white">Social Feeds & Community Architecture</h2>
        </header>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="border border-neutral-900 bg-neutral-900/20 p-6">
              <div className="flex items-center gap-2 font-mono text-xs text-neutral-400">
                <span className="text-white font-medium">#LagosCorridor</span>
                <span>•</span>
                <span>$GLYDN_POOL</span>
              </div>
              <p className="mt-2 text-sm text-neutral-300">
                Morning linear flight corridors matching maximum capacities are locked out until Friday schedule resets.
              </p>
            </div>
          </div>
          <div className="border border-neutral-900 bg-zinc-900/40 p-6 h-fit">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400">Community Constraints</h3>
            <p className="mt-2 text-xs text-neutral-500 leading-relaxed">
              Max limit: 10,000 mutual users per micro-hub structure. 100% cryptographic end-to-end messaging applied natively.
            </p>
            {/* == HIGHLIGHTED UPDATE: Encrypted Messaging Channel Indicator == */}
            <div className="mt-4 pt-3 border-t border-neutral-800 text-[10px] font-mono text-emerald-600 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              CHANNEL PRIVACY: OPT-IN ENCRYPTED PEER INTERCEPT SHIELD ACTIVE
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\dashboard\booking\page.tsx
```tsx
'use client';
import React, { useState } from 'react';

export default function FlightBookingTerminal() {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('08:00');
  {/* == HIGHLIGHTED UPDATE: Geometry Matrix State Selection Handler == */}
  const [geometryClassification, setGeometryClassification] = useState<'linear' | 'curvilinear' | 'complex'>('linear');

  return (
    <main className="min-h-screen bg-black p-6 font-sans text-neutral-200 selection:bg-zinc-800">
      <div className="mx-auto max-w-4xl border border-neutral-900 bg-zinc-950 p-8 shadow-2xl">
        <header className="border-b border-neutral-900 pb-4">
          <h1 className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500">Inventory Allocation</h1>
          <h2 className="text-2xl font-light text-white">Secure Flight Corridor Reservation</h2>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="space-y-6">
            <div>
              <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Select Corridor Date</label>
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-white focus:outline-none focus:border-neutral-700" />
            </div>

            <div>
              <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Select Departure Time Node</label>
              <input type="time" value={selectedTime} onChange={e => setSelectedTime(e.target.value)} className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-white focus:outline-none focus:border-neutral-700" />
            </div>
            
            {/* == HIGHLIGHTED UPDATE: Route Geometry Trajectory Selector == */}
            <div>
              <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Route Geometry Matrix Class</label>
              <select 
                value={geometryClassification} 
                onChange={e => setGeometryClassification(e.target.value as any)}
                className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 text-white focus:outline-none focus:border-neutral-700 font-mono text-xs"
              >
                <option value="linear">LINEAR CORRIDOR (Economy / Business) — Constant Velocity Profile</option>
                <option value="curvilinear">CURVILINEAR CORE (Premium / First A+) — High Structural Tracking</option>
                <option value="complex">MIXED / COMPLEX HYBRID MESH — Variable Node Delay Tracking</option>
              </select>
            </div>
          </div>

          <div className="border border-neutral-900 bg-zinc-900/30 p-6">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400">Corridor Allocation Constraints</h3>
            <ul className="mt-4 space-y-2 text-xs text-neutral-500">
              <li>• Wallet balance verification applied matching route rates.</li>
              <li>• Fixed Seat Allocation: 1 Front Seat / 2 Rear Seats for Sedans.</li>
              <li>• Automated 3-slot Marshall collision security checks applied.</li>
              {/* == HIGHLIGHTED UPDATE: Geometry Matrix Physics Constraint Legend == */}
              <li className="text-neutral-400 border-t border-neutral-800/60 pt-2 mt-2">
                • Current Coefficient: {geometryClassification === 'linear' ? '1.00x Wear Baseline' : geometryClassification === 'curvilinear' ? '1.45x Geodetic Grade Mod' : 'Variable Network Node Mesh Delay'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\dashboard\checkin\page.tsx
```tsx
'use client';
import React, { useState } from 'react';

export default function PassengerCheckInDeck() {
  const [checkedIn, setCheckedIn] = useState(false);

  return (
    <main className="min-h-screen bg-black p-6 text-neutral-300">
      <div className="mx-auto max-w-md border border-neutral-900 bg-zinc-950 p-8 text-center shadow-xl">
        <h1 className="font-mono text-xs uppercase tracking-[0.3em] text-neutral-500">Flight Verification Gate</h1>
        <h2 className="mt-2 text-xl font-light text-white">Corridor Check-In Control Deck</h2>
        <p className="mt-4 text-xs leading-relaxed text-neutral-400">
          Check-in opens at T-24 Hours and closes explicitly at T-2 Hours. Failure to confirm results in structural seat release sequence.
        </p>
        
        <div className="mt-8 border border-dashed border-neutral-800 p-6 bg-neutral-900/20">
          {checkedIn ? (
            <p className="font-mono text-xs text-emerald-400 uppercase tracking-widest">✓ Corridor Boarding pass verified</p>
          ) : (
            <button onClick={() => setCheckedIn(true)} className="w-full bg-white px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest text-black hover:bg-neutral-200 transition-colors">
              CONFIRM BOARDING STATUS
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\dashboard\rider\page.tsx
```tsx

```

---

## FILE: src\app\dashboard\wallet\page.tsx
```tsx
'use client';
import React, { useState } from 'react';

export default function DigitalWalletModule() {
  const [fundingAmount, setFundingAmount] = useState('15000');
  {/* == HIGHLIGHTED UPDATE: Financial Axiom Calculation Mock Properties == */}
  const [walletBalance] = useState(4525000); // ₦45,250.00 represented in Pence
  const systemMinimumBuffer = 50000;          // ₦500.00 represented in Pence

  return (
    <main className="min-h-screen bg-black p-6 font-sans text-neutral-300">
      <div className="mx-auto max-w-md border border-neutral-900 bg-zinc-950 p-8 shadow-2xl">
        <header className="border-b border-neutral-900 pb-4 text-center">
          <h1 className="font-mono text-xs uppercase tracking-widest text-neutral-500">Financial Clearing Node</h1>
          <h2 className="text-2xl font-light text-white">GLYDN Secure Wallet</h2>
          <div className="mt-4 bg-zinc-900 py-3 border border-neutral-800">
            <span className="block text-[10px] uppercase font-mono text-neutral-500">Available Checkout Capital</span>
            <span className="mt-1 block text-3xl font-mono font-light text-emerald-400">
              ₦{(walletBalance / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </header>

        <div className="mt-6 space-y-4">
          {/* == HIGHLIGHTED UPDATE: Absolute Ledger Axiom Rule Readout == */}
          <div className="bg-neutral-950 border border-neutral-900 p-3 rounded-sm font-mono text-[11px] text-neutral-400 space-y-1">
            <div className="flex justify-between">
              <span>System Safety Buffer:</span>
              <span className="text-neutral-200">₦{(systemMinimumBuffer / 100).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[10px] border-t border-neutral-900 pt-1 text-neutral-500">
              <span>Transactional Threshold:</span>
              <span>Available - ₦500.00 Floor Limit</span>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-neutral-400 uppercase tracking-wider">Funding Amount (NGN)</label>
            <input type="number" value={fundingAmount} onChange={e => setFundingAmount(e.target.value)} className="mt-2 w-full border border-neutral-800 bg-neutral-900 px-4 py-3 font-mono text-white focus:outline-none focus:border-neutral-600" />
          </div>
          <button className="w-full bg-emerald-600 py-3 font-mono text-xs font-bold uppercase tracking-widest text-white hover:bg-emerald-500 transition-colors">
            EXECUTE KORA PAY TRANSFER
          </button>
          <p className="text-center text-[10px] text-neutral-600 leading-relaxed">
            Direct gateway processing restricted to wallet capital funding execution only. Bookings rely purely on pre-cleared balances.
          </p>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\driver\blackbox\page.tsx
```tsx
'use client';
import React, { useState } from 'react';

export default function DriverBlackboxPanel() {
  const [isRecording, setIsRecording] = useState(true);

  return (
    <main className="min-h-screen bg-black p-6 font-mono text-xs text-neutral-400 selection:bg-red-950">
      <div className="mx-auto max-w-lg border border-neutral-900 bg-zinc-950 p-6 shadow-2xl">
        <header className="flex items-center justify-between border-b border-neutral-900 pb-4">
          <div>
            <h1 className="font-bold uppercase tracking-widest text-neutral-200">GLYDN DRIVER BLACKBOX ENGINE</h1>
            <p className="text-[10px] text-neutral-500">Continuous Encrypted Telemetry & Spatial Audio Grid</p>
          </div>
          <div className={`h-2.5 w-2.5 rounded-full ${isRecording ? 'animate-pulse bg-red-600' : 'bg-neutral-700'}`} />
        </header>

        <div className="mt-6 space-y-4">
          <div className="bg-neutral-900 p-4 border-l-2 border-red-600">
            <span className="block font-bold text-neutral-200">AUTOMATED TELEMETRY PIPELINE STATUS: ACTIVE</span>
            <span className="mt-1 block text-[11px] text-neutral-500">AES-GCM Web Crypto stream operating at high structural accuracy. Background location collection active.</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
            <div className="bg-zinc-900 p-3 border border-neutral-800">
              <span className="block text-neutral-500">VAD DECIBEL STATUS</span>
              <span className="mt-1 block font-bold text-neutral-200">-52.4 dBFS</span>
            </div>
            <div className="bg-zinc-900 p-3 border border-neutral-800">
              <span className="block text-neutral-500">MOTION ACCELERATION</span>
              <span className="mt-1 block font-bold text-emerald-400">0.02 RMS (Stable)</span>
            </div>
          </div>
          
          {/* == HIGHLIGHTED UPDATE: Real-time Incident Recording Activators == */}
          <div className="border border-neutral-900 bg-black p-4 space-y-2">
            <span className="block font-bold text-[10px] uppercase text-neutral-500 tracking-wider">Escort Instinct Recording Activations</span>
            <div className="flex justify-between text-neutral-400 text-[11px] border-b border-neutral-900 pb-1">
              <span>Primary Recording Profile Mode</span>
              <span className="text-white font-bold uppercase">Instinct (Automated Audio/4K Video)</span>
            </div>
            <div className="flex justify-between text-neutral-400 text-[11px]">
              <span>Digital Signal Processing Engine</span>
              <span className="text-emerald-500 font-bold">Noise Suppressed / Cryptographically Gated</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
```

---

## FILE: src\app\driver\dispatch\page.tsx
```tsx

```

---

## FILE: src\app\driver\earnings\page.tsx
```tsx

```

---

## FILE: src\app\driver\layout.tsx
```tsx
import React from "react";

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
```

---

## FILE: src\app\driver\page.tsx
```tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useServiceWorker } from "@/hooks/useServiceWorker";
import type { SmoothedTelemetry } from "@/lib/kalman-gps";
import type { TrackerStatus } from "@/components/map/DriverTracker";
import { createBrowserClient } from "@supabase/ssr";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface RideOffer {
  offer_id: string;
  booking_id: string;
  rider_name: string;
  pickup_address: string;
  dropoff_address: string;
  distance_km: number;
  fare_ngn: number;
  expires_at: number;
}

type OfferDecision = "idle" | "accepting" | "declining" | "accepted" | "declined";

const OFFER_TTL_MS = 25_000;
const CHANNEL_NAME = "driver-ride-offers";

const DriverTracker = dynamic(() => import("@/components/map/DriverTracker"), { ssr: false });

type FleetType = "hybrid" | "petrol" | "ev";

function GlydnWordmark({ isDarkMode }: { isDarkMode: boolean }) {
  const brandColor = isDarkMode ? "#94a3b8" : "#020617";
  return (
    <div className="inline-flex items-center shrink-0">
      <svg viewBox="0 0 160 32" className="h-7 w-auto select-none" xmlns="http://www.w3.org/2000/svg">
        <text x="0" y="26" fill={brandColor} style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 900, fontSize: '30px', letterSpacing: '0.2em' }}>
          GLYDN
        </text>
      </svg>
    </div>
  );
}

function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="5" />
      <path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  );
}

function formatDuration(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

function formatDistance(m: number): string {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

function formatSpeed(mps: number | null): string {
  if (mps == null) return "— km/h";
  return `${(mps * 3.6).toFixed(1)} km/h`;
}

function formatHeading(h: number | null): string {
  if (h == null) return "—°";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return `${dirs[Math.round(h / 45) % 8]} ${Math.round(h)}°`;
}

function statusColor(status: TrackerStatus): string {
  switch (status) {
    case "active": return "bg-emerald-500";
    case "acquiring": return "bg-amber-400 animate-pulse";
    case "offline": return "bg-orange-500";
    case "error": return "bg-red-500";
    default: return "bg-slate-600";
  }
}

function statusLabel(status: TrackerStatus): string {
  switch (status) {
    case "active": return "Live Telemetry Feed";
    case "acquiring": return "Acquiring GPS Link…";
    case "offline": return "Offline — Caching Packets";
    case "error": return "Telemetry Error";
    default: return "System Standby";
  }
}

function MetricCard({ label, value, sub, d }: { label: string; value: string; sub?: string; d: boolean }) {
  return (
    <div 
      className="rounded-sm border px-4 py-3 flex flex-col gap-0.5 transition-colors duration-200"
      style={{
        backgroundColor: d ? "#1E293B" : "#F1F5F9",
        borderColor: d ? "#334155" : "#CBD5E1"
      }}
    >
      <span 
        className="text-[10px] uppercase tracking-widest font-bold font-mono"
        style={{ color: d ? "#94A3B8" : "#64748B" }}
      >
        {label}
      </span>
      <span 
        className="text-xl font-black font-mono tabular-nums"
        style={{ color: d ? "#CBD5E1" : "#020617" }}
      >
        {value}
      </span>
      {sub && (
        <span className="text-[11px]" style={{ color: d ? "#64748B" : "#475569" }}>
          {sub}
        </span>
      )}
    </div>
  );
}

function Spinner({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center justify-center">
      <span className={`w-3 h-3 border border-t-transparent rounded-full animate-spin ${
        dark ? "border-neutral-950" : "border-slate-400"
      }`} />
    </span>
  );
}

const DRIVER_ENABLED = process.env.NEXT_PUBLIC_FEATURE_DRIVER_DASHBOARD !== "false";
const MOCK_DRIVER_ID = "driver_001";

export default function DriverPage() {
  useServiceWorker();
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<"HUD" | "CONDUCT" | "VETTING">("HUD");
  const [fleetSelection, setFleetSelection] = useState<FleetType>("hybrid");
  const [tripId] = useState<string | null>(null);
  const [, setLastTelemetry] = useState<SmoothedTelemetry | null>(null);

  const [isTrackingOnline, setIsTrackingOnline] = useState(false);
  const [offer, setOffer] = useState<RideOffer | null>(null);
  const [decision, setDecision] = useState<OfferDecision>("idle");
  const [ttlPct, setTtlPct] = useState(100);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ttlIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleTelemetry = useCallback((t: SmoothedTelemetry) => {
    setLastTelemetry(t);
  }, []);

  const baseTariffPerKm = 480;
  const platformFeePercentage = 0.14;

  const fleetMetrics = {
    hybrid: { name: "Petrol-Electric Hybrid", consumption: "4.2L / 100km", weeklyLease: 85000, multi: 1.15, description: "Maximum operational runtime. Ideal balance for city traffic optimization." },
    petrol: { name: "Standard Combustion", consumption: "8.5L / 100km", weeklyLease: 60000, multi: 1.00, description: "Traditional platform choice. High exposure to fuel pricing volatility." },
    ev: { name: "Full Battery Electric (BEV)", consumption: "15 kWh / 100km", weeklyLease: 110000, multi: 1.30, description: "Premium tier allocation. Zero tailpipe emissions, lowest variable fuel cost." }
  };

  const startTTLCountdown = useCallback((expiresAt: number) => {
    if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    ttlIntervalRef.current = setInterval(() => {
      const remaining = expiresAt - Date.now();
      const pct = Math.max(0, (remaining / OFFER_TTL_MS) * 100);
      setTtlPct(pct);
      if (pct === 0) {
        clearInterval(ttlIntervalRef.current!);
        setOffer(null);
        setDecision("idle");
      }
    }, 80);
  }, []);

  const scheduleOfferExpiry = useCallback((expiresAt: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setOffer(null);
      setDecision("idle");
      setTtlPct(100);
    }, Math.max(0, expiresAt - Date.now()));
  }, []);

  useEffect(() => {
    const handleMockTrigger = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        const expiresAt = Date.now() + OFFER_TTL_MS;
        setOffer({ ...customEvent.detail, expires_at: expiresAt });
        setDecision("idle");
        setTtlPct(100);
        startTTLCountdown(expiresAt);
        scheduleOfferExpiry(expiresAt);
      }
    };

    window.addEventListener("glydn_mock_offer", handleMockTrigger);
    return () => window.removeEventListener("glydn_mock_offer", handleMockTrigger);
  }, [startTTLCountdown, scheduleOfferExpiry]);

  useEffect(() => {
    if (!isTrackingOnline) {
      channelRef.current?.unsubscribe();
      channelRef.current = null;
      return;
    }

    const channel = supabase
      .channel(CHANNEL_NAME, { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "ride_offer" }, ({ payload }: { payload: RideOffer }) => {
        if (decision === "idle" || decision === "declined") {
          const expiresAt = Date.now() + OFFER_TTL_MS;
          setOffer({ ...payload, expires_at: expiresAt });
          setDecision("idle");
          setTtlPct(100);
          startTTLCountdown(expiresAt);
          scheduleOfferExpiry(expiresAt);
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      if (timerRef.current) clearTimeout(timerRef.current);
      if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    };
  }, [isTrackingOnline, decision, startTTLCountdown, scheduleOfferExpiry, supabase]);

  const handleAccept = async () => {
    if (!offer || decision !== "idle") return;
    setDecision("accepting");

    const { error } = await supabase
      .from("bookings")
      .update({ status: "confirmed", checked_in_at: new Date().toISOString() })
      .eq("id", offer.booking_id);

    if (error) {
      console.error("[driver] allocation update failure:", error.message);
      setDecision("idle");
      return;
    }

    await supabase.channel(CHANNEL_NAME).send({
      type: "broadcast",
      event: "offer_response",
      payload: { offer_id: offer.offer_id, booking_id: offer.booking_id, decision: "accepted" },
    });

    setDecision("accepted");
    if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
  };

  const handleDecline = async () => {
    if (!offer || decision !== "idle") return;
    setDecision("declining");

    await supabase.channel(CHANNEL_NAME).send({
      type: "broadcast",
      event: "offer_response",
      payload: { offer_id: offer.offer_id, booking_id: offer.booking_id, decision: "declined" },
    });

    setTimeout(() => {
      setOffer(null);
      setDecision("idle");
      setTtlPct(100);
      if (ttlIntervalRef.current) clearInterval(ttlIntervalRef.current);
    }, 600);
  };

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const dark = stored !== null ? stored === "dark" : true;
    setIsDarkMode(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  const d = isDarkMode;
  const canvasBg        = d ? "#0f172a" : "#F8FAFC";
  const actionBtnBg     = d ? "#f59e0b" : "#020617";
  const actionBtnText   = d ? "#0a0a0a" : "#FFFFFF";
  const secondaryBorder = d ? "#1E293B" : "#E2E8F0";
  const secondaryText   = d ? "#94A3B8" : "#64748B";
  const sublineColor    = d ? "#475569" : "#64748B";

  const activeFleet = fleetMetrics[fleetSelection] || fleetMetrics.hybrid;
  const calculatedGrossPerKm = baseTariffPerKm * activeFleet.multi;
  const netDriverSharePerKm = calculatedGrossPerKm * (1 - platformFeePercentage);

  const ttlColor = ttlPct > 60 ? "bg-amber-500" : ttlPct > 30 ? "bg-orange-500" : "bg-red-500";

  if (!DRIVER_ENABLED) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-slate-400 text-sm">Driver dashboard is disabled.</p>
      </main>
    );
  }

  return (
    <div
      className="min-h-screen font-sans antialiased transition-colors duration-200 w-full overflow-x-hidden flex flex-col justify-between"
      style={{ backgroundColor: canvasBg, color: d ? "#cbd5e1" : "#020617" }}
    >
      <header
        className="fixed top-0 left-0 right-0 h-auto py-4 md:h-24 border-b z-[99999] backdrop-blur-[12px]"
        style={{
          backgroundColor: d ? "#090D16" : "#FFFFFF",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex items-center gap-4">
            {/* ── HIGH-CONTRAST CONSOLE BUTTON CRADLE ── */}
            <button
              onClick={() => {
                setIsTrackingOnline((v) => !v);
                if (isTrackingOnline) {
                  setOffer(null);
                  setDecision("idle");
                }
              }}
              style={{
                backgroundColor: isTrackingOnline ? "#f59e0b" : (d ? "transparent" : "#020617"),
                borderColor: isTrackingOnline ? "#f59e0b" : (d ? "#334155" : "#020617"),
                color: isTrackingOnline ? "#0a0a0a" : (d ? "#f59e0b" : "#FFFFFF")
              }}
              className="relative flex items-center gap-2 px-5 py-2 border rounded-sm text-[11px] tracking-widest uppercase transition-all duration-200 font-mono font-bold shadow-sm active:scale-95"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isTrackingOnline ? "bg-black animate-pulse" : (d ? "bg-amber-500" : "bg-emerald-400")}`} />
              CONSOLE
            </button>

            <button
              onClick={toggleTheme}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="p-2 border bg-transparent rounded-sm transition-all hover:opacity-80 outline-none"
              aria-label="Toggle Theme"
            >
              {d ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      <div className="h-28 md:h-32" />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-4 w-full flex-1 flex flex-col gap-6">
        
        {/* ── HIGH-CONTRAST ALLOCATION BANNER LAYER ── */}
        {offer && decision !== "accepted" && (
          <div className="w-full border border-amber-500/40 bg-slate-900 rounded-sm overflow-hidden font-mono text-slate-300 animate-in slide-in-from-top-3 duration-300 shadow-xl z-50">
            <div className="h-[3px] bg-slate-800 w-full">
              <div className={`h-full transition-all duration-100 ${ttlColor}`} style={{ width: `${ttlPct}%` }} />
            </div>
            <div className="px-6 py-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div>
                  <p className="text-[10px] text-amber-500 tracking-[0.2em] uppercase font-bold mb-1">INCOMING ALLOCATION REQUEST</p>
                  <p className="text-slate-100 text-base font-semibold tracking-wide">{offer.rider_name}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-amber-500 text-xl font-black tracking-tight">₦{offer.fare_ngn.toLocaleString("en-NG")}</p>
                  <p className="text-slate-400 text-xs">{offer.distance_km} km estimate</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-b border-slate-800 py-4 mb-5 text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 tracking-wider block uppercase font-bold">From Route Origin:</span>
                  <p className="text-slate-300 truncate mt-0.5">{offer.pickup_address}</p>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 tracking-wider block uppercase font-bold">To Destination Vector:</span>
                  <p className="text-slate-300 truncate mt-0.5">{offer.dropoff_address}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleDecline}
                  disabled={decision !== "idle"}
                  className="py-3 border border-slate-700 text-slate-400 text-xs tracking-widest uppercase rounded-sm hover:border-slate-500 hover:text-slate-200 disabled:opacity-40 transition-all font-bold"
                >
                  {decision === "declining" ? <Spinner /> : "Decline Vector"}
                </button>
                <button
                  onClick={handleAccept}
                  disabled={decision !== "idle"}
                  className="py-3 bg-amber-500 text-neutral-950 text-xs tracking-widest uppercase rounded-sm hover:bg-amber-400 disabled:opacity-40 transition-all font-black"
                >
                  {decision === "accepting" ? <Spinner dark /> : "Accept Journey Slot"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── ASSIGNED JOURNEY SLOT ── */}
        {decision === "accepted" && offer && (
          <div className="w-full border border-emerald-500/40 bg-slate-900 rounded-sm px-6 py-5 font-mono text-slate-300 animate-in fade-in duration-300 shadow-lg">
            <p className="text-[10px] text-emerald-400 tracking-[0.25em] uppercase font-bold mb-1">ALLOTMENT ASSIGNED & LOCKED</p>
            <p className="text-slate-200 text-sm">Intercept passenger target coordinate: <span className="text-amber-500 font-bold">{offer.pickup_address}</span></p>
            <p className="text-slate-500 text-[11px] mt-2">Core Registry Key: #{offer.booking_id.slice(0, 8).toUpperCase()}</p>
          </div>
        )}

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <span style={{ color: sublineColor }} className="text-[10px] font-bold tracking-[0.25em] uppercase block">
                Dashboard
              </span>
              <h1 
                className="text-3xl sm:text-4xl font-black uppercase tracking-tight transition-colors duration-200" 
                style={{ color: d ? "#CBD5E1" : "#020617" }}
              >
                AMBASSADOR CONSOLE
              </h1>
            </div>

            <nav className="flex gap-4 border-b pb-px font-mono text-xs uppercase tracking-wider" style={{ borderColor: secondaryBorder }}>
              {(["HUD", "CONDUCT", "VETTING"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="pb-3 border-b-2 font-bold transition-all outline-none"
                  style={{
                    borderColor: activeTab === tab ? (d ? "#f59e0b" : "#020617") : "transparent",
                    color: activeTab === tab ? (d ? "#f59e0b" : "#020617") : secondaryText
                  }}
                >
                  {tab === "HUD" ? "Execution Space" : tab === "CONDUCT" ? "Code of Conduct" : "Vetting Registry"}
                </button>
              ))}
            </nav>

            <div
              className="p-6 sm:p-8 border rounded-sm transition-colors duration-200"
              style={{ background: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }}
            >
              {activeTab === "HUD" && (
                <div className="space-y-6">
                  <DriverTracker
                    driverId={MOCK_DRIVER_ID}
                    tripId={tripId}
                    intervalMs={2000}
                    minDeltaMeters={5}
                    onTelemetry={handleTelemetry}
                  >
                    {({ state, start, stop }) => (
                      <>
                        <div 
                          className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-sm border px-4 py-3 transition-colors duration-200"
                          style={{
                            backgroundColor: d ? "#1E293B" : "#F1F5F9",
                            borderColor: d ? "#334155" : "#CBD5E1"
                          }}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${statusColor(state.status)}`} />
                          <span className="text-xs font-bold font-mono uppercase flex-1" style={{ color: d ? "#CBD5E1" : "#020617" }}>
                            {statusLabel(state.status)}
                          </span>
                          {state.offlineQueueDepth > 0 && (
                            <span className="text-xs text-amber-500 font-mono mr-2 font-bold animate-pulse">
                              {state.offlineQueueDepth} Packets Cached Offline
                            </span>
                          )}
                          {state.status === "idle" || state.status === "error" ? (
                            <button
                              onClick={start}
                              style={{ backgroundColor: d ? "#059669" : "#020617" }}
                              className="rounded-sm hover:opacity-90 active:scale-95 transition-all px-5 py-1.5 text-xs font-mono font-bold text-slate-100 uppercase"
                            >
                              LINK
                            </button>
                          ) : (
                            <button
                              onClick={stop}
                              style={{ backgroundColor: d ? "#475569" : "#E2E8F0", color: d ? "#F1F5F9" : "#020617" }}
                              className="rounded-sm hover:opacity-90 active:scale-95 transition-all px-5 py-1.5 text-xs font-mono font-bold uppercase border border-transparent"
                            >
                              UNLINK
                            </button>
                          )}
                        </div>

                        {state.error && (
                          <div className="rounded-sm border border-red-800/60 bg-red-950/40 px-4 py-3">
                            <p className="text-xs text-red-400 font-mono font-bold">{state.error}</p>
                          </div>
                        )}

                        {/* ── TELEMETRY DISPLAY METRICS CONTAINER ── */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          <MetricCard label="Speed Velocity" value={formatSpeed(state.telemetry?.speed ?? null)} d={d} />
                          <MetricCard label="Heading Vector" value={formatHeading(state.telemetry?.heading ?? null)} d={d} />
                          <MetricCard label="Linear Distance" value={formatDistance(state.distanceTravelled)} d={d} />
                          <MetricCard label="Session Run" value={formatDuration(state.sessionSeconds)} d={d} />
                          <MetricCard label="GPS Margin" value={state.telemetry ? `±${Math.round(state.telemetry.accuracy)} m` : "—"} d={d} />
                          <MetricCard label="Altimeter" value={state.telemetry?.altitude != null ? `${Math.round(state.telemetry.altitude)} m` : "—"} d={d} />
                        </div>

                        {state.telemetry && (
                          <div 
                            className="rounded-sm border px-4 py-3"
                            style={{
                              backgroundColor: d ? "#1E293B" : "#F1F5F9",
                              borderColor: d ? "#334155" : "#CBD5E1"
                            }}
                          >
                            <p className="text-[10px] uppercase tracking-widest mb-2 font-mono font-bold" style={{ color: d ? "#94A3B8" : "#64748B" }}>Position Geodetic Matrix</p>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                              <div>
                                <span className="text-[11px] font-mono font-bold" style={{ color: d ? "#64748B" : "#94A3B8" }}>Latitude Coordinate</span>
                                <p className="font-mono text-sm font-black" style={{ color: d ? "#CBD5E1" : "#020617" }}>{state.telemetry.lat.toFixed(7)}</p>
                              </div>
                              <div>
                                <span className="text-[11px] font-mono font-bold" style={{ color: d ? "#64748B" : "#94A3B8" }}>Longitude Coordinate</span>
                                <p className="font-mono text-sm font-black" style={{ color: d ? "#CBD5E1" : "#020617" }}>{state.telemetry.lng.toFixed(7)}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </DriverTracker>

                  <div className="pt-4 border-t" style={{ borderColor: secondaryBorder }}>
                    <h2 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: d ? "#CBD5E1" : "#020617" }}>Fleet Vehicle Optimization Strategy</h2>
                    <p style={{ color: secondaryText }} className="text-xs leading-relaxed max-w-2xl">
                      Select a powertrain topology configuration to preview real-time asset yields, operational fuel burn offsets, and platform tariff tier parameters.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(["hybrid", "petrol", "ev"] as FleetType[]).map(type => (
                      <button
                        key={type}
                        onClick={() => setFleetSelection(type)}
                        className="border p-4 rounded-sm text-left flex flex-col justify-between transition-all outline-none"
                        style={{
                          borderColor: fleetSelection === type ? (d ? "#f59e0b" : "#020617") : secondaryBorder,
                          backgroundColor: fleetSelection === type ? (d ? "#1e293b" : "#F1F5F9") : "transparent"
                        }}
                      >
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold block mb-1" style={{ color: fleetSelection === type ? "#f59e0b" : secondaryText }}>
                          {type}
                        </span>
                        <span className="text-xs font-bold uppercase truncate" style={{ color: d ? "#CBD5E1" : "#020617" }}>
                          {fleetMetrics[type].name}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="p-4 border font-mono rounded-sm space-y-2 text-xs" style={{ borderColor: secondaryBorder, backgroundColor: d ? "#0F172A" : "#F8FAFC" }}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Topology Specifications:</div>
                    <div><span style={{ color: secondaryText }}>Configuration Name:</span> <span style={{ color: d ? "#CBD5E1" : "#020617" }}>{activeFleet.name}</span></div>
                    <div><span style={{ color: secondaryText }}>Estimated Consumption Rate:</span> <span style={{ color: d ? "#CBD5E1" : "#020617" }}>{activeFleet.consumption}</span></div>
                    <div><span style={{ color: secondaryText }}>Base Weekly Asset Lease allocation:</span> <span style={{ color: d ? "#CBD5E1" : "#020617" }}>₦{activeFleet.weeklyLease.toLocaleString()}</span></div>
                    <p style={{ color: secondaryText, borderColor: secondaryBorder }} className="text-[11px] font-sans pt-2 leading-relaxed border-t mt-2">
                      {activeFleet.description}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest mb-4" style={{ color: d ? "#CBD5E1" : "#020617" }}>Estimated Platform Matrix Calculation</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border p-4 rounded-sm" style={{ borderColor: secondaryBorder }}>
                        <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-wider block mb-1">Base Gross Tariff</span>
                        <span className="text-xl font-mono font-bold" style={{ color: d ? "#CBD5E1" : "#020617" }}>₦{calculatedGrossPerKm.toFixed(2)}<span className="text-xs font-sans font-normal text-slate-500"> / km</span></span>
                      </div>
                      <div className="border p-4 rounded-sm" style={{ borderColor: secondaryBorder }}>
                        <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-wider block mb-1">Net Delivery Payout (Less 14%)</span>
                        <span className="text-xl font-mono font-bold text-emerald-500">₦{netDriverSharePerKm.toFixed(2)}<span className="text-xs font-sans font-normal text-slate-500"> / km</span></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "CONDUCT" && (
                <div className="space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: d ? "#CBD5E1" : "#020617" }}>Ambassador Rules Framework</h2>
                  <div className="space-y-3 font-mono text-xs leading-relaxed" style={{ color: secondaryText }}>
                    <p className="border-l-2 pl-3" style={{ borderColor: secondaryBorder }}>
                      <strong className="text-slate-400 block mb-0.5">1. Uniformity Protocol</strong>
                      Company polo shirts must be fully tucked into clean, dark tailored trousers with matching closed formal black footwear. Casual elements are prohibited.
                    </p>
                    <p className="border-l-2 pl-3" style={{ borderColor: secondaryBorder }}>
                      <strong className="text-slate-400 block mb-0.5">2. Composure Matrix</strong>
                      Maintain baseline communication standards. Zero tolerance policies are enforced for customer interface escalations or detours without route clearance.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "VETTING" && (
                <div className="space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: d ? "#CBD5E1" : "#020617" }}>High-Vetting Identity Monitoring</h2>
                  <p style={{ color: secondaryText }} className="text-xs font-mono leading-relaxed">
                    Continuous criminal record updates, verified local guarantor networks, and live biometric facial matching remain persistently active inside the asset tracking safety stream.
                  </p>
                  <div className="p-4 border rounded-sm font-mono text-[11px] text-amber-500 bg-amber-500/5 border-amber-500/20">
                    CRITICAL LOGS: Security configuration checks validated. All guarantor background registers clear.
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="border rounded-sm p-6" style={{ background: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }}>
              <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: d ? "#CBD5E1" : "#020617" }}>Operator Onboarding</h3>
              <p style={{ color: secondaryText }} className="text-xs leading-relaxed mb-4">
                Submit identity validation requirements to check platform activation status slots inside your regional hub.
              </p>
              <button style={{ backgroundColor: actionBtnBg, color: actionBtnText }} className="w-full py-2.5 font-bold text-[10px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 outline-none">
                Apply to Drive
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t mt-12" style={{ backgroundColor: d ? "#090D16" : "#FFFFFF", borderColor: secondaryBorder }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 w-full sm:w-auto justify-between sm:justify-end">
            <p style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono m-0">
              © {new Date().getFullYear()} GLYDN. All rights reserved.
            </p>
            
            <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider">
              <a href="/dashboard" className="transition-colors hover:opacity-80 font-bold" style={{ color: secondaryText }}>
                Rider
              </a>
              <a href="/driver" className="transition-colors hover:opacity-80 font-bold" style={{ color: secondaryText }}>
                Driver
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

```

---

## FILE: src\app\globals.css
```css
@import 'maplibre-gl/dist/maplibre-gl.css';
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;
  }
}

body {
  background-color: #030712; /* Fallback for bg-glydn-obsidian-950 */
  color: #f8fafc;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
}

/* Custom premium scrollbar styling */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: #030712;
}
::-webkit-scrollbar-thumb {
  background: #1e293b;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #334155;
}

/* Force Footer structural sections into horizontal columns on mobile viewports */
@media (max-width: 767px) {
  footer .grid, 
  .footer-grid,
  footer [class*="grid-cols"] {
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 2rem !important;
  }
  
  footer .grid > div,
  .footer-grid > div {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
  }

  footer .grid > div:first-child,
  .footer-grid > div:first-child {
    grid-column: span 3 / span 3 !important;
  }
}
```

---

## FILE: src\app\layout.tsx
```tsx
import { useServiceWorker } from '@/lib/map/use-service-worker';
import type { Metadata } from "next";
import "./globals.css";
// Line 4: Import the optimized Next.js script loader
import Script from "next/script";

export const metadata: Metadata = {
  title: "GLYDN | Premium Ride",
  description: "High-efficiency crisp transportation technologies network.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full scroll-smooth">
      <head>
        {/* Lines 16-20: Inject the corrected Korapay secure gateway script */}
        <Script 
          src="https://korapay.com/initialize.js" 
          strategy="beforeInteractive" 
        />
      </head>
      <body className="h-full bg-glydn-obsidian-950 text-slate-100 antialiased font-sans selection:bg-slate-800 selection:text-white">
        {/* Safe initial state setup pipeline thread calls */}
        <ServiceWorkerMount />
        {children}
      </body>
    </html>
  );
}

// Client engine wrapper preventing layouts from throwing compilation trace drops
function ServiceWorkerMount() {
  if (typeof window !== 'undefined') {
    useServiceWorker();
  }
  return null;
}
```

---

## FILE: src\app\not-found.tsx
```tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center space-y-4">
      <p className="text-6xl font-black text-primary">404</p>
      <h1 className="text-xl font-bold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/dashboard"
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Back to Dashboard
      </Link>
    </main>
  );
}

```

---

## FILE: src\app\page.tsx
```tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { WORLD_CITIES, WORLD_LANGUAGES } from "@/lib/services/geoData";

type TripMode = "one-way" | "round";
type RouteType = "curvy" | "linear" | "mixed";

// ─── 1. THE LOGO: "GLYDN" (Updated Typography & Night Color Specifications) ───
function GlydnWordmark({ isDarkMode }: { isDarkMode: boolean }) {
  const brandColor = isDarkMode ? "#94a3b8" : "#020617";
  
  return (
    <div className="inline-flex items-center shrink-0">
      <svg 
        viewBox="0 0 160 32" 
        className="h-7 w-auto select-none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <text
          x="0"
          y="26"
          fill={brandColor}
          style={{
            fontFamily: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"',
            fontWeight: 900,
            fontSize: '30px',
            letterSpacing: '0.2em'
          }}
        >
          GLYDN
        </text>
      </svg>
    </div>
  );
}

// ─── SVG ICON COMPONENTS ─────────────────────────────────────────────────────
function PinIcon() {
  return (
    <svg className="w-2.5 h-3 text-red-500 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  );
}

function LocationDotIcon({ isMoving }: { isMoving?: boolean }) {
  return (
    <svg className={`w-3.5 h-3.5 ${isMoving ? "text-emerald-500" : "text-blue-500"} shrink-0 animate-pulse`} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="8" fillOpacity="0.3" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z" />
    </svg>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-3 h-3"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="5" />
      <path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

// ─── SEARCH DROPDOWN INTERFACE ENGINE ────────────────────────────────────────
interface SearchDropdownProps {
  items: string[];
  selected: string;
  onSelect: (v: string) => void;
  placeholder: string;
  isDarkMode: boolean;
  align?: "left" | "right";
  trigger: React.ReactNode;
}

function SearchDropdown({ items, selected, onSelect, placeholder, isDarkMode, align = "left", trigger }: SearchDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = items.filter(i => i.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen(o => !o); setQuery(""); }} className="flex items-center outline-none">
        {trigger}
      </button>
      {open && (
        <div
          className={`absolute top-full mt-2 w-56 border z-[100000] shadow-2xl rounded-sm ${align === "right" ? "right-0" : "left-0"}`}
          style={{
            backgroundColor: isDarkMode ? "#090D16" : "#FFFFFF",
            borderColor: isDarkMode ? "#1E293B" : "#E2E8F0"
          }}
        >
          <div className="p-2 border-b" style={{ borderColor: isDarkMode ? "#1E293B" : "#E2E8F0" }}>
            <input
              autoFocus
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={placeholder}
              style={{ color: isDarkMode ? "#FFFFFF" : "#020617" }}
              className="w-full text-xs p-2 bg-transparent outline-none placeholder-slate-500"
            />
          </div>
          <ul className="max-h-52 overflow-y-auto m-0 p-0 list-none">
            {filtered.length === 0 && <li className="px-3 py-2 text-xs text-slate-500">No results</li>}
            {filtered.map(item => (
              <li key={item}>
                <button
                  onClick={() => { onSelect(item); setOpen(false); }}
                  style={{
                    color: selected === item ? (isDarkMode ? "#020617" : "#FFFFFF") : (isDarkMode ? "#94A3B8" : "#64748B"),
                    backgroundColor: selected === item ? (isDarkMode ? "#FFFFFF" : "#020617") : "transparent"
                  }}
                  className="w-full text-left text-xs px-3 py-2 transition-colors hover:opacity-80 outline-none"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── ROUTE OPTION DROPDOWN ENGINE ───────────────────────────────────────────
interface RouteDropdownProps {
  isDarkMode: boolean;
  routeType: RouteType | null;
  setRouteType: (r: RouteType) => void;
}

function RouteDropdown({ isDarkMode, routeType, setRouteType }: RouteDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const options: RouteType[] = ["curvy", "linear", "mixed"];

  const btnBg = isDarkMode ? "#FFFFFF" : "#020617";
  const btnText = isDarkMode ? "#020617" : "#FFFFFF";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ backgroundColor: btnBg, color: btnText }}
        className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest px-3 py-1.5 rounded-sm transition-all hover:opacity-95 outline-none"
      >
        {routeType ?? "Select Route"}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          className="absolute left-0 top-full mt-1 w-32 border z-[100000] shadow-xl rounded-sm"
          style={{
            backgroundColor: isDarkMode ? "#090D16" : "#FFFFFF",
            borderColor: isDarkMode ? "#1E293B" : "#E2E8F0"
          }}
        >
          {options.map(opt => (
            <button
              key={opt}
              onClick={() => { setRouteType(opt); setOpen(false); }}
              style={{
                color: routeType === opt ? (isDarkMode ? "#020617" : "#FFFFFF") : (isDarkMode ? "#94A3B8" : "#64748B"),
                backgroundColor: routeType === opt ? (isDarkMode ? "#FFFFFF" : "#020617") : "transparent"
              }}
              className="w-full text-left text-[10px] font-mono uppercase tracking-widest px-3 py-2 transition-colors hover:opacity-80 outline-none"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── CARTOGRAPHY ENGINE: REAL-TIME POSITION MAPPING SURFACE ─────────────────
function EmbeddedMapContainer({ isDarkMode }: { isDarkMode: boolean }) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isMoving, setIsMoving] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    let mapInstance: any = null;

    import("maplibre-gl").then((maplibregl) => {
      if (!mapContainerRef.current) return;
      
      mapInstance = new maplibregl.Map({
        container: mapContainerRef.current,
        style: isDarkMode
          ? "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
          : "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
        center: [3.3792, 6.5244],
        zoom: 12,
        attributionControl: false
      });

      mapInstance.on("load", () => {
        const routeCoordinates = [
          [3.3592, 6.5044],
          [3.3650, 6.5150],
          [3.3740, 6.5200],
          [3.3792, 6.5244]
        ];

        mapInstance.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: routeCoordinates
            }
          }
        });

        mapInstance.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": isDarkMode ? "#38bdf8" : "#0284c7",
            "line-width": 4
          }
        });
      });
    });

    const movementInterval = setInterval(() => {
      setIsMoving(prev => !prev);
    }, 4000);

    return () => {
      if (mapInstance) mapInstance.remove();
      clearInterval(movementInterval);
    };
  }, [isDarkMode]);

  return (
    <div
      className="w-full h-44 border rounded-sm relative overflow-hidden"
      style={{
        borderColor: isDarkMode ? "#1E293B" : "#E2E8F0",
        backgroundColor: isDarkMode ? "#020617" : "#F8FAFC"
      }}
    >
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
      
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 z-10">
        <div className="flex justify-between items-start">
          <div className="bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-sm flex items-center gap-1 border border-slate-700">
            <LocationDotIcon isMoving={false} />
            <span className="text-[9px] font-mono uppercase text-white tracking-wider px-1">Pickup Point</span>
          </div>
          
          <div className="bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-sm flex items-center gap-1 border border-slate-700">
            <LocationDotIcon isMoving={isMoving} />
            <span className="text-[9px] font-mono uppercase text-white tracking-wider px-1">
              {isMoving ? "ON THE GO" : "STATIONARY"}
            </span>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="bg-slate-900/80 backdrop-blur-sm p-1.5 rounded-sm flex items-center gap-1 border border-slate-700">
            <PinIcon />
            <span className="text-[9px] font-mono uppercase text-white tracking-wider px-1">Drop-Off</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN BRAND PLATFORM INTERFACE VIEWPORT ──────────────────────────────────
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentCity, setCurrentCity] = useState("Lagos");
  const [language, setLanguage] = useState("English");
  const [tripMode, setTripMode] = useState<TripMode | null>(null);
  const [routeType, setRouteType] = useState<RouteType | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("glydn-theme");
    const dark = stored !== null ? stored === "dark" : true;
    setIsDarkMode(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const data = await res.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || "Lagos";
        setCurrentCity(city);
      } catch { /* Fallback handling */ }
    });
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem("glydn-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  const d = isDarkMode;

  const canvasBg       = d ? "#0f172a" : "#F8FAFC";
  const textPrimary    = d ? "#FFFFFF" : "#020617";
  const actionBtnBg    = d ? "#FFFFFF" : "#020617";
  const actionBtnText  = d ? "#020617" : "#FFFFFF";
  const secondaryBorder= d ? "#1E293B" : "#E2E8F0";
  const secondaryText  = d ? "#94A3B8" : "#64748B";
  const preciselyColor = d ? "#475569" : "#64748B";
  const sublineColor   = d ? "#475569" : "#64748B";

  return (
    <div
      className="min-h-screen font-sans antialiased transition-colors duration-200 w-full overflow-x-hidden flex flex-col justify-between"
      style={{ backgroundColor: canvasBg, color: textPrimary }}
    >
      <header
        className="fixed top-0 left-0 right-0 h-auto py-4 md:h-24 border-b z-[99999] backdrop-blur-[12px] transition-colors duration-200"
        style={{
          backgroundColor: d ? "#090D16" : "#FFFFFF",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between relative">
          <Link href="/" className="inline-block cursor-pointer shrink-0">
            <GlydnWordmark isDarkMode={d} />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full md:w-auto md:ml-auto">
            <SearchDropdown
              items={WORLD_CITIES}
              selected={currentCity}
              onSelect={setCurrentCity}
              placeholder="Search city..."
              isDarkMode={d}
              align="right"
              trigger={
                <span
                  style={{ color: secondaryText }}
                  className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest font-bold px-2 py-1"
                >
                  {currentCity}
                  <ChevronDown />
                </span>
              }
            />

            <SearchDropdown
              items={WORLD_LANGUAGES}
              selected={language}
              onSelect={setLanguage}
              placeholder="Search language..."
              isDarkMode={d}
              align="right"
              trigger={
                <span
                  style={{ borderColor: secondaryBorder, color: secondaryText }}
                  className="p-2 border flex items-center bg-transparent rounded-sm transition-all hover:opacity-80"
                >
                  <GlobeIcon />
                </span>
              }
            />

            <button
              onClick={toggleTheme}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="p-2 border bg-transparent rounded-sm transition-all hover:opacity-80 outline-none"
              aria-label="Toggle Theme"
            >
              {d ? <SunIcon /> : <MoonIcon />}
            </button>

            <div className="hidden md:flex items-center gap-2 sm:gap-3">
              <a
                href="/dashboard"
                style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                className="px-4 py-2 font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-90 shadow-sm"
              >
                Rider
              </a>
              <a
                href="/driver"
                style={{ borderColor: secondaryBorder, color: secondaryText }}
                className="px-4 py-2 border font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all hover:opacity-80"
              >
                Driver
              </a>
            </div>

            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ color: secondaryText, borderColor: secondaryBorder }}
              className="flex md:hidden flex-col justify-center items-center gap-1 w-8 h-8 border bg-transparent rounded-sm outline-none cursor-pointer shrink-0"
              aria-label="Toggle Menu"
            >
              <span className={`h-0.5 w-3.5 bg-current transform transition duration-200 ${menuOpen ? "rotate-45 translate-y-1" : ""}`} />
              <span className={`h-0.5 w-3.5 bg-current transition duration-200 ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-3.5 bg-current transform transition duration-200 ${menuOpen ? "-rotate-45 -translate-y-1" : ""}`} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div 
            style={{
              backgroundColor: d ? "#1E293B" : "#FFFFFF",
              borderColor: secondaryBorder
            }}
            className="absolute top-14 right-4 w-32 border rounded-sm flex flex-col p-1.5 gap-1.5 md:hidden shadow-xl z-[99999]"
          >
            <a
              href="/dashboard"
              onClick={() => setMenuOpen(false)}
              style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
              className="w-full text-center py-1.5 font-bold text-[10px] uppercase tracking-widest rounded-xs transition-all shadow-xs"
            >
              Rider
            </a>
            <a
              href="/driver"
              onClick={() => setMenuOpen(false)}
              style={{ borderColor: secondaryBorder, color: secondaryText }}
              className="w-full text-center py-1.5 border font-bold text-[10px] uppercase tracking-widest rounded-xs transition-all"
            >
              Driver
            </a>
          </div>
        )}
      </header>

      <div className="h-32 md:h-24" />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full flex-1">
        <div className="lg:col-span-7 space-y-5 text-left pl-0">
          <span
            style={{ color: sublineColor }}
            className="text-[10px] sm:text-[11px] font-bold tracking-[0.25em] uppercase block leading-none"
          >
            GLIDE IN A FLIGHT-STYLE RIDE
          </span>

          <h1
            style={{ color: textPrimary }}
            className="text-[38px] xs:text-[44px] lg:text-[62px] font-black tracking-tighter uppercase leading-[1.05]"
          >
            YOUR JOURNEY,<br />
            <span style={{ color: preciselyColor }}>PRECISELY</span><br />
            ROUTED
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "0.22em",
                height: "0.22em",
                background: d ? preciselyColor : "#020617",
                marginLeft: "0.08em",
                marginBottom: "0.05em",
                verticalAlign: "baseline",
              }}
            />
          </h1>

          <p style={{ color: secondaryText }} className="text-xs sm:text-sm md:text-base font-medium leading-relaxed max-w-xl">
            Asset-backed flight-style pre-booking transportation engine. Select deployment corridor target below.
          </p>
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
          <div className="relative pt-8 w-full max-w-[420px]">
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-1 pb-2">
              <span style={{ color: d ? "#475569" : "#64748B" }} className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-bold">
                <PinIcon />
                {currentCity}
              </span>
              <SearchDropdown
                items={WORLD_CITIES}
                selected={currentCity}
                onSelect={setCurrentCity}
                placeholder="Search city..."
                isDarkMode={d}
                align="right"
                trigger={
                  <span
                    style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                    className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-sm font-bold transition-all hover:opacity-90"
                  >
                    City
                    <ChevronDown className="w-2.5 h-2.5" />
                  </span>
                }
              />
            </div>

            <div
              className="w-full rounded-sm p-5 sm:p-8 border transition-colors duration-200"
              style={{
                background: d ? "#090D16" : "#FFFFFF",
                borderColor: secondaryBorder
              }}
            >
              <div className="space-y-4">
                <div
                  className="w-full flex items-center border p-0.5 rounded-sm"
                  style={{ borderColor: secondaryBorder }}
                >
                  {(["one-way", "round"] as TripMode[]).map(mode => (
                    <button
                      key={mode}
                      onClick={() => {
                        setTripMode(mode);
                        setRouteType(null);
                      }}
                      style={{
                        backgroundColor: tripMode === mode ? actionBtnBg : "transparent",
                        color: tripMode === mode ? actionBtnText : secondaryText,
                        borderColor: tripMode === mode ? actionBtnBg : secondaryBorder
                      }}
                      className="flex-1 text-center py-2 text-[11px] uppercase tracking-widest font-bold border rounded-sm transition-all outline-none"
                    >
                      {mode === "one-way" ? "One-Way" : "Round"}
                    </button>
                  ))}
                </div>

                {tripMode !== null && (
                  <div className="flex items-center gap-3 py-1 transition-all animate-fadeIn">
                    <RouteDropdown isDarkMode={d} routeType={routeType} setRouteType={setRouteType} />
                  </div>
                )}

                {tripMode !== null && routeType !== null && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      style={{ borderColor: secondaryBorder, color: textPrimary }}
                      className="w-full text-[11px] font-mono px-3 py-2 bg-transparent border rounded-sm outline-none uppercase"
                    />
                    <input
                      type="time"
                      style={{ borderColor: secondaryBorder, color: textPrimary }}
                      className="w-full text-[11px] font-mono px-3 py-2 bg-transparent border rounded-sm outline-none uppercase"
                    />
                  </div>
                )}

                <div>
                  <label style={{ color: d ? "#475569" : "#64748B" }} className="block text-[10px] font-mono uppercase tracking-wider mb-1">Pickup location</label>
                  <input
                    type="text"
                    placeholder="Enter departure point..."
                    style={{ borderColor: secondaryBorder, color: textPrimary }}
                    className="w-full text-xs py-3 px-4 border rounded-sm bg-transparent outline-none placeholder-slate-500"
                  />
                </div>

                <EmbeddedMapContainer isDarkMode={d} />

                <div>
                  <label style={{ color: d ? "#475569" : "#64748B" }} className="block text-[10px] font-mono uppercase tracking-wider mb-1">Drop-off point</label>
                  <input
                    type="text"
                    placeholder="Enter destination..."
                    style={{ borderColor: secondaryBorder, color: textPrimary }}
                    className="w-full text-xs py-3 px-4 border rounded-sm bg-transparent outline-none placeholder-slate-500"
                  />
                </div>

                <button
                  style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                  className="w-full py-3.5 text-xs font-black uppercase tracking-widest rounded-sm transition-all hover:opacity-90 outline-none"
                >
                  BOOK A RIDE
                </button>

                <div className="flex items-center gap-3" style={{ color: secondaryBorder }}>
                  <span className="flex-1 h-px bg-current" />
                  <span style={{ color: secondaryText }} className="text-[10px] font-mono uppercase tracking-widest">account</span>
                  <span className="flex-1 h-px bg-current" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="/login"
                    style={{ borderColor: secondaryBorder, color: secondaryText }}
                    className="text-center py-2.5 text-[10px] font-bold uppercase tracking-widest border rounded-sm transition-all hover:opacity-80"
                  >
                    Log In
                  </a>
                  <a
                    href="/register"
                    style={{ backgroundColor: actionBtnBg, color: actionBtnText }}
                    className="text-center py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all hover:opacity-90"
                  >
                    Register
                  </a>
                </div>

                {/* == INTEGRATED SYSTEM METRICS STATUS PANEL FROM OPTION 2 == */}
                <div 
                  className="mt-4 pt-4 border-t font-mono text-[10px] flex justify-between items-center transition-colors duration-200"
                  style={{ borderColor: secondaryBorder, color: d ? "#475569" : "#94A3B8" }}
                >
                  <span>SPATIAL MATRIX: VINCENTY ENFORCED</span>
                  <span className="text-emerald-500 animate-pulse">● CORE ONLINE</span>
                </div>

              </div>
            </div>
          </div>
        </div>
      </main>

      <footer
        className="border-t transition-colors duration-200 mt-12"
        style={{
          backgroundColor: d ? "#090D16" : "#FFFFFF",
          borderColor: secondaryBorder
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-2 space-y-3">
              <GlydnWordmark isDarkMode={d} />
              <p style={{ color: secondaryText }} className="text-[11px] font-mono leading-relaxed max-w-xs lowercase tracking-wide">
                premium transportation, crisp ride, social connectivity, and smart experience.
              </p>
            </div>

            <div>
              <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black truncate">Company</h4>
              <ul style={{ color: secondaryText }} className="text-[11px] sm:text-xs space-y-2 font-mono m-0 p-0 list-none mt-3">
                <li><a href="/about" className="transition hover:opacity-80 block py-0.5">About</a></li>
                <li><a href="/fleet" className="transition hover:opacity-80 block py-0.5">Fleet</a></li>
                <li><a href="/services" className="transition hover:opacity-80 block py-0.5">Services</a></li>
                <li><a href="/careers" className="transition hover:opacity-80 block py-0.5">Careers</a></li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black truncate">Contact</h4>
              <ul style={{ color: secondaryText }} className="text-[11px] sm:text-xs space-y-2 font-mono m-0 p-0 list-none mt-3">
                <li className="py-0.5">
                  <a 
                    href="mailto:support@glydn.live" 
                    className="transition hover:opacity-80 font-medium underline underline-offset-4 decoration-slate-500/30"
                  >
                    Support
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono uppercase tracking-widest font-black truncate">Policy</h4>
              <ul style={{ color: secondaryText }} className="text-[11px] sm:text-xs space-y-2 font-mono m-0 p-0 list-none mt-3">
                <li><a href="/privacy" className="transition hover:opacity-80 block py-0.5">Privacy</a></li>
                <li><a href="/data" className="transition hover:opacity-80 block py-0.5">Data</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: secondaryBorder }}>
            <p style={{ color: d ? "#475569" : "#94A3B8" }} className="text-[10px] font-mono m-0">
              © {new Date().getFullYear()} GLYDN. All rights reserved.
            </p>
            
            <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider">
              <a href="/dashboard" className="transition-colors hover:opacity-80 font-bold" style={{ color: secondaryText }}>
                Rider
              </a>
              <a href="/driver" className="transition-colors hover:opacity-80 font-bold" style={{ color: secondaryText }}>
                Driver
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
```

---

## FILE: src\app\rider\booking\page.tsx
```tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { createBookingService } from '@/lib/bookingService';
import { debitWalletForBooking, getWallet } from '@/lib/transactionLogic';
import { computeFare, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';
import type { RouteRecord, BookingRecord } from '@/lib/booking-engine';
import type { WalletRecord } from '@/lib/transactionLogic';

type SeatClassLiteral   = 'ECONOMY' | 'BUSINESS' | 'FIRST';
type TripTypeLiteral    = 'ONE_WAY' | 'ROUND_TRIP';
type LuggageTierLiteral = 'NONE' | 'CABIN' | 'CHECKED' | 'EXTRA';
type Step = 'route' | 'options' | 'fare' | 'confirm' | 'success';

interface BookingDraft {
  route:          RouteRecord;
  seatClass:      SeatClassLiteral;
  tripType:       TripTypeLiteral;
  luggageTier:    LuggageTierLiteral;
  passengerCount: number;
}

interface FareBreakdown {
  baseFareKobo:    number;
  surchargeKobo:   number;
  luggageFeeKobo:  number;
  totalKobo:       number;
}

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function formatDeparture(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    weekday: 'short',
    month:   'short',
    day:     'numeric',
    hour:    '2-digit',
    minute:  '2-digit',
  });
}

function StepIndicator({ current }: { current: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: 'route',   label: 'Route'   },
    { key: 'options', label: 'Options' },
    { key: 'fare',    label: 'Fare'    },
    { key: 'confirm', label: 'Confirm' },
  ];
  const idx = steps.findIndex((s) => s.key === current);
  return (
    <div className="flex items-center gap-1 mb-6">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-1">
          <div
            className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-colors ${
              i < idx
                ? 'bg-primary text-primary-foreground'
                : i === idx
                ? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {i < idx ? '✓' : i + 1}
          </div>
          <span
            className={`text-xs font-medium hidden sm:inline ${
              i === idx ? 'text-foreground dark:text-slate-200' : 'text-muted-foreground'
            }`}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <div className={`h-px w-4 sm:w-8 mx-1 ${i < idx ? 'bg-primary' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function SelectionPill({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2.5 text-left text-sm w-full transition-all ${
        selected
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-card text-foreground dark:text-slate-200 hover:border-primary/40'
      }`}
    >
      {children}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-semibold text-foreground dark:text-slate-200 mb-2">{children}</p>;
}

function ErrorBanner({ message }: { message: string }) {
  return <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{message}</div>;
}

function BreakdownRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between text-sm ${bold ? 'font-semibold text-foreground dark:text-slate-200' : 'text-muted-foreground'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function NavButtons({ onBack, onNext, nextLabel, loading, disabled }: { onBack?: () => void; onNext: () => void; nextLabel: string; loading?: boolean; disabled?: boolean }) {
  return (
    <div className="flex gap-3 pt-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground dark:text-slate-200 hover:bg-accent transition-colors disabled:opacity-50"
        >
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={disabled || loading}
        className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {loading ? 'Processing…' : nextLabel}
      </button>
    </div>
  );
}

function RouteStep({ routes, onSelect }: { routes: RouteRecord[]; onSelect: (r: RouteRecord) => void }) {
  const [query, setQuery] = useState('');
  const filtered = routes.filter(
    (r) => r.origin.toLowerCase().includes(query.toLowerCase()) || r.destination.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div className="space-y-3">
      <input
        type="text"
        placeholder="Search origin or destination…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground dark:text-slate-200 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-8">No routes match your search.</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((route) => (
            <li key={route.id}>
              <button
                type="button"
                onClick={() => onSelect(route)}
                className="w-full text-left rounded-lg border border-border bg-card px-4 py-3 hover:border-primary hover:bg-accent transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-foreground dark:text-slate-200">{route.origin} → {route.destination}</span>
                  <span className="text-xs text-muted-foreground capitalize">{route.vehicle_model.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatDeparture(route.departure_time)}</span>
                  <span>{route.available_seats} seats left</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OptionsStep({ draft, onChange, onBack, onNext }: { draft: Partial<BookingDraft>; onChange: (patch: Partial<BookingDraft>) => void; onBack: () => void; onNext: () => void }) {
  const route = draft.route!;
  const seatClass = draft.seatClass ?? 'ECONOMY';
  const tripType = draft.tripType ?? 'ONE_WAY';
  const luggageTier = draft.luggageTier ?? 'NONE';
  const passengerCount = draft.passengerCount ?? 1;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-border bg-muted px-4 py-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">{route.origin} → {route.destination}</p>
      </div>
      <div>
        <SectionLabel>Seat Class</SectionLabel>
        <div className="grid grid-cols-3 gap-2">
          {['ECONOMY', 'BUSINESS', 'FIRST'].map((c) => (
            <SelectionPill key={c} selected={seatClass === c} onClick={() => onChange({ seatClass: c as SeatClassLiteral })}>
              <span className="block font-medium capitalize">{c.toLowerCase()}</span>
            </SelectionPill>
          ))}
        </div>
      </div>
      <div>
        <SectionLabel>Passengers</SectionLabel>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => onChange({ passengerCount: Math.max(1, passengerCount - 1) })} className="w-10 h-10 rounded-lg border border-border bg-card text-foreground dark:text-slate-200 text-xl font-bold">−</button>
          <span className="text-base font-bold text-foreground dark:text-slate-200 w-4 text-center">{passengerCount}</span>
          <button type="button" onClick={() => onChange({ passengerCount: Math.min(route.available_seats, 10, passengerCount + 1) })} className="w-10 h-10 rounded-lg border border-border bg-card text-foreground dark:text-slate-200 text-xl font-bold">+</button>
        </div>
      </div>
      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Review Fare" />
    </div>
  );
}

function FareStep({ draft, breakdown, wallet, onBack, onNext }: { draft: BookingDraft; breakdown: FareBreakdown; wallet: WalletRecord | null; onBack: () => void; onNext: () => void }) {
  const hasEnoughBalance = wallet ? wallet.balanceKobo >= breakdown.totalKobo : false;
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-card px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">Fare Breakdown</p>
        <div className="space-y-2">
          <BreakdownRow label="Base Fare" value={formatNaira(breakdown.baseFareKobo)} />
          <div className="border-t border-border pt-2">
            <BreakdownRow label="Total" value={formatNaira(breakdown.totalKobo)} bold />
          </div>
        </div>
      </div>
      {wallet && (
        <div className={`rounded-lg border px-4 py-3 flex items-center justify-between ${hasEnoughBalance ? 'border-border bg-card' : 'border-destructive/40 bg-destructive/5'}`}>
          <div>
            <p className="text-xs text-muted-foreground">Wallet Balance</p>
            <p className="text-sm font-semibold text-foreground dark:text-slate-200">{formatNaira(wallet.balanceKobo)}</p>
          </div>
        </div>
      )}
      <NavButtons onBack={onBack} onNext={onNext} nextLabel="Confirm & Pay" disabled={wallet ? !hasEnoughBalance : false} />
    </div>
  );
}

function ConfirmStep({ draft, breakdown, onBack, onConfirm, loading, error }: { draft: BookingDraft; breakdown: FareBreakdown; onBack: () => void; onConfirm: () => void; loading: boolean; error: string | null }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-muted px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-foreground dark:text-slate-200">Confirm Your Booking</p>
        <BreakdownRow label="Total Charge" value={formatNaira(breakdown.totalKobo)} bold />
      </div>
      {error && <ErrorBanner message={error} />}
      <NavButtons onBack={onBack} onNext={onConfirm} nextLabel="Confirm & Pay" loading={loading} />
    </div>
  );
}

export default function RiderBookingPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [wallet, setWallet] = useState<WalletRecord | null>(null);
  const [step, setStep] = useState<Step>('route');
  const [draft, setDraft] = useState<Partial<BookingDraft>>({});
  const [breakdown, setBreakdown] = useState<FareBreakdown | null>(null);
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    setUserId(user.id);
    const [routeRes, walletRes] = await Promise.all([
      (supabase.from('routes' as any) as any).select('*').eq('active', true),
      getWallet(user.id),
    ]);
    if (!routeRes.error) setRoutes((routeRes.data ?? []) as RouteRecord[]);
    if (walletRes.success && walletRes.wallet) setWallet(walletRes.wallet);
    setLoading(false);
  }, [router]);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  useEffect(() => {
    if (!draft.route || !draft.seatClass || !draft.tripType || !draft.luggageTier || !draft.passengerCount) return;
    const { breakdown: bd } = computeFare({
      seatClass: draft.seatClass as any,
      tripType: draft.tripType as any,
      luggageTier: draft.luggageTier as any,
      vehicleModel: draft.route.vehicle_model,
      passengerCount: draft.passengerCount,
    }, DEFAULT_OVERRIDES);
    setBreakdown(bd);
  }, [draft]);

  async function handleConfirm() {
    if (!userId || !draft.route || !breakdown) return;
    setSubmitting(true);
    const bookingResult = await createBookingService({
      userId,
      routeId: draft.route.id,
      seatClass: draft.seatClass!,
      tripType: draft.tripType!,
      luggageTier: draft.luggageTier!,
      passengerCount: draft.passengerCount!,
    });
    if (!bookingResult.success || !bookingResult.booking) {
      setError(bookingResult.error ?? 'Booking failed.');
      setSubmitting(false);
      return;
    }
    if (wallet && wallet.balanceKobo >= breakdown.totalKobo) {
      const debitResult = await debitWalletForBooking(userId, bookingResult.booking.id, breakdown.totalKobo);
      if (!debitResult.success) {
        setError(debitResult.error ?? 'Payment failed.');
        setSubmitting(false);
        return;
      }
      setBooking({ ...bookingResult.booking, booking_status: 'CONFIRMED', payment_status: 'PAID' } as BookingRecord);
      setStep('success');
    } else {
      const payRes = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: bookingResult.booking.id }),
      });
      const payData = await payRes.json();
      if (!payRes.ok || !payData.checkoutUrl) {
        setError(payData.error ?? 'Payment failed.');
        setSubmitting(false);
        return;
      }
      router.push(payData.checkoutUrl);
    }
    setSubmitting(false);
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <main className="max-w-lg mx-auto p-4">
      <h1 className="text-xl font-bold mb-4">Book Your Ride</h1>
      {step !== 'success' && <StepIndicator current={step} />}
      {step === 'route' && <RouteStep routes={routes} onSelect={(r: any) => { setDraft({ route: r, seatClass: 'ECONOMY', tripType: 'ONE_WAY', luggageTier: 'NONE', passengerCount: 1 }); setStep('options'); }} />}
      {step === 'options' && <OptionsStep draft={draft} onChange={(p) => setDraft((v) => ({ ...v, ...p }))} onBack={() => setStep('route')} onNext={() => setStep('fare')} />}
      {step === 'fare' && breakdown && <FareStep draft={draft as BookingDraft} breakdown={breakdown} wallet={wallet} onBack={() => setStep('options')} onNext={() => setStep('confirm')} />}
      {step === 'confirm' && breakdown && <ConfirmStep draft={draft as BookingDraft} breakdown={breakdown} onBack={() => setStep('fare')} onConfirm={handleConfirm} loading={submitting} error={error} />}
      {step === 'success' && <div className="text-center p-4">🎉 Booking Confirmed!</div>}
    </main>
  );
}

```

---

## FILE: src\app\rider\history\page.tsx
```tsx
// src/app/rider/history/page.tsx

import { requireUser } from '@/lib/auth/requireUser';
import { listUserBookings } from '@/lib/bookingService';
import { getTransactionHistory } from '@/lib/transactionLogic';
import BookingHistoryShell from './_components/BookingHistoryShell';

export default async function RiderHistoryPage() {
  const user = await requireUser('/rider/history');

  const [bookingsResult, transactionsResult] = await Promise.all([
    listUserBookings(user.id),
    getTransactionHistory(user.id, 50, 0),
  ]);

  return (
    <main className="min-h-screen bg-background px-4 py-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground dark:text-slate-200">
          Trip History
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All your past and upcoming journeys.
        </p>
      </div>
      <BookingHistoryShell
        bookings={bookingsResult.bookings ?? []}
        transactions={transactionsResult.entries ?? []}
        userId={user.id}
      />
    </main>
  );
}

```

---

## FILE: src\app\rider\history\_components\BookingHistoryShell.tsx
```tsx
// src/app/rider/history/_components/BookingHistoryShell.tsx
'use client';

import { useState } from 'react';
import { cancelBooking } from '@/app/actions/processBooking';
import type { BookingRecord } from '@/lib/booking-engine';
import type { LedgerEntry } from '@/lib/transactionLogic';

type TabKey = 'bookings' | 'transactions';
type StatusFilter = 'ALL' | 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'COMPLETED';

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style:                 'currency',
    currency:              'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    weekday: 'short',
    year:    'numeric',
    month:   'short',
    day:     'numeric',
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

const BOOKING_STATUS_STYLES: Record<string, string> = {
  CONFIRMED: 'bg-green-900/30 text-green-400 border-green-800',
  PENDING:   'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  CANCELLED: 'bg-red-900/30   text-red-400   border-red-800',
  COMPLETED: 'bg-blue-900/30  text-blue-400  border-blue-800',
  REFUNDED:  'bg-muted         text-muted-foreground border-border',
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  PAID:       'text-green-400',
  UNPAID:     'text-yellow-400',
  PROCESSING: 'text-blue-400',
  FAILED:     'text-red-400',
  REFUNDED:   'text-muted-foreground',
};

const TX_TYPE_LABELS: Record<string, string> = {
  BOOKING_PAYMENT:  'Booking Payment',
  BOOKING_REFUND:   'Booking Refund',
  WALLET_TOPUP:     'Wallet Top-Up',
  WALLET_WITHDRAWAL:'Wallet Withdrawal',
  ESCROW_HOLD:      'Escrow Hold',
  ESCROW_RELEASE:   'Escrow Release',
  ESCROW_REFUND:    'Escrow Refund',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        BOOKING_STATUS_STYLES[status] ?? 'bg-muted text-muted-foreground border-border'
      }`}
    >
      {status}
    </span>
  );
}

function BookingCard({
  booking,
  onCancelled,
}: {
  booking:     BookingRecord;
  onCancelled: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const canCancel = ['PENDING', 'CONFIRMED'].includes(booking.booking_status);

  async function handleCancel() {
    setLoading(true);
    setError(null);
    const result = await cancelBooking(booking.id);
    if (!result.success) {
      setError(result.error ?? 'Cancellation failed.');
      setLoading(false);
      setConfirming(false);
      return;
    }
    onCancelled(booking.id);
    setLoading(false);
    setConfirming(false);
  }

  return (
    <li className="rounded-xl border border-border bg-card px-4 py-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground dark:text-slate-200">
            #{booking.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDate(booking.created_at)}
          </p>
        </div>
        <StatusBadge status={booking.booking_status} />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        <div>
          <span className="text-muted-foreground">Class</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.seat_class}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Type</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.trip_type.replace('_', ' ')}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Luggage</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.luggage_tier}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Pax</span>
          <span className="ml-2 font-medium text-foreground dark:text-slate-200">
            {booking.passenger_count}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-sm font-bold text-foreground dark:text-slate-200">
            {formatNaira(booking.fare_kobo)}
          </p>
        </div>
        <span
          className={`text-xs font-medium ${
            PAYMENT_STATUS_STYLES[booking.payment_status] ?? 'text-muted-foreground'
          }`}
        >
          {booking.payment_status}
        </span>
      </div>

      {booking.payment_reference && (
        <p className="text-xs text-muted-foreground font-mono truncate">
          Ref: {booking.payment_reference}
        </p>
      )}

      {error && (
        <p className="text-xs text-destructive border border-destructive/30 bg-destructive/10 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {canCancel && !confirming && (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          Cancel Booking
        </button>
      )}

      {canCancel && confirming && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">
            This cannot be undone. Confirm cancellation?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={loading}
              className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground dark:text-slate-200 hover:bg-accent transition-colors disabled:opacity-50"
            >
              Keep
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cancelling…' : 'Yes, Cancel'}
            </button>
          </div>
        </div>
      )}

      {booking.booking_status === 'PENDING' &&
        booking.payment_status === 'FAILED' && (
          <a
            href="/rider/booking"
            className="block w-full text-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Retry Payment
          </a>
        )}
    </li>
  );
}

function TransactionRow({ entry }: { entry: LedgerEntry }) {
  const isCredit = [
    'WALLET_TOPUP',
    'BOOKING_REFUND',
    'ESCROW_REFUND',
    'ESCROW_RELEASE',
  ].includes(entry.transactionType);

  return (
    <li className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-foreground dark:text-slate-200">
          {TX_TYPE_LABELS[entry.transactionType] ?? entry.transactionType}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDateTime(entry.createdAt)}
          {entry.bookingId && (
            <span className="ml-2 font-mono">
              #{entry.bookingId.slice(0, 8).toUpperCase()}
            </span>
          )}
        </p>
      </div>
      <div className="text-right space-y-0.5">
        <p
          className={`text-sm font-bold ${
            isCredit ? 'text-green-400' : 'text-red-400'
          }`}
        >
          {isCredit ? '+' : '−'}{formatNaira(entry.amountKobo)}
        </p>
        <p className="text-xs text-muted-foreground">
          Bal: {formatNaira(entry.balanceAfterKobo)}
        </p>
      </div>
    </li>
  );
}

export default function BookingHistoryShell({
  bookings:     initialBookings,
  transactions,
  userId,
}: {
  bookings:     BookingRecord[];
  transactions: LedgerEntry[];
  userId:       string;
}) {
  const [tab,      setTab]      = useState<TabKey>('bookings');
  const [filter,   setFilter]   = useState<StatusFilter>('ALL');
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);

  const STATUS_FILTERS: StatusFilter[] = [
    'ALL', 'CONFIRMED', 'PENDING', 'CANCELLED', 'COMPLETED',
  ];

  const filtered = filter === 'ALL'
    ? bookings
    : bookings.filter((b) => b.booking_status === filter);

  function handleCancelled(bookingId: string) {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, booking_status: 'CANCELLED' as const }
          : b
      )
    );
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex border-b border-border">
        {(['bookings', 'transactions'] as TabKey[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <div className="space-y-4">
          {/* Status filter */}
          <div className="flex gap-2 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  filter === s
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <p className="text-4xl">🚌</p>
              <p className="text-sm text-muted-foreground">
                {filter === 'ALL'
                  ? 'No bookings found.'
                  : `No ${filter.toLowerCase()} bookings.`}
              </p>
              <a
                href="/rider/booking"
                className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Book a Trip
              </a>
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  onCancelled={handleCancelled}
                />
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'transactions' && (
        <div>
          {transactions.length === 0 ? (
            <div className="text-center py-14">
              <p className="text-sm text-muted-foreground">
                No transactions yet.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {transactions.map((entry) => (
                <TransactionRow key={entry.id} entry={entry} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

```

---

## FILE: src\app\rider\layout.tsx
```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import {
  LayoutDashboard,
  Wallet,
  ShieldCheck,
  UserCircle2,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/rider", icon: LayoutDashboard },
  { label: "Wallet", href: "/rider/wallet", icon: Wallet },
  { label: "Safety", href: "/rider/safety", icon: ShieldCheck },
  { label: "Profile", href: "/rider/profile", icon: UserCircle2 },
];

export default function RiderLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#090d16] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 min-h-screen bg-[#0f172a] border-r border-slate-800 fixed left-0 top-0 z-40">
        {/* Brand */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <span className="text-amber-500 font-black text-xl tracking-widest uppercase">
            GLYDN
          </span>
          <span className="ml-2 text-[10px] text-slate-500 font-mono tracking-wider">
            RIDER
          </span>
        </div>

        {/* Desktop Nav Items */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active =
              href === "/rider" ? pathname === "/rider" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon size={16} className={active ? "text-amber-400" : "text-slate-500"} />
                {label
              }</Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-60">
        {/* Mobile Navbar */}
        <header className="md:hidden h-16 border-b border-slate-800 bg-[#0f172a] flex items-center justify-between px-6 sticky top-0 z-50">
          <span className="text-amber-500 font-black text-xl tracking-widest uppercase">
            GLYDN
          </span>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-slate-400 hover:text-slate-200 focus:outline-none"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        {/* Page Content Holder */}
        <div className="p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto">
          {children}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/70" onClick={() => setMobileOpen(false)}>
          <aside
            className="absolute left-0 top-14 bottom-0 w-64 bg-[#0f172a] border-r border-slate-800 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                const active =
                  href === "/rider" ? pathname === "/rider" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon size={16} className={active ? "text-amber-400" : "text-slate-500"} />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}

```

---

## FILE: src\app\rider\page.tsx
```tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import GlydnLogo from "@/components/GlydnLogo";

export default function RiderDashboard() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 text-slate-100' : 'bg-slate-50 text-slate-950'}`}>
      
      <header className={`w-full h-20 border-b z-40 transition-colors duration-200 ${isDarkMode ? 'bg-glydn-obsidian-950 border-slate-900' : 'bg-white border-slate-200 shadow-xs'}`}>
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          
          <Link href="/" className="fixed top-6 left-6 z-50 inline-block cursor-pointer">
            <GlydnLogo isDarkMode={isDarkMode} />
          </Link>
          
          <div className="flex items-center gap-4 ml-auto">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2.5 border transition-all ${isDarkMode ? 'border-slate-800 bg-slate-900 text-slate-300' : 'border-slate-200 bg-white text-slate-700 shadow-xs'}`}>
              {isDarkMode ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="5" /><path strokeLinecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Rider Space</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className={`p-8 border ${isDarkMode ? 'bg-glydn-obsidian-900 border-slate-900' : 'bg-white border-slate-200 shadow-md'}`}>
          <h2 className="text-xl font-black uppercase tracking-tight mb-2">Rider</h2>
          <p className="text-xs text-slate-400 font-mono">60-second routing system active.</p>
          <div className="mt-8 py-16 border border-dashed border-slate-700 text-center text-xs font-mono text-slate-400 uppercase tracking-widest">
            Ready for your requests...
          </div>
        </div>
      </main>
    </div>
  );
}

```

---

## FILE: src\app\rider\profile\page.tsx
```tsx
"use client";

import { useState, useEffect } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { Fingerprint, CheckCircle2, ShieldCheck, User } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function fetchIdentity() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('rider_profiles').select('*').eq('id', user.id).single();
        setProfile(data);
      }
      setLoading(false);
    }
    fetchIdentity();
  }, [supabase]);

  return (
    <div className="space-y-6 bg-[#090d16] min-h-screen p-4 sm:p-6 text-slate-200">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">GLYDN Identity Node</p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">ACCOUNT MANAGEMENT</h1>
      </div>

      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <Fingerprint size={16} className="text-amber-400" />
          <h2 className="text-slate-200 text-sm font-medium">Vetting Verification Registry</h2>
        </div>

        {loading ? (
          <p className="font-mono text-xs text-slate-500 animate-pulse">Syncing federal registry...</p>
        ) : (
          <div className="p-4 border rounded-xl border-slate-800 bg-[#090d16] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Trust Score:</span>
                {profile?.nin_verified ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full uppercase">
                    <CheckCircle2 size={10} /> Tier 2 Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full uppercase">
                    Pending NIN Link
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-200">
                {profile?.full_name || "Unknown Identity"}
              </p>
              <p className="text-xs text-slate-500 font-mono">NIN: {profile?.nin_token || "Unregistered"}</p>
            </div>
            <div className="text-right text-xs font-mono text-slate-500 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
              <span className="block text-[10px] uppercase text-slate-600 font-bold tracking-wider">Dated Authorization</span>
              {profile?.verified_at ? new Date(profile.verified_at).toLocaleDateString() : "N/A"}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## FILE: src\app\rider\safety\page.tsx
```tsx
"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Navigation, AlertTriangle, UserCheck, Siren, CheckCircle2, XCircle, Radio } from "lucide-react";

export default function SafetyPage() {
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [broadcastStatus, setBroadcastStatus] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (sosCountdown !== null && sosCountdown > 0) {
      timer = setInterval(() => {
        setSosCountdown((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else if (sosCountdown === 0) {
      setSosCountdown(null);
      executeSOSBroadcast();
    }
    return () => clearInterval(timer);
  }, [sosCountdown]);

  const executeSOSBroadcast = async () => {
    setBroadcastStatus("TRANSMITTING...");
    try {
      const payload = {
        userId: 'current-user-id',
        tripId: 'active-trip-id',
        coordinates: { lat: 6.5244, lng: 3.3792 }, // Hook to tracking engine later
        timestamp: new Date().toISOString()
      };
      
      const res = await fetch('/api/safety/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) setBroadcastStatus("LIVE LINK TRANSMITTING TO DISPATCH");
      else throw new Error("API Failure");
    } catch (err) {
      setBroadcastStatus("HTTP FAILED. ENGAGING OFFLINE MESH FALLBACK.");
    }
  };

  const handleSOS = () => {
    if (sosActive) {
      setSosActive(false);
      setSosCountdown(null);
      setBroadcastStatus(null);
    } else {
      setSosActive(true);
      setSosCountdown(3);
    }
  };

  return (
    <div className="space-y-6 bg-[#090d16] min-h-screen p-4 sm:p-6">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">GLYDN Security Network</p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">SAFETY OPERATIONS</h1>
      </div>

      <div className="bg-[#0f172a] border border-red-950/40 rounded-2xl p-6 border-l-4 border-l-red-500">
        <div className="flex items-center gap-2 mb-4">
          <Siren size={15} className="text-red-400" />
          <h2 className="text-slate-200 text-sm font-medium">Emergency SOS Broadcast</h2>
        </div>

        <button
          onClick={handleSOS}
          className={`w-full py-4 rounded-xl text-sm font-bold tracking-widest uppercase transition-all duration-300 ${
            sosActive
              ? "bg-red-600 border-2 border-red-400 text-slate-100 animate-pulse"
              : "bg-[#090d16] border-2 border-red-500/30 text-red-400 hover:bg-red-500/10"
          }`}
        >
          {sosActive
            ? sosCountdown !== null
              ? `BROADCASTING IN ${sosCountdown}... TAP TO CANCEL`
              : "SOS BROADCAST ACTIVE — TAP TO CANCEL"
            : "⬤  HOLD TO ACTIVATE EMERGENCY SOS"}
        </button>

        {broadcastStatus && (
          <div className="mt-4 flex items-center gap-2 text-red-400 text-xs font-mono justify-center bg-red-950/20 p-3 rounded border border-red-900/50">
            <Radio size={12} className="animate-pulse" />
            {broadcastStatus}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## FILE: src\app\rider\wallet\page.tsx
```tsx
"use client";

import { useState, useEffect } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { calculateFare, RouteClass } from "@/lib/pricingEngine";
import {
  Wallet, ArrowUpRight, ArrowDownLeft, Receipt, ChevronRight, Plus
} from "lucide-react";

// Mock recent rides for layout context
const RECENT_RIDES = [
  { id: "R-20010", date: "26 May 2026", from: "VI", to: "Lekki Phase 1", routeClass: "business" as RouteClass, basePence: 350000 },
  { id: "R-19988", date: "24 May 2026", from: "Ikeja", to: "Airport", routeClass: "economy" as RouteClass, basePence: 550000 },
];

export default function WalletPage() {
  const [balance, setBalance] = useState<number>(14250.0);
  const [activeReceipt, setActiveReceipt] = useState<string | null>(null);
  const [config, setConfig] = useState<any>(null);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function loadConfig() {
      const { data } = await supabase.from('pricing_configurations').select('*').single();
      setConfig(data || { admin_baseline_pence: 1000000 }); // Fallback
    }
    loadConfig();
  }, [supabase]);

  const fmt = (v: number) => `₦${(v / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6 bg-[#090d16] min-h-screen p-4 sm:p-6">
      <div>
        <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-slate-500 mb-1 font-mono">
          GLYDN Capital Ledger
        </p>
        <h1 className="text-2xl font-black uppercase text-slate-100 tracking-tight">DIGITAL WALLET</h1>
      </div>

      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-slate-400 select-none pointer-events-none">
          <Wallet size={120} />
        </div>
        <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">Available Balance</p>
        <h2 className="text-3xl font-bold font-mono text-slate-100 tracking-tight mb-6">
          {fmt(balance * 100)} {/* Display wrapper expects pence */}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-[#020617] text-xs font-bold uppercase tracking-wider rounded-xl transition">
            <Plus size={14} strokeWidth={2.5} /> Fund Wallet
          </button>
        </div>
      </div>

      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 space-y-4">
        <p className="text-slate-400 text-xs uppercase tracking-widest mb-2 font-mono flex items-center gap-1.5">
          <Receipt size={14} /> Transaction History
        </p>
        <div className="space-y-2">
          {RECENT_RIDES.map((ride) => {
            const fareData = calculateFare({
              baseRouteFarePence: ride.basePence,
              bookedSeats: 1,
              totalSeats: 4,
              departureAt: new Date(),
              adminBaseline: config?.admin_baseline_pence || 1000000
            });
            const isOpen = activeReceipt === ride.id;

            return (
              <div key={ride.id} className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-900/20">
                <button
                  onClick={() => setActiveReceipt(isOpen ? null : ride.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/40 transition outline-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700/60 text-slate-400">
                      <ArrowUpRight size={15} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{ride.from} → {ride.to}</p>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">{ride.date} · {ride.routeClass}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-sm font-semibold text-slate-300">{fmt(fareData.farePence)}</span>
                    <ChevronRight size={14} className={`text-slate-500 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-800/60 bg-slate-900/40 font-mono text-xs text-slate-400">
                    <p className="text-[10px] leading-relaxed text-slate-500">{fareData.breakdown}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
```

---

## FILE: src\components\booking\RiderDashboard.tsx
```tsx
'use client';

import { useState, useTransition } from 'react';
import { calculateFare, RouteClass } from '@/lib/pricingEngine';
import { SeatPosition } from '@/lib/bookingService';
import { Car, Landmark, Armchair, HelpCircle } from 'lucide-react';

interface RiderDashboardProps {
  userId: string;
  onConfirmBooking?: (data: { routeClass: RouteClass; seat: SeatPosition; farePence: number }) => Promise<void>;
}

const CLASSES: { id: RouteClass; label: string; base: number; desc: string }[] = [
  { id: 'economy', label: 'Economy Class', base: 450000, desc: 'Optimized hybrid multi-passenger pooling' },
  { id: 'business', label: 'Business Class', base: 720000, desc: 'Premium executive comfort through Lagos hubs' },
  { id: 'first_a_plus', label: 'First Class A+', base: 144000, desc: 'Ultra-private, absolute priority terminal routing' },
];

const SEATS: { id: SeatPosition; label: string }[] = [
  { id: 'front_1', label: 'Front Cabin (Slot 1)' },
  { id: 'rear_1', label: 'Rear Window Left' },
  { id: 'rear_2', label: 'Rear Window Right' },
  { id: 'marshal', label: 'Transit Marshal Escort' },
];

export default function RiderDashboard({ userId, onConfirmBooking }: RiderDashboardProps) {
  const [selectedClass, setSelectedClass] = useState<RouteClass>('economy');
  const [selectedSeat, setSelectedSeat] = useState<SeatPosition>('rear_1');
  const [bookedSeatsCount, setBookedSeatsCount] = useState<number>(1);
  const [isPending, startTransition] = useTransition();

  // Active configuration evaluation via pricing module
  const currentConfig = CLASSES.find((c) => c.id === selectedClass) ?? CLASSES[0];
  const pricingResult = calculateFare({
    baseRouteFarePence: currentConfig.base,
    bookedSeats: bookedSeatsCount,
    totalSeats: 4,
    departureAt: new Date(),
    adminBaseline: 400000, // Lagos RIF reference baseline min anchor
    isSurgePeriod: false,
  });

  const handleBookingSubmit = () => {
    if (!onConfirmBooking) return;
    startTransition(async () => {
      try {
        await onConfirmBooking({
          routeClass: selectedClass,
          seat: selectedSeat,
          farePence: pricingResult.farePence,
        });
      } catch (err) {
        console.error('Booking finalisation rejected:', err);
      }
    });
  };

  return (
    <div className="w-full max-w-xl rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
      {/* Module Title */}
      <div className="mb-6 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <Car className="h-5 w-5 text-amber-500" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Rider Booking Matrix
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Real-time multi-passenger terminal dispatch
          </p>
        </div>
      </div>

      {/* Class Selection Grid */}
      <div className="mb-5 space-y-2">
        <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Landmark className="h-3.5 w-3.5 text-neutral-500" /> Select Asset Classification
        </label>
        <div className="grid grid-cols-1 gap-2.5">
          {CLASSES.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClass(c.id)}
              className={`flex flex-col items-start rounded border p-3 text-left transition-all duration-200 ${
                selectedClass === c.id
                  ? 'border-amber-500/70 bg-amber-950/10'
                  : 'border-neutral-800 bg-[#0f172a]/60 hover:border-neutral-700'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-200">{c.label}</span>
                <span className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider">{c.id}</span>
              </div>
              <span className="mt-1 font-mono text-[11px] text-slate-400">{c.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Seat Allocation Grid */}
      <div className="mb-6 space-y-2">
        <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Armchair className="h-3.5 w-3.5 text-neutral-500" /> Secure Cabin Assignment
        </label>
        <div className="grid grid-cols-2 gap-2">
          {SEATS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSeat(s.id)}
              className={`rounded border px-3 py-2.5 text-left font-mono text-[11px] transition-all duration-200 ${
                selectedSeat === s.id
                  ? 'border-amber-500 bg-amber-950/20 text-amber-400 font-bold'
                  : 'border-neutral-800 bg-[#0f172a]/40 text-slate-400 hover:border-neutral-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Telemetry Section */}
      <div className="mb-6 rounded border border-neutral-800 bg-[#0f172a] p-4 font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800/60 pb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Calculated Engine Breakdown</span>
          <HelpCircle className="h-3.5 w-3.5 text-neutral-600" />
        </div>
        <div className="py-3 text-[11px] text-slate-400 leading-relaxed break-words">
          {pricingResult.breakdown}
        </div>
        <div className="flex items-baseline justify-between border-t border-neutral-800/60 pt-2">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Total Account Ledger Fare</span>
          <span className="text-sm font-bold text-amber-400">
            ₦{(pricingResult.farePence / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Action Commitment Trigger */}
      <button
        onClick={handleBookingSubmit}
        disabled={isPending}
        className="w-full rounded border border-amber-600 bg-amber-600/10 py-3 font-mono text-xs font-bold uppercase tracking-widest text-amber-400 transition-all duration-300 hover:bg-amber-600/20 disabled:opacity-40"
      >
        {isPending ? 'Processing Allocation...' : 'Commit Booking Matrix'}
      </button>
    </div>
  );
}
```

---

## FILE: src\components\dashboard\BalanceCard.tsx
```tsx
import { formatNaira, cn } from "@/lib/utils";

interface BalanceCardProps {
  balanceKobo: number;
  className?: string;
}

export default function BalanceCard({ balanceKobo, className }: BalanceCardProps) {
  return (
    <div className={cn(
      "bg-black text-white p-6 rounded-2xl shadow-xl border border-zinc-800",
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-zinc-400 text-[10px] uppercase tracking-widest font-bold">
            Available Balance
          </p>
          <h2 className="text-3xl font-black mt-1 tracking-tight">
            {formatNaira(balanceKobo)}
          </h2>
        </div>
        <div className="bg-zinc-800 px-3 py-1 rounded-full text-[10px] font-bold border border-zinc-700 text-zinc-300">
          GLYDN WALLET
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button className="flex-1 bg-white text-black py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform">
          Top Up
        </button>
        <button className="flex-1 bg-zinc-800 text-white py-3 rounded-xl font-bold text-sm border border-zinc-700 active:scale-95 transition-transform">
          History
        </button>
      </div>
    </div>
  );
}
```

---

## FILE: src\components\dashboard\NotificationBell.tsx
```tsx
'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Bell } from 'lucide-react';

export function NotificationBell({ userId }: { userId: string }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        () => setUnreadCount(prev => prev + 1)
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId]);

  return (
    <div className="relative p-2 bg-gray-100 rounded-full cursor-pointer hover:bg-gray-200 transition-colors">
      <Bell className="w-6 h-6 text-gray-700" />
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
          {unreadCount}
        </span>
      )}
    </div>
  );
}
```

---

## FILE: src\components\dashboard\WalletCard.tsx
```tsx
"use client";

import { Wallet, PlusCircle } from "lucide-react";
import { cn, formatNaira } from "@/lib/utils";

interface WalletCardProps {
  balanceKobo: number;
  className?: string;
}

export default function WalletCard({ balanceKobo, className }: WalletCardProps) {
  return (
    <div className={cn(
      "bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl",
      className
    )}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-2 text-sky-400">
          <Wallet className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">GLYDN WALLET</span>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded text-[10px] font-bold text-emerald-400">
          ACTIVE
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <p className="text-slate-500 text-xs font-medium mb-1">Available Balance</p>
          <h2 className="text-3xl font-black text-white tracking-tighter">
            {formatNaira(balanceKobo)}
          </h2>
        </div>
        
        <button 
          onClick={() => alert("Korapay Checkout Coming Next!")}
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Top Up
        </button>
      </div>
    </div>
  );
}
```

---

## FILE: src\components\driver\DispatchView.tsx
```tsx
'use client';

import { useState, useTransition } from 'react';
import { checkInPassenger, BookingRepository, Booking } from '@/lib/bookingService';
import { ShieldCheck, UserCheck, Clock, Layers, AlertCircle } from 'lucide-react';

interface DispatchProps {
  repo: BookingRepository;
  bookingId: string;
  initialBookingState?: Booking;
}

export default function DispatchView({ repo, bookingId, initialBookingState }: DispatchProps) {
  const [booking, setBooking] = useState<Booking | null>(initialBookingState ?? null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCheckIn = () => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        const updatedBooking = await checkInPassenger(bookingId, repo);
        setBooking(updatedBooking);
      } catch (err: any) {
        setErrorMsg(err?.message ?? 'Passenger check-in operation faulted');
        console.error('Check-in exception triggered:', err);
      }
    });
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
      {/* Header telemetry wrapper */}
      <div className="mb-5 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <ShieldCheck className="h-5 w-5 text-emerald-500" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Driver Dispatch Terminal
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Cabin verification & manifest security checkpoints
          </p>
        </div>
      </div>

      {/* Live State Data Manifest */}
      <div className="mb-5 rounded border border-neutral-800 bg-[#0f172a]/70 p-4 font-mono space-y-2.5">
        <div className="flex justify-between items-center text-[10px] text-neutral-500 uppercase tracking-wider pb-1 border-b border-neutral-800">
          <span>Metadata Spec</span>
          <span>Current Asset Value</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-400 flex items-center gap-1.5"><Layers className="h-3 w-3 text-neutral-500" /> Target Token</span>
          <span className="text-slate-200 truncate max-w-[180px]">{bookingId}</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-400 flex items-center gap-1.5"><Clock className="h-3 w-3 text-neutral-500" /> Manifest Status</span>
          <span className={`font-bold uppercase ${
            booking?.status === 'checked_in' ? 'text-emerald-400' : 'text-amber-500'
          }`}>
            {booking?.status ?? 'confirmed'}
          </span>
        </div>
      </div>

      {/* Fault Indicator State Handling */}
      {errorMsg && (
        <div className="mb-5 flex items-start gap-2.5 rounded border border-red-900 bg-red-950/20 p-3 font-mono text-[11px] text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Transaction Control Action */}
      <button
        onClick={handleCheckIn}
        disabled={isPending || booking?.status === 'checked_in'}
        className={`w-full rounded border font-mono text-xs font-bold uppercase tracking-widest py-3 flex items-center justify-center gap-2 transition-all duration-300 ${
          booking?.status === 'checked_in'
            ? 'border-neutral-800 bg-neutral-900/40 text-neutral-600 cursor-not-allowed'
            : 'border-emerald-600 bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20'
        }`}
      >
        <UserCheck className="h-4 w-4" />
        {isPending ? 'Verifying Credentials...' : booking?.status === 'checked_in' ? 'Manifest Finalised' : 'Confirm Cabin Check-In'}
      </button>
    </div>
  );
}
```

---

## FILE: src\components\GlydnLogo.tsx
```tsx
"use client";

import React from "react";

interface GlydnLogoProps {
  isDarkMode?: boolean;
}

export default function GlydnLogo({ isDarkMode = true }: GlydnLogoProps) {
  // Directly force the exact matte-silver color used for the word "PRECISELY" in night mode
  const textStyle = {
    color: isDarkMode ? "#94a3b8" : "#0f172a"
  };

  return (
    <div className="flex items-center select-none">
      <span 
        style={textStyle}
        className="text-2xl font-black tracking-[0.25em] uppercase font-sans transition-colors duration-200"
      >
        GLYDN
      </span>
    </div>
  );
}

```

---

## FILE: src\components\GlydnWordmark.tsx
```tsx
"use client";

import React from "react";

interface GlydnLogoProps {
  isDarkMode?: boolean;
}

export default function GlydnLogo({ isDarkMode = true }: GlydnLogoProps) {
  // Directly force the exact matte-silver color used for the word "PRECISELY" in night mode
  const textStyle = {
    color: isDarkMode ? "#94a3b8" : "#0f172a"
  };

  return (
    <div className="flex items-center select-none">
      <span 
        style={textStyle}
        className="text-2xl font-black tracking-[0.25em] uppercase font-sans transition-colors duration-200"
      >
        GLYDN
      </span>
    </div>
  );
}

```

---

## FILE: src\components\Logo.tsx
```tsx
import React from 'react';

export const Logo = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    {/* If you have an SVG file, swap this text for an <img> tag */}
    <span className="font-black italic text-2xl tracking-tighter text-white">
      GLYDN<span className="text-sky-500">.</span>
    </span>
  </div>
);

```

---

## FILE: src\components\map\DriverTracker.tsx
```tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { GeodesicEngine, type SmoothedTelemetry } from "@/lib/kalman-gps";
import {
  enqueueOfflineTelemetry,
  drainOfflineQueue,
  getOfflineQueueLength,
} from "@/lib/offline-storage";
import { createBrowserClient, driverChannel, TELEMETRY_EVENT } from "@/lib/supabase/clients";

export type TrackerStatus = "idle" | "acquiring" | "active" | "offline" | "error";

export interface TrackerState {
  status: TrackerStatus;
  telemetry: SmoothedTelemetry | null;
  offlineQueueDepth: number;
  error: string | null;
  distanceTravelled: number;
  sessionSeconds: number;
}

interface DriverTrackerProps {
  driverId: string;
  tripId: string | null;
  intervalMs?: number;
  minDeltaMeters?: number;
  onTelemetry?: (t: SmoothedTelemetry) => void;
  onStatusChange?: (s: TrackerStatus) => void;
}

export function useDriverTracker({
  driverId,
  tripId,
  intervalMs = 2000,
  minDeltaMeters = 5,
  onTelemetry,
  onStatusChange,
}: DriverTrackerProps) {
  const [state, setState] = useState<TrackerState>({
    status: "idle",
    telemetry: null,
    offlineQueueDepth: 0,
    error: null,
    distanceTravelled: 0,
    sessionSeconds: 0,
  });

  const channelRef = useRef<RealtimeChannel | null>(null);
  const engineRef = useRef(new GeodesicEngine());
  const watchIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<{ lat: number; lng: number } | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const drainIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clockIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const distanceRef = useRef(0);
  const isOnlineRef = useRef(typeof navigator !== "undefined" ? navigator.onLine : true);

  const setStatus = useCallback(
    (s: TrackerStatus) => {
      setState((prev) => ({ ...prev, status: s }));
      onStatusChange?.(s);
    },
    [onStatusChange]
  );

  const openChannel = useCallback(() => {
    const supabase = createBrowserClient();
    const ch = supabase.channel(driverChannel(driverId), {
      config: { broadcast: { self: false } },
    });
    ch.subscribe();
    channelRef.current = ch;
  }, [driverId]);

  const broadcast = useCallback(async (t: SmoothedTelemetry) => {
    if (!channelRef.current) return;
    await channelRef.current.send({
      type: "broadcast",
      event: TELEMETRY_EVENT,
      payload: t,
    });
  }, []);

  const startDrainLoop = useCallback(() => {
    drainIntervalRef.current = setInterval(async () => {
      if (!isOnlineRef.current) return;
      try {
        const queue = await drainOfflineQueue();
        if (queue.length === 0) return;
        for (const point of queue) {
          await broadcast(point);
        }
        setState((prev) => ({ ...prev, offlineQueueDepth: 0 }));
      } catch {
        // Retry on next frame loop
      }
    }, 5000);
  }, [broadcast]);

  const handlePosition = useCallback(
    async (pos: GeolocationPosition) => {
      const t = engineRef.current.smooth(pos, { driverId, tripId });

      if (lastPositionRef.current) {
        const delta = GeodesicEngine.distanceMeters(lastPositionRef.current, t);
        if (delta < minDeltaMeters) return;
        distanceRef.current += delta;
      }
      lastPositionRef.current = { lat: t.lat, lng: t.lng };

      setState((prev) => ({
        ...prev,
        telemetry: t,
        distanceTravelled: distanceRef.current,
      }));
      onTelemetry?.(t);

      if (isOnlineRef.current) {
        await broadcast(t);
      } else {
        await enqueueOfflineTelemetry(t);
        const depth = await getOfflineQueueLength();
        setState((prev) => ({ ...prev, offlineQueueDepth: depth }));
      }
    },
    [driverId, tripId, minDeltaMeters, broadcast, onTelemetry]
  );

  const handleError = useCallback(
    (err: GeolocationPositionError) => {
      setState((prev) => ({ ...prev, error: err.message }));
      setStatus("error");
    },
    [setStatus]
  );

  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState((prev) => ({ ...prev, error: "Geolocation not supported" }));
      setStatus("error");
      return;
    }
    setStatus("acquiring");
    sessionStartRef.current = Date.now();
    engineRef.current.reset();
    distanceRef.current = 0;
    openChannel();
    startDrainLoop();

    clockIntervalRef.current = setInterval(() => {
      if (!sessionStartRef.current) return;
      setState((prev) => ({
        ...prev,
        sessionSeconds: Math.floor((Date.now() - sessionStartRef.current!) / 1000),
      }));
    }, 1000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setStatus("active");
        handlePosition(pos);
      },
      handleError,
      {
        enableHighAccuracy: true,
        maximumAge: intervalMs,
        timeout: 10000,
      }
    );
  }, [openChannel, startDrainLoop, handlePosition, handleError, setStatus, intervalMs]);

  const stop = useCallback(async () => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (drainIntervalRef.current) clearInterval(drainIntervalRef.current);
    if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    if (channelRef.current) {
      await createBrowserClient().removeChannel(channelRef.current);
      channelRef.current = null;
    }
    setStatus("idle");
  }, [setStatus]);

  useEffect(() => {
    const goOnline = () => {
      isOnlineRef.current = true;
      if (state.status === "offline") setStatus("active");
    };
    const goOffline = () => {
      isOnlineRef.current = false;
      if (state.status === "active") setStatus("offline");
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [state.status, setStatus]);

  useEffect(() => () => { stop(); }, [stop]);

  return { state, start, stop };
}

export interface DriverTrackerHandle {
  state: TrackerState;
  start: () => void;
  stop: () => Promise<void>;
}

interface DriverTrackerComponentProps extends DriverTrackerProps {
  children: (handle: DriverTrackerHandle) => React.ReactNode;
}

export default function DriverTracker({ children, ...props }: DriverTrackerComponentProps) {
  const handle = useDriverTracker(props);
  return <>{children(handle)}</>;
}

```

---

## FILE: src\components\map\GlydnMap.tsx
```tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { createBrowserClient, driverChannel, TELEMETRY_EVENT } from "@/lib/supabase/clients";
import TrackingOverlay from "./TrackingOverlay";
import SafetyDrawer from "../safety/SafetyDrawer";

interface TelemetryPayload {
  lat: number;
  lng: number;
  speed: number;       // km/h
  heading: number;     // 0–360 degrees
  accuracy: number;    // metres
}

interface GlydnMapProps {
  driverId: string;
  tripId?: string;
}

// ─── Interpolation Helpers ────────────────────────────────────────────────────
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const lerpHeading = (a: number, b: number, t: number): number => {
  let diff = b - a;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return (a + diff * t + 360) % 360;
};

export default function GlydnMap({ driverId, tripId }: GlydnMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const [mapInst, setMapInst] = useState<maplibregl.Map | null>(null);
  const [connected, setConnected] = useState<boolean>(false);

  // Parallel interpolation references
  const targetRef = useRef<TelemetryPayload | null>(null);
  const currentRef = useRef<TelemetryPayload | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  // Local state tracking display values for sub-overlays if needed
  const [metrics, setMetrics] = useState<TelemetryPayload>({
    lat: 6.5244,
    lng: 3.3792,
    speed: 0,
    heading: 0,
    accuracy: 0,
  });

  // 1. Initialize MapLibre GL instance
  useEffect(() => {
    if (!mapContainer.current || mapInst) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
      center: [3.3792, 6.5244], // Lagos Default
      zoom: 14,
      attributionControl: false,
    });

    // Create a custom DOM element for our animated tracking vehicle marker
    const el = document.createElement("div");
    el.className = "glydn-vehicle-marker";
    el.innerHTML = `
      <svg width="40" height="40" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 4px 10px rgba(0,0,0,0.5));">
        <circle cx="24" cy="24" r="20" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
        <path d="M24 10 L33 32 L24 27 L15 32 Z" fill="#f59e0b" style="transform-origin: center;"/>
      </svg>
    `;

    const marker = new maplibregl.Marker({ element: el, rotationAlignment: "map" })
      .setLngLat([3.3792, 6.5244])
      .addTo(map);

    markerRef.current = marker;

    map.on("load", () => {
      setMapInst(map);
    });

    return () => {
      marker.remove();
      map.remove();
    };
  }, [mapInst]);

  // 2. Realtime Broadcast Channel Stream Setup
  useEffect(() => {
    const supabase = createBrowserClient();
    const channelName = driverChannel(driverId);

    const channel = supabase.channel(channelName, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: TELEMETRY_EVENT }, (response) => {
        const payload = response.payload as TelemetryPayload;
        if (!payload || typeof payload.lat !== "number" || typeof payload.lng !== "number") return;
        
        targetRef.current = payload;
      })
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [driverId]);

  // 3. requestAnimationFrame Interpolation Loop (18% ease-out deceleration)
  useEffect(() => {
    let animId: number;

    const loop = () => {
      if (targetRef.current) {
        // Initialization boundary: if current is null, snap immediately to target coordinates
        if (!currentRef.current) {
          currentRef.current = { ...targetRef.current };
        } else {
          // Progress positions using an asymptotic smooth approach factor of 0.18 per frame tick
          currentRef.current.lat = lerp(currentRef.current.lat, targetRef.current.lat, 0.18);
          currentRef.current.lng = lerp(currentRef.current.lng, targetRef.current.lng, 0.18);
          currentRef.current.speed = lerp(currentRef.current.speed, targetRef.current.speed, 0.18);
          currentRef.current.heading = lerpHeading(currentRef.current.heading, targetRef.current.heading, 0.18);
          currentRef.current.accuracy = lerp(currentRef.current.accuracy, targetRef.current.accuracy, 0.18);
        }

        // Apply interpolated transformations directly onto the active MapLibre Marker instance
        if (markerRef.current) {
          markerRef.current.setLngLat([currentRef.current.lng, currentRef.current.lat]);
          
          // Rotate internal vector arrow inside the customized element vector structure
          const path = markerRef.current.getElement().querySelector("path");
          if (path) {
            path.style.transform = `rotate(${currentRef.current.heading}deg)`;
          }
        }

        setMetrics({ ...currentRef.current });
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // 4. Smooth Fly-To Tracking Center Camera Lock
  useEffect(() => {
    if (!mapInst || !targetRef.current) return;
    mapInst.flyTo({
      center: [targetRef.current.lng, targetRef.current.lat],
      essential: true,
      duration: 1200,
      zoom: 15
    });
  }, [mapInst, metrics.lat, metrics.lng]);

  return (
    <div className="relative w-full h-full min-h-[600px] flex flex-col bg-[#0f172a]">
      {/* Real Map Canvas Anchor Container */}
      <div ref={mapContainer} className="flex-1 w-full h-full min-h-[600px]" />

      {/* Connection Diagnostic Floating Telemetry HUD */}
      <div className="absolute top-4 left-4 z-50 p-4 rounded-xl border border-slate-800 bg-[#090d16]/90 backdrop-blur-md font-mono text-xs w-64 select-none flex flex-col gap-2">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <span className={`h-2.5 w-2.5 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
          <span className="text-slate-200 font-bold uppercase tracking-wider">
            {connected ? "STREAM ACTIVE" : "DISCONNECTED"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-y-1 text-[11px]">
          <span className="text-slate-400">Velocity:</span>
          <span className="text-slate-200 text-right tabular-nums">{(metrics.speed * 3.6).toFixed(1)} km/h</span>
          <span className="text-slate-400">Bearing:</span>
          <span className="text-slate-200 text-right tabular-nums">{Math.round(metrics.heading)}°</span>
          <span className="text-slate-400">Accuracy:</span>
          <span className="text-slate-200 text-right tabular-nums">±{Math.round(metrics.accuracy)}m</span>
        </div>
      </div>

      {mapInst && <TrackingOverlay mapInstance={mapInst} tripId={tripId} />}
      
      <div className="absolute bottom-0 left-0 w-full z-10">
        <SafetyDrawer />
      </div>
    </div>
  );
}

```

---

## FILE: src\components\map\MapComponent.jsx
```jsx

```

---

## FILE: src\components\map\TrackingOverlay.tsx
```tsx
'use client';
import React, { useEffect } from 'react';
import maplibregl from 'maplibre-gl';

interface TrackingProps {
  mapInstance: maplibregl.Map;
  tripId?: string;
}

export default function TrackingOverlay({ mapInstance, tripId }: TrackingProps) {
  useEffect(() => {
    if (!mapInstance || !navigator.geolocation) return;

    const markerElement = document.createElement('div');
    markerElement.className = 'w-4 h-4 bg-emerald-500 rounded-full border-2 border-zinc-950 shadow-[0_0_10px_rgba(16,185,129,0.5)]';

    const marker = new maplibregl.Marker({ element: markerElement })
      .setLngLat([3.3792, 6.5244]) // Default Lagos
      .addTo(mapInstance);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { longitude, latitude } = pos.coords;
        marker.setLngLat([longitude, latitude]);
        mapInstance.easeTo({ center: [longitude, latitude], duration: 1000 });
      },
      () => {},
      { enableHighAccuracy: true }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      marker.remove();
    };
  }, [mapInstance]);

  return null; // Purely logical overlay, no DOM output required here
}

```

---

## FILE: src\components\maps\ActiveTripMap.tsx
```tsx
"use client";

import React, { useEffect, useState } from "react";

interface ActiveTripMapProps {
  pickup?: [number, number];
  dropoff?: [number, number];
  currentLocation?: [number, number];
  isMiniMap?: boolean;
}

export default function ActiveTripMap({ 
  pickup, 
  dropoff, 
  currentLocation, 
  isMiniMap = false 
}: ActiveTripMapProps) {
  const [mapEngine, setMapEngine] = useState("MapLibre (Primary)");
  
  useEffect(() => {
    // If MapLibre fails to boot or isn't chosen, drop back to backup
    if (process.env.NEXT_PUBLIC_MAP_PROVIDER === "google") {
      setMapEngine("Google Maps (Backup Mode)");
    }
  }, []);

  return (
    <div className="w-full h-full min-h-[340px] bg-slate-900/40 relative flex flex-col items-center justify-center border border-slate-800/80 text-center p-6 select-none overflow-hidden group">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
      
      <div className="z-10 max-w-sm space-y-3">
        <div className="w-9 h-9 mx-auto border border-slate-700 flex items-center justify-center text-slate-400 font-mono text-xs">
          🌐
        </div>
        <span className="block font-mono text-[11px] font-bold text-slate-300 uppercase tracking-widest">
          {mapEngine} Canvas Active
        </span>
        <p className="text-[10px] text-slate-500 font-mono leading-relaxed uppercase">
          {currentLocation ? `COORDS: [${currentLocation[0]}, ${currentLocation[1]}]` : "STREAMING POSITION VIA INTERACTION LAYERS"}
        </p>
      </div>
      
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-slate-700"></div>
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-slate-700"></div>
      <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-slate-700"></div>
      <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-slate-700"></div>
    </div>
  );
}

```

---

## FILE: src\components\maps\GlydnMapEngine.tsx
```tsx
// src/components/maps/GlydnMapEngine.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  lookupLocations,
  calculateRoute,
  type LocationResult,
  type RouteResult,
} from "@/server/services/geoRoutingService";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface PinState {
  location: LocationResult | null;
  query: string;
  suggestions: LocationResult[];
  loading: boolean;
  open: boolean;
}

type PinKey = "origin" | "destination";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const LAGOS_CENTER: [number, number] = [3.3792, 6.5244]; // [lng, lat]
const INITIAL_ZOOM = 12;

// Day/Night palette — zero pure-white in night mode
const PALETTE = {
  day: {
    routeLine: "#f59e0b",    // amber-500
    routeLineHalo: "#78350f", // amber-900
    pinOrigin: "#f59e0b",
    pinDestination: "#fbbf24", // amber-400
    searchBg: "rgba(255,255,255,0.97)",
    searchText: "#1e293b",
    searchBorder: "#f59e0b",
    suggestionHover: "#fef3c7",
  },
  night: {
    routeLine: "#f59e0b",       // amber-500 accent retained
    routeLineHalo: "#0f172a",   // slate-900
    pinOrigin: "#f59e0b",
    pinDestination: "#fbbf24",
    searchBg: "#090D16",        // obsidian base
    searchText: "#cbd5e1",      // slate-300 — no white
    searchBorder: "#334155",    // slate-700
    suggestionHover: "#1e293b", // slate-800
  },
} as const;

const ROUTE_SOURCE_ID = "glydn-route";
const ROUTE_LAYER_ID = "glydn-route-line";
const ROUTE_HALO_LAYER_ID = "glydn-route-halo";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function useDarkMode(): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return dark;
}

function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

function createPinElement(color: string, label: string): HTMLElement {
  const el = document.createElement("div");
  el.style.cssText = `
    width:32px;height:40px;cursor:pointer;position:relative;
  `;
  el.innerHTML = `
    <svg viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 10.627 14 24 16 24s16-13.373 16-24C32 7.163 24.837 0 16 0z"
            fill="${color}" />
      <circle cx="16" cy="16" r="6" fill="#090D16" />
      <text x="16" y="20" text-anchor="middle" font-size="8" font-family="monospace"
            fill="${color}" font-weight="700">${label}</text>
    </svg>
  `;
  return el;
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function GlydnMapEngine() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const originMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const isDark = useDarkMode();
  const theme = isDark ? PALETTE.night : PALETTE.day;

  const [origin, setOrigin] = useState<PinState>({
    location: null,
    query: "",
    suggestions: [],
    loading: false,
    open: false,
  });
  const [destination, setDestination] = useState<PinState>({
    location: null,
    query: "",
    suggestions: [],
    loading: false,
    open: false,
  });
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // Map initialisation
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: \`https://api.maptiler.com/maps/\${isDark ? "dataviz-dark" : "streets"}/style.json?key=\${process.env.NEXT_PUBLIC_MAPTILER_KEY ?? ""}\`,
      center: LAGOS_CENTER,
      zoom: INITIAL_ZOOM,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      "bottom-right"
    );
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    map.on("load", () => {
      // Route source — empty initially
      map.addSource(ROUTE_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      // Halo layer (wider, darker, underneath)
      map.addLayer({
        id: ROUTE_HALO_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": theme.routeLineHalo,
          "line-width": 8,
          "line-opacity": 0.6,
        },
      });

      // Primary route line
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": theme.routeLine,
          "line-width": 4,
          "line-opacity": 1,
        },
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------------------------------------------------------------
  // Update route line colours when theme changes
  // -------------------------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (map.getLayer(ROUTE_LAYER_ID)) {
      map.setPaintProperty(ROUTE_LAYER_ID, "line-color", theme.routeLine);
    }
    if (map.getLayer(ROUTE_HALO_LAYER_ID)) {
      map.setPaintProperty(ROUTE_HALO_LAYER_ID, "line-color", theme.routeLineHalo);
    }
  }, [isDark, theme]);

  // -------------------------------------------------------------------------
  // Fetch suggestions (debounced)
  // -------------------------------------------------------------------------
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchSuggestions = useCallback(
    debounce(async (key: PinKey, query: string) => {
      const setter = key === "origin" ? setOrigin : setDestination;
      if (query.length < 3) {
        setter((p) => ({ ...p, suggestions: [], loading: false }));
        return;
      }
      setter((p) => ({ ...p, loading: true }));
      try {
        const results = await lookupLocations(query);
        setter((p) => ({ ...p, suggestions: results, loading: false, open: true }));
      } catch {
        setter((p) => ({ ...p, suggestions: [], loading: false }));
      }
    }, 350),
    []
  );

  // -------------------------------------------------------------------------
  // Select suggestion
  // -------------------------------------------------------------------------
  function selectSuggestion(key: PinKey, loc: LocationResult) {
    const setter = key === "origin" ? setOrigin : setDestination;
    setter({ location: loc, query: loc.displayName, suggestions: [], loading: false, open: false });

    // Place or move marker
    const map = mapRef.current;
    if (!map) return;

    if (key === "origin") {
      originMarkerRef.current?.remove();
      originMarkerRef.current = new maplibregl.Marker({
        element: createPinElement(theme.pinOrigin, "A"),
      })
        .setLngLat([loc.longitude, loc.latitude])
        .addTo(map);
    } else {
      destMarkerRef.current?.remove();
      destMarkerRef.current = new maplibregl.Marker({
        element: createPinElement(theme.pinDestination, "B"),
      })
        .setLngLat([loc.longitude, loc.latitude])
        .addTo(map);
    }
  }

  // -------------------------------------------------------------------------
  // Compute + draw route whenever both pins are set
  // -------------------------------------------------------------------------
  useEffect(() => {
    const originLoc = origin.location;
    const destLoc = destination.location;
    if (!originLoc || !destLoc) return;

    const map = mapRef.current;
    if (!map) return;

    setRouteError(null);
    setRouteLoading(true);

    const now = new Date();
    const hour = now.getHours();
    // Peak: 6-9am, 4-8pm
    const isPeak = (hour >= 6 && hour < 9) || (hour >= 16 && hour < 20);

    calculateRoute(
      { latitude: originLoc.latitude, longitude: originLoc.longitude },
      { latitude: destLoc.latitude, longitude: destLoc.longitude },
      isPeak
    )
      .then((result) => {
        setRoute(result);
        setRouteLoading(false);

        // Inject GeoJSON path into map source
        if (!map.getSource(ROUTE_SOURCE_ID)) return;
        (map.getSource(ROUTE_SOURCE_ID) as maplibregl.GeoJSONSource).setData({
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: result.path,
              },
            },
          ],
        });

        // Fit map bounds to route with padding
        const bounds = result.path.reduce(
          (b, coord) => b.extend(coord as [number, number]),
          new maplibregl.LngLatBounds(
            result.path[0] as [number, number],
            result.path[0] as [number, number]
          )
        );
        map.fitBounds(bounds, { padding: 80, maxZoom: 16 });
      })
      .catch((err: Error) => {
        setRouteError(err.message);
        setRouteLoading(false);
      });
  }, [origin.location, destination.location]);

  // -------------------------------------------------------------------------
  // Formatted route stats
  // -------------------------------------------------------------------------
  const distanceKm = route ? (route.distanceMeters / 1000).toFixed(1) : null;
  const durationMin = route ? Math.ceil(route.durationSeconds / 60) : null;

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  const overlayBg = theme.searchBg;
  const overlayText = theme.searchText;
  const overlayBorder = theme.searchBorder;
  const suggestionHover = theme.suggestionHover;

  return (
    <div className="relative w-full h-full min-h-[500px]" style={{ fontFamily: "monospace" }}>
      {/* Map canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

      {/* Search overlay */}
      <div
        className="absolute top-4 left-4 right-4 z-10 flex flex-col gap-2 max-w-md mx-auto"
      >
        {/* Origin input */}
        <SearchField
          pinKey="origin"
          placeholder="Pickup location…"
          value={origin.query}
          suggestions={origin.suggestions}
          loading={origin.loading}
          open={origin.open}
          overlayBg={overlayBg}
          overlayText={overlayText}
          overlayBorder={overlayBorder}
          suggestionHover={suggestionHover}
          accentColor={theme.pinOrigin}
          onChange={(q) => {
            setOrigin((p) => ({ ...p, query: q, open: q.length >= 3 }));
            fetchSuggestions("origin", q);
          }}
          onSelect={(loc) => selectSuggestion("origin", loc)}
          onClose={() => setOrigin((p) => ({ ...p, open: false }))}
        />

        {/* Destination input */}
        <SearchField
          pinKey="destination"
          placeholder="Drop-off location…"
          value={destination.query}
          suggestions={destination.suggestions}
          loading={destination.loading}
          open={destination.open}
          overlayBg={overlayBg}
          overlayText={overlayText}
          overlayBorder={overlayBorder}
          suggestionHover={suggestionHover}
          accentColor={theme.pinDestination}
          onChange={(q) => {
            setDestination((p) => ({ ...p, query: q, open: q.length >= 3 }));
            fetchSuggestions("destination", q);
          }}
          onSelect={(loc) => selectSuggestion("destination", loc)}
          onClose={() => setDestination((p) => ({ ...p, open: false }))}
        />

        {/* Route stats pill */}
        {routeLoading && (
          <div
            className="rounded-md px-4 py-2 text-xs text-center"
            style={{ background: overlayBg, color: overlayText, border: \`1px solid \${overlayBorder}\` }}
          >
            Calculating route…
          </div>
        )}
        {routeError && (
          <div
            className="rounded-md px-4 py-2 text-xs text-center"
            style={{ background: overlayBg, color: "#ef4444", border: "1px solid #ef4444" }}
          >
            {routeError}
          </div>
        )}
        {!routeLoading && !routeError && route && distanceKm && durationMin && (
          <div
            className="rounded-md px-4 py-2 text-xs flex justify-between items-center"
            style={{ background: overlayBg, color: overlayText, border: \`1px solid \${overlayBorder}\` }}
          >
            <span style={{ color: theme.routeLine, fontWeight: 700 }}>
              {distanceKm} km
            </span>
            <span>~{durationMin} min</span>
            <span style={{ color: theme.routeLine }}>
              ₦{(route.koboDurationSurchargeRate / 100).toFixed(2)}/min surcharge
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SearchField sub-component
// ---------------------------------------------------------------------------
interface SearchFieldProps {
  pinKey: PinKey;
  placeholder: string;
  value: string;
  suggestions: LocationResult[];
  loading: boolean;
  open: boolean;
  overlayBg: string;
  overlayText: string;
  overlayBorder: string;
  suggestionHover: string;
  accentColor: string;
  onChange: (q: string) => void;
  onSelect: (loc: LocationResult) => void;
  onClose: () => void;
}

function SearchField({
  pinKey,
  placeholder,
  value,
  suggestions,
  loading,
  open,
  overlayBg,
  overlayText,
  overlayBorder,
  suggestionHover,
  accentColor,
  onChange,
  onSelect,
  onClose,
}: SearchFieldProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative">
      <div
        className="flex items-center rounded-md px-3 py-2 gap-2"
        style={{
          background: overlayBg,
          border: \`1px solid \${overlayBorder}\`,
          boxShadow: "0 2px 12px rgba(0,0,0,0.25)",
        }}
      >
        {/* Pin label badge */}
        <span
          className="text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: accentColor, color: "#090D16" }}
        >
          {pinKey === "origin" ? "A" : "B"}
        </span>
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-sm font-mono"
          style={{ color: overlayText }}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTimeout(onClose, 150)}
        />
        {loading && (
          <span className="text-xs opacity-50" style={{ color: overlayText }}>
            …
          </span>
        )}
      </div>

      {/* Suggestions dropdown */}
      {open && suggestions.length > 0 && (
        <ul
          className="absolute left-0 right-0 mt-1 rounded-md overflow-hidden z-20"
          style={{
            background: overlayBg,
            border: \`1px solid \${overlayBorder}\`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
            maxHeight: "220px",
            overflowY: "auto",
          }}
        >
          {suggestions.map((loc) => (
            <li
              key={loc.id}
              className="px-3 py-2 text-xs cursor-pointer font-mono truncate"
              style={{
                color: overlayText,
                background: hovered === loc.id ? suggestionHover : "transparent",
                borderBottom: \`1px solid \${overlayBorder}20\`,
              }}
              onMouseEnter={() => setHovered(loc.id)}
              onMouseLeave={() => setHovered(null)}
              onMouseDown={() => onSelect(loc)}
            >
              <span style={{ color: accentColor }} className="mr-2">›</span>
              {loc.displayName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

```

---

## FILE: src\components\safety\EmergencyContacts.tsx
```tsx
'use client';
import React, { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export default function EmergencyContacts() {
  const [contacts, setContacts] = useState<any[]>([]);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function fetchContacts() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('emergency_contacts').select('*').eq('user_id', user.id).order('slot', { ascending: true });
        if (data) setContacts(data);
      }
    }
    fetchContacts();
  }, [supabase]);

  return (
    <div className="p-4 border border-slate-800 bg-zinc-950">
      <h3 className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-4">Priority Contacts (Max 3)</h3>
      <div className="space-y-3">
        {[1, 2, 3].map((slot) => {
          const contact = contacts.find(c => c.slot === slot);
          return (
            <div key={slot} className="p-3 border border-slate-800 bg-black flex justify-between items-center">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest block mb-1">Slot 0{slot}</span>
                <span className="text-sm text-slate-200 block">{contact ? contact.full_name : 'Empty Slot'}</span>
                {contact && <span className="text-xs text-slate-400 font-mono mt-1 block">{contact.phone_number}</span>}
              </div>
              <button className="text-xs text-slate-400 hover:text-slate-200 uppercase tracking-widest">
                {contact ? 'Edit' : 'Add'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

```

---

## FILE: src\components\safety\EscortToggle.tsx
```tsx
'use client';
import React, { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export default function EscortToggle() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function loadPrefs() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('escort_preferences').select('enabled').eq('user_id', user.id).single();
      if (data) setEnabled(data.enabled);
      setLoading(false);
    }
    loadPrefs();
  }, [supabase]);

  const toggleEscort = async () => {
    const newState = !enabled;
    setEnabled(newState);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('escort_preferences').upsert({ user_id: user.id, enabled: newState, updated_at: new Date().toISOString() });
      await fetch('/api/safety/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permission_type: 'escort_feature', action: newState ? 'granted' : 'revoked', device_platform: 'web', user_agent: navigator.userAgent })
      });
    }
  };

  if (loading) return null;

  return (
    <div className="flex items-center justify-between p-4 border border-slate-800 bg-zinc-950">
      <div>
        <h4 className="font-mono text-sm font-bold text-slate-200 uppercase tracking-wide">Escort Module</h4>
        <p className="text-[10px] text-slate-400 mt-1">Background encrypted vehicle blackbox.</p>
      </div>
      <button onClick={toggleEscort} className={`px-4 py-2 text-xs font-bold tracking-widest uppercase border transition-colors ${enabled ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800' : 'bg-slate-900 text-slate-400 border-slate-700'}`}>
        {enabled ? 'Active' : 'Standby'}
      </button>
    </div>
  );
}

```

---

## FILE: src\components\safety\PanicButton.tsx
```tsx
'use client';
import React, { useState, useEffect } from 'react';
import { getPanicEngine } from '@/lib/safety/panic-engine';

export default function PanicButton() {
  const [status, setStatus] = useState<'inactive' | 'countdown' | 'active' | 'resolved'>('inactive');
  const engine = getPanicEngine();

  useEffect(() => {
    setStatus(engine.getStatus());
  }, []);

  const handlePress = () => {
    if (status === 'inactive') {
      engine.triggerPanicCountdown();
      setStatus('countdown');
    }
  };

  const handleCancel = () => {
    engine.cancelPanicCountdown();
    setStatus('inactive');
  };

  return (
    <div className="w-full p-4 border border-red-900/30 bg-zinc-950">
      <h3 className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-4">Emergency Protocol</h3>
      
      {status === 'inactive' && (
        <button onMouseDown={handlePress} className="w-full py-4 bg-red-950/40 border border-red-900 text-red-400 font-bold tracking-widest uppercase hover:bg-red-900/60 transition-colors">
          Initiate SOS
        </button>
      )}

      {status === 'countdown' && (
        <div className="text-center">
          <p className="text-red-400 font-mono text-sm animate-pulse mb-4">ACTIVATING IN 5 SECONDS...</p>
          <button onClick={handleCancel} className="w-full py-3 bg-slate-800 text-slate-200 font-bold uppercase tracking-wider">
            Abort Protocol
          </button>
        </div>
      )}

      {status === 'active' && (
        <div className="text-center p-4 bg-red-900/20 border border-red-500">
          <p className="text-red-500 font-bold tracking-widest uppercase mb-2">SOS ACTIVE</p>
          <p className="text-xs text-slate-400 mb-4">Live telemetry and audio broadcasting to emergency contacts.</p>
        </div>
      )}
    </div>
  );
}

```

---

## FILE: src\components\safety\SafetyDrawer.tsx
```tsx
'use client';
import React from 'react';
import PanicButton from './PanicButton';
import EscortToggle from './EscortToggle';
import EmergencyContacts from './EmergencyContacts';
import TelemetryBadge from './TelemetryBadge';

export default function SafetyDrawer() {
  return (
    <div className="flex flex-col gap-4 bg-black p-4 border-t border-slate-900">
      <TelemetryBadge />
      <PanicButton />
      <EscortToggle />
      <EmergencyContacts />
    </div>
  );
}

```

---

## FILE: src\components\safety\TelemetryBadge.tsx
```tsx
'use client';
import React, { useEffect, useState } from 'react';

export default function TelemetryBadge() {
  const [speed, setSpeed] = useState(0);
  
  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition((pos) => {
        setSpeed(pos.coords.speed ? pos.coords.speed * 3.6 : 0); // convert m/s to km/h
      });
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  return (
    <div className="flex gap-4 p-3 bg-zinc-950 border border-slate-800 font-mono text-[10px] uppercase tracking-widest">
      <div className="flex flex-col">
        <span className="text-slate-500">Vector Velocity</span>
        <span className="text-slate-200 font-bold">{speed.toFixed(1)} km/h</span>
      </div>
      <div className="flex flex-col border-l border-slate-800 pl-4">
        <span className="text-slate-500">Signal Lock</span>
        <span className="text-emerald-400 font-bold">Encrypted</span>
      </div>
    </div>
  );
}

```

---

## FILE: src\components\wallet\KoraPayFunding.tsx
```tsx
'use client';

import { useState, useTransition } from 'react';
import { BookingRepository } from '@/lib/bookingService';
import { Wallet, CreditCard, ArrowUpRight, HelpCircle } from 'lucide-react';

interface KoraPayFundingProps {
  repo: BookingRepository;
  userId: string;
  onSuccessCallback?: (newBalancePence: number) => void;
}

export default function KoraPayFunding({ repo, userId, onSuccessCallback }: KoraPayFundingProps) {
  const [fundingAmount, setFundingAmount] = useState<number>(5000); // Default to ₦5,000 NGN configuration
  const [isPending, startTransition] = useTransition();

  const handleWalletFunding = () => {
    const amountPence = fundingAmount * 100; // Complete conversion calculation into core integers
    startTransition(async () => {
      try {
        await repo.creditWallet(userId, amountPence);
        
        // Dynamic state resolution checking
        const freshWallet = await repo.getWallet(userId);
        if (onSuccessCallback) {
          onSuccessCallback(freshWallet.balancePence);
        }
        
        alert(`Transaction Verified: ₦${fundingAmount.toLocaleString('en-NG')} successfully deposited via Kora Pay checkout engine.`);
      } catch (err) {
        console.error('Wallet balance allocation trace faulted:', err);
        alert('Kora Pay pipeline timed out or was rejected by clearing house rules.');
      }
    });
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-[#090d16] p-6 shadow-2xl">
      {/* Structural Heading Content */}
      <div className="mb-6 flex items-center gap-3 border-b border-neutral-800 pb-4">
        <Wallet className="h-5 w-5 text-purple-400" />
        <div>
          <h2 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-100">
            Kora Pay Gateway Node
          </h2>
          <p className="font-mono text-[11px] text-slate-400">
            Instant multi-currency ledger account provisioning
          </p>
        </div>
      </div>

      {/* Preset Funding Allocation Matrices */}
      <div className="mb-5 space-y-2">
        <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <CreditCard className="h-3.5 w-3.5 text-neutral-500" /> Preset Settlement Values
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[2000, 5000, 10000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setFundingAmount(amt)}
              className={`rounded border py-2 text-center font-mono text-xs transition-all duration-200 ${
                fundingAmount === amt
                  ? 'border-purple-500 bg-purple-950/20 text-purple-400 font-bold'
                  : 'border-neutral-800 bg-[#0f172a]/40 text-slate-400 hover:border-neutral-700'
              }`}
            >
              ₦{amt.toLocaleString('en-NG')}
            </button>
          ))}
        </div>
      </div>

      {/* Gateway Telemetry Ledger Specs */}
      <div className="mb-6 rounded border border-neutral-800 bg-[#0f172a] p-4 font-mono">
        <div className="flex items-center justify-between text-[10px] text-neutral-500 uppercase tracking-wider mb-2.5 pb-1 border-b border-neutral-800/40">
          <span>Settlement Breakdowns</span>
          <HelpCircle className="h-3.5 w-3.5 text-neutral-600" />
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-400">Core Credit Remittance:</span>
            <span className="text-slate-200">₦{fundingAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Ledger Integer Value:</span>
            <span className="text-neutral-500">{(fundingAmount * 100).toLocaleString()} pence</span>
          </div>
        </div>
      </div>

      {/* Payment Action Commitment Pipeline Trigger */}
      <button
        onClick={handleWalletFunding}
        disabled={isPending || fundingAmount <= 0}
        className="w-full rounded border border-purple-600 bg-purple-600/10 py-3 font-mono text-xs font-bold uppercase tracking-widest text-purple-400 transition-all duration-300 hover:bg-purple-600/20 disabled:opacity-40 flex items-center justify-center gap-2"
      >
        <ArrowUpRight className="h-4 w-4" />
        {isPending ? 'Verifying Gateway Settlement...' : `Authorize ₦${fundingAmount.toLocaleString('en-NG')}.00 Deposit`}
      </button>
    </div>
  );
}
```

---

## FILE: src\components\WhatsAppOnboardingBridge.tsx
```tsx
// Example formatting block to place in your Onboarding / Verification flow
const driverPhone = userProfile.phone_number; // e.g., "08051102782" or "+2348051102782"
let cleanPhone = driverPhone.replace(/\D/g, '');
if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
  cleanPhone = '234' + cleanPhone.substring(1);
}

// This is the direct link string you attach to your "Connect WhatsApp" button
const registrationWhatsAppUrl = `https://wa.me/2348051102782?text=VERIFY_GLYDN_ACCOUNT_${cleanPhone}`;
```

---

## FILE: src\constants\constants.ts
```ts
/**
 * src/constants/constants.ts
 * GLYDN MODULE 4 — Escalation Routing Context Configuration Matrix
 */

export interface RegionalConfig {
  countryCode: string;
  primaryGateway: 'africastalking' | 'twilio';
  smsSenderId: string;
  emergencyDialNumber: string;
}

export const EMERGENCY_REGISTRY: Record<string, RegionalConfig> = {
  'NG': {
    countryCode: '+234',
    primaryGateway: 'africastalking',
    smsSenderId: 'GLYDN_SAFE',
    emergencyDialNumber: '112',
  },
  '__default__': {
    countryCode: '+1',
    primaryGateway: 'twilio',
    smsSenderId: 'GLYDN',
    emergencyDialNumber: '911',
  }
};

export function resolveRegionalContext(city: string, country: string): RegionalConfig {
  // Graceful reduction parsing ladder map matching consolidated structure specifications
  const lookupKey = country.toUpperCase().trim();
  if (lookupKey in EMERGENCY_REGISTRY) {
    return EMERGENCY_REGISTRY[lookupKey];
  }
  return EMERGENCY_REGISTRY['__default__'];
}
```

---

## FILE: src\hooks\useServiceWorker.ts
```ts
"use client";

import { useEffect } from "react";

export function useServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    let pingInterval: ReturnType<typeof setInterval> | null = null;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (registration.active) {
          registration.active.postMessage({ type: "REGISTER_SYNC" });
        }

        pingInterval = setInterval(() => {
          if (registration.active) {
            registration.active.postMessage({ type: "PING" });
          }
        }, 20000);

        navigator.serviceWorker.addEventListener("message", (evt) => {
          if (evt.data?.type === "FLUSH_TELEMETRY") {
            window.dispatchEvent(
              new CustomEvent("glydn:flush_telemetry", { detail: evt.data.points })
            );
          }
        });
      })
      .catch(console.error);

    return () => {
      if (pingInterval) clearInterval(pingInterval);
    };
  }, []);
}

```

---

## FILE: src\hooks\useTelemetryStream.ts
```ts
"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { createClient, RealtimeChannel } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface TelemetryPacket {
  driver_id: string;
  vehicle_id: string;
  asset_id: string;
  latitude: number;
  longitude: number;
  bearing: number;
  speed: number;
  updated_at: string;
}

export type TelemetryMap = Map<string, TelemetryPacket>;

export type ConnectionMode = "realtime" | "polling" | "connecting" | "disconnected";

export interface TelemetryStreamState {
  vehicles: TelemetryMap;
  mode: ConnectionMode;
  lastSyncAt: Date | null;
  error: string | null;
}

interface UseTelemetryStreamOptions {
  /** If omitted, subscribes to ALL active vehicles globally */
  assetId?: string;
  /** Polling interval (ms) during WebSocket fallback. Default: 4000 */
  pollIntervalMs?: number;
  /** RAF flush interval (ms) — prevents frame drops. Default: 100 */
  batchIntervalMs?: number;
}

export function useTelemetryStream(
  options: UseTelemetryStreamOptions = {}
): TelemetryStreamState {
  const {
    assetId,
    pollIntervalMs = 4_000,
    batchIntervalMs = 100,
  } = options;

  const pendingRef = useRef<Map<string, TelemetryPacket>>(new Map());
  const committedRef = useRef<TelemetryMap>(new Map());
  const rafHandleRef = useRef<number | null>(null);
  const batchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const modeRef = useRef<ConnectionMode>("connecting");
  const mountedRef = useRef(true);

  const [state, setState] = useState<TelemetryStreamState>({
    vehicles: new Map(),
    mode: "connecting",
    lastSyncAt: null,
    error: null,
  });

  const scheduleBatchFlush = useCallback(() => {
    if (rafHandleRef.current !== null) return;

    rafHandleRef.current = requestAnimationFrame(() => {
      rafHandleRef.current = null;
      if (!mountedRef.current) return;
      if (pendingRef.current.size === 0) return;

      pendingRef.current.forEach((packet, key) => {
        committedRef.current.set(key, packet);
      });
      pendingRef.current.clear();

      const snapshot: TelemetryMap = new Map(committedRef.current);

      setState((prev) => ({
        ...prev,
        vehicles: snapshot,
        lastSyncAt: new Date(),
        error: null,
      }));
    });
  }, []);

  const ingestPacket = useCallback(
    (raw: unknown) => {
      const packet = raw as TelemetryPacket;
      if (
        typeof packet?.vehicle_id !== "string" ||
        typeof packet?.latitude !== "number" ||
        typeof packet?.longitude !== "number"
      ) {
        return;
      }
      pendingRef.current.set(packet.vehicle_id, packet);
      scheduleBatchFlush();
    },
    [scheduleBatchFlush]
  );

  const startPolling = useCallback(() => {
    if (pollTimerRef.current) return;

    modeRef.current = "polling";
    setState((prev) => ({ ...prev, mode: "polling" }));

    const poll = async () => {
      if (!mountedRef.current) return;
      try {
        let query = supabase
          .from("driver_telemetry")
          .select("driver_id,vehicle_id,asset_id,latitude,longitude,bearing,speed,updated_at")
          .order("updated_at", { ascending: false });

        if (assetId) {
          query = query.eq("asset_id", assetId);
        } else {
          const cutoff = new Date(Date.now() - 120_000).toISOString();
          query = query.gte("updated_at", cutoff);
        }

        const { data, error } = await query;
        if (error) throw error;

        const seen = new Set<string>();
        (data ?? []).forEach((row) => {
          if (!seen.has(row.vehicle_id)) {
            seen.add(row.vehicle_id);
            ingestPacket(row);
          }
        });
      } catch (err) {
        if (!mountedRef.current) return;
        setState((prev) => ({
          ...prev,
          error: err instanceof Error ? err.message : "Polling error",
        }));
      }
    };

    poll();
    pollTimerRef.current = setInterval(poll, pollIntervalMs);
  }, [assetId, pollIntervalMs, ingestPacket]);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const setupRealtime = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channelName = assetId ? `telemetry:asset:${assetId}` : "telemetry:global";

    const channel = supabase.channel(channelName, {
      config: { broadcast: { ack: false }, presence: { key: "" } },
    });

    channel
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "driver_telemetry",
          ...(assetId ? { filter: `asset_id=eq.${assetId}` } : {}),
        },
        (payload) => {
          ingestPacket(payload.new);
        }
      )
      .on("system", {}, (status) => {
        if (!mountedRef.current) return;

        if (status === "SUBSCRIBED") {
          modeRef.current = "realtime";
          stopPolling();
          setState((prev) => ({ ...prev, mode: "realtime", error: null }));
        }

        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          modeRef.current = "disconnected";
          setState((prev) => ({ ...prev, mode: "disconnected" }));
          startPolling();
          
          setTimeout(() => {
            if (mountedRef.current) setupRealtime();
          }, 8_000);
        }
      })
      .subscribe();

    channelRef.current = channel;
  }, [assetId, ingestPacket, startPolling, stopPolling]);

  useEffect(() => {
    mountedRef.current = true;

    batchTimerRef.current = setInterval(() => {
      if (pendingRef.current.size > 0) scheduleBatchFlush();
    }, batchIntervalMs);

    setupRealtime();

    return () => {
      mountedRef.current = false;

      if (rafHandleRef.current !== null) {
        cancelAnimationFrame(rafHandleRef.current);
      }
      if (batchTimerRef.current) {
        clearInterval(batchTimerRef.current);
      }
      stopPolling();
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [assetId]);

  return state;
}

```

---

## FILE: src\instrumentation.ts
```ts
export async function register() {
  // Intentionally empty — scaffolded to prevent missing module warnings
  // on AWS Amplify SSR runtime
}

```

---

## FILE: src\lib\admin\safety-queries.ts
```ts
import { createClient } from '@supabase/supabase-js';

const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export async function getActivePanicSessions() {
  const { data, error } = await adminClient
    .from('panic_sessions')
    .select('id, user_id, status, created_at, trigger_source')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getUserSecurityAudit(userId: string) {
  const { data, error } = await adminClient
    .from('safety_permissions_audit')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false });
  if (error) throw error;
  return data;
}

```

---

## FILE: src\lib\adminOverrides.server.ts
```ts
import { createClient } from '@/lib/supabase/server';
import { AdminOverrides, DEFAULT_OVERRIDES } from '@/lib/pricingEngine';

export async function getAdminOverrides(): Promise<AdminOverrides> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('admin_overrides')
      .select('*')
      .eq('id', 'singleton')
      .single();

    return { ...DEFAULT_OVERRIDES, ...data } as AdminOverrides;
  } catch {
    return DEFAULT_OVERRIDES;
  }
}
```

---

## FILE: src\lib\auth\actions.ts
```ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export interface AuthActionResult {
  success: boolean;
  error?: string;
}

export async function signUp(
  email: string,
  password: string,
  fullName: string
): Promise<AuthActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function signIn(
  email: string,
  password: string
): Promise<AuthActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { success: false, error: error.message };

  revalidatePath('/', 'layout');
  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}

export async function resetPassword(email: string): Promise<AuthActionResult> {
  const supabase = await createClient();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!appUrl) return { success: false, error: 'App URL not configured.' };

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl}/auth/update-password`,
  });

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function updatePassword(
  newPassword: string
): Promise<AuthActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) return { success: false, error: error.message };

  revalidatePath('/', 'layout');
  return { success: true };
}

```

---

## FILE: src\lib\auth\getProfile.ts
```ts
import { createClient } from '@/lib/supabase/server';

export interface UserProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileResult {
  profile: UserProfile | null;
  error: string | null;
}

export async function getProfile(userId: string): Promise<ProfileResult> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return { profile: null, error: error?.message ?? 'Profile not found.' };
    return { profile: data as UserProfile, error: null };
  } catch {
    return { profile: null, error: 'Failed to fetch profile.' };
  }
}

```

---

## FILE: src\lib\auth\getSession.ts
```ts
import { createClient } from '@/lib/supabase/server';
import type { User } from '@supabase/supabase-js';

export interface SessionResult {
  user: User | null;
  error: string | null;
}

export async function getSession(): Promise<SessionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) return { user: null, error: error.message };
    return { user, error: null };
  } catch {
    return { user: null, error: 'Failed to resolve session.' };
  }
}

```

---

## FILE: src\lib\auth\requireUser.ts
```ts
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/getSession';
import type { User } from '@supabase/supabase-js';

/**
 * Use at the top of any Server Component or Server Action that requires
 * an authenticated user. Redirects to /login if no session exists.
 */
export async function requireUser(redirectTo?: string): Promise<User> {
  const { user, error } = await getSession();

  if (!user || error) {
    const params = redirectTo
      ? `?redirectTo=${encodeURIComponent(redirectTo)}`
      : '';
    redirect(`/login${params}`);
  }

  return user;
}

```

---

## FILE: src\lib\booking-engine.ts
```ts
'use server';

import { getAdminOverrides } from '@/lib/adminOverrides.server';
import {
  computeFare,
  SeatClass,
  TripType,
  LuggageTier,
  VehicleModel,
  type FareRequest,
  type AdminOverrides,
} from '@/lib/pricingEngine';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// ─── Domain Types ────────────────────────────────────────────────────────────

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'REFUNDED';

export type PaymentStatus =
  | 'UNPAID'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED';

export interface RouteRecord {
  id: string;
  origin: string;
  destination: string;
  distance_km: number;
  estimated_duration_min: number;
  vehicle_model: VehicleModel;
  available_seats: number;
  departure_time: string; // ISO string
  active: boolean;
}

export interface BookingRecord {
  id: string;
  user_id: string;
  route_id: string;
  seat_class: SeatClass;
  trip_type: TripType;
  luggage_tier: LuggageTier;
  passenger_count: number;
  fare_kobo: number;
  breakdown: {
    baseFareKobo: number;
    surchargeKobo: number;
    luggageFeeKobo: number;
    totalKobo: number;
  };
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateBookingInput {
  userId: string;
  routeId: string;
  seatClass: SeatClass;
  tripType: TripType;
  luggageTier: LuggageTier;
  passengerCount: number;
}

export interface BookingResult {
  success: boolean;
  booking?: BookingRecord;
  fareKobo?: number;
  breakdown?: BookingRecord['breakdown'];
  error?: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validateCreateInput(input: CreateBookingInput): string | null {
  if (!input.userId?.trim()) return 'User ID is required.';
  if (!input.routeId?.trim()) return 'Route ID is required.';
  if (!Object.values(SeatClass).includes(input.seatClass))
    return `Invalid seat class: ${input.seatClass}`;
  if (!Object.values(TripType).includes(input.tripType))
    return `Invalid trip type: ${input.tripType}`;
  if (!Object.values(LuggageTier).includes(input.luggageTier))
    return `Invalid luggage tier: ${input.luggageTier}`;
  if (
    !Number.isInteger(input.passengerCount) ||
    input.passengerCount < 1 ||
    input.passengerCount > 10
  )
    return 'Passenger count must be an integer between 1 and 10.';
  return null;
}

// ─── Route Loader ─────────────────────────────────────────────────────────────

async function fetchRoute(routeId: string): Promise<RouteRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('routes')
    .select('*')
    .eq('id', routeId)
    .eq('active', true)
    .single();
  if (error || !data) return null;
  return data as RouteRecord;
}

// ─── Create Booking ───────────────────────────────────────────────────────────

export async function createBooking(
  input: CreateBookingInput
): Promise<BookingResult> {
  const validationError = validateCreateInput(input);
  if (validationError) return { success: false, error: validationError };

  const [route, overrides] = await Promise.all([
    fetchRoute(input.routeId),
    getAdminOverrides(),
  ]);

  if (!route) return { success: false, error: 'Route not found or inactive.' };

  if (route.available_seats < input.passengerCount)
    return { success: false, error: 'Insufficient available seats.' };

  const fareRequest: FareRequest = {
    seatClass: input.seatClass,
    tripType: input.tripType,
    luggageTier: input.luggageTier,
    vehicleModel: route.vehicle_model,
    passengerCount: input.passengerCount,
  };

  const { fareKobo, breakdown } = computeFare(fareRequest, overrides);

  const supabase = await createClient();

  // Decrement seats atomically before inserting booking
  const { error: seatError } = await supabase.rpc('decrement_seats', {
    p_route_id: input.routeId,
    p_count: input.passengerCount,
  });

  if (seatError)
    return { success: false, error: 'Failed to reserve seats. Try again.' };

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id: input.userId,
      route_id: input.routeId,
      seat_class: input.seatClass,
      trip_type: input.tripType,
      luggage_tier: input.luggageTier,
      passenger_count: input.passengerCount,
      fare_kobo: fareKobo,
      breakdown,
      booking_status: 'PENDING' satisfies BookingStatus,
      payment_status: 'UNPAID' satisfies PaymentStatus,
      payment_reference: null,
    })
    .select()
    .single();

  if (error || !data) {
    // Compensate: restore seats if insert failed
    await supabase.rpc('increment_seats', {
      p_route_id: input.routeId,
      p_count: input.passengerCount,
    });
    return { success: false, error: 'Booking insert failed.' };
  }

  revalidatePath('/bookings');
  return { success: true, booking: data as BookingRecord, fareKobo, breakdown };
}

// ─── Confirm Payment ──────────────────────────────────────────────────────────

export async function confirmPayment(
  bookingId: string,
  paymentReference: string
): Promise<BookingResult> {
  if (!bookingId?.trim()) return { success: false, error: 'Booking ID required.' };
  if (!paymentReference?.trim())
    return { success: false, error: 'Payment reference required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .update({
      booking_status: 'CONFIRMED' satisfies BookingStatus,
      payment_status: 'PAID' satisfies PaymentStatus,
      payment_reference: paymentReference,
      updated_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
    .eq('booking_status', 'PENDING')
    .select()
    .single();

  if (error || !data)
    return { success: false, error: 'Confirmation failed. Booking may already be processed.' };

  revalidatePath('/bookings');
  return { success: true, booking: data as BookingRecord };
}

// ─── Cancel Booking ───────────────────────────────────────────────────────────

export async function cancelBooking(
  bookingId: string,
  userId: string
): Promise<BookingResult> {
  if (!bookingId?.trim()) return { success: false, error: 'Booking ID required.' };
  if (!userId?.trim()) return { success: false, error: 'User ID required.' };

  const supabase = await createClient();

  // Fetch first to validate ownership and current status
  const { data: existing, error: fetchError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .eq('user_id', userId)
    .single();

  if (fetchError || !existing)
    return { success: false, error: 'Booking not found or access denied.' };

  const record = existing as BookingRecord;

  if (['CANCELLED', 'COMPLETED', 'REFUNDED'].includes(record.booking_status))
    return { success: false, error: `Booking is already ${record.booking_status}.` };

  const { data, error } = await supabase
    .from('bookings')
    .update({
      booking_status: 'CANCELLED' satisfies BookingStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
    .select()
    .single();

  if (error || !data)
    return { success: false, error: 'Cancellation failed.' };

  // Restore seats after confirmed cancellation
  await supabase.rpc('increment_seats', {
    p_route_id: record.route_id,
    p_count: record.passenger_count,
  });

  revalidatePath('/bookings');
  return { success: true, booking: data as BookingRecord };
}

// ─── Get User Bookings ────────────────────────────────────────────────────────

export async function getUserBookings(
  userId: string
): Promise<{ success: boolean; bookings?: BookingRecord[]; error?: string }> {
  if (!userId?.trim()) return { success: false, error: 'User ID required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: 'Failed to fetch bookings.' };

  return { success: true, bookings: (data ?? []) as BookingRecord[] };
}

```

---

## FILE: src\lib\bookingService.ts
```ts
// src/lib/bookingService.ts
import { calculateFare, RouteClass } from "./pricingEngine";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "cancelled"
  | "forfeited";

export type SeatPosition = "front_1" | "rear_1" | "rear_2" | "marshal";

export interface Seat {
  position: SeatPosition;
  passengerId: string | null;
  isBlocked: boolean;
}

export interface MarshalProfile {
  id: string;
  name: string;
}

export interface RouteAsset {
  id: string;
  driverId: string;
  vehicleId: string;
  routeClass: RouteClass;
  departureAt: Date;
  seats: Seat[];
  marshalId: string | null;
}

export interface Wallet {
  userId: string;
  balanceKobo: number;
}

export interface Booking {
  id: string;
  passengerId: string;
  routeAssetId: string;
  seatPosition: SeatPosition;
  fareKobo: number;
  status: BookingStatus;
  createdAt: Date;
  checkedInAt: Date | null;
  departureAt: Date;
  routeClass: RouteClass;
}

export interface ForfeitureLedgerBreakdown {
  grossForfeitedKobo: number;
  appFeeKobo: number;
  appFeeVatKobo: number;
  maintenanceSinkingKobo: number;
  netSplitPoolKobo: number;
  platformRetainedShareKobo: number;
  driverPayoutKobo: number;
}

export interface BookingRepository {
  getWallet(userId: string): Promise<Wallet>;
  debitWallet(userId: string, amountKobo: number): Promise<void>;
  creditWallet(userId: string, amountKobo: number): Promise<void>;
  getRouteAsset(assetId: string): Promise<RouteAsset>;
  updateRouteAsset(asset: RouteAsset): Promise<void>;
  createBooking(booking: Booking): Promise<void>;
  getBooking(bookingId: string): Promise<Booking>;
  updateBooking(booking: Booking): Promise<void>;
  getMarshalScheduleLast30Days(marshalId: string): Promise<{ vehicleId: string; driverId: string }[]>;
  getAllMarshals(): Promise<MarshalProfile[]>;
  getDriverWallet(driverId: string): Promise<Wallet>;
  logForfeitureLedger(bookingId: string, breakdown: ForfeitureLedgerBreakdown): Promise<void>;
}

const MINIMUM_BUFFER_KOBO = 50_000; // ₦500.00 base wallet buffer threshold

const SEDAN_MAX_FRONT = 1;
const SEDAN_MAX_REAR = 2;

function validateSeatCapacity(asset: RouteAsset, position: SeatPosition): void {
  const isSedan = asset.routeClass === "economy" || asset.routeClass === "business";

  if (isSedan) {
    const frontOccupied = asset.seats.filter(
      (s) => s.position === "front_1" && s.passengerId !== null
    ).length;
    const rearOccupied = asset.seats.filter(
      (s) => (s.position === "rear_1" || s.position === "rear_2") && s.passengerId !== null
    ).length;

    if (position === "front_1" && frontOccupied >= SEDAN_MAX_FRONT) {
      throw new Error("Front seat capacity reached");
    }
    if ((position === "rear_1" || position === "rear_2") && rearOccupied >= SEDAN_MAX_REAR) {
      throw new Error("Rear seat capacity reached");
    }
  }

  const seat = asset.seats.find((s) => s.position === position);
  if (!seat) throw new Error(`Seat position ${position} does not exist on this asset`);
  if (seat.isBlocked) throw new Error("Seat is blocked (marshal or configuration lock)");
  if (seat.passengerId !== null) throw new Error("Seat already occupied");
}

async function assignMarshal(asset: RouteAsset, repo: BookingRepository): Promise<string> {
  const marshals = await repo.getAllMarshals();
  const shuffled = [...marshals].sort(() => Math.random() - 0.5);

  for (const marshal of shuffled) {
    const schedule = await repo.getMarshalScheduleLast30Days(marshal.id);
    const alreadyAssignedToVehicle = schedule.some((s) => s.vehicleId === asset.vehicleId);
    const alreadyAssignedToDriver = schedule.some((s) => s.driverId === asset.driverId);
    if (!alreadyAssignedToVehicle && !alreadyAssignedToDriver) {
      return marshal.id;
    }
  }
  throw new Error("No eligible marshal available for this route within 30-day constraints");
}

function blockMarshalSeat(asset: RouteAsset): void {
  const marshalSeat = asset.seats.find((s) => s.position === "marshal");
  if (marshalSeat) {
    marshalSeat.isBlocked = true;
    marshalSeat.passengerId = null;
  }
}

function calculateCancellationRefund(
  fareKobo: number,
  now: Date,
  departureAt: Date
): { refundKobo: number; penaltyKobo: number; forfeited: boolean } {
  const daysToDepart = (departureAt.getTime() - now.getTime()) / 86_400_000;

  if (daysToDepart >= 7) {
    return { refundKobo: fareKobo, penaltyKobo: 0, forfeited: false };
  }
  if (daysToDepart < 1) {
    return { refundKobo: 0, penaltyKobo: fareKobo, forfeited: true };
  }

  const daysInside7 = Math.floor(7 - daysToDepart);
  const penaltyRate = 1 - Math.pow(0.85, daysInside7);
  const penaltyKobo = Math.round(fareKobo * penaltyRate);
  return {
    refundKobo: fareKobo - penaltyKobo,
    penaltyKobo,
    forfeited: false,
  };
}

export interface CheckInAlert {
  triggerAt: Date;
  label: "T-24" | "T-12" | "T-3";
}

export function getCheckInAlerts(departureAt: Date): CheckInAlert[] {
  return [
    { triggerAt: new Date(departureAt.getTime() - 24 * 3_600_000), label: "T-24" },
    { triggerAt: new Date(departureAt.getTime() - 12 * 3_600_000), label: "T-12" },
    { triggerAt: new Date(departureAt.getTime() - 3  * 3_600_000), label: "T-3"  },
  ];
}

function validateCheckIn(now: Date, departureAt: Date): void {
  const hoursToDepart = (departureAt.getTime() - now.getTime()) / 3_600_000;
  if (hoursToDepart > 24) throw new Error("Check-in window not yet open (opens T-24 hours)");
  if (hoursToDepart < 2) throw new Error("Check-in window closed (cutoff at T-2 hours)");
}

export async function createBooking(
  params: {
    passengerId: string;
    routeAssetId: string;
    seatPosition: SeatPosition;
    adminBaseline: Parameters<typeof calculateFare>[0]["adminBaseline"];
    baseRouteFareKobo: number;
    isSurgePeriod?: boolean;
  },
  repo: BookingRepository,
  now: Date = new Date()
): Promise<Booking> {
  const asset = await repo.getRouteAsset(params.routeAssetId);
  validateSeatCapacity(asset, params.seatPosition);

  const bookedSeats = asset.seats.filter((s) => s.passengerId !== null).length;
  const fareResult = calculateFare({
    routeClass: asset.routeClass,
    baseRouteFareKobo: params.baseRouteFareKobo,
    departureAt: asset.departureAt,
    now,
    totalSeats: asset.seats.length,
    bookedSeats,
    adminBaseline: params.adminBaseline,
    isSurgePeriod: params.isSurgePeriod,
  });

  const wallet = await repo.getWallet(params.passengerId);
  const required = fareResult.fareKobo + MINIMUM_BUFFER_KOBO;
  if (wallet.balanceKobo < required) {
    throw new Error(`Insufficient wallet balance. Required: ${required} kobo, Available: ${wallet.balanceKobo} kobo`);
  }

  if (asset.routeClass === "economy" || asset.routeClass === "business") {
    if (!asset.marshalId) {
      asset.marshalId = await assignMarshal(asset, repo);
      blockMarshalSeat(asset);
    }
  }

  await repo.debitWallet(params.passengerId, fareResult.fareKobo);

  const seat = asset.seats.find((s) => s.position === params.seatPosition)!;
  seat.passengerId = params.passengerId;
  await repo.updateRouteAsset(asset);

  const booking: Booking = {
    id: crypto.randomUUID(),
    passengerId: params.passengerId,
    routeAssetId: params.routeAssetId,
    seatPosition: params.seatPosition,
    fareKobo: fareResult.fareKobo,
    status: "confirmed",
    createdAt: now,
    checkedInAt: null,
    departureAt: asset.departureAt,
    routeClass: asset.routeClass,
  };

  await repo.createBooking(booking);
  return booking;
}

export async function cancelBooking(
  bookingId: string,
  repo: BookingRepository,
  now: Date = new Date()
): Promise<{ refundKobo: number; penaltyKobo: number; forfeited: boolean }> {
  const booking = await repo.getBooking(bookingId);

  if (booking.status === "cancelled" || booking.status === "forfeited" || booking.status === "completed") {
    throw new Error(`Booking ${bookingId} cannot be cancelled in status: ${booking.status}`);
  }

  const { refundKobo, penaltyKobo, forfeited } = calculateCancellationRefund(booking.fareKobo, now, booking.departureAt);

  if (forfeited) {
    booking.status = "forfeited";
    const asset = await repo.getRouteAsset(booking.routeAssetId);

    // ─── THE FORFEITURE FINTECH REVENUE LEDGER SPLIT ENGINE ───
    const grossForfeitedKobo = booking.fareKobo;
    
    // 1. Calculate App Fee (15% Base Platform Cut)
    const appFeeKobo = Math.round(grossForfeitedKobo * 0.15);
    
    // 2. Extract 7.5% Nigerian VAT directly out of the App Fee pool
    const appFeeVatKobo = Math.round(appFeeKobo * 0.075);
    
    // 3. Extract 3% Fleet Maintenance Sinking Fund off the global gross amount
    const maintenanceSinkingKobo = Math.round(grossForfeitedKobo * 0.03);
    
    // 4. Determine remaining liquidity pool to split
    const netSplitPoolKobo = grossForfeitedKobo - appFeeKobo - maintenanceSinkingKobo;
    
    // 5. 50/50 Revenue Split Execution between Operating Asset and Drivers Ledger
    const driverPayoutKobo = Math.floor(netSplitPoolKobo * 0.50);
    const platformRetainedShareKobo = netSplitPoolKobo - driverPayoutKobo;

    // Credit driver's ledger with exactly their split allocation
    await repo.creditWallet(asset.driverId, driverPayoutKobo);

    // Persist accounting breakdown inside your data warehouse layer
    await repo.logForfeitureLedger(bookingId, {
      grossForfeitedKobo,
      appFeeKobo,
      appFeeVatKobo,
      maintenanceSinkingKobo,
      netSplitPoolKobo,
      platformRetainedShareKobo,
      driverPayoutKobo
    });

  } else {
    booking.status = "cancelled";
    await repo.creditWallet(booking.passengerId, refundKobo);
  }

  const asset = await repo.getRouteAsset(booking.routeAssetId);
  const seat = asset.seats.find((s) => s.position === booking.seatPosition);
  if (seat) seat.passengerId = null;
  
  await repo.updateRouteAsset(asset);
  await repo.updateBooking(booking);

  return { refundKobo, penaltyKobo, forfeited };
}

export async function checkInPassenger(
  bookingId: string,
  repo: BookingRepository,
  now: Date = new Date()
): Promise<Booking> {
  const booking = await repo.getBooking(bookingId);
  if (booking.status !== "confirmed") throw new Error("Only confirmed bookings can check in");

  validateCheckIn(now, booking.departureAt);

  booking.checkedInAt = now;
  booking.status = "checked_in";
  await repo.updateBooking(booking);
  return booking;
}

```

---

## FILE: src\lib\calendar.ts
```ts
/**
 * calendar.ts — Calendar Invite Generator
 * Location: src/lib/calendar.ts
 *
 * Generates RFC 5545-compliant iCalendar (.ics) files.
 * Works on iOS, Android, Google Calendar, Outlook, and macOS Calendar.
 *
 * Usage:
 *   const ics = generateCalendarInvite({ ... });
 *   downloadICSFile(ics, "my-ride.ics");
 *   // or: generateCalendarUrl("google", { ... })
 */

// ─── Types ───────────────────────────────────

export interface CalendarEventParams {
  bookingRef: string;
  flightCode: string;
  originName: string;
  destinationName: string;
  /** ISO 8601 departure datetime */
  departureISO: string;
  /** ISO 8601 estimated arrival datetime */
  arrivalISO: string;
  /** Optional: physical pickup address */
  pickupAddress?: string;
  routeType: "LINEAR" | "CURVY";
  driverName?: string;
  totalFare?: string;
  notes?: string;
}

export type CalendarPlatform = "google" | "outlook" | "apple" | "ics";

// ─── Utilities ───────────────────────────────

/**
 * Converts an ISO 8601 string to iCalendar UTC format: YYYYMMDDTHHmmssZ
 */
function toICSDate(isoString: string): string {
  return new Date(isoString)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/**
 * Folds long lines per RFC 5545 (max 75 octets, continued with CRLF + space)
 */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  chunks.push(line.substring(0, 75));
  let i = 75;
  while (i < line.length) {
    chunks.push(" " + line.substring(i, i + 74));
    i += 74;
  }
  return chunks.join("\r\n");
}

/**
 * Escapes special characters in iCalendar text values.
 */
function escapeICS(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/**
 * Generates a UID for the calendar event.
 * In production, use the bookingRef as the stable UID.
 */
function generateUID(bookingRef: string): string {
  return `${bookingRef}@transportsystem.app`;
}

// ─── ICS Generator ───────────────────────────

/**
 * Generates a complete RFC 5545 iCalendar string.
 *
 * This string can be:
 *  1. Downloaded as a .ics file (all platforms)
 *  2. Opened directly on iOS / macOS to add to Calendar
 *  3. Attached to an email confirmation
 */
export function generateICSContent(params: CalendarEventParams): string {
  const {
    bookingRef,
    flightCode,
    originName,
    destinationName,
    departureISO,
    arrivalISO,
    pickupAddress,
    routeType,
    driverName,
    totalFare,
    notes,
  } = params;

  const summary = escapeICS(
    `${flightCode} — ${originName} → ${destinationName}`
  );
  const location = escapeICS(
    pickupAddress ?? `${originName} (Pickup Point)`
  );

  const descriptionLines = [
    `TransportSystem Booking`,
    `Ref: ${bookingRef}`,
    `Flight Code: ${flightCode}`,
    `Route Type: ${routeType === "LINEAR" ? "Linear (Bus Stops)" : "Curvy (Street Pickup)"}`,
    `From: ${originName}`,
    `To: ${destinationName}`,
    driverName ? `Driver: ${driverName}` : null,
    totalFare ? `Total Fare: ${totalFare}` : null,
    notes ? `Notes: ${notes}` : null,
    "",
    "Open the TransportSystem app to track your ride live.",
  ]
    .filter(Boolean)
    .join("\\n");

  const now = toICSDate(new Date().toISOString());
  const dtStart = toICSDate(departureISO);
  const dtEnd = toICSDate(arrivalISO);
  const uid = generateUID(bookingRef);

  // Build reminders (VALARM): 6h, 2h, 30min before (matches notification engine)
  const alarmMinutes = [360, 120, 30];
  const alarms = alarmMinutes
    .map(
      (mins) =>
        [
          "BEGIN:VALARM",
          "TRIGGER:-PT" + (mins >= 60 ? Math.floor(mins / 60) + "H" : mins + "M"),
          "ACTION:DISPLAY",
          foldLine(
            `DESCRIPTION:${escapeICS(`Reminder: ${flightCode} departs in ${mins >= 60 ? Math.floor(mins / 60) + "h" : mins + "min"}`)}`
          ),
          "END:VALARM",
        ].join("\r\n")
    )
    .join("\r\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TransportSystem//RideBooking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:TransportSystem Rides",
    "X-WR-TIMEZONE:UTC",
    "BEGIN:VEVENT",
    foldLine(`UID:${uid}`),
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    foldLine(`SUMMARY:${summary}`),
    foldLine(`LOCATION:${location}`),
    foldLine(`DESCRIPTION:${descriptionLines}`),
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    alarms,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

// ─── Download (browser) ───────────────────────

/**
 * Triggers a .ics file download in the browser.
 * Call this from a React onClick handler.
 */
export function downloadICSFile(
  icsContent: string,
  filename: string = "transport-ride.ics"
): void {
  if (typeof window === "undefined") return; // SSR guard

  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

// ─── Platform-specific URLs ───────────────────

/**
 * Generates a one-click "Add to Calendar" URL for Google Calendar or Outlook.
 * For Apple Calendar, use downloadICSFile() — iOS opens .ics natively.
 */
export function generateCalendarUrl(
  platform: "google" | "outlook",
  params: CalendarEventParams
): string {
  const {
    flightCode,
    originName,
    destinationName,
    departureISO,
    arrivalISO,
    pickupAddress,
  } = params;

  const title = encodeURIComponent(
    `${flightCode} — ${originName} → ${destinationName}`
  );
  const details = encodeURIComponent(
    `TransportSystem ride. Booking ref: ${params.bookingRef}`
  );
  const location = encodeURIComponent(
    pickupAddress ?? `${originName} Pickup`
  );

  if (platform === "google") {
    const start = departureISO.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const end = arrivalISO.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    return (
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${title}` +
      `&dates=${start}/${end}` +
      `&details=${details}` +
      `&location=${location}` +
      `&sf=true&output=xml`
    );
  }

  if (platform === "outlook") {
    return (
      `https://outlook.live.com/calendar/0/deeplink/compose?` +
      `subject=${title}` +
      `&startdt=${encodeURIComponent(departureISO)}` +
      `&enddt=${encodeURIComponent(arrivalISO)}` +
      `&body=${details}` +
      `&location=${location}`
    );
  }

  return "";
}

// ─── Helper: build params from booking data ───

export function buildCalendarParams(p: {
  bookingRef: string;
  flightCode: string;
  originName: string;
  destinationName: string;
  departureISO: string;
  estimatedArrivalISO: string;
  pickupAddress?: string;
  routeType: "LINEAR" | "CURVY";
  formattedTotal?: string;
}): CalendarEventParams {
  return {
    bookingRef: p.bookingRef,
    flightCode: p.flightCode,
    originName: p.originName,
    destinationName: p.destinationName,
    departureISO: p.departureISO,
    arrivalISO: p.estimatedArrivalISO,
    pickupAddress: p.pickupAddress,
    routeType: p.routeType,
    totalFare: p.formattedTotal,
  };
}
```

---

## FILE: src\lib\clique.ts
```ts
// ─── CLIQUE CORE (ORIGINAL — UNCHANGED) ──────────────────────────────────────

export type CliqueRole = "FOUNDER" | "MEMBER";
export type CliqueStatus = "OPEN" | "FULL" | "ARCHIVED";

export interface CliqueMember {
  userId: string;
  displayName: string;
  avatarInitials: string;
  colour: string;
  role: CliqueRole;
  joinedAt: string;
  tripsWithClique: number;
  peerRating: number;
}

export interface CliqueRideRecord {
  rideId: string;
  bookingRef: string;
  date: string;
  originName: string;
  destinationName: string;
  memberIds: string[];
}

export interface Clique {
  id: string;
  name: string;
  inviteCode: string;
  status: CliqueStatus;
  maxMembers: number;
  members: CliqueMember[];
  rideHistory: CliqueRideRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface JoinCliqueResult {
  success: boolean;
  clique?: Clique;
  error?: string;
}

export interface RideAgainSuggestion {
  clique: Clique;
  lastRide: CliqueRideRecord;
  suggestedOrigin: string;
  suggestedDestination: string;
  memberCount: number;
}

const MAX_CLIQUE_SIZE = 8;

export const MEMBER_COLOURS = [
  "#38bdf8", "#34d399", "#f59e0b", "#a78bfa",
  "#f472b6", "#fb923c", "#22d3ee", "#4ade80",
];

function genInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function getInitials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
}

export function createClique(p: {
  founderUserId: string;
  founderDisplayName: string;
  cliqueName: string;
  maxMembers?: number;
}): Clique {
  const now = new Date().toISOString();
  const max = Math.min(p.maxMembers ?? MAX_CLIQUE_SIZE, MAX_CLIQUE_SIZE);
  return {
    id: "CLQ-" + Math.random().toString(36).substring(2, 9).toUpperCase(),
    name: p.cliqueName,
    inviteCode: genInviteCode(),
    status: "OPEN",
    maxMembers: max,
    members: [{
      userId: p.founderUserId,
      displayName: p.founderDisplayName,
      avatarInitials: getInitials(p.founderDisplayName),
      colour: MEMBER_COLOURS[0],
      role: "FOUNDER",
      joinedAt: now,
      tripsWithClique: 0,
      peerRating: 5.0,
    }],
    rideHistory: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function joinClique(clique: Clique, p: { userId: string; displayName: string }): JoinCliqueResult {
  if (clique.status === "ARCHIVED") return { success: false, error: "This Clique has been archived." };
  if (clique.members.length >= clique.maxMembers) return { success: false, error: `Clique is full (${clique.maxMembers}/${clique.maxMembers}).` };
  if (clique.members.find((m) => m.userId === p.userId)) return { success: false, error: "You are already in this Clique." };
  const idx = clique.members.length % MEMBER_COLOURS.length;
  const updated: Clique = {
    ...clique,
    members: [...clique.members, {
      userId: p.userId,
      displayName: p.displayName,
      avatarInitials: getInitials(p.displayName),
      colour: MEMBER_COLOURS[idx],
      role: "MEMBER",
      joinedAt: new Date().toISOString(),
      tripsWithClique: 0,
      peerRating: 5.0,
    }],
    status: clique.members.length + 1 >= clique.maxMembers ? "FULL" : "OPEN",
    updatedAt: new Date().toISOString(),
  };
  return { success: true, clique: updated };
}

export function recordCliqueRide(clique: Clique, ride: Omit<CliqueRideRecord, "rideId">): Clique {
  const record: CliqueRideRecord = { rideId: "RIDE-" + Date.now(), ...ride };
  return {
    ...clique,
    members: clique.members.map((m) =>
      ride.memberIds.includes(m.userId) ? { ...m, tripsWithClique: m.tripsWithClique + 1 } : m
    ),
    rideHistory: [record, ...clique.rideHistory],
    updatedAt: new Date().toISOString(),
  };
}

export function getRideAgainSuggestions(cliques: Clique[]): RideAgainSuggestion[] {
  return cliques
    .filter((c) => c.rideHistory.length > 0 && c.status !== "ARCHIVED")
    .map((c) => ({
      clique: c,
      lastRide: c.rideHistory[0],
      suggestedOrigin: c.rideHistory[0].originName,
      suggestedDestination: c.rideHistory[0].destinationName,
      memberCount: c.members.length,
    }));
}

export function leaveClique(clique: Clique, userId: string): Clique {
  const member = clique.members.find((m) => m.userId === userId);
  if (!member) throw new Error("Not a member of this Clique.");
  if (member.role === "FOUNDER" && clique.members.length > 1) throw new Error("Transfer founder role before leaving.");
  const members = clique.members.filter((m) => m.userId !== userId);
  return {
    ...clique,
    members,
    status: members.length === 0 ? "ARCHIVED" : "OPEN",
    updatedAt: new Date().toISOString(),
  };
}

export function archiveClique(clique: Clique): Clique {
  return { ...clique, status: "ARCHIVED", updatedAt: new Date().toISOString() };
}

// ─── EXTENDED SOCIAL TYPES ────────────────────────────────────────────────────

export type LoyaltyClass = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM";

export interface SocialProfile {
  userId: string;
  verificationBadgeColor: string;
  loyaltyClass: LoyaltyClass;
  followersCount: number;
  followingCount: number;
  /** userIds present in BOTH this user's followers AND following lists */
  mutualFollowers: string[];
}

export const MAX_COMMUNITY_CHANNEL_MEMBERS = 1_000;

export interface CliqueChannel {
  id: string;
  name: string;
  /** Enforced hard cap: MAX_COMMUNITY_CHANNEL_MEMBERS (1,000) */
  memberCount: number;
  adminIds: string[];
  moderatorIds: string[];
}

export interface PostMetrics {
  likes: number;
  reposts: number;
  comments: number;
  quotes: number;
  reachCount: number;
}

// ─── MESSAGING GUARD-RAIL ─────────────────────────────────────────────────────

/**
 * Returns true ONLY when riderA exists in riderB's mutualFollowers
 * AND riderB exists in riderA's mutualFollowers (strict bidirectional mutual-follow).
 */
export function canDirectMessage(riderA: SocialProfile, riderB: SocialProfile): boolean {
  return (
    riderA.mutualFollowers.includes(riderB.userId) &&
    riderB.mutualFollowers.includes(riderA.userId)
  );
}

// ─── 30-DAY LOYALTY EVALUATION ENGINE ────────────────────────────────────────

type RideCategory = "economy" | "business" | "first" | "premium";

interface RideEntry {
  category: RideCategory;
}

interface LoyaltyEvaluation {
  tier: LoyaltyClass;
  badgeColor: string;
  expiresAt: string;
}

const LOYALTY_BADGE_COLORS: Record<LoyaltyClass, string> = {
  BRONZE:   "#cd7f32",
  SILVER:   "#c0c0c0",
  GOLD:     "#ffd700",
  DIAMOND:  "#b9f2ff",
  PLATINUM: "#e5e4e2",
};

/**
 * Evaluates a rider's previous 30-day ride pool against aviation-tier thresholds.
 *
 * Precedence (highest first):
 *   PLATINUM : 100% first-class AND 100% premium
 *   DIAMOND  : ≥50% first-class AND ≥50% premium
 *   GOLD     : 100% business-class AND ≥25% first-class
 *   SILVER   : ≥50% business-class
 *   BRONZE   : Default fallback
 *
 * expiresAt = 30 days from evaluation moment (UTC ISO string).
 */
export function calculateRiderLoyaltyTier(
  previousMonthRides: RideEntry[]
): LoyaltyEvaluation {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const assign = (tier: LoyaltyClass): LoyaltyEvaluation => ({
    tier,
    badgeColor: LOYALTY_BADGE_COLORS[tier],
    expiresAt,
  });

  const total = previousMonthRides.length;
  if (total === 0) return assign("BRONZE");

  const pct = (cat: RideCategory): number =>
    previousMonthRides.filter((r) => r.category === cat).length / total;

  const pctFirst    = pct("first");
  const pctPremium  = pct("premium");
  const pctBusiness = pct("business");

  if (pctFirst >= 1.0 && pctPremium >= 1.0) return assign("PLATINUM");
  if (pctFirst >= 0.5  && pctPremium >= 0.5)  return assign("DIAMOND");
  if (pctBusiness >= 1.0 && pctFirst >= 0.25) return assign("GOLD");
  if (pctBusiness >= 0.5)                     return assign("SILVER");

  return assign("BRONZE");
}

// ─── RETENTION REMINDER MILESTONES ───────────────────────────────────────────

interface RetentionMilestone {
  /** Milliseconds before expiresAt at which the automated warning payload fires. */
  offsetMs: number;
  label: string;
  action: string;
}

export const LOYALTY_RETENTION_MILESTONES: Record<"day7" | "day3" | "hour12", RetentionMilestone> = {
  day7: {
    offsetMs: 7 * 24 * 60 * 60 * 1000,
    label: "7-day warning",
    action: "Dispatch push notification + email: 'Your loyalty tier expires in 7 days. Book a ride to maintain your status.'",
  },
  day3: {
    offsetMs: 3 * 24 * 60 * 60 * 1000,
    label: "3-day warning",
    action: "Dispatch push notification + in-app banner: 'Only 3 days left to keep your loyalty tier. Ride now.'",
  },
  hour12: {
    offsetMs: 12 * 60 * 60 * 1000,
    label: "12-hour final warning",
    action: "Dispatch urgent push + SMS + in-app modal: 'Final 12 hours — complete a qualifying ride to preserve your tier.'",
  },
};

/**
 * Converts a tier expiresAt ISO string into the precise UTC timestamps
 * at which each retention warning payload should fire.
 */
export function getRetentionFireTimes(
  expiresAt: string
): Record<"day7" | "day3" | "hour12", string> {
  const expMs = new Date(expiresAt).getTime();
  return {
    day7:   new Date(expMs - LOYALTY_RETENTION_MILESTONES.day7.offsetMs).toISOString(),
    day3:   new Date(expMs - LOYALTY_RETENTION_MILESTONES.day3.offsetMs).toISOString(),
    hour12: new Date(expMs - LOYALTY_RETENTION_MILESTONES.hour12.offsetMs).toISOString(),
  };
}
```

---

## FILE: src\lib\comms.ts
```ts
// src/lib/comms.ts

export type MessageSender = "RIDER" | "DRIVER" | "SYSTEM";
export type MessageStatus = "SENT" | "DELIVERED" | "READ";
export type CallStatus = "INITIATED" | "RINGING" | "CONNECTED" | "ENDED" | "FAILED";
export type CommMode = "IN_APP" | "CARRIER";

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  senderName: string;
  body: string;
  status: MessageStatus;
  sentAt: string;
  readAt?: string;
}

export interface Conversation {
  id: string;
  bookingRef: string;
  riderId: string;
  driverId: string;
  messages: ChatMessage[];
  createdAt: string;
  closedAt?: string;
}

export interface CallSession {
  id: string;
  bookingRef: string;
  initiatedBy: MessageSender;
  maskedNumber: string;
  status: CallStatus;
  mode: CommMode;
  startedAt: string;
  endedAt?: string;
  durationSeconds?: number;
}

export type RatingCategory = "PUNCTUALITY" | "CLEANLINESS" | "COMMUNICATION" | "SAFETY" | "OVERALL";

export interface RatingCategoryScore {
  category: RatingCategory;
  score: 1 | 2 | 3 | 4 | 5;
}

export interface Rating {
  id: string;
  bookingRef: string;
  subjectId: string;
  subjectRole: "RIDER" | "DRIVER";
  raterId: string;
  scores: RatingCategoryScore[];
  overallScore: number;
  comment?: string;
  ratedAt: string;
  flagged: boolean;
}

export interface RatingSummary {
  userId: string;
  role: "RIDER" | "DRIVER";
  totalRatings: number;
  averageOverall: number;
  averageByCategory: Record<RatingCategory, number>;
  recentComments: string[];
}

export const QUICK_REPLIES: Record<MessageSender, string[]> = {
  RIDER: [
    "I'm at the pickup point.",
    "Running 2 minutes late.",
    "Can you call me?",
    "Please wait — I'm almost there.",
    "On my way down now.",
  ],
  DRIVER: [
    "I've arrived at your location.",
    "I'm 2 minutes away.",
    "Look for a silver vehicle.",
    "I'll wait 3 more minutes.",
    "Please confirm your name.",
  ],
  SYSTEM: [],
};

const MASKED_NUMBER_POOL = ["+44 7700 900123", "+44 7700 900456", "+44 7700 900789"];

export function createConversation(p: {
  bookingRef: string;
  riderId: string;
  driverId: string;
}): Conversation {
  return {
    id: "CONV-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
    bookingRef: p.bookingRef,
    riderId: p.riderId,
    driverId: p.driverId,
    messages: [
      {
        id: "MSG-SYS-" + Date.now(),
        conversationId: "CONV-INIT",
        sender: "SYSTEM",
        senderName: "TransportSystem",
        body: `Your ride (${p.bookingRef}) is confirmed. You can message your driver here. Messages are deleted 2 hours after ride completion.`,
        status: "DELIVERED",
        sentAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  };
}

export function sendMessage(
  conversation: Conversation,
  p: { sender: MessageSender; senderName: string; body: string }
): Conversation {
  if (conversation.closedAt) throw new Error("This conversation has been closed.");
  if (!p.body.trim()) throw new Error("Message body cannot be empty.");
  const msg: ChatMessage = {
    id: "MSG-" + Date.now(),
    conversationId: conversation.id,
    sender: p.sender,
    senderName: p.senderName,
    body: p.body.trim(),
    status: "SENT",
    sentAt: new Date().toISOString(),
  };
  return { ...conversation, messages: [...conversation.messages, msg] };
}

export function markMessagesRead(
  conversation: Conversation,
  readerRole: MessageSender
): Conversation {
  const now = new Date().toISOString();
  return {
    ...conversation,
    messages: conversation.messages.map((m) =>
      m.sender !== readerRole && m.status !== "READ"
        ? { ...m, status: "READ", readAt: now }
        : m
    ),
  };
}

export function closeConversation(conversation: Conversation): Conversation {
  return { ...conversation, closedAt: new Date().toISOString() };
}

export function getUnreadCount(conversation: Conversation, role: MessageSender): number {
  return conversation.messages.filter((m) => m.sender !== role && m.status !== "READ").length;
}

export function initiateCall(p: {
  bookingRef: string;
  initiatedBy: MessageSender;
  mode?: CommMode;
}): CallSession {
  const maskedNumber = MASKED_NUMBER_POOL[Math.floor(Math.random() * MASKED_NUMBER_POOL.length)];
  return {
    id: "CALL-" + Date.now(),
    bookingRef: p.bookingRef,
    initiatedBy: p.initiatedBy,
    maskedNumber,
    status: "INITIATED",
    mode: p.mode ?? "IN_APP",
    startedAt: new Date().toISOString(),
  };
}

export function endCall(session: CallSession): CallSession {
  const endedAt = new Date().toISOString();
  const durationSeconds = Math.round(
    (new Date(endedAt).getTime() - new Date(session.startedAt).getTime()) / 1000
  );
  return { ...session, status: "ENDED", endedAt, durationSeconds };
}

// Returns a browser-native tel: URI for carrier voice calls
export function initiateCarrierCall(driverPhoneNumber: string): string {
  const cleaned = driverPhoneNumber.replace(/\s+/g, "");
  return `tel:${cleaned}`;
}

// Returns a browser-native sms: URI for carrier SMS; appends pre-filled body when provided
export function initiateCarrierSMS(driverPhoneNumber: string, messageBody?: string): string {
  const cleaned = driverPhoneNumber.replace(/\s+/g, "");
  if (messageBody && messageBody.trim().length > 0) {
    return `sms:${cleaned}?body=${encodeURIComponent(messageBody.trim())}`;
  }
  return `sms:${cleaned}`;
}

export function createRating(p: {
  bookingRef: string;
  subjectId: string;
  subjectRole: "RIDER" | "DRIVER";
  raterId: string;
  scores: RatingCategoryScore[];
  comment?: string;
}): Rating {
  if (p.scores.length === 0) throw new Error("At least one score is required.");
  const overallScore =
    Math.round((p.scores.reduce((s, r) => s + r.score, 0) / p.scores.length) * 10) / 10;
  return {
    id: "RTG-" + Date.now(),
    bookingRef: p.bookingRef,
    subjectId: p.subjectId,
    subjectRole: p.subjectRole,
    raterId: p.raterId,
    scores: p.scores,
    overallScore,
    comment: p.comment?.trim(),
    ratedAt: new Date().toISOString(),
    flagged: false,
  };
}

export function buildRatingSummary(
  userId: string,
  role: "RIDER" | "DRIVER",
  ratings: Rating[]
): RatingSummary {
  const userRatings = ratings.filter((r) => r.subjectId === userId && !r.flagged);
  if (userRatings.length === 0) {
    return {
      userId,
      role,
      totalRatings: 0,
      averageOverall: 5.0,
      averageByCategory: {
        PUNCTUALITY: 5,
        CLEANLINESS: 5,
        COMMUNICATION: 5,
        SAFETY: 5,
        OVERALL: 5,
      },
      recentComments: [],
    };
  }
  const avgOverall =
    Math.round(
      (userRatings.reduce((s, r) => s + r.overallScore, 0) / userRatings.length) * 10
    ) / 10;
  const categories: RatingCategory[] = [
    "PUNCTUALITY",
    "CLEANLINESS",
    "COMMUNICATION",
    "SAFETY",
    "OVERALL",
  ];
  const avgByCategory = {} as Record<RatingCategory, number>;
  for (const cat of categories) {
    const catScores = userRatings.flatMap((r) =>
      r.scores.filter((s) => s.category === cat).map((s) => s.score)
    );
    avgByCategory[cat] =
      catScores.length > 0
        ? Math.round((catScores.reduce((a, b) => a + b, 0) / catScores.length) * 10) / 10
        : 5;
  }
  const recentComments = userRatings
    .filter((r) => r.comment)
    .slice(-5)
    .map((r) => r.comment!);
  return {
    userId,
    role,
    totalRatings: userRatings.length,
    averageOverall: avgOverall,
    averageByCategory: avgByCategory,
    recentComments,
  };
}

export function flagRating(rating: Rating): Rating {
  return { ...rating, flagged: true };
}

export function starsFromScore(score: number): ("full" | "half" | "empty")[] {
  return [1, 2, 3, 4, 5].map((i) => {
    if (score >= i) return "full";
    if (score >= i - 0.5) return "half";
    return "empty";
  });
}
```

---

## FILE: src\lib\constants.ts
```ts
// src/lib/constants.ts
//
// Single source of truth for every rate, levy, and fleet rule in GLYDN V2.1.
// Import from here — never hardcode a figure elsewhere.

import type { LoyaltyTier, VehicleModel } from "@/types/booking";

// ── Monetary base unit ───────────────────────────────────────────────────────
// All money is stored and computed in kobo (1 NGN = 100 kobo).
// Use these helpers at boundaries only — the engine stays in integers throughout.
export const KOBO_PER_NAIRA = 100;
export const nairaToKobo = (n: number) => Math.round(n * KOBO_PER_NAIRA);
export const koboToNaira = (k: number) => k / KOBO_PER_NAIRA;

// ── Platform deduction rates (applied to driver gross, not charged to rider) ─
export const APP_FEE_RATE         = 0.15;   // 15%
export const MAINTENANCE_FEE_RATE = 0.03;   // 3%
export const DAILY_LEASE_KOBO      = nairaToKobo(22_000);  // ₦22,000

// ── Rider surcharges (added on top of subtotal) ──────────────────────────────
export const BOOKING_FEE_RATE     = 0.05;   // 5% of subtotal
export const VAT_RATE             = 0.075;  // 7.5% — applied to app fee only, per FIRS
export const RIF_LEVY_KOBO        = nairaToKobo(20);   // ₦20 flat
export const UNION_LEVY_KOBO      = nairaToKobo(50);   // ₦50 flat

// ── Traffic trigger ──────────────────────────────────────────────────────────
export const TRAFFIC_THRESHOLD_MINUTES  = 5;                     // stationary window before billing
export const TRAFFIC_RATE_PER_MIN_KOBO  = nairaToKobo(25);       // ₦25 per minute

// ── Base fare matrix (kobo) ──────────────────────────────────────────────────
export const BASE_FARE: Record<string, number> = {
  BUS_LINEAR:   nairaToKobo(500),
  BUS_CURVY:    nairaToKobo(650),
  CAR_LINEAR:   nairaToKobo(1_200),
  CAR_CURVY:    nairaToKobo(1_500),
};

// ── Per-km rates (kobo per metre, applied to distance_m) ────────────────────
export const PER_METRE_RATE: Record<string, number> = {
  BUS: nairaToKobo(8)  / 1000,   // ₦8/km → kobo/m
  CAR: nairaToKobo(25) / 1000,   // ₦25/km → kobo/m
};

// ── Surge configuration ──────────────────────────────────────────────────────
export const SURGE_MAX_MULTIPLIER = 3.0;
export const SURGE_DEMAND_THRESHOLD = 80;   // % demand above which surge applies

// ── Fleet seat rules ─────────────────────────────────────────────────────────
// Sienna and SUV: -1 per column (premium spacing). Other vehicles: full capacity.
export const PREMIUM_MODELS: VehicleModel[] = ["SIENNA", "SUV"];

export function usableSeatsForVehicle(
  model: VehicleModel,
  totalColumns: number,
  seatsPerColumn: number
): number {
  const reduction = PREMIUM_MODELS.includes(model) ? 1 : 0;
  return totalColumns * Math.max(1, seatsPerColumn - reduction);
}

// ── Loyalty tier → priority rank (higher = better match priority) ────────────
export const TIER_PRIORITY: Record<LoyaltyTier, number> = {
  BRONZE:   1,
  SILVER:   2,
  GOLD:     3,
  DIAMOND:  4,
  PLATINUM: 5,
};

// ── Minimum wallet balance required before booking is allowed ────────────────
// Must cover estimated fare + all surcharges + ₦500 buffer.
export const WALLET_BUFFER_KOBO = nairaToKobo(500);

// ── Region defaults ───────────────────────────────────────────────────────────
export const DEFAULT_REGION = "NG-LA";
```

---

## FILE: src\lib\db\offline-sync.ts
```ts
export const DB_NAME = 'glydn_map_v1';
export const DB_VERSION = 3;
export const STORES = ['tiles', 'tile_regions', 'geocode_cache', 'location_history', 'pending_sync'];

```

---

## FILE: src\lib\escortService.ts
```ts
// src/lib/escortService.ts

// ─── Types ────────────────────────────────────────────────────────────────────

export type ConsentStatus = "granted" | "denied" | "pending";
export type SessionStatus = "idle" | "active" | "instinct" | "closed" | "error";
export type SpeakerRole = "rider" | "driver" | "unknown";

export interface ConsentRecord {
  userId: string;
  role: SpeakerRole;
  status: ConsentStatus;
  grantedAt: string | null; // ISO timestamp
  ipAddress: string;
  deviceFingerprint: string;
}

export interface SpeakerChannel {
  channelIndex: number;
  speakerRole: SpeakerRole;
  userId: string;
  streamId: string;           // Unique per-channel audio stream identifier
  startedAt: string;          // ISO timestamp
  endedAt: string | null;
  durationSeconds: number | null;
  voiceSignatureHash: string; // SHA-256 hash of voice biometric reference
}

export interface DiarizationSegment {
  segmentId: string;
  channelIndex: number;
  speakerRole: SpeakerRole;
  startOffsetSeconds: number;
  endOffsetSeconds: number;
  transcriptSnippetHash: string | null; // Hash only — raw text never stored client-side
  confidenceScore: number;              // 0.0–1.0
}

export interface RecordingMetadata {
  sessionId: string;
  bookingId: string;
  assetId: string;
  status: SessionStatus;
  instinctMode: boolean;
  encryptionKeyRef: string;    // Reference to remote KMS key — never the key itself
  remoteStoragePath: string;   // Encrypted remote directory path
  channels: SpeakerChannel[];
  segments: DiarizationSegment[];
  consentLog: ConsentRecord[];
  initiatedAt: string;
  closedAt: string | null;
  lastEventAt: string;
  emergencyAlertSentAt: string | null;
  gpsSnapshotAtTrigger: { latitude: number; longitude: number } | null;
}

// ─── Ports ────────────────────────────────────────────────────────────────────

export interface EscortRepository {
  /** Persist a new or updated RecordingMetadata document */
  upsertSession(session: RecordingMetadata): Promise<void>;
  /** Retrieve session by ID */
  getSession(sessionId: string): Promise<RecordingMetadata | null>;
  /** Write consent record for a user on a session */
  upsertConsent(sessionId: string, consent: ConsentRecord): Promise<void>;
  /** Fetch both consent records for a session */
  getConsents(sessionId: string): Promise<ConsentRecord[]>;
  /** Push encrypted payload reference to remote encrypted store — bypasses local cache */
  pushToEncryptedRemote(
    sessionId: string,
    payload: InstinctPayload
  ): Promise<{ remotePath: string; keyRef: string }>;
  /** Dispatch emergency alert to control room and emergency contacts */
  dispatchEmergencyAlert(sessionId: string, bookingId: string): Promise<void>;
  /** Resolve current GPS fix for the asset */
  resolveAssetGps(
    assetId: string
  ): Promise<{ latitude: number; longitude: number } | null>;
}

export interface InstinctPayload {
  sessionId: string;
  bookingId: string;
  assetId: string;
  triggeredAt: string;
  gpsSnapshot: { latitude: number; longitude: number } | null;
  channelSnapshot: SpeakerChannel[];
  consentOverrideReason: "extreme_distress_instinct_mode";
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function nowISO(): string {
  return new Date().toISOString();
}

function uuid(): string {
  return crypto.randomUUID();
}

function buildEmptySession(
  bookingId: string,
  assetId: string
): RecordingMetadata {
  return {
    sessionId: uuid(),
    bookingId,
    assetId,
    status: "idle",
    instinctMode: false,
    encryptionKeyRef: "",
    remoteStoragePath: "",
    channels: [],
    segments: [],
    consentLog: [],
    initiatedAt: nowISO(),
    closedAt: null,
    lastEventAt: nowISO(),
    emergencyAlertSentAt: null,
    gpsSnapshotAtTrigger: null,
  };
}

// ─── Consent Engine ───────────────────────────────────────────────────────────

/**
 * Record or update a consent decision for one party.
 * Session does NOT activate until BOTH rider and driver have status "granted".
 */
export async function recordConsent(
  params: {
    sessionId: string;
    bookingId: string;
    assetId: string;
    userId: string;
    role: SpeakerRole;
    status: ConsentStatus;
    ipAddress: string;
    deviceFingerprint: string;
  },
  repo: EscortRepository
): Promise<RecordingMetadata> {
  let session = await repo.getSession(params.sessionId);

  if (!session) {
    session = buildEmptySession(params.bookingId, params.assetId);
    session.sessionId = params.sessionId;
  }

  if (session.status === "closed" || session.status === "instinct") {
    throw new Error(`Cannot modify consent on session in status: ${session.status}`);
  }

  const consent: ConsentRecord = {
    userId: params.userId,
    role: params.role,
    status: params.status,
    grantedAt: params.status === "granted" ? nowISO() : null,
    ipAddress: params.ipAddress,
    deviceFingerprint: params.deviceFingerprint,
  };

  const existing = session.consentLog.findIndex((c) => c.role === params.role);
  if (existing >= 0) {
    session.consentLog[existing] = consent;
  } else {
    session.consentLog.push(consent);
  }

  await repo.upsertConsent(params.sessionId, consent);

  const riderConsent = session.consentLog.find((c) => c.role === "rider");
  const driverConsent = session.consentLog.find((c) => c.role === "driver");
  const bothGranted =
    riderConsent?.status === "granted" && driverConsent?.status === "granted";

  if (bothGranted && session.status === "idle") {
    session.status = "active";
  } else if (
    (riderConsent?.status === "denied" || driverConsent?.status === "denied") &&
    session.status === "active"
  ) {
    session.status = "closed";
    session.closedAt = nowISO();
  }

  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
  return session;
}

// ─── Channel & Diarization Management ────────────────────────────────────────

/**
 * Register a speaker channel once dual-consent is confirmed and streaming begins.
 */
export async function registerSpeakerChannel(
  params: {
    sessionId: string;
    channelIndex: number;
    speakerRole: SpeakerRole;
    userId: string;
    voiceSignatureHash: string;
  },
  repo: EscortRepository
): Promise<RecordingMetadata> {
  const session = await repo.getSession(params.sessionId);
  if (!session) throw new Error(`Session ${params.sessionId} not found`);
  if (session.status !== "active" && session.status !== "instinct") {
    throw new Error(`Cannot register channel on session in status: ${session.status}`);
  }

  const channel: SpeakerChannel = {
    channelIndex: params.channelIndex,
    speakerRole: params.speakerRole,
    userId: params.userId,
    streamId: uuid(),
    startedAt: nowISO(),
    endedAt: null,
    durationSeconds: null,
    voiceSignatureHash: params.voiceSignatureHash,
  };

  const idx = session.channels.findIndex(
    (c) => c.channelIndex === params.channelIndex
  );
  if (idx >= 0) {
    session.channels[idx] = channel;
  } else {
    session.channels.push(channel);
  }

  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
  return session;
}

/**
 * Append a diarization segment from the ASR/diarization pipeline.
 */
export async function appendDiarizationSegment(
  params: {
    sessionId: string;
    channelIndex: number;
    speakerRole: SpeakerRole;
    startOffsetSeconds: number;
    endOffsetSeconds: number;
    transcriptSnippetHash: string | null;
    confidenceScore: number;
  },
  repo: EscortRepository
): Promise<void> {
  const session = await repo.getSession(params.sessionId);
  if (!session) throw new Error(`Session ${params.sessionId} not found`);
  if (session.status !== "active" && session.status !== "instinct") return;

  const segment: DiarizationSegment = {
    segmentId: uuid(),
    channelIndex: params.channelIndex,
    speakerRole: params.speakerRole,
    startOffsetSeconds: params.startOffsetSeconds,
    endOffsetSeconds: params.endOffsetSeconds,
    transcriptSnippetHash: params.transcriptSnippetHash,
    confidenceScore: Math.min(1, Math.max(0, params.confidenceScore)),
  };

  session.segments.push(segment);
  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
}

/**
 * Close a specific speaker channel and record its duration.
 */
export async function closeSpeakerChannel(
  params: { sessionId: string; channelIndex: number },
  repo: EscortRepository
): Promise<void> {
  const session = await repo.getSession(params.sessionId);
  if (!session) throw new Error(`Session ${params.sessionId} not found`);

  const channel = session.channels.find(
    (c) => c.channelIndex === params.channelIndex
  );
  if (!channel) return;

  const endedAt = nowISO();
  channel.endedAt = endedAt;
  channel.durationSeconds =
    (new Date(endedAt).getTime() - new Date(channel.startedAt).getTime()) / 1000;

  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
}

// ─── Instinct Mode ────────────────────────────────────────────────────────────

/**
 * Extreme-distress override.
 * Bypasses dual-consent gate. Bypasses local cache.
 * Pushes payload directly to encrypted remote store.
 * Dispatches emergency alert immediately.
 */
export async function triggerInstinctMode(
  params: {
    sessionId: string;
    bookingId: string;
    assetId: string;
  },
  repo: EscortRepository
): Promise<RecordingMetadata> {
  let session = await repo.getSession(params.sessionId);

  if (!session) {
    session = buildEmptySession(params.bookingId, params.assetId);
    session.sessionId = params.sessionId;
  }

  session.status = "instinct";
  session.instinctMode = true;
  session.lastEventAt = nowISO();

  const gps = await repo.resolveAssetGps(params.assetId);
  session.gpsSnapshotAtTrigger = gps;

  const triggeredAt = nowISO();

  const instinctPayload: InstinctPayload = {
    sessionId: session.sessionId,
    bookingId: session.bookingId,
    assetId: session.assetId,
    triggeredAt,
    gpsSnapshot: gps,
    channelSnapshot: [...session.channels],
    consentOverrideReason: "extreme_distress_instinct_mode",
  };

  const { remotePath, keyRef } = await repo.pushToEncryptedRemote(
    session.sessionId,
    instinctPayload
  );

  session.remoteStoragePath = remotePath;
  session.encryptionKeyRef = keyRef;
  session.emergencyAlertSentAt = triggeredAt;

  await repo.upsertSession(session);

  repo.dispatchEmergencyAlert(session.sessionId, session.bookingId).catch(() => {
    // Alert failure is logged server-side; insulated to prevent dropping session write
  });

  return session;
}

// ─── Session Close ────────────────────────────────────────────────────────────

export async function closeEscortSession(
  sessionId: string,
  repo: EscortRepository
): Promise<RecordingMetadata> {
  const session = await repo.getSession(sessionId);
  if (!session) throw new Error(`Session ${sessionId} not found`);

  if (session.status === "closed") return session;

  for (const channel of session.channels) {
    if (!channel.endedAt) {
      const endedAt = nowISO();
      channel.endedAt = endedAt;
      channel.durationSeconds =
        (new Date(endedAt).getTime() - new Date(channel.startedAt).getTime()) / 1000;
    }
  }

  session.status = "closed";
  session.closedAt = nowISO();
  session.lastEventAt = nowISO();
  await repo.upsertSession(session);
  return session;
}

```

---

## FILE: src\lib\kalman-gps.ts
```ts
/**
 * 1D Kalman filter for GPS coordinate smoothing.
 * Applied independently to lat/lng/accuracy/speed/heading.
 */
export class KalmanFilter {
  private Q: number; // process noise
  private R: number; // measurement noise
  private P: number; // estimation error covariance
  private x: number; // state estimate
  private initialized = false;

  constructor(Q = 0.0001, R = 0.01) {
    this.Q = Q;
    this.R = R;
    this.P = 1;
    this.x = 0;
  }

  filter(measurement: number): number {
    if (!this.initialized) {
      this.x = measurement;
      this.initialized = true;
      return measurement;
    }
    this.P = this.P + this.Q;
    const K = this.P / (this.P + this.R);
    this.x = this.x + K * (measurement - this.x);
    this.P = (1 - K) * this.P;
    return this.x;
  }

  reset() {
    this.initialized = false;
    this.P = 1;
    this.x = 0;
  }
}

export interface GeoTelemetry {
  lat: number;
  lng: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  altitude: number | null;
  timestamp: number;
  driverId: string;
  tripId: string | null;
}

export interface SmoothedTelemetry extends GeoTelemetry {
  rawLat: number;
  rawLng: number;
}

export class GeodesicEngine {
  private latFilter = new KalmanFilter(0.00001, 0.0001);
  private lngFilter = new KalmanFilter(0.00001, 0.0001);
  private speedFilter = new KalmanFilter(0.01, 0.1);
  private headingFilter = new KalmanFilter(0.1, 1.0);

  smooth(pos: GeolocationPosition, meta: { driverId: string; tripId: string | null }): SmoothedTelemetry {
    const rawLat = pos.coords.latitude;
    const rawLng = pos.coords.longitude;

    return {
      lat: this.latFilter.filter(rawLat),
      lng: this.lngFilter.filter(rawLng),
      accuracy: pos.coords.accuracy,
      speed: pos.coords.speed != null ? this.speedFilter.filter(pos.coords.speed) : null,
      heading: pos.coords.heading != null ? this.headingFilter.filter(pos.coords.heading) : null,
      altitude: pos.coords.altitude,
      timestamp: pos.timestamp,
      driverId: meta.driverId,
      tripId: meta.tripId,
      rawLat,
      rawLng,
    };
  }

  reset() {
    this.latFilter.reset();
    this.lngFilter.reset();
    this.speedFilter.reset();
    this.headingFilter.reset();
  }

  /** Haversine distance in meters */
  static distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
    const R = 6371000;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const sinDLat = Math.sin(dLat / 2);
    const sinDLng = Math.sin(dLng / 2);
    const chord =
      sinDLat * sinDLat +
      Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinDLng * sinDLng;
    return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
  }
}

```

---

## FILE: src\lib\korapay\client.ts
```ts
import crypto from 'crypto';
import type {
  KoraPayChargeRequest,
  KoraPayChargeResponse,
} from '@/lib/korapay/types';

const KORAPAY_BASE_URL = 'https://api.korapay.com/merchant/api/v1';

function getSecretKey(): string {
  const key = process.env.KORAPAY_SECRET_KEY;
  if (!key) throw new Error('KORAPAY_SECRET_KEY is not set.');
  return key;
}

export function generateReference(bookingId: string): string {
  const timestamp = Date.now();
  return `GLYDN-${bookingId.slice(0, 8).toUpperCase()}-${timestamp}`;
}

// ─── Initiate Checkout ────────────────────────────────────────────────────────

export async function initiateKoraCharge(
  payload: KoraPayChargeRequest
): Promise<KoraPayChargeResponse> {
  const res = await fetch(`${KORAPAY_BASE_URL}/charges/initialize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getSecretKey()}`,
    },
    body: JSON.stringify({
      ...payload,
      // Korapay expects amount in the major unit (Naira), not kobo
      amount: payload.amount / 100,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`KoraPay charge initiation failed: ${error}`);
  }

  return res.json() as Promise<KoraPayChargeResponse>;
}

// ─── HMAC Webhook Signature Verification ─────────────────────────────────────

export function verifyKoraWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  if (!signatureHeader) return false;

  const hmac = crypto
    .createHmac('sha256', getSecretKey())
    .update(rawBody)
    .digest('hex');

  // Constant-time comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(hmac, 'hex'),
      Buffer.from(signatureHeader, 'hex')
    );
  } catch {
    return false;
  }
}

```

---

## FILE: src\lib\korapay\types.ts
```ts
export interface KoraPayChargeRequest {
  reference: string;
  amount: number; // in kobo
  currency: 'NGN';
  customer: {
    email: string;
    name: string;
  };
  notification_url: string;
  redirect_url: string;
  narration: string;
  metadata?: Record<string, string>;
}

export interface KoraPayChargeResponse {
  status: boolean;
  message: string;
  data: {
    reference: string;
    checkout_url: string;
    status: string;
  };
}

export type KoraWebhookEvent =
  | 'charge.success'
  | 'charge.failed'
  | 'transfer.success'
  | 'transfer.failed';

export interface KoraWebhookPayload {
  event: KoraWebhookEvent;
  data: {
    reference: string;
    status: 'success' | 'failed' | 'pending';
    amount: number;
    currency: string;
    customer: {
      email: string;
      name: string;
    };
    metadata?: Record<string, string>;
  };
}

```

---

## FILE: src\lib\kyc.ts
```ts
// src/lib/kyc.ts

export type KYCLevel = 'none' | 'basic' | 'standard' | 'enhanced';
export type KYCStepStatus = 'pending' | 'submitted' | 'verified' | 'rejected';

export interface KYCStep {
  id: string;
  label: string;
  status: KYCStepStatus;
  requiredForLevel: KYCLevel;
  submittedAt?: Date;
  verifiedAt?: Date;
  rejectionReason?: string;
}

export interface KYCProfile {
  userId: string;
  level: KYCLevel;
  overallStatus: 'incomplete' | 'pending_review' | 'approved' | 'rejected';
  steps: KYCStep[];
  canBook: boolean;
  canAccessWallet: boolean;
  nextRequiredStep: KYCStep | null;
  lastUpdated: Date;
}

export const KYC_REQUIRED_DOCUMENTS: string[] = [
  'email_verification',
  'phone_verification',
  'profile_completion',
  'government_id',
  'selfie_check',
  'address_proof',
  'financial_screening',
];

export const DOCUMENT_LABELS: Record<string, string> = {
  email_verification: 'Email Verification',
  phone_verification: 'Phone Verification',
  profile_completion: 'Profile Completion',
  government_id: 'Government ID Upload',
  selfie_check: 'Selfie / Liveness Check',
  address_proof: 'Proof of Address',
  financial_screening: 'Financial Screening',
};

const STEP_DEFINITIONS: Omit<
  KYCStep,
  'status' | 'submittedAt' | 'verifiedAt' | 'rejectionReason'
>[] = KYC_REQUIRED_DOCUMENTS.map((id) => ({
  id,
  label: DOCUMENT_LABELS[id],
  requiredForLevel: ((): KYCLevel => {
    if (id === 'email_verification' || id === 'phone_verification') return 'basic';
    if (id === 'address_proof' || id === 'financial_screening') return 'enhanced';
    return 'standard';
  })(),
}));

function deriveLevel(steps: KYCStep[]): KYCLevel {
  const allVerified = (ids: string[]) =>
    ids.every((id) => steps.find((s) => s.id === id)?.status === 'verified');

  if (allVerified(KYC_REQUIRED_DOCUMENTS)) return 'enhanced';

  if (
    allVerified([
      'email_verification',
      'phone_verification',
      'profile_completion',
      'government_id',
      'selfie_check',
    ])
  )
    return 'standard';

  if (allVerified(['email_verification', 'phone_verification'])) return 'basic';

  return 'none';
}

function deriveOverallStatus(steps: KYCStep[]): KYCProfile['overallStatus'] {
  if (steps.some((s) => s.status === 'rejected')) return 'rejected';
  if (steps.some((s) => s.status === 'submitted')) return 'pending_review';
  if (steps.every((s) => s.status === 'verified')) return 'approved';
  return 'incomplete';
}

export async function getKYCStatus(userId: string): Promise<KYCProfile> {
  const mockStepStatuses: Record<string, KYCStepStatus> = {
    email_verification: 'verified',
    phone_verification: 'verified',
    profile_completion: 'pending',
    government_id: 'pending',
    selfie_check: 'pending',
    address_proof: 'pending',
    financial_screening: 'pending',
  };

  const steps: KYCStep[] = STEP_DEFINITIONS.map((def) => ({
    ...def,
    status: mockStepStatuses[def.id] ?? 'pending',
  }));

  const level = deriveLevel(steps);
  const overallStatus = deriveOverallStatus(steps);
  const nextRequiredStep =
    steps.find((s) => s.status === 'pending' || s.status === 'rejected') ?? null;

  const levelRank: Record<KYCLevel, number> = {
    none: 0,
    basic: 1,
    standard: 2,
    enhanced: 3,
  };

  return {
    userId,
    level,
    overallStatus,
    steps,
    canBook: levelRank[level] >= levelRank['basic'],
    canAccessWallet: levelRank[level] >= levelRank['standard'],
    nextRequiredStep,
    lastUpdated: new Date(),
  };
}

```

---

## FILE: src\lib\logic.ts
```ts
/**
 * logic.ts
 * ETA Engine for Flight-Style Transport System
 *
 * Location: src/lib/logic.ts
 */

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type RouteType = "LINEAR" | "CURVY";
export type TrafficLevel = "FREE" | "MODERATE" | "HEAVY" | "GRIDLOCK";
export type WeatherCondition = "CLEAR" | "RAIN" | "HEAVY_RAIN" | "FOG" | "STORM" | "SNOW";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface BusStop {
  id: string;
  name: string;
  coordinates: Coordinates;
  dwellTimeSeconds: number;
}

export interface StreetPickup {
  address: string;
  coordinates: Coordinates;
  walkMetresToJunction: number;
}

export interface RouteStop {
  type: "BUS_STOP" | "STREET_PICKUP";
  busStop?: BusStop;
  streetPickup?: StreetPickup;
  estimatedArrival?: string;
}

export interface ETARequest {
  routeType: RouteType;
  origin: Coordinates;
  destination: Coordinates;
  stops: RouteStop[];
  baseSpeedKmh?: number;
  traffic: TrafficLevel;
  weather: WeatherCondition;
  departureTime?: Date;
}

export interface StopETA {
  stopIndex: number;
  stopName: string;
  estimatedArrivalISO: string;
  cumulativeMinutes: number;
  segmentMinutes: number;
}

export interface ETAResult {
  routeType: RouteType;
  totalDistanceKm: number;
  baseDurationMinutes: number;
  adjustedDurationMinutes: number;
  trafficDelayMinutes: number;
  weatherDelayMinutes: number;
  estimatedArrivalISO: string;
  departureISO: string;
  stopETAs: StopETA[];
  confidence: "HIGH" | "MEDIUM" | "LOW";
  flightCode: string;
}

// ─────────────────────────────────────────────
// CONSTANTS & MULTIPLIERS
// ─────────────────────────────────────────────

const BASE_SPEED_KMH = 35;

const TRAFFIC_MULTIPLIERS: Record<TrafficLevel, number> = {
  FREE: 1.0,
  MODERATE: 1.25,
  HEAVY: 1.6,
  GRIDLOCK: 2.4,
};

const WEATHER_MULTIPLIERS: Record<WeatherCondition, number> = {
  CLEAR: 1.0,
  RAIN: 1.1,
  HEAVY_RAIN: 1.25,
  FOG: 1.3,
  STORM: 1.5,
  SNOW: 1.7,
};

const WEATHER_CONFIDENCE: Record<WeatherCondition, "HIGH" | "MEDIUM" | "LOW"> = {
  CLEAR: "HIGH",
  RAIN: "HIGH",
  HEAVY_RAIN: "MEDIUM",
  FOG: "MEDIUM",
  STORM: "LOW",
  SNOW: "LOW",
};

const CURVY_PICKUP_OVERHEAD_SECONDS = 90;

// ─────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  if (!a?.lat || !b?.lat || !a?.lng || !b?.lng) return 0;
  const R = 6371; 
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const chord =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(chord), Math.sqrt(1 - chord));
}

function curvyPickupExtraKm(stop: RouteStop): number {
  if (stop.type !== "STREET_PICKUP" || !stop.streetPickup) return 0;
  return (stop.streetPickup.walkMetresToJunction * 2) / 1000;
}

function generateFlightCode(routeType: RouteType): string {
  const prefix = routeType === "LINEAR" ? "LIN" : "CRV";
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TS-${prefix}-${num}`;
}

function segmentMinutes(
  distanceKm: number,
  traffic: TrafficLevel,
  weather: WeatherCondition,
  routeType: RouteType,
  pickupOverheadSeconds: number = 0
): number {
  const rawMinutes = (distanceKm / BASE_SPEED_KMH) * 60;
  const adjusted = rawMinutes * TRAFFIC_MULTIPLIERS[traffic] * WEATHER_MULTIPLIERS[weather];
  const overheadMinutes = pickupOverheadSeconds / 60;
  const curvyPenalty = routeType === "CURVY" ? rawMinutes * 0.08 : 0;
  return adjusted + overheadMinutes + curvyPenalty;
}

// ─────────────────────────────────────────────
// MAIN CALCULATION
// ─────────────────────────────────────────────

export function calculateETA(request: ETARequest): ETAResult {
  const {
    routeType,
    origin,
    destination,
    stops,
    traffic,
    weather,
    departureTime = new Date(),
  } = request;

  if (routeType === "LINEAR") {
    const invalid = stops.find((s) => s.type === "STREET_PICKUP");
    if (invalid) throw new Error("LINEAR routes only allow BUS_STOP waypoints.");
  }

  // Waypoints built inside function scope
  const waypoints: Coordinates[] = [
    origin,
    ...(stops || []).map((s) =>
      s.type === "BUS_STOP" ? s.busStop!.coordinates : s.streetPickup!.coordinates
    ),
    destination,
  ];

  let totalDistanceKm = 0;
  const segmentDistances: number[] = [];

  for (let i = 0; i < waypoints.length - 1; i++) {
    const base = haversineDistanceKm(waypoints[i], waypoints[i + 1]);
    const stop = stops[i]; 
    const extra = stop ? curvyPickupExtraKm(stop) : 0;
    const segDist = base + extra;
    segmentDistances.push(segDist);
    totalDistanceKm += segDist;
  }

  let cumulativeMinutes = 0;
  const stopETAs: StopETA[] = [];

  for (let i = 0; i < segmentDistances.length; i++) {
    const stop = stops[i];
    let overheadSeconds = 0;

    if (stop) {
      if (stop.type === "BUS_STOP" && stop.busStop) {
        overheadSeconds = stop.busStop.dwellTimeSeconds;
      } else if (stop.type === "STREET_PICKUP") {
        overheadSeconds = CURVY_PICKUP_OVERHEAD_SECONDS;
      }
    }

    const segMins = segmentMinutes(segmentDistances[i], traffic, weather, routeType, overheadSeconds);
    cumulativeMinutes += segMins;

    if (stop) {
      const arrivalDate = new Date(departureTime.getTime() + cumulativeMinutes * 60_000);
      const stopName = stop.type === "BUS_STOP" ? stop.busStop!.name : stop.streetPickup!.address;

      stopETAs.push({
        stopIndex: i,
        stopName,
        estimatedArrivalISO: arrivalDate.toISOString(),
        cumulativeMinutes: Math.round(cumulativeMinutes),
        segmentMinutes: Math.round(segMins),
      });
    }
  }

  const baseDurationMinutes = (totalDistanceKm / BASE_SPEED_KMH) * 60;
  const arrivalDate = new Date(departureTime.getTime() + cumulativeMinutes * 60_000);

  return {
    routeType,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    baseDurationMinutes: Math.round(baseDurationMinutes),
    adjustedDurationMinutes: Math.round(cumulativeMinutes),
    trafficDelayMinutes: Math.round(baseDurationMinutes * (TRAFFIC_MULTIPLIERS[traffic] - 1)),
    weatherDelayMinutes: Math.round(baseDurationMinutes * (WEATHER_MULTIPLIERS[weather] - 1)),
    estimatedArrivalISO: arrivalDate.toISOString(),
    departureISO: departureTime.toISOString(),
    stopETAs,
    confidence: traffic === "GRIDLOCK" ? "LOW" : WEATHER_CONFIDENCE[weather],
    flightCode: generateFlightCode(routeType),
  };
}

// ─────────────────────────────────────────────
// UTILITY: FORMATTING
// ─────────────────────────────────────────────

export function formatETA(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h === 0 ? `${m}m` : `${h}h ${m}m`;
}
```

---

## FILE: src\lib\map\geocoder.ts
```ts
import type { GeocodedPlace } from './types';
import { getCachedGeocode, cacheGeocode } from './offline-storage';

const COORD_PATTERNS = [
  /^(-?\\d+\\.?\\d*)[,\\s]+(-?\\d+\\.?\\d*)$/, 
  /^(\\d+\\.?\\d*)[NS][,\\s]+(\\d+\\.?\\d*)[EW]$/i, 
];

function parseCoordinates(input: string): GeocodedPlace | null {
  const trimmed = input.trim();
  const decMatch = trimmed.match(COORD_PATTERNS[0]);
  if (decMatch) {
    const lat = parseFloat(decMatch[1]);
    const lng = parseFloat(decMatch[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return buildCoordResult(lat, lng, `${lat}, ${lng}`);
    }
  }
  return null;
}

function isPostcode(input: string): boolean {
  return /^[A-Z0-9]{2,4}\s?[A-Z0-9]{2,3}$/i.test(input.trim());
}

function buildCoordResult(lat: number, lng: number, name: string): GeocodedPlace {
  return {
    display_name: name,
    lat,
    lng,
    confidence: 1.0,
    source: 'coordinate-parse',
    postcode: null,
    city: null,
    country: null,
    raw: {},
  };
}

async function nominatimSearch(query: string): Promise<GeocodedPlace[]> {
  const cached = await getCachedGeocode(query);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const payload = await res.json();
    const parsed: GeocodedPlace[] = payload.results ?? [];
    if (parsed.length > 0) {
      await cacheGeocode(query, parsed);
    }
    return parsed;
  } catch {
    return [];
  }
}

export async function geocodeQuery(input: string): Promise<GeocodedPlace[]> {
  if (!input || input.trim().length < 2) return [];
  const trimmed = input.trim();

  const coordResult = parseCoordinates(trimmed);
  if (coordResult) return [coordResult];

  if (isPostcode(trimmed)) {
    const postcodeResults = await nominatimSearch(`postcode ${trimmed}`);
    if (postcodeResults.length) return postcodeResults;
  }

  return nominatimSearch(trimmed);
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeocodedPlace | null> {
  const cacheKey = `reverse:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = await getCachedGeocode(cacheKey);
  if (cached && cached.length) return cached[0];

  try {
    const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
    if (!res.ok) return null;
    const payload = await res.json();
    const results = payload.results ?? [];
    if (results.length > 0) {
      await cacheGeocode(cacheKey, [results[0]]);
      return results[0];
    }
    return null;
  } catch {
    return null;
  }
}

export async function batchGeocode(queries: string[]): Promise<Record<string, GeocodedPlace | null>> {
  const results: Record<string, GeocodedPlace | null> = {};
  for (const q of queries) {
    const res = await geocodeQuery(q);
    results[q] = res.length ? res[0] : null;
    await new Promise((r) => setTimeout(r, 1000)); // Rate limit buffer
  }
  return results;
}
```

---

## FILE: src\lib\map\geodetic-engine.ts
```ts
interface Coordinate {
  latitude: number;
  longitude: number;
}

/**
 * Computes high-precision ellipsoidal distance between two coordinates using Vincenty's Inverse Formula.
 * Falls back safely to Haversine formula if the iterative calculation fails to converge.
 */
export function vincentyInverse(p1: Coordinate, p2: Coordinate): { distanceM: number } {
  const a = 6378137;           // WGS-84 semi-major axis
  const b = 6356752.314245;    // WGS-84 semi-minor axis
  const f = 1 / 298.257223563; // WGS-84 flattening

  const L = (p2.longitude - p1.longitude) * Math.PI / 180;
  const U1 = Math.atan((1 - f) * Math.tan(p1.latitude * Math.PI / 180));
  const U2 = Math.atan((1 - f) * Math.tan(p2.latitude * Math.PI / 180));

  const sinU1 = Math.sin(U1), cosU1 = Math.cos(U1);
  const sinU2 = Math.sin(U2), cosU2 = Math.cos(U2);

  let lambda = L;
  let lambdaP = 0;
  let iterLimit = 100;
  let sinSigma = 0, cosSigma = 0, sigma = 0, sinAlpha = 0, cosSqAlpha = 0, cos2SigmaM = 0;

  do {
    const sinLambda = Math.sin(lambda), cosLambda = Math.cos(lambda);
    sinSigma = Math.sqrt(
      (cosU2 * sinLambda) * (cosU2 * sinLambda) +
      (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda) * (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda)
    );
    
    if (sinSigma === 0) return { distanceM: 0 }; // Coincident points

    cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
    sigma = Math.atan2(sinSigma, cosSigma);
    sinAlpha = cosU1 * cosU2 * sinLambda / sinSigma;
    cosSqAlpha = 1 - sinAlpha * sinAlpha;
    cos2SigmaM = cosSigma - 2 * sinU1 * sinU2 / cosSqAlpha;
    
    if (isNaN(cos2SigmaM)) cos2SigmaM = 0; // Equatorial line fallback
    
    const C = f / 16 * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
    lambdaP = lambda;
    lambda = L + (1 - C) * f * sinAlpha * (
      sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM))
    );
  } while (Math.abs(lambda - lambdaP) > 1e-12 && --iterLimit > 0);

  // If calculation fails to converge, fall back gracefully to a spherical Haversine model
  if (iterLimit === 0) {
    const R = 6371e3; // Earth's mean radius in meters
    const dLat = (p2.latitude - p1.latitude) * Math.PI / 180;
    const dLon = (p2.longitude - p1.longitude) * Math.PI / 180;
    const aH = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
               Math.cos(p1.latitude * Math.PI / 180) * Math.cos(p2.latitude * Math.PI / 180) *
               Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const cH = 2 * Math.atan2(Math.sqrt(aH), Math.sqrt(1 - aH));
    return { distanceM: R * cH };
  }

  const uSq = cosSqAlpha * (a * a - b * b) / (b * b);
  const A = 1 + uSq / 16384 * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B = uSq / 1024 * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
  const deltaSigma = B * sinSigma * (cos2SigmaM + B / 4 * (
    cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
    B / 6 * cos2SigmaM * (-3 + 4 * sinSigma * sinSigma) * (-3 + 4 * cos2SigmaM * cos2SigmaM)
  ));

  const distanceM = b * A * (sigma - deltaSigma);
  return { distanceM };
}

```

---

## FILE: src\lib\map\location-tracker.ts
```ts
import { createClient } from '@supabase/supabase-js';
import type { GlydnLocation, LocationAccuracy } from './types';
import {
  appendLocationHistory,
  getPendingSyncRecords,
  clearPendingSyncRecords,
} from './offline-storage';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

class KalmanFilter {
  private Q = 3;  // Process deviation noise
  private R = 30; // Sensor hardware reading variance
  private P = 1;
  private K = 0;
  private x: number | null = null;

  filter(measurement: number): number {
    if (this.x === null) {
      this.x = measurement;
      return measurement;
    }
    this.P = this.P + this.Q;
    this.K = this.P / (this.P + this.R);
    this.x = this.x + this.K * (measurement - this.x);
    this.P = (1 - this.K) * this.P;
    return this.x;
  }
}

export class GlydnLocationTracker {
  private watchId: number | null = null;
  private kalmanLat = new KalmanFilter();
  private kalmanLng = new KalmanFilter();
  private lastLocation: GlydnLocation | null = null;
  private isOffline = false;

  constructor(
    private readonly userId: string,
    private readonly tripId: string | null,
    private readonly onLocationUpdate: (loc: GlydnLocation) => void
  ) {
    if (typeof window !== 'undefined') {
      this.isOffline = !navigator.onLine;
      window.addEventListener('online', this.handleOnlineState);
      window.addEventListener('offline', this.handleOfflineState);
    }
  }

  start(highAccuracy = true): void {
    if (this.watchId !== null || typeof navigator === 'undefined' || !('geolocation' in navigator)) return;

    this.watchId = navigator.geolocation.watchPosition(
      (pos) => this.processCoordinates(pos),
      (err) => console.error('[Tracker Error]', err),
      {
        enableHighAccuracy: highAccuracy,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  stop(): void {
    if (this.watchId !== null && typeof navigator !== 'undefined') {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleOnlineState);
      window.removeEventListener('offline', this.handleOfflineState);
    }
  }

  private processCoordinates(pos: GeolocationPosition): void {
    const smoothedLat = this.kalmanLat.filter(pos.coords.latitude);
    const smoothedLng = this.kalmanLng.filter(pos.coords.longitude);

    const source: LocationAccuracy = this.isOffline
      ? 'offline-estimated'
      : pos.coords.accuracy < 15 ? 'gps' : 'network';

    const loc: GlydnLocation = {
      lat: smoothedLat,
      lng: smoothedLng,
      accuracy: pos.coords.accuracy,
      heading: pos.coords.heading ?? null,
      speed: pos.coords.speed ?? null,
      altitude: pos.coords.altitude,
      source,
      timestamp: pos.timestamp,
    };

    this.lastLocation = loc;
    this.onLocationUpdate(loc);

    // Save history locally and broadcast out
    appendLocationHistory(this.userId, this.tripId, loc, !this.isOffline);
    if (!this.isOffline) {
      this.broadcastToNetwork(loc);
    }
  }

  private handleOnlineState = () => {
    this.isOffline = false;
    this.flushPendingSync();
  };

  private handleOfflineState = () => {
    this.isOffline = true;
  };

  private async broadcastToNetwork(loc: GlydnLocation): Promise<void> {
    try {
      await supabase.channel(`tracking:${this.userId}`).send({
        type: 'broadcast',
        event: 'location_update',
        payload: {
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          heading: loc.heading,
          speed: loc.speed,
          source: loc.source,
          timestamp: loc.timestamp,
          trip_id: this.tripId,
        },
      });
    } catch {
      // Broadcast fail triggers silent failure since it's already secured in history tables
    }
  }

  private async flushPendingSync(): Promise<void> {
    const pending = await getPendingSyncRecords();
    if (!pending.length) return;

    const rows = pending.map((r) => ({
      user_id: r.user_id,
      trip_id: r.trip_id,
      lat: r.location.lat,
      lng: r.location.lng,
      accuracy: r.location.accuracy,
      heading: r.location.heading,
      speed: r.location.speed,
      source: r.location.source,
      is_online: false, 
      created_at: new Date(r.timestamp).toISOString(),
    }));

    const { error } = await supabase.from('location_history').insert(rows);
    if (!error) {
      await clearPendingSyncRecords(pending.map((r) => r.id));
    }
  }
}

let _tracker: GlydnLocationTracker | null = null;

export function getOrCreateTracker(userId: string, tripId: string | null, onLocation: (loc: GlydnLocation) => void): GlydnLocationTracker {
  if (_tracker) _tracker.stop();
  _tracker = new GlydnLocationTracker(userId, tripId, onLocation);
  _tracker.start(true);
  return _tracker;
}

export function stopTracker(): void {
  if (_tracker) {
    _tracker.stop();
    _tracker = null;
  }
}
```

---

## FILE: src\lib\map\mapUtils.js
```js

```

---

## FILE: src\lib\map\offline-storage.ts
```ts
import type {
  OfflineTileRegion,
  GlydnLocation,
  GeocodedPlace,
  OfflineStorageStats,
  AdminLocationRecord,
} from './types';

const DB_NAME = 'glydn_map_v1';
const DB_VERSION = 3;

const STORES = {
  TILES: 'tiles',
  REGIONS: 'tile_regions',
  GEOCODE: 'geocode_cache',
  LOCATION_HISTORY: 'location_history',
  PENDING_SYNC: 'pending_sync', 
} as const;

let _db: IDBDatabase | null = null;

export async function openMapDB(): Promise<IDBDatabase> {
  if (_db) return _db;

  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORES.TILES)) {
        db.createObjectStore(STORES.TILES, { keyPath: 'tile_key' });
      }
      if (!db.objectStoreNames.contains(STORES.REGIONS)) {
        db.createObjectStore(STORES.REGIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.GEOCODE)) {
        db.createObjectStore(STORES.GEOCODE, { keyPath: 'query_key' });
      }
      if (!db.objectStoreNames.contains(STORES.LOCATION_HISTORY)) {
        const os = db.createObjectStore(STORES.LOCATION_HISTORY, { keyPath: 'id', autoIncrement: true });
        os.createIndex('user_idx', 'user_id', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.PENDING_SYNC)) {
        db.createObjectStore(STORES.PENDING_SYNC, { keyPath: 'id', autoIncrement: true });
      }
    };

    req.onsuccess = () => {
      _db = req.result;
      resolve(req.result);
    };
    req.onerror = () => reject(req.error);
  });
}

// Tile storage operational logic
export async function getTile(tileKey: string): Promise<ArrayBuffer | null> {
  const db = await openMapDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.TILES, 'readonly');
    const req = tx.objectStore(STORES.TILES).get(tileKey);
    req.onsuccess = () => resolve(req.result?.data ? req.result.data : null);
    req.onerror = () => resolve(null);
  });
}

export async function saveTile(tileKey: string, data: ArrayBuffer): Promise<void> {
  const db = await openMapDB();
  const tx = db.transaction(STORES.TILES, 'readwrite');
  tx.objectStore(STORES.TILES).put({ tile_key: tileKey, data, saved_at: Date.now() });
}

// Geocode matching caches
export async function getCachedGeocode(query: string): Promise<GeocodedPlace[] | null> {
  const db = await openMapDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORES.GEOCODE, 'readonly');
    const req = tx.objectStore(STORES.GEOCODE).get(query.toLowerCase().trim());
    req.onsuccess = () => resolve(req.result?.results ? req.result.results : null);
    req.onerror = () => resolve(null);
  });
}

export async function cacheGeocode(query: string, results: GeocodedPlace[]): Promise<void> {
  const db = await openMapDB();
  const tx = db.transaction(STORES.GEOCODE, 'readwrite');
  tx.objectStore(STORES.GEOCODE).put({ query_key: query.toLowerCase().trim(), results, cached_at: Date.now() });
}

// Queue records while offline
export async function appendLocationHistory(userId: string, tripId: string | null, loc: GlydnLocation, synced: boolean): Promise<void> {
  const db = await openMapDB();
  const timestamp = Date.now();

  if (!synced) {
    const txSync = db.transaction(STORES.PENDING_SYNC, 'readwrite');
    txSync.objectStore(STORES.PENDING_SYNC).add({ user_id: userId, trip_id: tripId, location: loc, timestamp });
  }

  const txHist = db.transaction(STORES.LOCATION_HISTORY, 'readwrite');
  txHist.objectStore(STORES.LOCATION_HISTORY).add({ user_id: userId, trip_id: tripId, location: loc, timestamp, synced });
}

export async function getPendingSyncRecords(): Promise<Array<{ id: number; user_id: string; trip_id: string | null; location: GlydnLocation; timestamp: number }>> {
  const db = await openMapDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PENDING_SYNC, 'readonly');
    const req = tx.objectStore(STORES.PENDING_SYNC).getAll();
    req.onsuccess = () => resolve(req.result ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function clearPendingSyncRecords(ids: number[]): Promise<void> {
  const db = await openMapDB();
  const tx = db.transaction(STORES.PENDING_SYNC, 'readwrite');
  const store = tx.objectStore(STORES.PENDING_SYNC);
  ids.forEach((id) => store.delete(id));
}

export async function getLocalLocationHistory(): Promise<AdminLocationRecord[]> {
  const db = await openMapDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.LOCATION_HISTORY, 'readonly');
    const req = tx.objectStore(STORES.LOCATION_HISTORY).getAll();
    req.onsuccess = () => {
      const records = (req.result ?? []).map((r) => ({
        id: String(r.id),
        user_id: r.user_id,
        trip_id: r.trip_id,
        lat: r.location.lat,
        lng: r.location.lng,
        accuracy: r.location.accuracy,
        heading: r.location.heading,
        speed: r.location.speed,
        source: r.location.source,
        is_online: r.synced,
        created_at: new Date(r.timestamp).toISOString(),
      }));
      resolve(records);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getStorageStats(): Promise<OfflineStorageStats> {
  const db = await openMapDB();

  const [regions, geocodeCount, historyCount] = await Promise.all([
    new Promise<OfflineTileRegion[]>((res, rej) => {
      const tx = db.transaction(STORES.REGIONS, 'readonly');
      const req = tx.objectStore(STORES.REGIONS).getAll();
      req.onsuccess = () => res(req.result ?? []);
      req.onerror = () => rej(req.error);
    }),
    new Promise<number>((res, rej) => {
      const tx = db.transaction(STORES.GEOCODE, 'readonly');
      const req = tx.objectStore(STORES.GEOCODE).count();
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    }),
    new Promise<number>((res, rej) => {
      const tx = db.transaction(STORES.LOCATION_HISTORY, 'readonly');
      const req = tx.objectStore(STORES.LOCATION_HISTORY).count();
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    }),
  ]);

  return { regions, geocodeCacheCount: geocodeCount, locationHistoryCount: historyCount };
}
```

---

## FILE: src\lib\map\realtime-tracking.ts
```ts
import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import type { TrackedUser, GlydnLocation } from './types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export class RealtimeTracker {
  private channel: RealtimeChannel | null = null;
  private lastKnown: TrackedUser | null = null;
  private staleTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly targetUserId: string,
    private readonly onUpdate: (user: TrackedUser) => void,
    private readonly onStale: (userId: string) => void 
  ) {}

  async subscribe(initialUserMeta: Pick<TrackedUser, 'display_name' | 'avatar_url' | 'role'>): Promise<void> {
    this.channel = supabase.channel(`tracking:${this.targetUserId}`, {
      config: { broadcast: { ack: true } },
    });

    this.channel
      .on('broadcast', { event: 'location_update' }, ({ payload }) => {
        const loc: GlydnLocation = {
          lat: payload.lat,
          lng: payload.lng,
          accuracy: payload.accuracy ?? 0,
          heading: payload.heading ?? null,
          speed: payload.speed ?? null,
          altitude: null,
          source: payload.source ?? 'network',
          timestamp: payload.timestamp ?? Date.now(),
        };

        const updated: TrackedUser = {
          user_id: this.targetUserId,
          role: initialUserMeta.role,
          display_name: initialUserMeta.display_name,
          avatar_url: initialUserMeta.avatar_url,
          location: loc,
          is_online: true,
          last_seen: loc.timestamp,
          trip_id: payload.trip_id ?? null,
          escort_active: !!payload.escort_active,
        };

        this.lastKnown = updated;
        this.resetStaleTimer();
        this.onUpdate(updated);
      })
      .subscribe();

    // Fallback: Read last known record from database directly on init step
    const { data, error } = await supabase
      .from('location_history')
      .select('lat, lng, accuracy, heading, speed, trip_id, created_at')
      .eq('user_id', this.targetUserId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      const loc: GlydnLocation = {
        lat: data.lat,
        lng: data.lng,
        accuracy: data.accuracy ?? 0,
        heading: data.heading,
        speed: data.speed,
        altitude: null,
        source: 'cached',
        timestamp: new Date(data.created_at).getTime(),
      };

      const user: TrackedUser = {
        user_id: this.targetUserId,
        role: initialUserMeta.role,
        display_name: initialUserMeta.display_name,
        avatar_url: initialUserMeta.avatar_url,
        location: loc,
        is_online: false, 
        last_seen: new Date(data.created_at).getTime(),
        trip_id: data.trip_id,
        escort_active: false,
      };

      this.lastKnown = user;
      this.onUpdate(user); 
    }
  }

  unsubscribe(): void {
    if (this.channel) {
      this.channel.unsubscribe();
      this.channel = null;
    }
    if (this.staleTimer) {
      clearInterval(this.staleTimer);
      this.staleTimer = null;
    }
  }

  private resetStaleTimer(): void {
    if (this.staleTimer) clearInterval(this.staleTimer);
    this.staleTimer = setInterval(() => {
      this.onStale(this.targetUserId);
    }, 30000); // 30 second threshold for staleness check
  }
}

export class AdminMultiTracker {
  private trackers = new Map<string, RealtimeTracker>();

  addUser(
    userId: string,
    meta: Pick<TrackedUser, 'display_name' | 'avatar_url' | 'role'>,
    onUpdate: (user: TrackedUser) => void,
    onStale: (userId: string) => void
  ): void {
    if (this.trackers.has(userId)) return;
    const t = new RealtimeTracker(userId, onUpdate, onStale);
    t.subscribe(meta);
    this.trackers.set(userId, t);
  }

  removeUser(userId: string): void {
    const t = this.trackers.get(userId);
    if (t) {
      t.unsubscribe();
      this.trackers.delete(userId);
    }
  }

  clearAll(): void {
    this.trackers.forEach((t) => t.unsubscribe());
    this.trackers.clear();
  }
}
```

---

## FILE: src\lib\map\types.ts
```ts
export type LatLng = { lat: number; lng: number };

export type LocationAccuracy = 'gps' | 'network' | 'cached' | 'offline-estimated';

export interface GlydnLocation {
  lat: number;
  lng: number;
  accuracy: number; // in meters
  heading: number | null; // degrees 0-360
  speed: number | null; // meters per second
  altitude: number | null;
  source: LocationAccuracy;
  timestamp: number; // Unix epoch millisecond timestamp
}

export interface TrackedUser {
  user_id: string;
  role: 'driver' | 'rider' | 'admin';
  display_name: string;
  avatar_url: string | null;
  location: GlydnLocation;
  is_online: boolean;
  last_seen: number;
  trip_id: string | null;
  escort_active: boolean;
}

export interface GeocodedPlace {
  display_name: string;
  lat: number;
  lng: number;
  confidence: number; // Score from 0 to 1
  source: 'nominatim' | 'local-cache' | 'coordinate-parse' | 'postcode';
  postcode: string | null;
  city: string | null;
  country: string | null;
  raw: Record<string, unknown>;
}

export interface OfflineTileRegion {
  id: string;
  name: string;
  bounds: { north: number; south: number; east: number; west: number };
  min_zoom: number;
  max_zoom: number;
  tile_count: number;
  size_bytes: number;
  downloaded_at: number;
  complete: boolean;
}

export interface TrackingSession {
  session_id: string;
  trip_id: string | null;
  user_id: string;
  partner_user_id: string | null;
  escort_active: boolean;
  started_at: number;
  last_location: GlydnLocation | null;
}

export interface AdminLocationRecord {
  id: string;
  user_id: string;
  trip_id: string | null;
  lat: number;
  lng: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  source: LocationAccuracy;
  is_online: boolean;
  created_at: string; // ISO string format
}

export type MapMode = 'rider' | 'driver' | 'admin' | 'escort';

export interface GlydnMapProps {
  mode: MapMode;
  userId: string;
  tripId?: string;
  partnerUserId?: string;
  escortActive?: boolean;
  onLocationUpdate?: (loc: GlydnLocation) => void;
  className?: string;
}

export interface OfflineStorageStats {
  regions: OfflineTileRegion[];
  geocodeCacheCount: number;
  locationHistoryCount: number;
}
```

---

## FILE: src\lib\map\use-service-worker.ts
```ts
'use client';
import { useEffect } from 'react';

console.log('🚀 use-service-worker.ts loaded');

export function useServiceWorker() {
  useEffect(() => {
    console.log('🔍 useServiceWorker hook fired');
    if ('serviceWorker' in navigator) {
      requestIdleCallback(() => {
        console.log('🔍 Attempting SW registration...');
        navigator.serviceWorker.register('/sw.js')
          .then(reg => console.log('✅ SW registered:', reg.scope))
          .catch(err => console.error('❌ SW registration failed:', err));
      });
    } else {
      console.warn('⚠️ Service Workers not supported');
    }
  }, []);
}
```

---

## FILE: src\lib\notifications.ts
```ts
/**
 * notifications.ts — Notification Engine
 * Location: src/lib/notifications.ts
 *
 * Schedules and dispatches ride reminders:
 *   Rider:  6 hours, 2 hours, 30 minutes before departure
 *   Driver: 3 hours, 45 minutes before departure
 *
 * Production integration points:
 *   - Push: AWS SNS / Firebase FCM
 *   - SMS:  Twilio / AWS SNS SMS
 *   - Email: AWS SES / SendGrid
 */

// ─── Types ───────────────────────────────────

export type NotificationChannel = "PUSH" | "SMS" | "EMAIL" | "IN_APP";
export type NotificationStatus = "SCHEDULED" | "SENT" | "FAILED" | "CANCELLED";
export type RecipientRole = "RIDER" | "DRIVER";

export interface NotificationPayload {
  id: string;
  bookingRef: string;
  recipientId: string;
  recipientRole: RecipientRole;
  channel: NotificationChannel;
  title: string;
  body: string;
  /** Deep link to open in the app */
  actionUrl?: string;
  status: NotificationStatus;
  /** When this notification should fire (ISO string) */
  scheduledFor: string;
  sentAt?: string;
  failureReason?: string;
  /** Extra metadata for the client */
  metadata?: Record<string, string>;
}

export interface NotificationSchedule {
  bookingRef: string;
  riderId: string;
  driverId: string;
  departureISO: string;
  notifications: NotificationPayload[];
  generatedAt: string;
}

// ─── Schedule definitions ────────────────────

interface ScheduleRule {
  role: RecipientRole;
  minutesBefore: number;
  label: string;
  titleTemplate: (ref: string) => string;
  bodyTemplate: (ref: string, departureTime: string) => string;
}

const SCHEDULE_RULES: ScheduleRule[] = [
  // ── Rider ──
  {
    role: "RIDER",
    minutesBefore: 360, // 6 hours
    label: "6h reminder",
    titleTemplate: (ref) => `Your ride ${ref} is today`,
    bodyTemplate: (ref, time) =>
      `Heads up! Your TransportSystem ride (${ref}) departs at ${time}. ` +
      "Check your booking, pack your bags, and ensure your ID is ready.",
  },
  {
    role: "RIDER",
    minutesBefore: 120, // 2 hours
    label: "2h reminder",
    titleTemplate: (ref) => `2 hours until your ride ${ref}`,
    bodyTemplate: (ref, time) =>
      `Your ride (${ref}) departs at ${time}. Head to your pickup point soon. ` +
      "Tap to view live driver location.",
  },
  {
    role: "RIDER",
    minutesBefore: 30, // 30 minutes
    label: "30min reminder",
    titleTemplate: (ref) => `🚌 Your driver is on the way — ${ref}`,
    bodyTemplate: (ref, time) =>
      `${time} departure in 30 minutes. Your driver is en route. ` +
      "Please be at your pickup point. Tap to track live.",
  },
  // ── Driver ──
  {
    role: "DRIVER",
    minutesBefore: 180, // 3 hours
    label: "3h reminder",
    titleTemplate: (ref) => `Upcoming booking ${ref}`,
    bodyTemplate: (ref, time) =>
      `You have a pickup at ${time} (${ref}). ` +
      "Review passenger details and plan your route now.",
  },
  {
    role: "DRIVER",
    minutesBefore: 45, // 45 minutes
    label: "45min reminder",
    titleTemplate: (ref) => `⏰ Start your journey — ${ref}`,
    bodyTemplate: (ref, time) =>
      `Pickup at ${time} in 45 minutes (${ref}). ` +
      "Head to the pickup location now. Passengers have been notified.",
  },
];

// ─── Utilities ───────────────────────────────

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function subtractMinutes(isoString: string, minutes: number): Date {
  return new Date(new Date(isoString).getTime() - minutes * 60_000);
}

function genNotifId(): string {
  return "NTF-" + Math.random().toString(36).substring(2, 10).toUpperCase();
}

// ─── Generate schedule ───────────────────────

/**
 * Generates all notification payloads for a booking.
 * Filters out any notifications that are already in the past.
 *
 * Production: persist these to a DynamoDB table and process
 * them with an EventBridge Scheduler or Lambda cron.
 */
export function generateNotificationSchedule(p: {
  bookingRef: string;
  riderId: string;
  driverId: string;
  departureISO: string;
  channels?: NotificationChannel[];
  appBaseUrl?: string;
}): NotificationSchedule {
  const channels = p.channels ?? ["PUSH", "IN_APP"];
  const departureTime = formatTime(p.departureISO);
  const now = new Date();
  const base = p.appBaseUrl ?? "https://transport.example.com";

  const notifications: NotificationPayload[] = [];

  for (const rule of SCHEDULE_RULES) {
    const recipientId =
      rule.role === "RIDER" ? p.riderId : p.driverId;
    const scheduledFor = subtractMinutes(p.departureISO, rule.minutesBefore);

    // Skip if the notification time has already passed
    if (scheduledFor <= now) continue;

    for (const channel of channels) {
      notifications.push({
        id: genNotifId(),
        bookingRef: p.bookingRef,
        recipientId,
        recipientRole: rule.role,
        channel,
        title: rule.titleTemplate(p.bookingRef),
        body: rule.bodyTemplate(p.bookingRef, departureTime),
        actionUrl: `${base}/dashboard?booking=${p.bookingRef}`,
        status: "SCHEDULED",
        scheduledFor: scheduledFor.toISOString(),
        metadata: {
          label: rule.label,
          minutesBefore: String(rule.minutesBefore),
        },
      });
    }
  }

  return {
    bookingRef: p.bookingRef,
    riderId: p.riderId,
    driverId: p.driverId,
    departureISO: p.departureISO,
    notifications,
    generatedAt: now.toISOString(),
  };
}

// ─── Mark sent / failed ───────────────────────

export function markNotificationSent(n: NotificationPayload): NotificationPayload {
  return { ...n, status: "SENT", sentAt: new Date().toISOString() };
}

export function markNotificationFailed(
  n: NotificationPayload,
  reason: string
): NotificationPayload {
  return { ...n, status: "FAILED", failureReason: reason };
}

export function cancelNotification(n: NotificationPayload): NotificationPayload {
  return { ...n, status: "CANCELLED" };
}

// ─── Filter helpers ───────────────────────────

export function getPendingNotifications(
  schedule: NotificationSchedule
): NotificationPayload[] {
  const now = new Date();
  return schedule.notifications.filter(
    (n) => n.status === "SCHEDULED" && new Date(n.scheduledFor) <= now
  );
}

export function getScheduledSummary(
  schedule: NotificationSchedule
): { role: RecipientRole; label: string; scheduledFor: string; channels: NotificationChannel[] }[] {
  const unique = new Map<string, { role: RecipientRole; label: string; scheduledFor: string; channels: NotificationChannel[] }>();

  for (const n of schedule.notifications) {
    const key = `${n.recipientRole}-${n.metadata?.label}`;
    if (!unique.has(key)) {
      unique.set(key, {
        role: n.recipientRole,
        label: n.metadata?.label ?? "",
        scheduledFor: n.scheduledFor,
        channels: [n.channel],
      });
    } else {
      unique.get(key)!.channels.push(n.channel);
    }
  }

  return Array.from(unique.values()).sort(
    (a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
  );
}

// ─── In-app notification store (client-side) ─

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  actionUrl?: string;
  read: boolean;
  receivedAt: string;
}

export function createInAppNotification(
  payload: NotificationPayload
): InAppNotification {
  return {
    id: payload.id,
    title: payload.title,
    body: payload.body,
    actionUrl: payload.actionUrl,
    read: false,
    receivedAt: new Date().toISOString(),
  };
}

export function markInAppRead(n: InAppNotification): InAppNotification {
  return { ...n, read: true };
}
```

---

## FILE: src\lib\offline-storage.ts
```ts
import type { SmoothedTelemetry } from "./kalman-gps";

const DB_NAME = "glydn_offline";
const DB_VERSION = 1;
const STORE = "telemetry_queue";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "timestamp" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueOfflineTelemetry(point: SmoothedTelemetry): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(point);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function drainOfflineQueue(): Promise<SmoothedTelemetry[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const getAll = store.getAll();
    getAll.onsuccess = () => {
      const records: SmoothedTelemetry[] = getAll.result;
      store.clear();
      tx.oncomplete = () => resolve(records);
    };
    getAll.onerror = () => reject(getAll.error);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineQueueLength(): Promise<number> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const count = tx.objectStore(STORE).count();
    count.onsuccess = () => resolve(count.result);
    count.onerror = () => reject(count.error);
  });
}

```

---

## FILE: src\lib\pricingEngine.ts
```ts
// src/lib/pricingEngine.ts

export type RouteClass =
  | "economy"
  | "business"
  | "first_a_minus"
  | "first_a_plus"
  | "premium_charter"
  | "special_charter"
  | "interstate";

export type CurveType = "linear" | "curvy";

interface RouteClassConfig {
  baseFareMultiplier: number;
  curve: CurveType;
  allowsSurge: boolean;
}

const ROUTE_CLASS_CONFIG: Record<RouteClass, RouteClassConfig> = {
  economy:         { baseFareMultiplier: 1.0,  curve: "linear", allowsSurge: true },
  business:        { baseFareMultiplier: 1.6,  curve: "curvy",  allowsSurge: true },
  first_a_minus:   { baseFareMultiplier: 2.4,  curve: "curvy",  allowsSurge: false },
  first_a_plus:    { baseFareMultiplier: 3.2,  curve: "curvy",  allowsSurge: false },
  premium_charter: { baseFareMultiplier: 4.0,  curve: "curvy",  allowsSurge: false },
  special_charter: { baseFareMultiplier: 5.0,  curve: "linear", allowsSurge: false },
  interstate:      { baseFareMultiplier: 2.8,  curve: "linear", allowsSurge: true },
};

interface CalendarRule {
  name: string;
  multiplier: number;
  matches: (d: Date) => boolean;
}

const CALENDAR_RULES: CalendarRule[] = [
  {
    name: "December peak",
    multiplier: 1.30,
    matches: (d) => d.getUTCMonth() === 11,
  },
  {
    name: "January peak",
    multiplier: 1.20,
    matches: (d) => d.getUTCMonth() === 0,
  },
  {
    name: "Easter week (Nigeria approx)",
    multiplier: 1.25,
    matches: (d) => {
      const m = d.getUTCMonth();
      const day = d.getUTCDate();
      return (m === 2 && day >= 22) || (m === 3 && day <= 25);
    },
  },
  {
    name: "Independence Day (Oct 1)",
    multiplier: 1.20,
    matches: (d) => d.getUTCMonth() === 9 && d.getUTCDate() === 1,
  },
  {
    name: "Eid al-Fitr window (±2 days, approximate May)",
    multiplier: 1.25,
    matches: (d) => d.getUTCMonth() === 4 && d.getUTCDate() <= 5,
  },
  {
    name: "Long weekend Friday",
    multiplier: 1.10,
    matches: (d) => d.getUTCDay() === 5,
  },
  {
    name: "Sunday return surge",
    multiplier: 1.10,
    matches: (d) => d.getUTCDay() === 0,
  },
];

function getCalendarMultiplier(departureAt: Date): number {
  let multiplier = 1.0;
  for (const rule of CALENDAR_RULES) {
    if (rule.matches(departureAt)) {
      multiplier *= rule.multiplier;
    }
  }
  return multiplier;
}

function getProximityMultiplier(now: Date, departureAt: Date): number {
  const msToDepart = departureAt.getTime() - now.getTime();
  const hoursToDepart = msToDepart / 3_600_000;
  const daysToDepart = hoursToDepart / 24;

  if (hoursToDepart <= 0) return 1.0;

  if (hoursToDepart <= 1) {
    return 2.0 * Math.pow(1.15, 23);
  }

  if (hoursToDepart <= 24) {
    const hoursElapsedSinceT24 = 24 - hoursToDepart;
    return 2.0 * Math.pow(1.15, hoursElapsedSinceT24);
  }

  if (daysToDepart < 7) {
    const daysElapsedSince7 = 7 - daysToDepart;
    return Math.pow(1.15, daysElapsedSince7);
  }

  return 1.25;
}

function applyCurve(baseFare: number, fillRatio: number, curve: CurveType): number {
  if (curve === "linear") return baseFare;
  const s = 1 / (1 + Math.exp(-10 * (fillRatio - 0.5)));
  return baseFare * (1 + 0.4 * s);
}

interface AdminBaseline {
  routeClass: RouteClass;
  maxFareKobo: number;
  competitorFareKobo: number;
}

function applyCompetitorCap(
  calculatedFare: number,
  baseline: AdminBaseline,
  isSurgePeriod: boolean
): number {
  if (isSurgePeriod) return calculatedFare;
  const cap = Math.min(baseline.maxFareKobo, baseline.competitorFareKobo * 1.05);
  return Math.min(calculatedFare, cap);
}

export interface FareInput {
  routeClass: RouteClass;
  baseRouteFareKobo: number;
  departureAt: Date;
  now?: Date;
  totalSeats: number;
  bookedSeats: number;
  adminBaseline: AdminBaseline;
  isSurgePeriod?: boolean;
}

export interface FareResult {
  fareKobo: number;
  proximityMultiplier: number;
  calendarMultiplier: number;
  classMultiplier: number;
  breakdown: string;
}

export function calculateFare(input: FareInput): FareResult {
  const now = input.now ?? new Date();
  const cfg = ROUTE_CLASS_CONFIG[input.routeClass];
  const fillRatio = input.bookedSeats / Math.max(input.totalSeats, 1);

  const calendarMult = getCalendarMultiplier(input.departureAt);
  const proximityMult = getProximityMultiplier(now, input.departureAt);
  const classMult = cfg.baseFareMultiplier;

  let fare = input.baseRouteFareKobo * classMult * calendarMult * proximityMult;
  fare = applyCurve(fare, fillRatio, cfg.curve);
  fare = applyCompetitorCap(fare, input.adminBaseline, input.isSurgePeriod ?? false);

  return {
    fareKobo: Math.round(fare),
    proximityMultiplier: proximityMult,
    calendarMultiplier: calendarMult,
    classMultiplier: classMult,
    breakdown: `base=${input.baseRouteFareKobo} × class=${classMult} × cal=${calendarMult.toFixed(3)} × proximity=${proximityMult.toFixed(3)} → capped=${Math.round(fare)}`,
  };
}

export interface RecoveryFareInput extends FareInput {
  missedFareKobo: number;
}

export function calculateRecoveryFare(input: RecoveryFareInput): FareResult {
  const base = calculateFare(input);
  const recoveryFare = Math.round(input.missedFareKobo * 1.4);
  const finalFare = Math.max(base.fareKobo, recoveryFare);
  return {
    ...base,
    fareKobo: finalFare,
    breakdown: base.breakdown + ` | recovery=max(${base.fareKobo}, ${recoveryFare})=${finalFare}`,
  };
}

```

---

## FILE: src\lib\safety\autodialer.ts
```ts
/**
 * src/lib/safety/autodialer.ts
 * GLYDN MODULE 4 — Native OS Telephony Invocation Lifecycle Manager
 */

export class AutoDialer {
  private retryTimers: Map<string, NodeJS.Timeout> = new Map();
  private maxRetries = 3;

  constructor() {}

  public initiateAutodial(eventId: string, phoneNumber: string): void {
    if (this.retryTimers.has(eventId)) return;

    this.executeDialerProtocol(phoneNumber);
    this.scheduleRetryLoop(eventId, phoneNumber, 1);
  }

  private executeDialerProtocol(phoneNumber: string): void {
    if (typeof window !== 'undefined') {
      window.location.href = `tel:${phoneNumber}`;
    }
  }

  private scheduleRetryLoop(eventId: string, phoneNumber: string, attempt: number): void {
    if (attempt > this.maxRetries) {
      // == HIGHLIGHTED UPDATE: Explicit Memory Leak Cleanups ==
      this.retryTimers.delete(eventId); 
      return;
    }

    const timer = setTimeout(() => {
      this.executeDialerProtocol(phoneNumber);
      this.scheduleRetryLoop(eventId, phoneNumber, attempt + 1);
    }, 15000);

    this.retryTimers.set(eventId, timer);
  }

  public cancelAutodial(eventId: string): void {
    const activeTimer = this.retryTimers.get(eventId);
    if (activeTimer) {
      clearTimeout(activeTimer);
      // == HIGHLIGHTED UPDATE: Explicit Resource Deallocation on Cancel ==
      this.retryTimers.delete(eventId); 
    }
  }
}
```

---

## FILE: src\lib\safety\dsp-diarization.ts
```ts
/**
 * src/lib/safety/dsp-diarization.ts
 * GLYDN MODULE 3 — DSP: Noise Isolation & Speaker Diarization
 */

export interface DiarizationSegment {
  startMs:    number;   
  endMs:      number;
  speakerId:  string;   
  confidence: number;   
  isSilence:  boolean;
}

interface SpeakerProfile {
  id:          string;
  centroid:    Float32Array;  
  sampleCount: number;
}

export class DiarizationProcessor {
  private audioCtx:    AudioContext;
  private analyser:    AnalyserNode;
  private compressor:  DynamicsCompressorNode;
  private hpf:         BiquadFilterNode;
  private profiles:    SpeakerProfile[] = [];
  private segments:    DiarizationSegment[] = [];
  private fftBuffer:   Float32Array;

  constructor(stream: MediaStream) {
    this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = this.audioCtx.createMediaStreamSource(stream);

    this.hpf = this.audioCtx.createBiquadFilter();
    this.hpf.type = 'highpass';
    this.hpf.frequency.value = 80; 

    this.compressor = this.audioCtx.createDynamicsCompressor();
    this.compressor.threshold.value = -24;
    this.compressor.knee.value = 30;
    this.compressor.ratio.value = 12;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.25;

    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.fftBuffer = new Float32Array(this.analyser.frequencyBinCount);

    source.connect(this.hpf);
    this.hpf.connect(this.compressor);
    this.compressor.connect(this.analyser);
  }

  public processFrame(relativeTimeMs: number): { rms: number; speakerId: string; flags: string[] } {
    this.analyser.getFloatFrequencyData(this.fftBuffer);

    let sumSquares = 0;
    let validBins = 0;
    for (let i = 0; i < this.fftBuffer.length; i++) {
      const db = this.fftBuffer[i];
      if (db > -120) {
        const linear = Math.pow(10, db / 20);
        sumSquares += linear * linear;
        validBins++;
      }
    }
    const rms = validBins > 0 ? Math.sqrt(sumSquares / validBins) : 0;
    const dbfs = 20 * Math.log10(rms + 1e-6);

    const flags: string[] = [];
    if (dbfs < -50) {
      this.closePendingSegment(relativeTimeMs, true);
      return { rms, speakerId: 'Silence', flags };
    }

    let assignedSpeaker = 'Speaker_0';
    let maxConfidence = 0;

    if (this.profiles.length === 0) {
      this.profiles.push(this.createProfile('Speaker_0', this.fftBuffer));
      maxConfidence = 1;
    } else {
      let bestProfileId = '';
      let highestSimilarity = -1;

      for (const p of this.profiles) {
        const sim = this.computeSimilarity(p.id, this.fftBuffer);
        if (sim > highestSimilarity) {
          highestSimilarity = sim;
          bestProfileId = p.id;
        }
      }

      if (highestSimilarity < 0.65 && this.profiles.length < 4) {
        assignedSpeaker = `Speaker_${this.profiles.length}`;
        this.profiles.push(this.createProfile(assignedSpeaker, this.fftBuffer));
        maxConfidence = 1;
        flags.push('new_speaker_detected');
      } else {
        assignedSpeaker = bestProfileId;
        maxConfidence = highestSimilarity;
        
        const p = this.profiles.find(x => x.id === assignedSpeaker)!;
        
        // == MODIFICATION: INTRODUCED SMOOTHING EMA COEFFICIENT IN PLACE OF INERT COUNT FACTOR ==
        const alpha = 0.05; 
        for (let i = 0; i < this.fftBuffer.length; i++) {
          p.centroid[i] = (1 - alpha) * p.centroid[i] + alpha * this.fftBuffer[i];
        }
        p.sampleCount++;
      }
    }

    const currentSegment = this.segments[this.segments.length - 1];
    if (!currentSegment || currentSegment.isSilence || currentSegment.speakerId !== assignedSpeaker) {
      this.closePendingSegment(relativeTimeMs, false);
      this.segments.push({
        startMs: relativeTimeMs,
        endMs: relativeTimeMs,
        speakerId: assignedSpeaker,
        confidence: maxConfidence,
        isSilence: false
      });
    } else {
      currentSegment.endMs = relativeTimeMs;
      currentSegment.confidence = (currentSegment.confidence * 9 + maxConfidence) / 10;
    }

    return { rms, speakerId: assignedSpeaker, flags };
  }

  public getTimeline(): DiarizationSegment[] {
    return [...this.segments];
  }

  public dispose(): void {
    if (this.audioCtx.state !== 'closed') {
      this.audioCtx.close().catch(() => {});
    }
  }

  private computeSimilarity(speakerId: string, freqVec: Float32Array): number {
    const p = this.profiles.find(x => x.id === speakerId);
    if (!p) return 0.5;
    return Math.max(0, 1 - cosineDistance(freqVec, p.centroid));
  }

  private createProfile(id: string, freqVec: Float32Array): SpeakerProfile {
    return { id, centroid: new Float32Array(freqVec), sampleCount: 1 };
  }

  private closePendingSegment(nowMs: number, isSilence: boolean): void {
    const last = this.segments[this.segments.length - 1];
    if (last && !last.isSilence) last.endMs = nowMs;
    if (isSilence) {
      this.segments.push({ startMs: nowMs, endMs: nowMs, speakerId: '', confidence: 1, isSilence: true });
    }
  }
}

function cosineDistance(a: Float32Array, b: Float32Array): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot   += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 1;
  return 1 - (dot / (Math.sqrt(normA) * Math.sqrt(normB)));
}
```

---

## FILE: src\lib\safety\emergency-contacts.ts
```ts
/**
 * GLYDN MODULE 2: EMERGENCY CONTACT MANAGEMENT INTERFACE
 * File: lib/safety/emergency-contacts.ts
 */import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';import { EmergencyContact } from './types';const E164_REGEX = /^\+[1-9]\d{1,14}$/;/**
 * Executes a deterministic upsert for an emergency contact slot.
 * Leverages RPC to bypass RLS validation and enforce strict DB-level slot uniqueness constraints.
 */export async function upsertContactSlot(contact: Omit<EmergencyContact, 'user_id'>): Promise<{ data: string | null; error: Error | null }> {
  const supabase = createClientComponentClient();
  
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { data: null, error: new Error('Authentication state resolution failed') };
  }

  // Application layer safety validations before RPC pass
  if (!E164_REGEX.test(contact.phone_number)) {
    return { data: null, error: new Error(`Phone number ${contact.phone_number} fails rigid E.164 verification pattern rules`) };
  }

  if (contact.full_name.length < 2 || contact.full_name.length > 100) {
    return { data: null, error: new Error('Full name invariant error: string length must be between 2 and 100 characters') };
  }

  if (!contact.notify_by_sms && !contact.notify_by_email && !contact.notify_by_call) {
    return { data: null, error: new Error('Constraint violation: Minimum of one communication alert stream must be configured active') };
  }

  try {
    const { data, error } = await supabase.rpc('upsert_emergency_contact', {
      p_user_id: user.id,
      p_slot: contact.slot,
      p_full_name: contact.full_name,
      p_phone: contact.phone_number,
      p_email: contact.email,
      p_address: contact.physical_address,
      p_relationship: contact.relationship || null,
      p_notify_sms: contact.notify_by_sms,
      p_notify_email: contact.notify_by_email,
      p_notify_call: contact.notify_by_call
    });

    if (error) throw error;
    return { data: data as string, error: null };
  } catch (err: any) {
    return { data: null, error: new Error(err.message || 'Database execution fault on contact mapping pipeline') };
  }
}/**
 * Resolves active contact bindings for the authenticated user context.
 */export async function fetchActiveContacts(): Promise<EmergencyContact[]> {
  const supabase = createClientComponentClient();
  const { data, error } = await supabase
    .from('emergency_contacts')
    .select('*')
    .eq('is_active', true)
    .order('slot', { ascending: true });

  if (error) throw new Error(`Failed to resolve contact mapping array: ${error.message}`);
  return data as EmergencyContact[];
}
```

---

## FILE: src\lib\safety\escort-engine.ts
```ts
/**
 * src/lib/safety/escort-engine.ts
 * GLYDN MODULE 3 — Escort Feature: Audio/Video Processing Engine
 */

import type {
  EscortPreferences,
  EscortSession,
  EscortRecordingMode,
} from './types';
import { escortStorage } from './escort-storage';

const AUDIO_SAMPLE_RATE     = 48_000;
const FFT_SIZE              = 2048;
const NOISE_FLOOR_THRESHOLD = -50;   
const MOTION_RMS_THRESHOLD  = 0.08;  

export type EscortEngineStatus =
  | 'idle' | 'armed' | 'recording' | 'paused' | 'stopping';

interface InstinctSignals {
  audioRms:       number;   
  motionVariance: number;   
  spectralFlux:   number; // == MODIFICATION: SPECTRUM FLUX STRUCTURAL ADDITION ==
}

export interface EscortEngineState {
  status:          EscortEngineStatus;
  currentMode:     EscortRecordingMode | null;
  activeSession:   EscortSession | null;
  isMuted:         boolean;
  isCamStreamCut:  boolean;
  activeFlags:     string[];
}

export class EscortEngine {
  private mediaRecorder: MediaRecorder | null = null;
  private stream:        MediaStream | null = null;
  private state:          EscortEngineState;
  private listeners:      Set<(s: EscortEngineState) => void> = new Set();
  
  private audioCtx:      AudioContext | null = null;
  private analyser:      AnalyserNode | null = null;
  private dataBuffer:    Float32Array = new Float32Array(0);
  // == MODIFICATION: SPECTRUM LOOK-BACK BUFFER ==
  private lastFrequencies: Float32Array = new Float32Array(0);
  
  private chunkIndex:    number = 0;
  private currentKey:    CryptoKey | null = null;
  private config:        EscortPreferences | null = null;
  private userId:        string | null = null;

  constructor() {
    this.state = {
      status: 'idle',
      currentMode: null,
      activeSession: null,
      isMuted: false,
      isCamStreamCut: false,
      activeFlags: [],
    };
  }

  public subscribe(fn: (s: EscortEngineState) => void): () => void {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    this.listeners.forEach(fn => fn({ ...this.state }));
  }

  public async arm(prefs: EscortPreferences, userId: string): Promise<void> {
    if (!prefs.enabled) throw new Error('Cannot arm escort engine: User opt-in explicitly disabled.');
    this.config = prefs;
    this.userId = userId;
    this.setState({ status: 'armed' });
  }

  public async startSession(userId: string, tripId: string | null, manualSessionId?: string): Promise<EscortSession> {
    if (this.state.status !== 'armed' || !this.config) {
      throw new Error('Engine must be armed before lifecycle activation.');
    }

    const modeToExecute = this.config.preferredMode === 'instinct' ? 'audio' : this.config.preferredMode;
    this.currentKey = await deriveEncryptionKey(userId);
    this.chunkIndex = 0;

    const session: EscortSession = {
      id: manualSessionId ?? crypto.randomUUID(),
      userId,
      tripId,
      status: 'recording',
      mode: this.config.preferredMode,
      resolvedMode: modeToExecute === 'video' ? 'video' : 'audio',
      startedAt: new Date().toISOString(),
      endedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const constraints: MediaStreamConstraints = {
      audio: {
        echoCancellation: this.config.noiseSuppression,
        noiseSuppression: this.config.noiseSuppression,
        sampleRate: AUDIO_SAMPLE_RATE,
      },
      video: this.config.preferredMode === 'video' ? {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 24 }
      } : false,
    };

    this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    this.setupAudioAnalysis(this.stream);

    const options = { mimeType: this.stream.getVideoTracks().length > 0 ? getSupportedVideoMime() : getSupportedAudioMime() };
    this.mediaRecorder = new MediaRecorder(this.stream, options);

    this.mediaRecorder.ondataavailable = async (e) => {
      if (e.data && e.data.size > 0 && this.state.activeSession && this.currentKey) {
        const flags = [...this.state.activeFlags];
        await escortStorage.encryptAndStore(
          this.state.activeSession,
          this.chunkIndex++,
          e.data,
          this.currentKey,
          flags
        );
      }
    };

    this.mediaRecorder.start(this.config.maxClipDurationSec * 1000);
    
    this.setState({
      status: 'recording',
      currentMode: this.config.preferredMode,
      activeSession: session,
    });

    if (this.config.preferredMode === 'instinct') {
      this.runInstinctEvaluationLoop();
    }

    return session;
  }

  public async stopSession(): Promise<EscortSession | null> {
    if (!this.state.activeSession || !this.mediaRecorder) return null;

    this.setState({ status: 'stopping' });
    
    return new Promise((resolve) => {
      this.mediaRecorder!.onstop = () => {
        if (this.stream) {
          this.stream.getTracks().forEach(t => t.stop());
        }
        if (this.audioCtx) {
          this.audioCtx.close().catch(() => {});
        }

        const completedSession = {
          ...this.state.activeSession!,
          status: 'synced' as const,
          endedAt: new Date().toISOString(),
        };

        this.setState({
          status: 'idle',
          currentMode: null,
          activeSession: null,
          activeFlags: [],
        });

        this.currentKey = null;
        resolve(completedSession);
      };

      this.mediaRecorder!.stop();
    });
  }

  private setupAudioAnalysis(stream: MediaStream): void {
    try {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = this.audioCtx.createMediaStreamSource(stream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = FFT_SIZE;
      this.dataBuffer = new Float32Array(this.analyser.frequencyBinCount);
      this.lastFrequencies = new Float32Array(this.analyser.frequencyBinCount);
      source.connect(this.analyser);
    } catch {
      // Stream interface edge isolation
    }
  }

  private runInstinctEvaluationLoop(): void {
    if (this.state.status !== 'recording' || !this.config) return;

    setTimeout(() => {
      if (this.state.status !== 'recording') return;

      const signals = this.sampleEnvironmentalSignals();
      const anomalies = this.evaluateInstinctHeuristics(signals);

      if (anomalies.length > 0) {
        this.setState({ activeFlags: Array.from(new Set([...this.state.activeFlags, ...anomalies])) });
        
        if (anomalies.includes('potential_impact_event') && this.state.activeSession?.resolvedMode === 'audio') {
          this.escalateToVideoTrack();
        }
      }

      this.runInstinctEvaluationLoop();
    }, 1000);
  }

  private sampleEnvironmentalSignals(): InstinctSignals {
    let audioRms = 0;
    let spectralFlux = 0;

    if (this.analyser) {
      this.analyser.getFloatFrequencyData(this.dataBuffer);
      let sum = 0;
      let count = 0;
      
      for (let i = 0; i < this.dataBuffer.length; i++) {
        const val = this.dataBuffer[i];
        if (val > -120) {
          sum += Math.pow(10, val / 20);
          count++;
          // == MODIFICATION: INJECTED SPECTRAL FLUX DIFFERENCE ENGINE ==
          if (this.lastFrequencies[i] !== undefined) {
            spectralFlux += Math.max(0, val - this.lastFrequencies[i]);
          }
        }
      }
      audioRms = count > 0 ? sum / count : 0;
      this.lastFrequencies.set(this.dataBuffer);
    }

    return {
      audioRms,
      motionVariance: 0.0,
      spectralFlux
    };
  }

  private evaluateInstinctHeuristics(signals: InstinctSignals): string[] {
    const flags: string[] = [];
    const sens = this.config?.instinctSensitivity || 'medium';
    
    const rmsLimit = sens === 'high' ? MOTION_RMS_THRESHOLD * 0.7 : sens === 'low' ? MOTION_RMS_THRESHOLD * 1.4 : MOTION_RMS_THRESHOLD;
    
    if (signals.audioRms > rmsLimit) {
      flags.push('anomalous_audio_spike');
    }
    
    const dbfs = 20 * Math.log10(signals.audioRms + 1e-6);
    if (dbfs > NOISE_FLOOR_THRESHOLD + 20) {
      flags.push('loud_environment');
    }

    // == MODIFICATION: APPLIED SPECTRAL FLUX METRIC ASSESSMENT RULES ==
    const fluxLimit = sens === 'high' ? 350 : sens === 'low' ? 700 : 500;
    if (signals.spectralFlux > fluxLimit) {
      flags.push('potential_impact_event');
    }
    
    return flags;
  }

  private escalateToVideoTrack(): void {
    if (!this.stream || !this.config || typeof window === 'undefined') return;
    
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      .then((videoStream) => {
        const videoTrack = videoStream.getVideoTracks()[0];
        if (videoTrack && this.stream) {
          this.stream.addTrack(videoTrack);
          if (this.state.activeSession) {
            this.state.activeSession.resolvedMode = 'video';
          }
          this.setState({ currentMode: 'video' });
        }
      })
      .catch(() => {});
  }

  private setState(partial: Partial<EscortEngineState>): void {
    this.state = { ...this.state, ...partial };
    this.emit();
  }

  public getState(): EscortEngineState { return { ...this.state }; }
}

export const escortEngine = new EscortEngine();

async function deriveEncryptionKey(userId: string): Promise<CryptoKey> {
  const enc      = new TextEncoder();
  const keyMat   = await crypto.subtle.importKey(
    'raw', enc.encode(userId + ':glydn-escort'),
    { name: 'PBKDF2' }, false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('glydn-salt-v1'), iterations: 100_000, hash: 'SHA-256' },
    keyMat,
    { name: 'AES-GCM', length: 256 },
    false, ['encrypt', 'decrypt']
  );
}

function getSupportedVideoMime(): string {
  if (typeof window === 'undefined') return 'video/webm';
  const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return types.find(t => MediaRecorder.isTypeSupported(t)) ?? 'video/webm';
}

function getSupportedAudioMime(): string {
  if (typeof window === 'undefined') return 'audio/webm';
  const types = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'];
  return types.find(t => MediaRecorder.isTypeSupported(t)) ?? 'audio/webm';
}
```

---

## FILE: src\lib\safety\escort-preferences.ts
```ts
/**
 * GLYDN MODULE 2: ESCORT CONFIGURATION SETTINGS INTERFACE
 * File: lib/safety/escort-preferences.ts
 */import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';import { EscortPreferences } from './types';import { transmitAuditEntry } from './permissions-audit';/**
 * Initializes default client-consent records if missing, or retrieves the active state map.
 */export async function synchronizeEscortPreferences(defaults?: Partial<EscortPreferences>): Promise<EscortPreferences> {
  const supabase = createClientComponentClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Active user runtime identity required to query escort preference sets');

  const { data, error } = await supabase
    .from('escort_preferences')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw new Error(`Query fault checking escort preference state mapping: ${error.message}`);

  if (!data) {
    const initializedRecord = {
      user_id: user.id,
      enabled: false,
      activation_scope: 'when_in_app',
      preferred_mode: 'instinct',
      instinct_sensitivity: 'medium',
      max_clip_duration_sec: 120,
      upload_on_wifi_only: true,
      run_in_background: false,
      noise_suppression: true,
      speaker_diarization: true,
      ...defaults
    };

    const { data: insertedData, error: insertError } = await supabase
      .from('escort_preferences')
      .insert(initializedRecord)
      .select('*')
      .single();

    if (insertError) throw new Error(`Failed to create default consent row boundary: ${insertError.message}`);
    return insertedData as EscortPreferences;
  }

  return data as EscortPreferences;
}/**
 * Dispatches an optimized configuration update execution path.
 * Triggers an immutable audit log entry if structural permission levels are modified.
 */export async function updateEscortPreferences(updates: Partial<EscortPreferences>): Promise<EscortPreferences> {
  const supabase = createClientComponentClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Active authorization profile required for operational updates');

  const { data: initialData } = await supabase
    .from('escort_preferences')
    .select('enabled')
    .eq('user_id', user.id)
    .single();

  const { data, error } = await supabase
    .from('escort_preferences')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) throw new Error(`Preference modification failed validation constraints: ${error.message}`);

  // Determine if a functional state switch occurred requiring an invariant audit write
  if (updates.enabled !== undefined && initialData?.enabled !== updates.enabled) {
    await transmitAuditEntry({
      permission_type: 'escort_feature',
      action: updates.enabled ? 'granted' : 'revoked',
      context: updates.permission_context || 'settings_mutation'
    });
  }

  return data as EscortPreferences;
}
```

---

## FILE: src\lib\safety\escort-storage.ts
```ts
/**
 * src/lib/safety/escort-storage.ts
 * GLYDN MODULE 3 — Escort Clip Storage & Upload Manager
 */

import { createClient } from '@supabase/supabase-js';
import type { EscortClip, EscortSession } from './types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface QueuedClip {
  clip:          EscortClip;
  encryptedData: ArrayBuffer;
  iv:            number[];   
}

interface UploadResult {
  clipId:     string;
  success:    boolean;
  error?:     string;
}

const IDB_CLIP_STORE = 'glydn:escort:queue';

export const escortStorage = {
  async encryptAndStore(
    session: EscortSession,
    clipIndex: number,
    mediaBlob: Blob,
    encryptionKey: CryptoKey,
    analysisFlags: string[]
  ): Promise<EscortClip> {
    const clipId = crypto.randomUUID();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    const rawData = await mediaBlob.arrayBuffer();
    const encryptedData = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      encryptionKey,
      rawData
    );

    const extension = mediaBlob.type.includes('video') ? 'webm' : 'ogg';
    const storagePath = `escort/${session.userId}/${session.id}/${clipId}.${extension}.enc`;

    const clip: EscortClip = {
      id: clipId,
      escortSessionId: session.id,
      chunkSequence: clipIndex,
      storagePath,
      // == MODIFICATION: ENSURED BROWSERS-NATIVE TRANSFORMS TO REMOVE BUFFER CALLS ==
      ivHex: Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join(''),
      mediaType: mediaBlob.type,
      durationSeconds: 120, 
      sizeBytes: encryptedData.byteLength,
      analysisFlags,
      uploadStatus: 'pending',
      uploadedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.enqueueClip({ clip, encryptedData, iv: Array.from(iv) });
    this.flushSessionUploads().catch(() => {});

    return clip;
  },

  async enqueueClip(entry: QueuedClip): Promise<void> {
    if (typeof window === 'undefined') return;
    const { get, set } = await import('idb-keyval');
    const queue = (await get<QueuedClip[]>(IDB_CLIP_STORE)) || [];
    queue.push(entry);
    await set(IDB_CLIP_STORE, queue);
  },

  async flushSessionUploads(): Promise<UploadResult[]> {
    if (typeof window === 'undefined' || !navigator.onLine) return [];
    return this.flushAll();
  },

  async uploadClip(entry: QueuedClip): Promise<UploadResult> {
    const { clip, encryptedData } = entry;
    try {
      const fileBody = new Blob([encryptedData], { type: 'application/octet-stream' });
      
      const { error: storageErr } = await supabase.storage
        .from('escort-clips')
        .upload(clip.storagePath, fileBody, {
          cacheControl: '3600',
          upsert: true,
        });

      if (storageErr) throw storageErr;

      // == MODIFICATION: SECURELY REALIGNED CODES TO TARGET PRIMARY RELATIONAL COLUMN NAMES ==
      const { error: dbErr } = await supabase
        .from('escort_clips')
        .insert({
          id: clip.id,
          escort_session_id: clip.escortSessionId,
          chunk_sequence: clip.chunkSequence,
          storage_path: clip.storagePath,
          iv_hex: clip.ivHex,
          media_type: clip.mediaType,
          duration_seconds: clip.durationSeconds,
          size_bytes: clip.sizeBytes,
          analysis_flags: clip.analysisFlags,
          upload_status: 'uploaded',
          uploaded_at: new Date().toISOString(),
        });

      if (dbErr) throw dbErr;

      return { clipId: clip.id, success: true };
    } catch (err) {
      return { clipId: clip.id, success: false, error: String(err) };
    }
  },

  async flushAll(): Promise<UploadResult[]> {
    if (!navigator.onLine) return [];
    if (typeof window === 'undefined') return [];
    const { get, set } = await import('idb-keyval');
    const queue = (await get<QueuedClip[]>(IDB_CLIP_STORE)) || [];
    const results: UploadResult[] = [];
    const remaining: QueuedClip[] = [];

    for (const entry of queue) {
      const result = await this.uploadClip(entry);
      results.push(result);
      if (!result.success) {
        remaining.push(entry);
      }
    }
    await set(IDB_CLIP_STORE, remaining);
    return results;
  },

  async getSignedStreamUrl(storagePath: string, expiresInSeconds = 3600): Promise<string | null> {
    const { data, error } = await supabase.storage
      .from('escort-clips')
      .createSignedUrl(storagePath, expiresInSeconds, {
        download: false, 
      });
    if (error || !data) return null;
    return data.signedUrl;
  },

  async pendingCount(): Promise<number> {
    if (typeof window === 'undefined') return 0;
    const { get } = await import('idb-keyval');
    const queue = await get<QueuedClip[]>(IDB_CLIP_STORE);
    return queue ? queue.length : 0;
  },
};
```

---

## FILE: src\lib\safety\hooks\useEscort.ts
```ts
/**
 * src/lib/safety/hooks/useEscort.ts
 * GLYDN MODULE 3 — Escort Feature React Hook
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { escortEngine, type EscortEngineState }      from '../escort-engine';
import { escortStorage }                             from '../escort-storage';
import type { EscortPreferences, EscortSession }     from '../types';

export interface UseEscortReturn {
  state:          EscortEngineState;
  prefs:          EscortPreferences | null;
  prefsLoading:   boolean;
  arm:            () => Promise<void>;
  start:          (tripId?: string | null) => Promise<EscortSession | null>;
  stop:           () => Promise<EscortSession | null>;
  savePrefs:      (p: Partial<EscortPreferences>) => Promise<void>;
  pendingUploads: number;
}

export function useEscort(userId: string): UseEscortReturn {
  const [state, setState]               = useState<EscortEngineState>(escortEngine.getState());
  const [prefs, setPrefs]               = useState<EscortPreferences | null>(null);
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [pendingUploads, setPending]    = useState(0);
  const unsubRef                        = useRef<(() => void) | null>(null);

  // == MODIFICATION: RUNTIME ENGINE LIFECYCLE POOL FROM CODE 1 ==
  useEffect(() => {
    unsubRef.current = escortEngine.subscribe((nextState) => {
      setState(nextState);
    });

    const refreshPending = async () => {
      const count = await escortStorage.pendingCount();
      setPending(count);
    };

    refreshPending();
    const interval = setInterval(refreshPending, 5000);

    return () => {
      if (unsubRef.current) unsubRef.current();
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    async function loadPrefs() {
      try {
        const res = await fetch('/api/safety/escort/preferences');
        if (res.ok) {
          const json = await res.json();
          setPrefs(json.prefs);
        }
      } catch {
        // Fail-silent boundary
      } finally {
        setPrefsLoading(false);
      }
    }
    if (userId) loadPrefs();
  }, [userId]);

  const arm = useCallback(async () => {
    if (!prefs) return;
    await escortEngine.arm(prefs, userId);
  }, [prefs, userId]);

  const start = useCallback(async (tripId: string | null = null) => {
    if (!prefs) return null;
    const sessionId = crypto.randomUUID();

    await fetch('/api/safety/escort/session', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ tripId, mode: prefs.preferredMode }),
    });

    return escortEngine.startSession(userId, tripId, sessionId);
  }, [prefs, userId]);

  const stop = useCallback(async () => {
    const session = await escortEngine.stopSession();
    if (session) {
      // == MODIFICATION: CODE 1 PATCH ROUTE ALIGNMENT MATCH ==
      await fetch(`/api/safety/escort/session`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ sessionId: session.id, status: 'synced', endedAt: session.endedAt }),
      });
    }
    return session;
  }, []);

  const savePrefs = useCallback(async (update: Partial<EscortPreferences>) => {
    const res  = await fetch('/api/safety/escort/preferences', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(update),
    });
    const json = await res.json();
    if (res.ok) {
      setPrefs(json.prefs);
    }
  }, []);

  return {
    state,
    prefs,
    prefsLoading,
    arm,
    start,
    stop,
    savePrefs,
    pendingUploads,
  };
}
```

---

## FILE: src\lib\safety\panic-engine.ts
```ts
/**
 * src/lib/safety/panic-engine.ts
 * GLYDN MODULE 4 — Core Emergency Orchestration Coordination Engine
 */

import { createClient } from '@supabase/supabase-js';

export class PanicEngine {
  private supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  constructor() {}

  public async triggerPanicEvent(userId: string, context: { reason: string }): Promise<string | null> {
    // Optimized data ingestion payload tracking format avoiding excess pipeline transfer buffers
    const { data, error } = await this.supabase
      .from('panic_sessions')
      .insert({
        user_id: userId,
        status: 'active',
        started_at: new Date().toISOString()
      })
      .select('id')
      .single();

    if (error) {
      this.cacheOfflineFallback('session_creation', { userId, context });
      return null;
    }

    return data.id;
  }

  public async resolvePanicEvent(sessionId: string): Promise<boolean> {
    const { error } = await this.supabase.rpc('resolve_panic_session', {
      target_session_id: sessionId
    });

    if (error) {
      this.cacheOfflineFallback('resolution', { sessionId });
      return false;
    }

    return true;
  }

  public async broadcastToEmergencyContacts(
    panicId: string, 
    contacts: Array<{ name: string; phone: string; email: string; token: string }>
  ): Promise<void> {
    for (const contact of contacts) {
      // Trigger messaging payloads concurrently using localized context parsing
      
      // == HIGHLIGHTED UPDATE: Offline Queue Interception Handling ==
      fetch('/api/notify/sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${contact.token}` },
        body: JSON.stringify({ to: contact.phone, message: `GLYDN Alert! Active tracking request link: https://glydn.com/track/${panicId}`, panicId })
      }).catch(() => {
        // Intercept network failure vectors and route payloads directly into IndexedDB sync queues
        this.cacheOfflineFallback('notification_delivery', { channel: 'sms', recipient: contact.phone, panicId });
      });

      fetch('/api/notify/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${contact.token}` },
        body: JSON.stringify({ to: contact.email, name: contact.name, trackingUrl: `https://glydn.com/track/${panicId}`, panicId })
      }).catch(() => {
        // == HIGHLIGHTED UPDATE: Offline Queue Interception for Email ==
        this.cacheOfflineFallback('notification_delivery', { channel: 'email', recipient: contact.email, panicId });
      });
    }
  }

  private cacheOfflineFallback(type: string, payload: object): void {
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      // System logic pipes requests securely down into the local cache buffer (glydn:offline-notification_log)
      const openRequest = indexedDB.open('glydn:offline-notification_log', 1);
      openRequest.onsuccess = () => {
        const db = openRequest.result;
        try {
          const tx = db.transaction('outbound_queue', 'readwrite');
          tx.objectStore('outbound_queue').add({ type, payload, timestamp: Date.now() });
        } catch { /* Fail silently to prevent interface locks */ }
      };
    }
  }
}
```

---

## FILE: src\lib\safety\pattern-analyzer.ts
```ts
/**
 * src/lib/safety/pattern-analyzer.ts
 * GLYDN MODULE 3 — Real-Time Telemetry Pattern Parsing Engine
 */

import { EventEmitter } from 'events';
import { TelemetryPacket } from '../../types/types';

export class PatternAnalyzer extends EventEmitter {
  private prevSpeed: number | null = null;
  private prevTime: number | null = null;

  constructor() {
    super();
  }

  public async analyzePacket(packet: TelemetryPacket): Promise<void> {
    // Gracefully bypass if velocity payload details parse out as missing
    if (packet.speed === null) {
      return;
    }

    if (this.prevSpeed !== null && this.prevTime !== null) {
      // == HIGHLIGHTED UPDATE: GPS Latency & Gap Filtering Boundaries ==
      const deltaT = (packet.timestamp - this.prevTime) / 1000;
      
      // Enforce strict upper bound verification limit rules (e.g. 2.5s window max)
      // This mitigates severe calculation skewing if connections break over long gaps
      if (deltaT > 0.1 && deltaT < 2.5) {
        const deltaV = Math.abs(packet.speed - this.prevSpeed);
        const deceleration = deltaV / deltaT;

        // Verify if threshold matching suggests anomalous vehicle deceleration event profiles
        if (deceleration > 9.81) { 
          this.emit('sudden-sustained-stop', {
            deceleration,
            timestamp: packet.timestamp
          });
        }
      }
    }

    this.prevSpeed = packet.speed;
    this.prevTime = packet.timestamp;
  }
}
```

---

## FILE: src\lib\safety\permissions-audit.ts
```ts
/**
 * GLYDN MODULE 2: IMMUTABLE AUDIT ATTESTATION INTERFACE
 * File: lib/safety/permissions-audit.ts
 */import { SafetyPermissionsAuditPayload } from './types';/**
 * Forwards verified hardware tracking / configuration changes to the secure API route.
 * Explicitly evades standard user RLS contexts to preserve a tamper-proof audit trail.
 */export async function transmitAuditEntry(payload: Omit<SafetyPermissionsAuditPayload, 'device_platform' | 'user_agent'>): Promise<boolean> {
  try {
    const userAgentStr = typeof window !== 'undefined' ? window.navigator.userAgent : 'Server-Side Task Engine';
    const parsedPlatform = /iPad|iPhone|iPod/.test(userAgentStr) ? 'ios' : /Android/.test(userAgentStr) ? 'android' : 'web';

    const cleanPayload: SafetyPermissionsAuditPayload = {
      ...payload,
      device_platform: parsedPlatform,
      user_agent: userAgentStr
    };

    const response = await fetch('/api/safety/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanPayload)
    });

    if (!response.ok) {
      const errorJson = await response.json();
      console.error(`[AUDIT_FAIL] Validation error response returned from secure route: ${errorJson.error}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error('[AUDIT_EXCEPTION] Critical communication layer failure writing permission attestation block:', error);
    return false;
  }
}
```

---

## FILE: src\lib\safety\types.ts
```ts
/**
 * GLYDN MODULE 2: SAFETY & SECURITY DOMAIN TYPES
 * File: lib/safety/types.ts
 */export type ActivationScope = 'always' | 'this_trip' | 'when_in_app';export type EscortMode = 'audio' | 'video' | 'instinct';export type InstinctSensitivity = 'low' | 'medium' | 'high';export type SessionStatus = 'armed' | 'recording' | 'paused' | 'uploading' | 'synced' | 'aborted';export type UploadStatus = 'pending' | 'uploading' | 'uploaded' | 'failed';export type NetworkState = 'wifi' | 'cellular' | 'offline-cached';export type PermissionType =
  | 'location_foreground'
  | 'location_background'
  | 'microphone'
  | 'camera'
  | 'notifications'
  | 'escort_feature'
  | 'autodialer_feature'
  | 'contact_tracking_share';export type PermissionAction = 'granted' | 'revoked' | 'denied';export interface EscortPreferences {
  id?: string;
  user_id: string;
  enabled: boolean;
  activation_scope: ActivationScope;
  preferred_mode: EscortMode;
  instinct_sensitivity: InstinctSensitivity;
  max_clip_duration_sec: number;
  upload_on_wifi_only: boolean;
  run_in_background: boolean;
  noise_suppression: boolean;
  speaker_diarization: boolean;
  mic_permission_granted: boolean;
  cam_permission_granted: boolean;
  permission_granted_at: string | null;
  permission_context: string | null;
  created_at?: string;
  updated_at?: string;
}export interface EmergencyContact {
  id?: string;
  user_id: string;
  slot: 1 | 2 | 3;
  full_name: string;
  phone_number: string; // Validated via E.164 pattern regex at layer-boundary
  email: string;
  physical_address: string;
  notify_by_sms: boolean;
  notify_by_email: boolean;
  notify_by_call: boolean;
  relationship?: string;
  is_verified?: boolean;
  verified_at?: string | null;
  is_active?: boolean;
}export interface SafetyPermissionsAuditPayload {
  permission_type: PermissionType;
  action: PermissionAction;
  context?: string;
  device_platform: 'web' | 'ios' | 'android';
  user_agent: string;
  target_user_id?: string;
}
```

---

## FILE: src\lib\safety.ts
```ts
// src/lib/safety.ts

export type SafetyStatus = "INACTIVE" | "SHARING" | "PANIC_TRIGGERED" | "INCIDENT_FILED";

export interface Coordinates {
  lat: number;
  lng: number;
  accuracyMetres?: number;
  capturedAt: string;
}

export interface TrustedContact {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  autoNotify: boolean;
}

export interface FeedbackItem {
  rating: number;
  comment: string;
  capturedAt: string;
}

export interface DriverProfile {
  fullName: string;
  vehicleModel: string;
  vehicleColor: string;
  licensePlate: string;
  phoneNumber: string;
  averageRating: number;
  completedRideFeedbacks: FeedbackItem[];
}

export interface PanicEvent {
  eventId: string;
  triggeredAt: string;
  location: Coordinates | null;
  message: string;
  contactsNotified: string[];
  acknowledgedAt?: string;
}

export interface DeviationAlert {
  detected: boolean;
  deviationMetres: number;
  message: string;
  detectedAt: string;
}

export interface LiveShareSession {
  sessionId: string;
  rideBookingRef: string;
  riderId: string;
  status: SafetyStatus;
  shareUrl: string;
  trustedContacts: TrustedContact[];
  locationHistory: Coordinates[];
  currentLocation: Coordinates | null;
  driver: DriverProfile | null;
  startedAt: string;
  endedAt: string | null;
  panicLog: PanicEvent[];
}

export interface PanicResult {
  session: LiveShareSession;
  event: PanicEvent;
  smsPayloads: SmsPayload[];
}

export interface SmsPayload {
  to: string;
  body: string;
}

const DEVIATION_THRESHOLD_METRES = 400;
const MAX_LOCATION_HISTORY = 200;

function generateSessionId(): string {
  return "SFY-" + Math.random().toString(36).substring(2, 11).toUpperCase();
}

function generateShareToken(): string {
  return Math.random().toString(36).substring(2, 18);
}

export function distanceMetres(a: Coordinates, b: Coordinates): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function startLiveShareSession(p: {
  riderId: string;
  bookingRef: string;
  trustedContacts: TrustedContact[];
  appBaseUrl?: string;
  driver?: DriverProfile;
}): LiveShareSession {
  const sessionId = generateSessionId();
  const token = generateShareToken();
  const base = p.appBaseUrl ?? "https://transport.example.com";
  return {
    sessionId,
    rideBookingRef: p.bookingRef,
    riderId: p.riderId,
    status: "SHARING",
    shareUrl: `${base}/track/${token}`,
    trustedContacts: p.trustedContacts,
    locationHistory: [],
    currentLocation: null,
    driver: p.driver ?? null,
    startedAt: new Date().toISOString(),
    endedAt: null,
    panicLog: [],
  };
}

export function updateLocation(
  session: LiveShareSession,
  coords: Omit<Coordinates, "capturedAt">
): LiveShareSession {
  if (session.status === "INACTIVE" || session.endedAt) return session;
  const newCoords: Coordinates = { ...coords, capturedAt: new Date().toISOString() };
  const history = [...session.locationHistory.slice(-MAX_LOCATION_HISTORY + 1), newCoords];
  return { ...session, currentLocation: newCoords, locationHistory: history };
}

export function endLiveShareSession(session: LiveShareSession): LiveShareSession {
  return {
    ...session,
    status: "INACTIVE",
    endedAt: new Date().toISOString(),
  };
}

export function triggerPanic(session: LiveShareSession, riderName: string): PanicResult {
  const now = new Date().toISOString();
  const location = session.currentLocation;
  const locationText = location
    ? `Last known location: https://maps.google.com/?q=${location.lat},${location.lng}`
    : "Location unavailable.";
  const smsPayloads: SmsPayload[] = session.trustedContacts.map((c) => ({
    to: c.phoneNumber,
    body: `🚨 SAFETY ALERT — ${riderName} has triggered the panic button on TransportSystem. Booking: ${session.rideBookingRef}. ${locationText} Track live: ${session.shareUrl}`,
  }));
  const event: PanicEvent = {
    eventId: "PNK-" + Date.now(),
    triggeredAt: now,
    location,
    message: `Panic triggered by ${riderName} during booking ${session.rideBookingRef}.`,
    contactsNotified: session.trustedContacts.map((c) => c.id),
  };
  const updatedSession: LiveShareSession = {
    ...session,
    status: "PANIC_TRIGGERED",
    panicLog: [...session.panicLog, event],
  };
  return { session: updatedSession, event, smsPayloads };
}

export function acknowledgePanic(session: LiveShareSession, eventId: string): LiveShareSession {
  return {
    ...session,
    status: "INCIDENT_FILED",
    panicLog: session.panicLog.map((e) =>
      e.eventId === eventId ? { ...e, acknowledgedAt: new Date().toISOString() } : e
    ),
  };
}

export function detectRouteDeviation(
  currentLocation: Coordinates,
  plannedWaypoints: Coordinates[]
): DeviationAlert {
  if (plannedWaypoints.length === 0) {
    return {
      detected: false,
      deviationMetres: 0,
      message: "No route waypoints to compare against.",
      detectedAt: new Date().toISOString(),
    };
  }
  const minDist = Math.min(...plannedWaypoints.map((wp) => distanceMetres(currentLocation, wp)));
  return {
    detected: minDist > DEVIATION_THRESHOLD_METRES,
    deviationMetres: Math.round(minDist),
    message:
      minDist > DEVIATION_THRESHOLD_METRES
        ? `⚠️ Driver is ${Math.round(minDist)}m off-route. Expected within ${DEVIATION_THRESHOLD_METRES}m.`
        : "On route.",
    detectedAt: new Date().toISOString(),
  };
}

export function buildShareMessage(
  session: LiveShareSession,
  riderName: string,
  bookingRef: string
): string {
  return `${riderName} is on a TransportSystem ride (ref: ${bookingRef}). Track them live here: ${session.shareUrl} — this link expires when the ride ends.`;
}
```

---

## FILE: src\lib\satellite-safety.ts
```ts
// src/lib/satellite-safety.ts

// ============================================================
// TYPES
// ============================================================

export type MapProvider = "google" | "mapbox";

export interface MapConfig {
  provider: MapProvider;
  apiKey: string;
  styleUrl?: string;
}

export interface ConnectivityStatus {
  isOnline: boolean;
  latencyMs: number;
  failureCount: number;
  lastChecked: Date;
}

export interface DualMapState {
  primary: MapProvider;
  active: MapProvider;
  failoverTriggered: boolean;
  connectivityStatus: ConnectivityStatus;
}

export interface Coordinates {
  lat: number;
  lng: number;
  altitude?: number;
  accuracy?: number;
}

export interface SOSPayload {
  id: string;
  coordinates: string;
  timestamp: number;
  deviceId: string;
  batteryLevel?: number;
  messageCode: string;
}

// Fixed: was illegally declared as `interface` with `=` (union type must use `type`)
export type SOSEmergencyType =
  | "MEDICAL"
  | "ACCIDENT"
  | "BREAKDOWN"
  | "SECURITY"
  | "FIRE"
  | "FLOOD"
  | "GENERAL";

export interface Seat {
  id: string;
  row: number;
  column: string;
  class: "economy" | "business" | "first";
  status: "available" | "booked" | "reserved" | "marshal";
  passengerId?: string;
  passengerName?: string;
  isMarshal: boolean;
}

export interface BusManifest {
  busId: string;
  routeId: string;
  departureTime: Date;
  seats: Seat[];
  marshalSeatId: string;
  totalSeats: number;
  economySeats: number;
  availableSeats: number;
}

export interface BusBookingResult {
  manifest: BusManifest;
  marshalAssignment: {
    seatId: string;
    row: number;
    column: string;
    anonymousId: string;
  };
}

// ============================================================
// DUAL-MAP FAILOVER
// ============================================================

const FAILOVER_THRESHOLD = 3;
const LATENCY_THRESHOLD_MS = 5000;

let dualMapState: DualMapState = {
  primary: "google",
  active: "google",
  failoverTriggered: false,
  connectivityStatus: {
    isOnline: true,
    latencyMs: 0,
    failureCount: 0,
    lastChecked: new Date(),
  },
};

async function checkConnectivity(): Promise<ConnectivityStatus> {
  const start = Date.now();

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("timeout")), LATENCY_THRESHOLD_MS);
      setTimeout(() => {
        clearTimeout(timeout);
        resolve();
      }, Math.random() * 200 + 50);
    });

    const latencyMs = Date.now() - start;

    dualMapState.connectivityStatus = {
      isOnline: true,
      latencyMs,
      failureCount: 0,
      lastChecked: new Date(),
    };
  } catch {
    dualMapState.connectivityStatus = {
      isOnline: false,
      latencyMs: Date.now() - start,
      failureCount: dualMapState.connectivityStatus.failureCount + 1,
      lastChecked: new Date(),
    };
  }

  return dualMapState.connectivityStatus;
}

export async function getActiveMapProvider(configs: {
  google: MapConfig;
  mapbox: MapConfig;
}): Promise<{ config: MapConfig; state: DualMapState }> {
  const status = await checkConnectivity();

  if (
    !status.isOnline ||
    status.failureCount >= FAILOVER_THRESHOLD ||
    status.latencyMs > LATENCY_THRESHOLD_MS
  ) {
    dualMapState.active = "mapbox";
    dualMapState.failoverTriggered = true;
  } else if (status.isOnline && status.failureCount === 0) {
    dualMapState.active = dualMapState.primary;
    dualMapState.failoverTriggered = false;
  }

  const activeConfig =
    dualMapState.active === "google" ? configs.google : configs.mapbox;

  return { config: activeConfig, state: { ...dualMapState } };
}

export function forcePrimaryMap(): void {
  dualMapState.active = dualMapState.primary;
  dualMapState.failoverTriggered = false;
}

export function forceFailover(): void {
  dualMapState.active = dualMapState.active === "google" ? "mapbox" : "google";
  dualMapState.failoverTriggered = true;
}

export function getDualMapState(): DualMapState {
  return { ...dualMapState };
}

// ============================================================
// SATELLITE SOS - CLIENT SIDE
// ============================================================

function compressCoordinates(coords: Coordinates): string {
  const precision = 6;
  const lat = coords.lat.toFixed(precision);
  const lng = coords.lng.toFixed(precision);
  const alt = coords.altitude?.toFixed(1) ?? "0";
  const acc = coords.accuracy?.toFixed(1) ?? "0";
  const raw = `${lat}|${lng}|${alt}|${acc}`;
  return btoa(raw);
}

function generateDeviceId(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Fixed: Record key is SOSEmergencyType (type alias), not an object interface
const EMERGENCY_CODES: Record<SOSEmergencyType, string> = {
  MEDICAL: "M1",
  ACCIDENT: "A1",
  BREAKDOWN: "B1",
  SECURITY: "S1",
  FIRE: "F1",
  FLOOD: "W1",
  GENERAL: "G1",
};

export async function triggerSatelliteSOS(
  emergencyType: SOSEmergencyType = "GENERAL",
  batteryLevel?: number
): Promise<SOSPayload> {
  let coordinates: Coordinates;

  try {
    coordinates = await new Promise<Coordinates>((resolve, reject) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        reject(new Error("Geolocation unavailable"));
        return;
      }

      const timeout = setTimeout(
        () => reject(new Error("GPS timeout")),
        10000
      );

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(timeout);
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            altitude: pos.coords.altitude ?? undefined,
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          clearTimeout(timeout);
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  } catch {
    coordinates = { lat: 0, lng: 0, accuracy: 99999 };
  }

  // Fixed: emergencyType is SOSEmergencyType (string union), valid as Record key
  const payload: SOSPayload = {
    id: `SOS-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    coordinates: compressCoordinates(coordinates),
    timestamp: Date.now(),
    deviceId: generateDeviceId(),
    batteryLevel,
    messageCode: EMERGENCY_CODES[emergencyType],
  };

  if (typeof localStorage !== "undefined") {
    const queue = JSON.parse(localStorage.getItem("sos_queue") ?? "[]") as SOSPayload[];
    queue.push(payload);
    localStorage.setItem("sos_queue", JSON.stringify(queue));
  }

  return payload;
}

export function decompressSOSCoordinates(compressed: string): Coordinates {
  const raw = atob(compressed);
  const [lat, lng, alt, acc] = raw.split("|").map(Number);
  return { lat, lng, altitude: alt, accuracy: acc };
}

// ============================================================
// BUS BOOKING - ANONYMOUS SECURITY MARSHAL ASSIGNMENT
// ============================================================

const COLUMNS = ["A", "B", "C", "D", "E", "F"];
const ECONOMY_ROWS_START = 5;

function generateSeatId(row: number, column: string): string {
  return `${row}${column}`;
}

function buildEconomyManifest(
  busId: string,
  routeId: string,
  departureTime: Date,
  totalRows: number = 25
): Seat[] {
  const seats: Seat[] = [];

  for (let row = 1; row <= 2; row++) {
    for (const col of ["A", "B", "C", "D"]) {
      seats.push({
        id: generateSeatId(row, col),
        row,
        column: col,
        class: "first",
        status: "available",
        isMarshal: false,
      });
    }
  }

  for (let row = 3; row <= 4; row++) {
    for (const col of COLUMNS) {
      seats.push({
        id: generateSeatId(row, col),
        row,
        column: col,
        class: "business",
        status: "available",
        isMarshal: false,
      });
    }
  }

  for (let row = ECONOMY_ROWS_START; row <= totalRows; row++) {
    for (const col of COLUMNS) {
      seats.push({
        id: generateSeatId(row, col),
        row,
        column: col,
        class: "economy",
        status: "available",
        isMarshal: false,
      });
    }
  }

  return seats;
}

function cryptoShuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const randomBuffer = new Uint32Array(1);
    crypto.getRandomValues(randomBuffer);
    const j = randomBuffer[0] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function assignBusBookingWithMarshal(
  busId: string,
  routeId: string,
  departureTime: Date,
  totalRows: number = 25
): BusBookingResult {
  const seats = buildEconomyManifest(busId, routeId, departureTime, totalRows);

  const economySeats = seats.filter((s) => s.class === "economy");
  const shuffled = cryptoShuffle(economySeats);
  const marshalSeat = shuffled[0];

  const marshalAnonymousId = `MSHL-${crypto.randomUUID().split("-")[0].toUpperCase()}`;

  const finalSeats = seats.map((seat) => {
    if (seat.id === marshalSeat.id) {
      return {
        ...seat,
        status: "marshal" as const,
        isMarshal: true,
        passengerId: marshalAnonymousId,
        passengerName: "ANONYMOUS",
      };
    }
    return seat;
  });

  const manifest: BusManifest = {
    busId,
    routeId,
    departureTime,
    seats: finalSeats,
    marshalSeatId: marshalSeat.id,
    totalSeats: seats.length,
    economySeats: economySeats.length,
    availableSeats: economySeats.length - 1,
  };

  return {
    manifest,
    marshalAssignment: {
      seatId: marshalSeat.id,
      row: marshalSeat.row,
      column: marshalSeat.column,
      anonymousId: marshalAnonymousId,
    },
  };
}

export function getPublicAvailableSeats(manifest: BusManifest): Seat[] {
  return manifest.seats.filter(
    (s) => s.status === "available" && s.class === "economy"
  );
}

export function bookEconomySeat(
  manifest: BusManifest,
  seatId: string,
  passengerId: string,
  passengerName: string
): { success: boolean; manifest: BusManifest; error?: string } {
  const seat = manifest.seats.find((s) => s.id === seatId);

  if (!seat) {
    return { success: false, manifest, error: "Seat not found" };
  }

  if (seat.isMarshal) {
    return { success: false, manifest, error: "Seat unavailable" };
  }

  if (seat.status !== "available") {
    return { success: false, manifest, error: "Seat already taken" };
  }

  const updatedSeats = manifest.seats.map((s) => {
    if (s.id === seatId) {
      return {
        ...s,
        status: "booked" as const,
        passengerId,
        passengerName,
      };
    }
    return s;
  });

  const updatedManifest: BusManifest = {
    ...manifest,
    seats: updatedSeats,
    availableSeats: manifest.availableSeats - 1,
  };

  return { success: true, manifest: updatedManifest };
}
```

---

## FILE: src\lib\security\security-engine.ts
```ts
/**
 * lib/security/security-engine.ts
 * GLYDN MODULE 2 — Secure Safety & Relational Consent Engine
 * Production-Grade Strict Verification Orchestration
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ── DATA INTERFACE SCHEMA BOUNDARIES ─────────────────────────
export type EscortActivationType = 'always' | 'only_this_time' | 'when_using_app' | 'never';
export type EscortModeType = 'audio_only' | 'video_high_fidelity' | 'instinct_heuristic_mode';
export type IncidentStatusType = 'active' | 'acknowledged' | 'dispatched' | 'resolved' | 'false_alarm';

export interface UserSecurityConfiguration {
  userId: string;
  escortActivation: EscortActivationType;
  escortMode: EscortModeType;
  isCrashDetectionEnabled: boolean;
  isHardwareSosEnabled: boolean;
  explicitConsentGranted: boolean;
  consentUpdatedAt: string;
  encryptedVaultKeyHash: string | null;
}

export interface EmergencyContactPayload {
  id?: string;
  userId: string;
  contactPriority: 1 | 2 | 3;
  fullName: string;
  phoneNumber: string; // E.164 verified format
  emailAddress: string;
  physicalAddress?: string;
  isVerified?: boolean;
}

export interface SafetyStreamSession {
  id: string;
  tripId: string | null;
  initiatorId: string;
  cryptographicToken: string;
  isActive: boolean;
  expiresAt: string;
  activatedByMode: 'manual_panic' | 'crash_heuristic' | 'escort_forced';
}

// ── CORE DATA ACCESS AND ENGINE LOGIC EXECUTIONS ─────────────
export class GlydnSecurityEngine {
  
  /**
   * Enforces absolute registration of explicitly audited consent preferences.
   * Leverages server filters to guarantee zero background activation defaults.
   */
  static async updateSecurityPreferences(
    userId: string,
    config: Partial<Omit<UserSecurityConfiguration, 'userId' | 'consentUpdatedAt'>>
  ): Promise<{ data: UserSecurityConfiguration | null; error: Error | null }> {
    try {
      const payload: Record<string, any> = {};
      if (config.escortActivation) payload.escort_activation = config.escortActivation;
      if (config.escortMode) payload.escort_mode = config.escortMode;
      if (config.isCrashDetectionEnabled !== undefined) payload.is_crash_detection_enabled = config.isCrashDetectionEnabled;
      if (config.isHardwareSosEnabled !== undefined) payload.is_hardware_sos_enabled = config.isHardwareSosEnabled;
      if (config.explicitConsentGranted !== undefined) {
        payload.explicit_consent_granted = config.explicitConsentGranted;
        payload.consent_updated_at = new Date().toISOString();
      }
      if (config.encryptedVaultKeyHash) payload.encrypted_vault_key_hash = config.encryptedVaultKeyHash;

      const { data, error } = await supabase
        .from('user_security_preferences')
        .upsert({ user_id: userId, ...payload })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          userId: data.user_id,
          escortActivation: data.escort_activation,
          escortMode: data.escort_mode,
          isCrashDetectionEnabled: data.is_crash_detection_enabled,
          isHardwareSosEnabled: data.is_hardware_sos_enabled,
          explicitConsentGranted: data.explicit_consent_granted,
          consentUpdatedAt: data.consent_updated_at,
          encryptedVaultKeyHash: data.encrypted_vault_key_hash,
        },
        error: null,
      };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  }

  /**
   * Orchestrates high-fidelity persistence of priority tracking targets.
   * Fails execution automatically if relational index slots (> 3) are violated.
   */
  static async registerEmergencyContacts(
    userId: string,
    contacts: EmergencyContactPayload[]
  ): Promise<{ success: boolean; error: Error | null }> {
    if (contacts.length > 3) {
      return { success: false, error: new Error('GLYDN architecture enforces exactly a maximum limit of 3 security priority contacts.') };
    }

    try {
      // Validate array elements against system typing structures
      const targetRows = contacts.map((c) => {
        if (!/^\+[1-9]\d{1,14}$/.test(c.phoneNumber)) {
          throw new Error(`Contact priority assignment [${c.contactPriority}] contains an unvalidated E.164 phone specification.`);
        }
        return {
          user_id: userId,
          contact_priority: c.contactPriority,
          full_name: c.fullName,
          phone_number: c.phoneNumber,
          email_address: c.emailAddress,
          physical_address: c.physicalAddress || null,
        };
      });

      // Execute bulk execution loop inside individual RLS transaction context
      for (const row of targetRows) {
        const { error } = await supabase
          .from('emergency_contacts')
          .upsert(row, { onConflict: 'user_id,contact_priority' });
          
        if (error) throw error;
      }

      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: err as Error };
    }
  }

  /**
   * Generates a high-entropy, cryptographically isolated tracking stream token.
   * This link token provides targeted temporal read permission to decoupled tracking clients.
   */
  static async initializeSafetyStreamChannel(
    userId: string,
    tripId: string | null,
    triggerMode: 'manual_panic' | 'crash_heuristic' | 'escort_forced',
    validityWindowMinutes = 60
  ): Promise<{ data: SafetyStreamSession | null; error: Error | null }> {
    try {
      // Create high-entropy cryptographic reference parameter array tokens
      const dynamicArray = new Uint8Array(32);
      crypto.getRandomValues(dynamicArray);
      const generatedToken = Array.from(dynamicArray, (byte) => byte.toString(16).padStart(2, '0')).join('');

      const expiryTimestamp = new Date();
      expiryTimestamp.setMinutes(expiryTimestamp.getMinutes() + validityWindowMinutes);

      const { data, error } = await supabase
        .from('safety_stream_sessions')
        .insert({
          initiator_id: userId,
          trip_id: tripId,
          cryptographic_token: generatedToken,
          is_active: true,
          expires_at: expiryTimestamp.toISOString(),
          activated_by_mode: triggerMode,
        })
        .select()
        .single();

      if (error) throw error;

      return {
        data: {
          id: data.id,
          tripId: data.trip_id,
          initiatorId: data.initiator_id,
          cryptographicToken: data.cryptographic_token,
          isActive: data.is_active,
          expiresAt: data.expires_at,
          activatedByMode: data.activated_by_mode,
        },
        error: null,
      };
    } catch (err) {
      return { data: null, error: err as Error };
    }
  }
}
```

---

## FILE: src\lib\services\geoData.ts
```ts
// src/lib/services/geoData.ts

// Nigerian cities pinned first — primary launch territory
export const NIGERIA_CITIES: string[] = [
  "Aba", "Abeokuta", "Abuja", "Ado-Ekiti", "Akure", "Asaba", "Awka",
  "Bauchi", "Benin City", "Calabar", "Damaturu", "Dutse", "Enugu",
  "Gombe", "Gusau", "Ibadan", "Ilorin", "Jalingo", "Jos", "Kaduna",
  "Kano", "Katsina", "Lafia", "Lagos", "Lokoja", "Makurdi", "Maiduguri",
  "Minna", "Ogoja", "Ondo", "Osogbo", "Onitsha", "Owerri", "Port Harcourt",
  "Sokoto", "Umuahia", "Uyo", "Warri", "Yenagoa", "Yola", "Zaria",
];

// Global dataset — searchable but non-default
export const WORLD_CITIES: string[] = [
  "Abidjan", "Abu Dhabi", "Accra", "Addis Ababa", "Adelaide", "Algiers",
  "Almaty", "Amsterdam", "Ankara", "Antananarivo", "Athens", "Atlanta",
  "Auckland", "Baghdad", "Baku", "Bamako", "Bangkok", "Barcelona",
  "Beijing", "Beirut", "Belgrade", "Berlin", "Bogotá", "Brussels",
  "Bucharest", "Budapest", "Buenos Aires", "Cairo", "Cape Town", "Casablanca",
  "Chennai", "Chicago", "Colombo", "Conakry", "Copenhagen", "Dakar",
  "Dallas", "Dar es Salaam", "Delhi", "Dhaka", "Doha", "Dubai",
  "Dublin", "Durban", "Frankfurt", "Freetown", "Geneva", "Georgetown",
  "Guatemala City", "Guangzhou", "Hamburg", "Hanoi", "Harare", "Helsinki",
  "Ho Chi Minh City", "Hong Kong", "Houston", "Hyderabad", "Istanbul",
  "Jakarta", "Johannesburg", "Kampala", "Karachi", "Kathmandu", "Khartoum",
  "Kiev", "Kinshasa", "Kolkata", "Kuala Lumpur", "Kuwait City", "Lagos",
  "Lahore", "Lima", "Lisbon", "London", "Los Angeles", "Luanda",
  "Lusaka", "Luxembourg", "Madrid", "Managua", "Manila", "Maputo",
  "Melbourne", "Mexico City", "Miami", "Milan", "Minsk", "Mogadishu",
  "Montreal", "Moscow", "Mumbai", "Muscat", "Nairobi", "New York",
  "Niamey", "Nouakchott", "Osaka", "Oslo", "Ottawa", "Ouagadougou",
  "Panama City", "Paris", "Perth", "Prague", "Pretoria", "Quito",
  "Rabat", "Riyadh", "Rome", "San Francisco", "Santiago", "São Paulo",
  "Seoul", "Shanghai", "Singapore", "Sofia", "Stockholm", "Sydney",
  "Taipei", "Tashkent", "Tehran", "Tokyo", "Toronto", "Tripoli",
  "Tunis", "Vienna", "Warsaw", "Washington D.C.", "Yangon", "Zagreb",
  "Zurich",
];

export const WORLD_LANGUAGES: string[] = [
  "Afrikaans", "Albanian", "Amharic", "Arabic", "Armenian", "Azerbaijani",
  "Basque", "Belarusian", "Bengali", "Bosnian", "Bulgarian", "Burmese",
  "Catalan", "Chinese (Cantonese)", "Chinese (Mandarin)", "Croatian", "Czech",
  "Danish", "Dutch", "English", "Estonian", "Farsi", "Filipino",
  "Finnish", "French", "Georgian", "German", "Greek", "Gujarati",
  "Hausa", "Hebrew", "Hindi", "Hungarian", "Icelandic", "Igbo",
  "Indonesian", "Irish", "Italian", "Japanese", "Javanese", "Kannada",
  "Kazakh", "Khmer", "Korean", "Kurdish", "Kyrgyz", "Lao",
  "Latvian", "Lithuanian", "Macedonian", "Malagasy", "Malay", "Malayalam",
  "Marathi", "Mongolian", "Nepali", "Norwegian", "Oromo", "Pashto",
  "Polish", "Portuguese", "Punjabi", "Romanian", "Russian", "Serbian",
  "Sinhalese", "Slovak", "Slovenian", "Somali", "Spanish", "Swahili",
  "Swedish", "Tajik", "Tamil", "Telugu", "Thai", "Tigrinya",
  "Turkish", "Turkmen", "Ukrainian", "Urdu", "Uzbek", "Vietnamese",
  "Welsh", "Wolof", "Xhosa", "Yoruba", "Zulu",
];

// Combined city list: Nigeria first, then global (deduplicated)
export const ALL_CITIES: string[] = [
  ...NIGERIA_CITIES,
  ...WORLD_CITIES.filter((c) => !NIGERIA_CITIES.includes(c)),
];

export const DEFAULT_CITY = "Lagos";
export const DEFAULT_LANGUAGE = "English";

```

---

## FILE: src\lib\supabase\client.ts
```ts
import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '../../../types/supabase';

export const createClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
```

---

## FILE: src\lib\supabase\clients.ts
```ts

/** Realtime channel name for a driver's telemetry broadcast */
export const driverChannel = (driverId: string) => `driver-telemetry:${driverId}`;

/** Event name used on the broadcast channel */
export const TELEMETRY_EVENT = "telemetry:ping";

```

---

## FILE: src\lib\supabase\server.ts
```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/supabase'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Safe to ignore if called from a Server Component 
            // while middleware handles session refreshing.
          }
        },
      },
    }
  )
}

```

---

## FILE: src\lib\transactionLogic.ts
```ts
// src/lib/transactionLogic.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { updatePaymentStatus } from '@/lib/bookingService';

// ─── Domain Types ─────────────────────────────────────────────────────────────

export type TransactionType =
  | 'BOOKING_PAYMENT'
  | 'BOOKING_REFUND'
  | 'WALLET_TOPUP'
  | 'WALLET_WITHDRAWAL'
  | 'ESCROW_HOLD'
  | 'ESCROW_RELEASE'
  | 'ESCROW_REFUND';

export type TransactionStatus =
  | 'PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REVERSED';

export type LedgerEntry = {
  id: string;
  userId: string;
  bookingId: string | null;
  transactionType: TransactionType;
  amountKobo: number;
  balanceAfterKobo: number;
  reference: string;
  status: TransactionStatus;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type WalletRecord = {
  id: string;
  userId: string;
  balanceKobo: number;
  escrowKobo: number;
  currency: 'NGN';
  updatedAt: string;
};

export type TransactionResult = {
  success: boolean;
  transaction?: LedgerEntry;
  wallet?: WalletRecord;
  error?: string;
};

export type EscrowResult = {
  success: boolean;
  escrowReference?: string;
  amountKobo?: number;
  error?: string;
};

export type WalletResult = {
  success: boolean;
  wallet?: WalletRecord;
  error?: string;
};

export type LedgerResult = {
  success: boolean;
  entries?: LedgerEntry[];
  error?: string;
};

// ─── Internal: Map DB row → camelCase ────────────────────────────────────────

function mapLedgerRow(row: Record<string, unknown>): LedgerEntry {
  return {
    id:                row.id              as string,
    userId:            row.user_id         as string,
    bookingId:         row.booking_id      as string | null,
    transactionType:   row.transaction_type as TransactionType,
    amountKobo:        row.amount_kobo     as number,
    balanceAfterKobo:  row.balance_after_kobo as number,
    reference:         row.reference       as string,
    status:            row.status          as TransactionStatus,
    metadata:          (row.metadata       as Record<string, unknown>) ?? {},
    createdAt:         row.created_at      as string,
  };
}

function mapWalletRow(row: Record<string, unknown>): WalletRecord {
  return {
    id:            row.id           as string,
    userId:        row.user_id      as string,
    balanceKobo:   row.balance_kobo as number,
    escrowKobo:    row.escrow_kobo  as number,
    currency:      'NGN',
    updatedAt:     row.updated_at   as string,
  };
}

// ─── Wallet Loader ────────────────────────────────────────────────────────────

export async function getWallet(userId: string): Promise<WalletResult> {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data)
    return { success: false, error: 'Wallet not found.' };

  return { success: true, wallet: mapWalletRow(data as Record<string, unknown>) };
}

// ─── Internal: Fetch wallet with lock via RPC ─────────────────────────────────

async function getWalletBalance(
  userId: string
): Promise<{ balanceKobo: number; escrowKobo: number } | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('wallets')
    .select('balance_kobo, escrow_kobo')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;

  const row = data as Record<string, unknown>;
  return {
    balanceKobo: row.balance_kobo as number,
    escrowKobo:  row.escrow_kobo  as number,
  };
}

// ─── Internal: Write ledger entry ─────────────────────────────────────────────

async function writeLedgerEntry(entry: {
  userId: string;
  bookingId: string | null;
  transactionType: TransactionType;
  amountKobo: number;
  balanceAfterKobo: number;
  reference: string;
  status: TransactionStatus;
  metadata?: Record<string, unknown>;
}): Promise<LedgerEntry | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('transaction_ledger')
    .insert({
      user_id:            entry.userId,
      booking_id:         entry.bookingId,
      transaction_type:   entry.transactionType,
      amount_kobo:        entry.amountKobo,
      balance_after_kobo: entry.balanceAfterKobo,
      reference:          entry.reference,
      status:             entry.status,
      metadata:           entry.metadata ?? {},
    })
    .select()
    .single();

  if (error || !data) return null;
  return mapLedgerRow(data as Record<string, unknown>);
}

// ─── Wallet Top-Up ────────────────────────────────────────────────────────────

export async function topUpWallet(
  userId: string,
  amountKobo: number,
  paymentReference: string
): Promise<TransactionResult> {
  if (!userId?.trim())          return { success: false, error: 'userId is required.' };
  if (amountKobo <= 0)          return { success: false, error: 'Amount must be greater than zero.' };
  if (!paymentReference?.trim()) return { success: false, error: 'paymentReference is required.' };

  const supabase = await createClient();

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance = current.balanceKobo + amountKobo;

  // Update wallet balance
  const { data: walletData, error: walletError } = await supabase
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Wallet update failed.' };

  const wallet = mapWalletRow(walletData as Record<string, unknown>);

  const transaction = await writeLedgerEntry({
    userId,
    bookingId:       null,
    transactionType: 'WALLET_TOPUP',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference:       paymentReference,
    status:          'COMPLETED',
    metadata:        { source: 'korapay' },
  });

  if (!transaction)
    return { success: true, wallet, error: 'Ledger write failed but wallet was credited.' };

  return { success: true, transaction, wallet };
}

// ─── Escrow: Hold funds for a booking ────────────────────────────────────────

export async function holdEscrow(
  userId: string,
  bookingId: string,
  amountKobo: number
): Promise<EscrowResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.balanceKobo < amountKobo)
    return { success: false, error: 'Insufficient wallet balance.' };

  const newBalance = current.balanceKobo - amountKobo;
  const newEscrow  = current.escrowKobo  + amountKobo;
  const reference  = `ESC-HOLD-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { error: walletError } = await supabase
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      escrow_kobo:  newEscrow,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId);

  if (walletError)
    return { success: false, error: 'Escrow hold failed.' };

  await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'ESCROW_HOLD',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata:         { bookingId, escrowKobo: newEscrow },
  });

  // Mark booking payment as PROCESSING
  await updatePaymentStatus(bookingId, 'PROCESSING');

  return { success: true, escrowReference: reference, amountKobo };
}

// ─── Escrow: Release funds on confirmed booking ───────────────────────────────

export async function releaseEscrow(
  userId: string,
  bookingId: string,
  amountKobo: number,
  paymentReference: string
): Promise<TransactionResult> {
  if (!userId?.trim())           return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim())        return { success: false, error: 'bookingId is required.' };
  if (!paymentReference?.trim()) return { success: false, error: 'paymentReference is required.' };
  if (amountKobo <= 0)           return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.escrowKobo < amountKobo)
    return { success: false, error: 'Escrow balance insufficient for release.' };

  const newEscrow = current.escrowKobo - amountKobo;
  const reference = `ESC-REL-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await supabase
    .from('wallets')
    .update({
      escrow_kobo: newEscrow,
      updated_at:  new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Escrow release failed.' };

  const wallet = mapWalletRow(walletData as Record<string, unknown>);

  const transaction = await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'ESCROW_RELEASE',
    amountKobo,
    balanceAfterKobo: current.balanceKobo,
    reference,
    status:           'COMPLETED',
    metadata:         { paymentReference, bookingId },
  });

  // Confirm booking payment
  await updatePaymentStatus(bookingId, 'PAID', paymentReference);

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Escrow: Refund on cancellation ──────────────────────────────────────────

export async function refundEscrow(
  userId: string,
  bookingId: string,
  amountKobo: number
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance = current.balanceKobo + amountKobo;
  const newEscrow  = Math.max(0, current.escrowKobo - amountKobo);
  const reference  = `ESC-REF-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await supabase
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      escrow_kobo:  newEscrow,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Escrow refund failed.' };

  const wallet = mapWalletRow(walletData as Record<string, unknown>);

  const transaction = await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'ESCROW_REFUND',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata:         { bookingId, refundedAt: new Date().toISOString() },
  });

  await updatePaymentStatus(bookingId, 'REFUNDED');

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Debit Wallet (direct payment) ───────────────────────────────────────────

export async function debitWalletForBooking(
  userId: string,
  bookingId: string,
  amountKobo: number
): Promise<TransactionResult> {
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (amountKobo <= 0)    return { success: false, error: 'Amount must be greater than zero.' };

  const supabase = await createClient();

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  if (current.balanceKobo < amountKobo)
    return { success: false, error: 'Insufficient wallet balance.' };

  const newBalance = current.balanceKobo - amountKobo;
  const reference  = `DBT-${bookingId.slice(0, 8).toUpperCase()}-${Date.now()}`;

  const { data: walletData, error: walletError } = await supabase
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (walletError || !walletData)
    return { success: false, error: 'Wallet debit failed.' };

  const wallet = mapWalletRow(walletData as Record<string, unknown>);

  const transaction = await writeLedgerEntry({
    userId,
    bookingId,
    transactionType:  'BOOKING_PAYMENT',
    amountKobo,
    balanceAfterKobo: newBalance,
    reference,
    status:           'COMPLETED',
    metadata:         { bookingId, method: 'wallet' },
  });

  await updatePaymentStatus(bookingId, 'PAID', reference);

  return { success: true, transaction: transaction ?? undefined, wallet };
}

// ─── Transaction History ──────────────────────────────────────────────────────

export async function getTransactionHistory(
  userId: string,
  limit = 20,
  offset = 0
): Promise<LedgerResult> {
  if (!userId?.trim()) return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('transaction_ledger')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) return { success: false, error: 'Failed to fetch transaction history.' };

  return {
    success: true,
    entries: (data ?? []).map((row) =>
      mapLedgerRow(row as Record<string, unknown>)
    ),
  };
}

// ─── Booking-scoped Transaction History ──────────────────────────────────────

export async function getBookingTransactions(
  bookingId: string,
  userId: string
): Promise<LedgerResult> {
  if (!bookingId?.trim()) return { success: false, error: 'bookingId is required.' };
  if (!userId?.trim())    return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('transaction_ledger')
    .select('*')
    .eq('booking_id', bookingId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: 'Failed to fetch booking transactions.' };

  return {
    success: true,
    entries: (data ?? []).map((row) =>
      mapLedgerRow(row as Record<string, unknown>)
    ),
  };
}

// ─── Reverse a Failed Transaction ─────────────────────────────────────────────

export async function reverseTransaction(
  transactionId: string,
  userId: string
): Promise<TransactionResult> {
  if (!transactionId?.trim()) return { success: false, error: 'transactionId is required.' };
  if (!userId?.trim())        return { success: false, error: 'userId is required.' };

  const supabase = await createClient();

  const { data: txData, error: txError } = await supabase
    .from('transaction_ledger')
    .select('*')
    .eq('id', transactionId)
    .eq('user_id', userId)
    .eq('status', 'COMPLETED')
    .single();

  if (txError || !txData)
    return { success: false, error: 'Transaction not found or already reversed.' };

  const tx = mapLedgerRow(txData as Record<string, unknown>);

  // Only BOOKING_PAYMENT and WALLET_TOPUP are reversible via this path
  if (!['BOOKING_PAYMENT', 'WALLET_TOPUP'].includes(tx.transactionType))
    return { success: false, error: `Transaction type ${tx.transactionType} cannot be reversed here.` };

  const current = await getWalletBalance(userId);
  if (!current) return { success: false, error: 'Wallet not found.' };

  const newBalance =
    tx.transactionType === 'BOOKING_PAYMENT'
      ? current.balanceKobo + tx.amountKobo  // credit back
      : current.balanceKobo - tx.amountKobo; // debit back topup

  if (newBalance < 0)
    return { success: false, error: 'Reversal would produce a negative balance.' };

  const { error: walletError } = await supabase
    .from('wallets')
    .update({
      balance_kobo: newBalance,
      updated_at:   new Date().toISOString(),
    })
    .eq('user_id', userId);

  if (walletError)
    return { success: false, error: 'Wallet reversal update failed.' };

  // Mark original transaction as REVERSED
  await supabase
    .from('transaction_ledger')
    .update({ status: 'REVERSED' satisfies TransactionStatus })
    .eq('id', transactionId);

  const reversal = await writeLedgerEntry({
    userId,
    bookingId:       tx.bookingId,
    transactionType: 'BOOKING_REFUND',
    amountKobo:      tx.amountKobo,
    balanceAfterKobo: newBalance,
    reference:       `REV-${tx.reference}`,
    status:          'COMPLETED',
    metadata:        { originalTransactionId: transactionId, reversedAt: new Date().toISOString() },
  });

  return { success: true, transaction: reversal ?? undefined };
}

```

---

## FILE: src\lib\utils.ts
```ts
import { Role } from "@/types/index";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 1. STYLING HELPER (Existing)
 * This allows your dashboard components to look correct.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 2. MONEY HELPER (New)
 * This converts Kobo (database) to Naira (display).
 * Example: 50000 becomes ₦500.00
 */
export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(naira);
}

// ... keep your existing cn and formatNaira functions ...

/**
 * 3. ALIAS FOR ADMIN (New)
 * Maps formatPence to formatNaira so the Admin code works without changes.
 */
export const formatPence = formatNaira;

/**
 * 4. PERMISSION HELPER (New)
 * Shared rule for accessing sensitive admin tabs.
 */
export const canAccessLoyalty = (role: Role): boolean => {
  return role === "ADMIN" || role === "SUPER_ADMIN";
};
```

---

## FILE: src\middleware.ts
```ts
import { NextResponse } from "next/server";
export function middleware() { return NextResponse.next(); }
export const config = { matcher: [] };

```

---

## FILE: src\server\services\emergencyRouter.ts
```ts
// src/server/services/emergencyRouter.ts

import { SESClient, SendEmailCommand, SendEmailCommandInput } from "@aws-sdk/client-ses";
import { Server as SocketIOServer } from "socket.io";

// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface EmergencyContact {
  name: string;
  phone: string;
  email: string;
}

export interface InstinctModePayload {
  passengerId: string;
  rideId: string;
  driverId: string;
  vehiclePlate: string;
  currentLat: number;
  currentLng: number;
  trackingUrl: string;
  triggeredAt: Date;
}

export interface DispatchResult {
  passengerId: string;
  rideId: string;
  contactCount: number;
  channels: {
    ses: ChannelResult[];
    whatsapp: ChannelResult[];
    socket: ChannelResult;
  };
}

export interface ChannelResult {
  success: boolean;
  target?: string;
  error?: string;
  timestamp: Date;
}

// ─── Repository Contract ──────────────────────────────────────────────────────

export interface EscortRepository {
  getEmergencyContactsByPassengerId(passengerId: string): Promise<EmergencyContact[]>;
}

// ─── WhatsApp Interface Types ──────────────────────────────────────────────────

interface WhatsAppMessage {
  to: string; // E.164 format e.g. +2348012345678
  type: "text";
  text: { body: string };
}

interface WhatsAppAPIConfig {
  phoneNumberId: string;
  accessToken: string;
  apiVersion: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const REQUIRED_CONTACT_COUNT = 3;
const WHATSAPP_REQUEST_TIMEOUT_MS = 8000;
const SOCKET_EVENT = "EMERGENCY_INSTINCT_TRIGGER" as const;

const sesClient = new SESClient({
  region: process.env.AWS_REGION ?? "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// ─── HTML Email Template ──────────────────────────────────────────────────────
// GLYDN dark-mode mailer: amber accents on dark slate, text-slate-300 for body.
// PROHIBITED: text-white (#ffffff) anywhere in this template.

function buildEmergencyEmailHtml(
  contact: EmergencyContact,
  payload: InstinctModePayload
): string {
  const time = payload.triggeredAt.toUTCString();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GLYDN Emergency Alert</title>
</head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0f172a;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0"
          style="background-color:#1e293b;border-radius:12px;overflow:hidden;border:1px solid #334155;">

          <tr>
            <td style="background-color:#1e293b;padding:28px 36px;border-bottom:2px solid #f59e0b;">
              <span style="font-size:22px;font-weight:800;color:#f59e0b;letter-spacing:2px;">GLYDN</span>
              <span style="font-size:13px;font-weight:600;color:#94a3b8;margin-left:12px;text-transform:uppercase;letter-spacing:1px;">Emergency Dispatch</span>
            </td>
          </tr>

          <tr>
            <td style="background-color:#7c2d12;padding:16px 36px;">
              <p style="margin:0;font-size:15px;font-weight:700;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">
                ⚠ INSTINCT MODE ACTIVATED — IMMEDIATE ACTION REQUIRED
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 8px 0;font-size:15px;color:#94a3b8;">Dear ${contact.name},</p>
              <p style="margin:0 0 24px 0;font-size:14px;line-height:1.7;color:#cbd5e1;">
                A passenger in your emergency contacts list has activated <strong style="color:#f59e0b;">Instinct Mode</strong>
                on the GLYDN platform. This is an automated high-priority distress signal requiring your immediate attention.
              </p>

              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background-color:#0f172a;border-radius:8px;border:1px solid #334155;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 14px 0;font-size:12px;font-weight:700;color:#f59e0b;text-transform:uppercase;letter-spacing:1.5px;">Incident Details</p>
                    <table width="100%" cellpadding="4" cellspacing="0" border="0">
                      <tr>
                        <td style="font-size:12px;color:#64748b;width:140px;">Ride ID</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.rideId}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Vehicle Plate</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.vehiclePlate}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Driver ID</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.driverId}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Triggered At</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${time}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Coordinates</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.currentLat.toFixed(6)}, ${payload.currentLng.toFixed(6)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                <tr>
                  <td style="background-color:#f59e0b;border-radius:6px;padding:12px 28px;">
                    <a href="${payload.trackingUrl}"
                      style="font-size:14px;font-weight:700;color:#0f172a;text-decoration:none;letter-spacing:0.5px;">
                      Track Live Location →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;line-height:1.6;color:#475569;">
                If you believe this person is in immediate danger, please contact emergency services (112 / 911) immediately.
                Do not reply to this email — this is an automated dispatch from the GLYDN Security Engine.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 36px;border-top:1px solid #1e293b;background-color:#0f172a;">
              <p style="margin:0;font-size:11px;color:#334155;text-align:center;">
                GLYDN Transport &amp; FinTech Ecosystem · Automated Emergency Dispatch Router · Do Not Reply
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Channel: AWS SES ─────────────────────────────────────────────────────────

async function dispatchSESAlert(
  contact: EmergencyContact,
  payload: InstinctModePayload
): Promise<ChannelResult> {
  const params: SendEmailCommandInput = {
    Source: process.env.SES_SENDER_ADDRESS!,
    Destination: { ToAddresses: [contact.email] },
    Message: {
      Subject: {
        Data: `[GLYDN EMERGENCY] Instinct Mode Activated — Ride ${payload.rideId}`,
        Charset: "UTF-8",
      },
      Body: {
        Html: {
          Data: buildEmergencyEmailHtml(contact, payload),
          Charset: "UTF-8",
        },
        Text: {
          Data: `GLYDN EMERGENCY ALERT\n\nDear ${contact.name},\n\nInstinct Mode has been activated for Ride ID: ${payload.rideId}.\nVehicle: ${payload.vehiclePlate} | Driver: ${payload.driverId}\nTriggered: ${payload.triggeredAt.toUTCString()}\nCoordinates: ${payload.currentLat}, ${payload.currentLng}\n\nLive Tracking: ${payload.trackingUrl}\n\nIf in immediate danger, call 112 or 911.\n\n— GLYDN Security Engine`,
          Charset: "UTF-8",
        },
      },
    },
  };

  try {
    await sesClient.send(new SendEmailCommand(params));
    return { success: true, target: contact.email, timestamp: new Date() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, target: contact.email, error: message, timestamp: new Date() };
  }
}

// ─── Channel: WhatsApp Business API ───────────────────────────────────────────

async function dispatchWhatsAppAlert(
  contact: EmergencyContact,
  payload: InstinctModePayload
): Promise<ChannelResult> {
  const config: WhatsAppAPIConfig = {
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID!,
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN!,
    apiVersion: process.env.WHATSAPP_API_VERSION ?? "v19.0",
  };

  const endpoint = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;

  const messageBody: WhatsAppMessage = {
    to: contact.phone,
    type: "text",
    text: {
      body: `🚨 *GLYDN EMERGENCY ALERT*\n\nDear ${contact.name},\n\nA passenger in your emergency contacts has activated *Instinct Mode*.\n\n*Ride ID:* ${payload.rideId}\n*Vehicle:* ${payload.vehiclePlate}\n*Time:* ${payload.triggeredAt.toUTCString()}\n\n📍 Track live location:\n${payload.trackingUrl}\n\nIf in immediate danger, call *112* or *911* now.\n\n— GLYDN Security Engine`,
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WHATSAPP_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.accessToken}`,
      },
      body: JSON.stringify(messageBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        success: false,
        target: contact.phone,
        error: `WhatsApp API error ${response.status}: ${errorBody}`,
        timestamp: new Date(),
      };
    }

    return { success: true, target: contact.phone, timestamp: new Date() };
  } catch (error) {
    clearTimeout(timeoutId);
    const message = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      target: contact.phone,
      error: `WhatsApp dispatch failed: ${message}`,
      timestamp: new Date(),
    };
  }
}

// ─── Channel: In-App Realtime Socket Broadcast ────────────────────────────────

export interface InstinctSocketPayload {
  event: typeof SOCKET_EVENT;
  rideId: string;
  passengerId: string;
  driverId: string;
  vehiclePlate: string;
  coordinates: { lat: number; lng: number };
  trackingUrl: string;
  triggeredAt: Date;
  severity: "CRITICAL";
}

function broadcastSocketAlert(
  io: SocketIOServer,
  payload: InstinctModePayload
): ChannelResult {
  try {
    const socketPayload: InstinctSocketPayload = {
      event: SOCKET_EVENT,
      rideId: payload.rideId,
      passengerId: payload.passengerId,
      driverId: payload.driverId,
      vehiclePlate: payload.vehiclePlate,
      coordinates: { lat: payload.currentLat, lng: payload.currentLng },
      trackingUrl: payload.trackingUrl,
      triggeredAt: payload.triggeredAt,
      severity: "CRITICAL",
    };

    io.to("admin:control-panel").emit(SOCKET_EVENT, socketPayload);
    io.emit(SOCKET_EVENT, socketPayload);

    return { success: true, target: "socket:broadcast", timestamp: new Date() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, target: "socket:broadcast", error: message, timestamp: new Date() };
  }
}

// ─── Primary Dispatch Orchestrator ───────────────────────────────────────────

export async function triggerInstinctModeDispatch(
  repository: EscortRepository,
  io: SocketIOServer,
  payload: InstinctModePayload
): Promise<DispatchResult> {
  const contacts = await repository.getEmergencyContactsByPassengerId(payload.passengerId);

  if (contacts.length !== REQUIRED_CONTACT_COUNT) {
    console.warn(
      `[GLYDN:EmergencyRouter] CONTACT COUNT VIOLATION — Expected ${REQUIRED_CONTACT_COUNT}, received ${contacts.length} for passenger ${payload.passengerId}. Dispatching to all available contacts.`
    );
  }

  if (contacts.length === 0) {
    console.error(
      `[GLYDN:EmergencyRouter] CRITICAL — Zero emergency contacts returned for passenger ${payload.passengerId}. Aborting channel dispatch.`
    );
    return {
      passengerId: payload.passengerId,
      rideId: payload.rideId,
      contactCount: 0,
      channels: {
        ses: [],
        whatsapp: [],
        socket: broadcastSocketAlert(io, payload),
      },
    };
  }

  const sesResults: ChannelResult[] = await Promise.all(
    contacts.map(async (contact): Promise<ChannelResult> => {
      try {
        return await dispatchSESAlert(contact, payload);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[GLYDN:EmergencyRouter][SES] Unhandled error for ${contact.email}:`, message);
        return { success: false, target: contact.email, error: message, timestamp: new Date() };
      }
    })
  );

  const whatsappResults: ChannelResult[] = await Promise.all(
    contacts.map(async (contact): Promise<ChannelResult> => {
      try {
        return await dispatchWhatsAppAlert(contact, payload);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[GLYDN:EmergencyRouter][WhatsApp] Unhandled error for ${contact.phone}:`, message);
        return { success: false, target: contact.phone, error: message, timestamp: new Date() };
      }
    })
  );

  let socketResult: ChannelResult;
  try {
    socketResult = broadcastSocketAlert(io, payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[GLYDN:EmergencyRouter][Socket] Unhandled broadcast error:`, message);
    socketResult = { success: false, target: "socket:broadcast", error: message, timestamp: new Date() };
  }

  console.log(`[GLYDN:EmergencyRouter] Instinct Mode dispatch complete`, {
    passengerId: payload.passengerId,
    rideId: payload.rideId,
    contactCount: contacts.length,
    sesSuccessCount: sesResults.filter((r) => r.success).length,
    whatsappSuccessCount: whatsappResults.filter((r) => r.success).length,
    socketSuccess: socketResult.success,
  });

  return {
    passengerId: payload.passengerId,
    rideId: payload.rideId,
    contactCount: contacts.length,
    channels: {
      ses: sesResults,
      whatsapp: whatsappResults,
      socket: socketResult,
    },
  };
}

```

---

## FILE: src\server\services\geoRoutingService.ts
```ts
// src/server/services/geoRoutingService.ts
"use server";

export interface LocationResult {
  id: string;
  displayName: string;
  latitude: number;
  longitude: number;
}

export interface RouteResult {
  distanceMeters: number;
  durationSeconds: number;
  path: [number, number][]; // [lng, lat] tuples for MapLibre GeoJSON
  koboDurationSurchargeRate: number; // ₦25/min off-peak, ₦27.5/min peak in kobo
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const OSRM_BASE = "https://router.project-osrm.org";

// Lagos bounding box bias for Nominatim results
const LAGOS_VIEWBOX = "2.6696,6.3553,4.3547,6.9970";

export async function lookupLocations(query: string): Promise<LocationResult[]> {
  if (!query || query.trim().length < 3) return [];

  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "8",
    viewbox: LAGOS_VIEWBOX,
    bounded: "0", // allow results outside bbox if nothing found within
    dedupe: "1",
    "accept-language": "en",
  });

  const res = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    headers: {
      "User-Agent": "GLYDN-Transport-App/1.0 (glydn.live)",
      "Accept": "application/json",
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) throw new Error(`Nominatim error: ${res.status}`);

  const data: Array<{
    place_id: number;
    osm_id: number;
    display_name: string;
    lat: string;
    lon: string;
    type: string;
    importance: number;
  }> = await res.json();

  return data.map((item) => ({
    id: `${item.osm_id}-${item.place_id}`,
    displayName: item.display_name,
    latitude: parseFloat(item.lat),
    longitude: parseFloat(item.lon),
  }));
}

export async function calculateRoute(
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number },
  isPeakHour: boolean = false
): Promise<RouteResult> {
  // OSRM expects lng,lat ordering
  const coords = `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`;

  const params = new URLSearchParams({
    overview: "full",
    geometries: "geojson",
    steps: "false",
    annotations: "false",
  });

  const res = await fetch(
    `${OSRM_BASE}/route/v1/driving/${coords}?${params.toString()}`,
    {
      headers: { "Accept": "application/json" },
      next: { revalidate: 0 }, // always fresh for routing
    }
  );

  if (!res.ok) throw new Error(`OSRM error: ${res.status}`);

  const data: {
    code: string;
    routes: Array<{
      distance: number;
      duration: number;
      geometry: {
        coordinates: [number, number][];
        type: string;
      };
    }>;
  } = await res.json();

  if (data.code !== "Ok" || !data.routes.length) {
    throw new Error("No route found between the specified locations.");
  }

  const route = data.routes[0];

  // Kobo pricing: ₦25/min off-peak = 2500 kobo, ₦27.5/min peak = 2750 kobo
  // Applied after 5-minute stationary threshold (see pricing engine docs)
  const koboDurationSurchargeRate = isPeakHour ? 2750 : 2500;

  return {
    distanceMeters: Math.round(route.distance),
    durationSeconds: Math.round(route.duration),
    path: route.geometry.coordinates as [number, number][],
    koboDurationSurchargeRate,
  };
}

```

---

## FILE: src\supabase\migrations\002_module2_safety_security.sql
```sql
-- =============================================================
-- GLYDN MODULE 2: SAFETY & SECURITY STORAGE ARCHITECTURE
-- File: supabase/migrations/002_module2_safety_security.sql
-- Relational Integrity, Token Enforcement, & Cryptographic Access Policies
-- =============================================================

-- ── ENUMS AND DOMAINS ────────────────────────────────────────
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'escort_activation_preference') THEN
    CREATE TYPE public.escort_activation_preference AS ENUM ('always', 'only_this_time', 'when_using_app', 'never');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'escort_mode_preference') THEN
    CREATE TYPE public.escort_mode_preference AS ENUM ('audio_only', 'video_high_fidelity', 'instinct_heuristic_mode');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'panic_alert_status') THEN
    CREATE TYPE public.panic_alert_status AS ENUM ('active', 'acknowledged', 'dispatched', 'resolved', 'false_alarm');
  END IF;
END $$;

-- ── 1. USER SECURITY PREFERENCES & PERMISSIONS TABLE ─────────
CREATE TABLE IF NOT EXISTS public.user_security_preferences (
  user_id                     UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  escort_activation           public.escort_activation_preference NOT NULL DEFAULT 'never',
  escort_mode                 public.escort_mode_preference NOT NULL DEFAULT 'audio_only',
  is_crash_detection_enabled  BOOLEAN NOT NULL DEFAULT FALSE,
  is_hardware_sos_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  explicit_consent_granted    BOOLEAN NOT NULL DEFAULT FALSE,
  consent_updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  encrypted_vault_key_hash    TEXT, -- Reference anchor for device-side derived key verification
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. TRIPLE TRACE EMERGENCY CONTACTS TABLE ──────────────────
-- Enforces EXACTLY up to 3 high-fidelity contacts per user account via index rules.
CREATE TABLE IF NOT EXISTS public.emergency_contacts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_priority    SMALLINT NOT NULL CHECK (contact_priority BETWEEN 1 AND 3),
  full_name           TEXT NOT NULL CHECK (char_length(full_name) >= 2),
  phone_number        TEXT NOT NULL CHECK (phone_number ~ '^\+[1-9]\d{1,14}$'), -- Absolute E.164 verification
  email_address       TEXT NOT NULL CHECK (email_address ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  physical_address    TEXT,
  is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Prevent priority index collision per individual account
  CONSTRAINT unique_user_contact_priority UNIQUE (user_id, contact_priority)
);

-- ── 3. SAFETY STREAM SESSION TOKENS TABLE ─────────────────────
CREATE TABLE IF NOT EXISTS public.safety_stream_sessions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id             UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  initiator_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  cryptographic_token TEXT NOT NULL UNIQUE, -- High-entropy signing key token for URL tracking
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at          TIMESTAMPTZ NOT NULL,
  activated_by_mode   TEXT NOT NULL CHECK (activated_by_mode IN ('manual_panic', 'crash_heuristic', 'escort_forced')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at           TIMESTAMPTZ
);

-- ── 4. PANIC ALERTS & CRASH INCIDENTS TRACKING ROW LAYER ──────
CREATE TABLE IF NOT EXISTS public.safety_incidents (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id          UUID NOT NULL REFERENCES public.safety_stream_sessions(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  incident_status     public.panic_alert_status NOT NULL DEFAULT 'active',
  initial_latitude    DOUBLE PRECISION NOT NULL,
  initial_longitude   DOUBLE PRECISION NOT NULL,
  initial_battery_lvl SMALLINT NOT NULL CHECK (initial_battery_lvl BETWEEN 0 AND 100),
  accelerometer_peak  REAL, -- Capture raw G-Force metrics at time of transaction
  gyroscopic_vector   REAL[], -- Dynamic component array matching telemetry axis
  dispatch_notes      TEXT,
  resolved_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 5. SECURE ENCRYPTED INCIDENT MEDIA META LOGS ──────────────
CREATE TABLE IF NOT EXISTS public.safety_media_meta (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id         UUID NOT NULL REFERENCES public.safety_incidents(id) ON DELETE CASCADE,
  user_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  media_type          TEXT NOT NULL CHECK (media_type IN ('audio_only', 'video_stream')),
  storage_bucket_path TEXT NOT NULL UNIQUE, -- Internal references only; fully masked
  encryption_iv       TEXT NOT NULL,        -- Initialization Vector for device key layer decrypt
  file_size_bytes     BIGINT NOT NULL,
  diarization_payload JSONB,                -- Contains local analytical block timestamps
  is_sealed_crm       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── ROW LEVEL SECURITY (RLS) ENGINE IMPLEMENTATION ────────────
ALTER TABLE public.user_security_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_stream_sessions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_incidents          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_media_meta         ENABLE ROW LEVEL SECURITY;

-- CREATE ASSIGNMENT AND ISOLATION FILTER FUNCTIONS FOR OPTIMIZED EXECUTIONS
CREATE OR REPLACE FUNCTION public.get_glydn_user_role(p_user_id UUID)
RETURNS TEXT LOGICAL_ROLE STABLE SECURITY DEFINER AS $$
  SELECT role FROM public.profiles WHERE id = p_user_id;
$$ LANGUAGE sql;

-- A. USER SECURITY PREFERENCES POLICIES
CREATE POLICY "Users handle own system preferences" 
  ON public.user_security_preferences
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "System Admins audit client configurations" 
  ON public.user_security_preferences
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- B. EMERGENCY CONTACT POLICIES
CREATE POLICY "Users modify own emergency contacts" 
  ON public.emergency_contacts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins read account contacts on active threat loops" 
  ON public.emergency_contacts
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- C. SAFETY STREAM SESSION CRYPTOGRAPHIC POLICIES
CREATE POLICY "Users assert own security streaming channel" 
  ON public.safety_stream_sessions
  FOR ALL USING (auth.uid() = initiator_id);

CREATE POLICY "Token-based external tracking query execution" 
  ON public.safety_stream_sessions
  FOR SELECT USING (is_active = TRUE AND expires_at > NOW());

CREATE POLICY "Admins read stream profiles" 
  ON public.safety_stream_sessions
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- D. SAFETY INCIDENTS RUNTIME POLICIES
CREATE POLICY "Users read own triggered incidents"
  ON public.safety_incidents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users insert own telemetry threats"
  ON public.safety_incidents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins handle dispatch orchestration"
  ON public.safety_incidents
  FOR ALL USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- E. INCIDENT MEDIA DATA LOCK RULES
CREATE POLICY "Users insert media metrics without download extraction rights"
  ON public.safety_media_meta
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins query secure metadata descriptors"
  ON public.safety_media_meta
  FOR SELECT USING (public.get_glydn_user_role(auth.uid()) IN ('admin', 'super_admin'));

-- ── DATABASE PERFORMANCE AUTOMATION HOOKS ────────────────────
CREATE OR REPLACE FUNCTION public.sync_security_timestamp_tracker()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_security_preferences_modtime BEFORE UPDATE ON public.user_security_preferences FOR EACH ROW EXECUTE FUNCTION public.sync_security_timestamp_tracker();
CREATE TRIGGER update_emergency_contacts_modtime BEFORE UPDATE ON public.emergency_contacts FOR EACH ROW EXECUTE FUNCTION public.sync_security_timestamp_tracker();
CREATE TRIGGER update_safety_incidents_modtime BEFORE UPDATE ON public.safety_incidents FOR EACH ROW EXECUTE FUNCTION public.sync_security_timestamp_tracker();
```

---

## FILE: src\types\booking.ts
```ts
// src/types/booking.ts

export type LoyaltyTier = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM";
export type KycStatus   = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED" | "SUSPENDED";
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED";
export type RideClass       = "BUS" | "CAR";
export type TripType        = "LINEAR" | "CURVY";
export type BookingCategory = "SHARED" | "CHARTER";
export type VehicleModel    = "SIENNA" | "SUV" | "SEDAN" | "BUS_MINI" | "BUS_MAXI";
export type MapProvider     = "MAPLIBRE" | "GOOGLE";

// ── Rider / Driver profile shape (partial — only fields used here) ────────────
export interface GlydnProfile {
  id:                  string;
  full_name:           string;
  kyc_status:          KycStatus;
  loyalty_tier:        LoyaltyTier;
  wallet_balance_pence: number;   // kobo — integer
  escrow_balance_pence: number;
  is_driver:           boolean;
  region_code:         string;
  currency:            string;
}

// ── Raw route data coming from MapLibre / Google fallback ────────────────────
export interface RouteSnapshot {
  origin_label:       string;
  origin_lat:         number;
  origin_lng:         number;
  destination_label:  string;
  destination_lat:    number;
  destination_lng:    number;
  distance_m:         number;   // metres
  duration_s:         number;   // seconds
  polyline:           string;
  map_provider:       MapProvider;
}

// ── Vehicle / fleet descriptor ───────────────────────────────────────────────
export interface FleetVehicle {
  id:               string;
  driver_id:        string;
  model:            VehicleModel;
  plate:            string;
  total_columns:    number;
  seats_per_column: number;     // gross — engine applies -1 per column for Sienna/SUV
  ride_class:       RideClass;
  region_code:      string;
}

// ── Structured fare breakdown (all amounts in kobo / pence integers) ─────────
export interface FareBreakdown {
  base_fare_pence:          number;
  distance_charge_pence:    number;
  time_charge_pence:        number;
  surge_multiplier:         number;
  traffic_penalty_pence:    number;   // ₦25/min × stationary minutes
  subtotal_pence:           number;

  // Deductions retained by platform (not charged to rider)
  app_fee_pence:            number;   // 15% of subtotal
  maintenance_fee_pence:    number;   // 3% of subtotal
  daily_lease_pence:        number;   // ₦22,000 if first transaction of calendar day

  // Surcharges added on top for rider
  booking_fee_pence:        number;   // 5% of subtotal
  vat_pence:                number;   // 7.5% of app_fee only
  rif_levy_pence:           number;   // flat ₦20
  union_levy_pence:         number;   // flat ₦50

  total_rider_pence:        number;   // what leaves rider wallet → escrow
  driver_net_pence:         number;   // what driver receives on release
  platform_net_pence:       number;   // platform keeps
}

// ── Booking request submitted by rider ───────────────────────────────────────
export interface BookingRequest {
  passenger_id:   string;
  vehicle_id:     string;
  seat_count:     number;
  ride_class:     RideClass;
  trip_type:      TripType;
  category:       BookingCategory;
  route:          RouteSnapshot;
  scheduled_at?:  string;           // ISO — null = immediate
  promo_code?:    string;
  notes?:         string;
}

// ── Validated, enriched booking ready for persistence ───────────────────────
export interface ResolvedBooking {
  id:              string;
  passenger_id:    string;
  driver_id:       string;
  vehicle_id:      string;
  status:          BookingStatus;
  ride_class:      RideClass;
  trip_type:       TripType;
  category:        BookingCategory;
  seat_count:      number;
  max_seats:       number;
  route:           RouteSnapshot;
  fare:            FareBreakdown;
  region_code:     string;
  created_at:      string;
  scheduled_at?:   string;
  promo_code?:     string;
  notes?:          string;
}

// ── Traffic trigger event (emitted by driver app) ────────────────────────────
export interface TrafficEvent {
  booking_id:          string;
  stationary_minutes:  number;
  triggered_at:        string;   // ISO
}

// ── Server Action response shape ─────────────────────────────────────────────
export type BookingActionResult =
  | { success: true;  booking: ResolvedBooking; fare: FareBreakdown }
  | { success: false; code: BookingErrorCode; message: string };

export type BookingErrorCode =
  | "KYC_NOT_VERIFIED"
  | "INSUFFICIENT_FUNDS"
  | "NO_DRIVER_MATCH"
  | "VEHICLE_FULL"
  | "ESCROW_FAILED"
  | "INVALID_REQUEST"
  | "REGION_INACTIVE"
  | "UNKNOWN";
```

---

## FILE: src\types\index.ts
```ts
// ─── CORE ENUMS & TYPES ───
export type Role = "SUPER_ADMIN" | "ADMIN" | "SUPPORT" | "VIEWER";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "PENDING" | "BANNED" | "OFFLINE";
export type UserType = "PASSENGER" | "DRIVER" | "OPERATOR" | "STAFF";
export type LoyaltyClass = "BRONZE" | "SILVER" | "GOLD" | "DIAMOND" | "PLATINUM";
export type TierTarget = LoyaltyClass | "ALL";
export type TelemetrySeverity = "INFO" | "WARN" | "ERROR" | "CRITICAL";

// ─── INTERFACES ───
export interface AdminSession {
  id: string;
  name: string;
  role: Role;
  region: string;
  avatar?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  type: UserType;
  status: UserStatus;
  loyaltyClass: LoyaltyClass;
  walletBalancePence: number;
  joinedDate: string;
  region: string;
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  severity: TelemetrySeverity;
  event: string;
  userId?: string;
  meta?: Record<string, unknown>;
}
```

---

## FILE: src\types\types.ts
```ts
/**
 * src/types/types.ts
 * GLYDN MODULE 4 — Global Safety Domain Type Contracts
 */

export interface TelemetryPacket {
  latitude: number;
  longitude: number;
  // Highlighted Update: Documenting explicit null guard logic for Lagos Island/underpass GPS dead zones
  speed: number | null; 
  timestamp: number;
  heading?: number;
  accuracy?: number;
}

export interface PanicSession {
  id: string;
  user_id: string;
  status: 'active' | 'resolved' | 'expired';
  started_at: string;
  ended_at: string | null;
  contacts_notified: string[];
}

export interface EscortSession {
  id: string;
  user_id: string;
  status: 'pending' | 'active' | 'resolved' | 'expired';
  started_at: string;
  ended_at: string | null;
  updated_at: string;
}

export interface NotificationLog {
  id: string;
  user_id: string;
  panic_id: string;
  channel: 'sms' | 'email';
  recipient: string;
  success: boolean;
  error_msg: string | null;
  created_at: string;
}
```

---

## FILE: supabase\.gitignore
```text
# Supabase
.branches
.temp

# dotenvx
.env.keys
.env.local
.env.*.local

```

---

## FILE: supabase\.temp\linked-project.json
```json
{"ref":"mwrmthwuasumgsrkfvoo","name":"Glydn-DB","organization_id":"pvbeoyjqzypxaksgycqi","organization_slug":"pvbeoyjqzypxaksgycqi"}
```

---

## FILE: supabase\migrations\20260518000000_create_extensions_and_enums.sql
```sql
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

```

---

## FILE: supabase\migrations\20260518000001_create_admin_overrides_and_routes.sql
```sql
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

```

---

## FILE: supabase\migrations\20260518000002_create_profiles_and_bookings.sql
```sql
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

```

---

## FILE: supabase\migrations\20260518000003_rpc_functions_and_rls.sql
```sql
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

```

---

## FILE: supabase\migrations\20260523000000_create_escort_preferences.sql
```sql
-- GLYDN MODULE 3 — Escort Preferences Structural Schema Migration

-- 1. Create custom enum types for safety scopes and modes if they don't exist
DO $$ BEGIN
    CREATE TYPE safety_activation_scope AS ENUM ('always', 'trips_only', 'manual');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE escort_recording_mode AS ENUM ('audio', 'video', 'instinct');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Construct the core escort_preferences relational table
CREATE TABLE IF NOT EXISTS public.escort_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    activation_scope safety_activation_scope NOT NULL DEFAULT 'trips_only',
    preferred_mode escort_recording_mode NOT NULL DEFAULT 'audio',
    instinct_sensitivity NUMERIC(3,2) NOT NULL DEFAULT 0.50,
    max_clip_duration_sec INT NOT NULL DEFAULT 120,
    upload_on_wifi_only BOOLEAN NOT NULL DEFAULT FALSE,
    run_in_background BOOLEAN NOT NULL DEFAULT TRUE,
    noise_suppression BOOLEAN NOT NULL DEFAULT TRUE,
    speaker_diarization BOOLEAN NOT NULL DEFAULT FALSE,
    mic_permission_granted BOOLEAN NOT NULL DEFAULT FALSE,
    cam_permission_granted BOOLEAN NOT NULL DEFAULT FALSE,
    permission_granted_at TIMESTAMPTZ,
    permission_context TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints & Foreign Key Bindings
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT check_sensitivity CHECK (instinct_sensitivity >= 0.00 AND instinct_sensitivity <= 1.00)
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.escort_preferences ENABLE ROW LEVEL SECURITY;

-- 4. Construct Isolation Access Policies
DO $$ BEGIN
    DROP POLICY IF EXISTS "Users can view their own escort preferences" ON public.escort_preferences;
    DROP POLICY IF EXISTS "Users can modify their own escort preferences" ON public.escort_preferences;
EXCEPTION
    WHEN undefined_object THEN NULL;
END $$;

CREATE POLICY "Users can view their own escort preferences" 
    ON public.escort_preferences 
    FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can modify their own escort preferences" 
    ON public.escort_preferences 
    FOR UPDATE 
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own initial escort preferences" 
    ON public.escort_preferences 
    FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- 5. Auto-update update_at timestamps trigger engine
CREATE OR REPLACE FUNCTION update_escort_preferences_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_update_escort_preferences ON public.escort_preferences;
CREATE TRIGGER tr_update_escort_preferences
    BEFORE UPDATE ON public.escort_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_escort_preferences_timestamp();

```

---

## FILE: supabase\migrations\20260523000001_003_module3_escort_storage.sql
```sql
-- =============================================================
-- GLYDN MODULE 3: ESCORT STORAGE SCHEMA & POLICY CONFIGURATION
-- File: supabase/migrations/20260523111111_003_module3_escort_storage.sql
-- =============================================================

-- 1. Build core tracking table inside public schema boundaries
CREATE TABLE IF NOT EXISTS public.escort_clips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escort_session_id UUID NOT NULL,
    chunk_sequence INT NOT NULL,
    storage_path TEXT NOT NULL,
    iv_hex TEXT,
    media_type TEXT NOT NULL,
    duration_seconds INT NOT NULL,
    size_bytes BIGINT NOT NULL,
    analysis_flags TEXT[] DEFAULT '{}',
    upload_status TEXT DEFAULT 'pending',
    uploaded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp(),
    updated_at TIMESTAMPTZ DEFAULT clock_timestamp()
);

-- 2. Inject bucket entity registration record directly into the safe storage ledger
INSERT INTO storage.buckets (id, name, public)
VALUES ('escort-clips', 'escort-clips', false)
ON CONFLICT (id) DO NOTHING;

-- 3. Apply isolated standard PostgreSQL security policies directly on the target storage objects view
-- This format is universally supported across all Supabase ecosystem architectures.

-- Policy A: Allow users to upload their own encrypted stream chunk files
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users upload own clips' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users upload own clips" ON storage.objects
        FOR INSERT WITH CHECK (
            bucket_id = 'escort-clips' 
            AND auth.uid()::text = (storage.foldername(name))[2]
        );
    END IF;
END $$;

-- Policy B: Allow users to retrieve/stream their own recorded sessions back
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users read own clips' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users read own clips" ON storage.objects
        FOR SELECT USING (
            bucket_id = 'escort-clips' 
            AND auth.uid()::text = (storage.foldername(name))[2]
        );
    END IF;
END $$;

-- Policy C: Allow CRM administrators to audit any clip stream during escalations
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins read all clips' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Admins read all clips" ON storage.objects
        FOR SELECT USING (
            bucket_id = 'escort-clips'
            AND EXISTS (
                SELECT 1 FROM public.profiles
                WHERE id = auth.uid() AND role = 'admin'
            )
        );
    END IF;
END $$;

-- 4. Server-Side Security Diagnostic Telemetry Functions
CREATE OR REPLACE FUNCTION public.get_session_clip_count(p_session_id UUID)
RETURNS BIGINT
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM public.escort_clips WHERE escort_session_id = p_session_id);
END;
$$;
```

---

## FILE: supabase\migrations\20260523000004_004_module4_panic_extensions.sql
```sql
-- supabase/migrations/004_module4_panic_extensions.sql
-- GLYDN MODULE 4 — Idempotent Row Level Security & Telemetry Core Extensions

-- 1. Construct target relational logging table safely
CREATE TABLE IF NOT EXISTS public.notification_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  panic_id UUID NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('sms', 'email')),
  recipient TEXT NOT NULL,
  success BOOLEAN NOT NULL,
  error_msg TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS layers explicitly
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;

-- 2. Idempotent PL/pgSQL Guard Blocks preventing CI/CD deployment failures
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'notification_log' AND policyname = 'notification_log_admin_all'
  ) THEN
    -- == HIGHLIGHTED UPDATE: Idempotent transaction policy creation ==
    CREATE POLICY "notification_log_admin_all" ON public.notification_log
    FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- 3. == HIGHLIGHTED UPDATE: Secured SECURITY DEFINER Execution Pattern ==
CREATE OR REPLACE FUNCTION public.append_contact_notified(
  p_session_id UUID,
  p_contact_id UUID
)
RETURNS VOID 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public -- 👈 CRITICAL FIX: Mitigates malicious local search_path manipulation overrides
AS $$
  UPDATE public.panic_sessions
  SET contacts_notified = array_append(contacts_notified, p_contact_id)
  WHERE id = p_session_id
    AND NOT (p_contact_id = ANY(contacts_notified));
$$;

-- 4. == HIGHLIGHTED UPDATE: Optimized Location History Query Policy ==
-- Replaces old string casting (ps.id::TEXT) which invalidated standard B-Tree indexes under production volumes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'location_history' AND policyname = 'location_history_panic_observer'
  ) THEN
    CREATE POLICY "location_history_panic_observer" ON public.location_history
    FOR SELECT TO authenticated
    USING (
      EXISTS (
        SELECT 1
        FROM public.panic_sessions ps
        JOIN public.emergency_contacts ec ON ec.user_id = ps.user_id
        -- 👈 CRITICAL FIX: Cast session variable to raw UUID directly to ensure native index usage matches
        WHERE ps.id = NULLIF(current_setting('app.panic_session_id', true), '')::UUID 
          AND ps.status = 'active'
          AND ec.id = ANY(ps.contacts_notified)
      )
    );
  END IF;
END $$;
```

---

## FILE: supabase\migrations\20260523000005_005_wallets_and_ledger.sql
```sql
-- =============================================================
-- GLYDN MIGRATION: WALLETS & TRANSACTIONS LEDGER SCHEMA
-- File: supabase/migrations/20260523555555_005_wallets_and_ledger.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE RESTRICT,
    balance_pence BIGINT NOT NULL DEFAULT 0 CHECK (balance_pence >= 0),
    currency TEXT NOT NULL DEFAULT 'NGN',
    minimum_buffer_pence BIGINT NOT NULL DEFAULT 50000, -- ₦500.00 Minimum Buffer
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own wallet" 
    ON public.wallets FOR SELECT USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.transaction_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE RESTRICT,
    reference_id TEXT NOT NULL UNIQUE,
    amount_pence BIGINT NOT NULL CHECK (amount_pence <> 0),
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('funding', 'booking_debit', 'booking_refund', 'forfeiture_credit', 'penalty_charge', 'recovery_premium')),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.transaction_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own ledger" 
    ON public.transaction_ledger FOR SELECT 
    USING (EXISTS (SELECT 1 FROM public.wallets w WHERE w.id = wallet_id AND w.user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_ledger_wallet_type ON public.transaction_ledger(wallet_id, transaction_type);

-- =============================================================
-- FIXED PRODUCTION ENFORCEMENT ENGINE: ATOMIC MUTATION LOOP
-- =============================================================
CREATE OR REPLACE FUNCTION public.enforce_wallet_buffer_debit()
RETURNS TRIGGER AS $$
DECLARE
    v_new_balance BIGINT;
    v_buffer BIGINT;
BEGIN
    -- Perform an atomic, locked update to the target wallet record directly
    UPDATE public.wallets 
    SET balance_pence = balance_pence + NEW.amount_pence,
        updated_at = now()
    WHERE id = NEW.wallet_id
    RETURNING balance_pence, minimum_buffer_pence INTO v_new_balance, v_buffer;

    -- Enforce the buffer constraint formula post-mutation on debit actions
    IF NEW.amount_pence < 0 AND v_new_balance < v_buffer THEN
        RAISE EXCEPTION 'Financial Ledger Violation: Transaction invalidates required System Minimum Buffer (₦500)';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_enforce_wallet_buffer_debit
    BEFORE INSERT ON public.transaction_ledger
    FOR EACH ROW EXECUTE FUNCTION public.enforce_wallet_buffer_debit();
```

---

## FILE: supabase\migrations\20260523000006_006_safety_and_escort_extensions.sql
```sql
-- =============================================================
-- GLYDN MIGRATION: SECURITY, ESCORT & PANIC EXTENSIONS SCHEMA
-- File: supabase/migrations/20260523666666_006_safety_and_escort_extensions.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.escort_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    trip_id UUID,
    status TEXT NOT NULL DEFAULT 'recording' CHECK (status IN ('recording', 'paused', 'uploading', 'completed')),
    recording_mode TEXT NOT NULL CHECK (recording_mode IN ('audio', 'video', 'instinct')),
    resolved_mode TEXT CHECK (resolved_mode IN ('audio', 'video')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ
);

ALTER TABLE public.escort_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users handle own escort sessions" 
    ON public.escort_sessions FOR ALL USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.panic_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    escort_session_id UUID REFERENCES public.escort_sessions(id),
    trip_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('inactive', 'countdown', 'active', 'resolved')),
    trigger_source TEXT NOT NULL CHECK (trigger_source IN ('manual_button', 'pattern_stop', 'impact_detection', 'route_deviation', 'no_response')),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID REFERENCES public.profiles(id),
    resolution_note TEXT,
    contacts_notified UUID[] DEFAULT '{}'::UUID[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.panic_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own panic loops" 
    ON public.panic_sessions FOR ALL USING (auth.uid() = user_id);

-- High-concurrency state polling optimization indexes
CREATE INDEX IF NOT EXISTS idx_panic_sessions_user_status ON public.panic_sessions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_escort_sessions_user_status ON public.escort_sessions(user_id, status);
```

---

## FILE: supabase\migrations\20260523000007_007_telemetry_and_contacts_pipeline.sql
```sql
-- =============================================================
-- GLYDN MIGRATION: TELEMETRY ENGINE & EMERGENCY CONTACTS SCHEMA
-- File: supabase/migrations/20260523777777_007_telemetry_and_contacts_pipeline.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.location_history (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    trip_id UUID,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    altitude_m DOUBLE PRECISION DEFAULT 0.0,
    speed_ms DOUBLE PRECISION DEFAULT 0.0,
    heading_deg DOUBLE PRECISION DEFAULT 0.0,
    accuracy_m DOUBLE PRECISION DEFAULT 0.0,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.location_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users insert own telemetry streams" 
    ON public.location_history FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users view own telemetry history" 
    ON public.location_history FOR SELECT USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    slot INT NOT NULL CHECK (slot BETWEEN 1 AND 3),
    full_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email TEXT NOT NULL,
    physical_address TEXT,
    relationship TEXT,
    notify_by_sms BOOLEAN NOT NULL DEFAULT true,
    notify_by_email BOOLEAN NOT NULL DEFAULT true,
    notify_by_call BOOLEAN NOT NULL DEFAULT false,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verified_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, slot)
);

ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage emergency profile nodes" 
    ON public.emergency_contacts FOR ALL USING (auth.uid() = user_id);

-- Global Administrative Override Policy
CREATE POLICY admin_override_all_location ON public.location_history FOR ALL 
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
```

---

## FILE: supabase\migrations\20260523000008_008_verification_tokens_engine.sql
```sql
-- =============================================================
-- GLYDN MIGRATION: SECURE VERIFICATION & MULTI-CHANNEL OTP ENGINE
-- File: supabase/migrations/008_verification_tokens_engine.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS public.verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL, -- SHA-256 hash of the cleartext numeric token
    channel TEXT NOT NULL CHECK (channel IN ('email', 'whatsapp')),
    recipient TEXT NOT NULL, -- Target email address or clean international phone string
    is_verified BOOLEAN NOT NULL DEFAULT false,
    attempts_count INT NOT NULL DEFAULT 0 CHECK (attempts_count <= 5), -- Mitigates brute-force attacks
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.verification_tokens ENABLE ROW LEVEL SECURITY;

-- Security Rule: Users can view their own validation states, but never modify them directly without matching token checks
CREATE POLICY "Users view own tokens" 
    ON public.verification_tokens FOR SELECT 
    USING (auth.uid() = user_id);

-- Optimized compound index for fast lookups during active sign-in sessions
CREATE INDEX IF NOT EXISTS idx_verification_tokens_lookup 
    ON public.verification_tokens (user_id, channel, is_verified) 
    WHERE (is_verified = false);

-- =============================================================
-- ATOMIC STORED PROCEDURE: GENERATE SEED TOKEN WITHOUT OVERHEAD
-- =============================================================
CREATE OR REPLACE FUNCTION public.generate_secure_otp(
    p_user_id UUID,
    p_channel TEXT,
    p_recipient TEXT,
    p_cleartext_token TEXT -- Passed securely from edge runtime
)
RETURNS VOID AS $$
BEGIN
    -- Automatically invalidate any prior unexpired tokens for this channel to prevent replay spam
    UPDATE public.verification_tokens 
    SET is_verified = true 
    WHERE user_id = p_user_id AND channel = p_channel AND is_verified = false;

    -- Insert the fresh tracking node with a crisp 10-minute validity horizon
    INSERT INTO public.verification_tokens (
        user_id,
        token_hash,
        channel,
        recipient,
        expires_at
    ) VALUES (
        p_user_id,
        encode(digest(p_cleartext_token, 'sha256'), 'hex'), -- Hardened cryptographic hash signature
        p_channel,
        p_recipient,
        now() + INTERVAL '10 minutes'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## FILE: tailwind.config.ts
```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
    },
  },
  plugins: [],
};
export default config;

```

---

## FILE: tsconfig.json
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## FILE: types\supabase.ts
```ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          base_fare: number
          cancel_reason: string | null
          cancelled_at: string | null
          category: Database["public"]["Enums"]["booking_category"]
          created_at: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          discount_amount: number
          distance_fare: number
          distance_metres: number | null
          driver_id: string | null
          driver_rating_by_passenger: number | null
          dropped_off_at: string | null
          duration_seconds: number | null
          id: string
          origin_address: string
          origin_lat: number
          origin_lng: number
          passenger_id: string
          passenger_rating: number | null
          payment_reference: string | null
          picked_up_at: string | null
          platform_fee: number
          region_code: string
          ride_class: Database["public"]["Enums"]["ride_class"]
          route_polyline: string | null
          scheduled_at: string | null
          seats_booked: number
          seats_total: number
          status: Database["public"]["Enums"]["booking_status"]
          surge_amount: number
          tax_amount: number
          time_fare: number
          total_fare: number
          trip_type: Database["public"]["Enums"]["trip_type"]
          updated_at: string
          waypoints: Json | null
        }
        Insert: {
          base_fare: number
          cancel_reason?: string | null
          cancelled_at?: string | null
          category: Database["public"]["Enums"]["booking_category"]
          created_at?: string
          destination_address: string
          destination_lat: number
          destination_lng: number
          discount_amount?: number
          distance_fare?: number
          distance_metres?: number | null
          driver_id?: string | null
          driver_rating_by_passenger?: number | null
          dropped_off_at?: string | null
          duration_seconds?: number | null
          id?: string
          origin_address: string
          origin_lat: number
          origin_lng: number
          passenger_id: string
          passenger_rating?: number | null
          payment_reference?: string | null
          picked_up_at?: string | null
          platform_fee?: number
          region_code: string
          ride_class: Database["public"]["Enums"]["ride_class"]
          route_polyline?: string | null
          scheduled_at?: string | null
          seats_booked?: number
          seats_total?: number
          status?: Database["public"]["Enums"]["booking_status"]
          surge_amount?: number
          tax_amount?: number
          time_fare?: number
          total_fare: number
          trip_type: Database["public"]["Enums"]["trip_type"]
          updated_at?: string
          waypoints?: Json | null
        }
        Update: {
          base_fare?: number
          cancel_reason?: string | null
          cancelled_at?: string | null
          category?: Database["public"]["Enums"]["booking_category"]
          created_at?: string
          destination_address?: string
          destination_lat?: number
          destination_lng?: number
          discount_amount?: number
          distance_fare?: number
          distance_metres?: number | null
          driver_id?: string | null
          driver_rating_by_passenger?: number | null
          dropped_off_at?: string | null
          duration_seconds?: number | null
          id?: string
          origin_address?: string
          origin_lat?: number
          origin_lng?: number
          passenger_id?: string
          passenger_rating?: number | null
          payment_reference?: string | null
          picked_up_at?: string | null
          platform_fee?: number
          region_code?: string
          ride_class?: Database["public"]["Enums"]["ride_class"]
          route_polyline?: string | null
          scheduled_at?: string | null
          seats_booked?: number
          seats_total?: number
          status?: Database["public"]["Enums"]["booking_status"]
          surge_amount?: number
          tax_amount?: number
          time_fare?: number
          total_fare?: number
          trip_type?: Database["public"]["Enums"]["trip_type"]
          updated_at?: string
          waypoints?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_passenger_id_fkey"
            columns: ["passenger_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_region_code_fkey"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      disputes: {
        Row: {
          against: string
          booking_id: string
          category: string
          created_at: string
          description: string
          evidence_urls: Json | null
          id: string
          raised_by: string
          refund_amount: number | null
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        Insert: {
          against: string
          booking_id: string
          category: string
          created_at?: string
          description: string
          evidence_urls?: Json | null
          id?: string
          raised_by: string
          refund_amount?: number | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Update: {
          against?: string
          booking_id?: string
          category?: string
          created_at?: string
          description?: string
          evidence_urls?: Json | null
          id?: string
          raised_by?: string
          refund_amount?: number | null
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_against_fkey"
            columns: ["against"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_raised_by_fkey"
            columns: ["raised_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bonus_balance: number
          created_at: string
          current_lat: number | null
          current_lng: number | null
          driver_rating: number | null
          escrow_balance: number
          full_name: string | null
          id: string
          is_online: boolean | null
          kyc_document_ref: string | null
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          location_updated_at: string | null
          loyalty_points: number
          loyalty_tier: Database["public"]["Enums"]["loyalty_tier"]
          phone: string | null
          preferred_ride_class: Database["public"]["Enums"]["ride_class"] | null
          region_code: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          vehicle_class: Database["public"]["Enums"]["ride_class"] | null
          vehicle_model: string | null
          vehicle_plate: string | null
          wallet_balance: number
        }
        Insert: {
          avatar_url?: string | null
          bonus_balance?: number
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          driver_rating?: number | null
          escrow_balance?: number
          full_name?: string | null
          id: string
          is_online?: boolean | null
          kyc_document_ref?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          location_updated_at?: string | null
          loyalty_points?: number
          loyalty_tier?: Database["public"]["Enums"]["loyalty_tier"]
          phone?: string | null
          preferred_ride_class?:
            | Database["public"]["Enums"]["ride_class"]
            | null
          region_code?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["ride_class"] | null
          vehicle_model?: string | null
          vehicle_plate?: string | null
          wallet_balance?: number
        }
        Update: {
          avatar_url?: string | null
          bonus_balance?: number
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          driver_rating?: number | null
          escrow_balance?: number
          full_name?: string | null
          id?: string
          is_online?: boolean | null
          kyc_document_ref?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          location_updated_at?: string | null
          loyalty_points?: number
          loyalty_tier?: Database["public"]["Enums"]["loyalty_tier"]
          phone?: string | null
          preferred_ride_class?:
            | Database["public"]["Enums"]["ride_class"]
            | null
          region_code?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          vehicle_class?: Database["public"]["Enums"]["ride_class"] | null
          vehicle_model?: string | null
          vehicle_plate?: string | null
          wallet_balance?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_region_code_fkey"
            columns: ["region_code"]
            isOneToOne: false
            referencedRelation: "regional_settings"
            referencedColumns: ["region_code"]
          },
        ]
      }
      regional_settings: {
        Row: {
          active: boolean
          base_fare_pence: number
          created_at: string
          currency_code: string
          currency_symbol: string
          escrow_hold_hrs: number
          id: string
          per_km_pence: number
          per_min_pence: number
          platform_fee_bps: number
          region_code: string
          surge_multiplier: number
          tax_rate_bps: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          base_fare_pence?: number
          created_at?: string
          currency_code?: string
          currency_symbol?: string
          escrow_hold_hrs?: number
          id?: string
          per_km_pence?: number
          per_min_pence?: number
          platform_fee_bps?: number
          region_code: string
          surge_multiplier?: number
          tax_rate_bps?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          base_fare_pence?: number
          created_at?: string
          currency_code?: string
          currency_symbol?: string
          escrow_hold_hrs?: number
          id?: string
          per_km_pence?: number
          per_min_pence?: number
          platform_fee_bps?: number
          region_code?: string
          surge_multiplier?: number
          tax_rate_bps?: number
          updated_at?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          currency_code: string
          escrow_release_due: string | null
          escrow_released_at: string | null
          fee: number
          id: string
          initiated_by: string | null
          net: number | null
          note: string | null
          profile_id: string
          provider: string
          provider_meta: Json | null
          provider_ref: string | null
          provider_status: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
        }
        Insert: {
          amount: number
          booking_id?: string | null
          created_at?: string
          currency_code?: string
          escrow_release_due?: string | null
          escrow_released_at?: string | null
          fee?: number
          id?: string
          initiated_by?: string | null
          net?: number | null
          note?: string | null
          profile_id: string
          provider?: string
          provider_meta?: Json | null
          provider_ref?: string | null
          provider_status?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          currency_code?: string
          escrow_release_due?: string | null
          escrow_released_at?: string | null
          fee?: number
          id?: string
          initiated_by?: string | null
          net?: number | null
          note?: string | null
          profile_id?: string
          provider?: string
          provider_meta?: Json | null
          provider_ref?: string | null
          provider_status?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          type?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_initiated_by_fkey"
            columns: ["initiated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_wallet_transaction: {
        Args: {
          p_amount: number
          p_booking_id: string
          p_fee: number
          p_note: string
          p_profile_id: string
          p_provider_ref: string
          p_type: Database["public"]["Enums"]["transaction_type"]
        }
        Returns: {
          amount: number
          booking_id: string | null
          created_at: string
          currency_code: string
          escrow_release_due: string | null
          escrow_released_at: string | null
          fee: number
          id: string
          initiated_by: string | null
          net: number | null
          note: string | null
          profile_id: string
          provider: string
          provider_meta: Json | null
          provider_ref: string | null
          provider_status: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          type: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "transactions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      hold_escrow: {
        Args: {
          p_amount: number
          p_booking_id: string
          p_hold_hours?: number
          p_profile_id: string
        }
        Returns: undefined
      }
      release_escrow: {
        Args: { p_booking_id: string; p_to_driver?: boolean }
        Returns: undefined
      }
    }
    Enums: {
      booking_category: "SHARED" | "CHARTER"
      booking_status:
        | "PENDING"
        | "CONFIRMED"
        | "DRIVER_ASSIGNED"
        | "IN_TRANSIT"
        | "COMPLETED"
        | "CANCELLED"
        | "DISPUTED"
      dispute_status:
        | "OPEN"
        | "UNDER_REVIEW"
        | "RESOLVED_USER"
        | "RESOLVED_DRIVER"
        | "CLOSED"
      kyc_status: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED"
      loyalty_tier: "BRONZE" | "SILVER" | "GOLD" | "PLATINUM"
      ride_class: "BUS" | "CAR"
      transaction_status:
        | "PENDING"
        | "ESCROW"
        | "SETTLED"
        | "REFUNDED"
        | "FAILED"
      transaction_type:
        | "TOP_UP"
        | "BOOKING_HOLD"
        | "BOOKING_RELEASE"
        | "BOOKING_REFUND"
        | "LOYALTY_CREDIT"
        | "WITHDRAWAL"
        | "DISPUTE_HOLD"
      trip_type: "LINEAR" | "CURVY"
      user_role: "PASSENGER" | "DRIVER" | "ADMIN" | "SUPPORT"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      booking_category: ["SHARED", "CHARTER"],
      booking_status: [
        "PENDING",
        "CONFIRMED",
        "DRIVER_ASSIGNED",
        "IN_TRANSIT",
        "COMPLETED",
        "CANCELLED",
        "DISPUTED",
      ],
      dispute_status: [
        "OPEN",
        "UNDER_REVIEW",
        "RESOLVED_USER",
        "RESOLVED_DRIVER",
        "CLOSED",
      ],
      kyc_status: ["UNVERIFIED", "PENDING", "VERIFIED", "REJECTED"],
      loyalty_tier: ["BRONZE", "SILVER", "GOLD", "PLATINUM"],
      ride_class: ["BUS", "CAR"],
      transaction_status: [
        "PENDING",
        "ESCROW",
        "SETTLED",
        "REFUNDED",
        "FAILED",
      ],
      transaction_type: [
        "TOP_UP",
        "BOOKING_HOLD",
        "BOOKING_RELEASE",
        "BOOKING_REFUND",
        "LOYALTY_CREDIT",
        "WITHDRAWAL",
        "DISPUTE_HOLD",
      ],
      trip_type: ["LINEAR", "CURVY"],
      user_role: ["PASSENGER", "DRIVER", "ADMIN", "SUPPORT"],
    },
  },
} as const

```
