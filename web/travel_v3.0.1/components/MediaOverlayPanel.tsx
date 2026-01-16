"use client";

export default function MediaOverlayPanel() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-lg font-semibold">Overlays</h3>
      <p className="text-sm text-white/60">
        Add photos, captions, emojis, and story beats.
      </p>
      <div className="mt-4 space-y-3">
        {["Photo card", "Text story", "Emoji burst"].map((item) => (
          <div
            key={item}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3"
          >
            <span className="text-sm">{item}</span>
            <button className="text-xs text-white/60">Edit</button>
          </div>
        ))}
      </div>
      <button className="mt-4 w-full rounded-2xl border border-white/30 px-4 py-3 text-sm">
        + Add Overlay
      </button>
    </div>
  );
}
