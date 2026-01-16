"use client";

const destinations = [
  "San Francisco",
  "Tokyo",
  "Sydney",
  "Paris",
  "Cape Town",
];

export default function RouteControls() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-lg font-semibold">Destinations</h3>
      <p className="text-sm text-white/60">
        Add stops and auto-generate cinematic routes.
      </p>
      <div className="mt-4 space-y-3">
        {destinations.map((city) => (
          <div
            key={city}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
          >
            <span className="text-sm">{city}</span>
            <button className="text-xs text-white/60">Edit</button>
          </div>
        ))}
      </div>
      <button className="mt-4 w-full rounded-2xl border border-white/30 px-4 py-3 text-sm">
        + Add Destination
      </button>
    </div>
  );
}
