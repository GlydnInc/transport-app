// src/app/(dashboard)/bookings/new/_components/RouteSelector.tsx
'use client';

// Local RouteRecord matching the fields this component actually uses.
// This is the (dashboard)/bookings/new/ legacy flow — separate from
// rider/booking → RouteSearchShell which uses a different shape.
interface RouteRecord {
  id:                    string;
  origin:                string;
  destination:           string;
  distance_km:           number;
  estimated_duration_min: number;
  available_seats:       number;
}

interface RouteSelectorProps {
  routes:   RouteRecord[];
  onSelect: (route: RouteRecord) => void;
}

export default function RouteSelector({ routes, onSelect }: RouteSelectorProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Available Corridors ({routes.length})
      </p>

      {routes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-6 text-center text-sm text-slate-500">
          No operational corridors matching selection criteria.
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
                  {route.origin}
                  <span className="text-slate-500 mx-1">→</span>
                  {route.destination}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {route.distance_km} km · ~{route.estimated_duration_min} min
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