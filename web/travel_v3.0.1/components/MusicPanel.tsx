"use client";

export default function MusicPanel() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-lg font-semibold">Music</h3>
      <p className="text-sm text-white/60">
        Upload a track or pull audio from YouTube.
      </p>
      <div className="mt-4 space-y-3">
        <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
          <p className="text-sm">Midnight in Tokyo.mp3</p>
          <p className="text-xs text-white/50">2:34 • Fade in/out</p>
        </div>
        <button className="w-full rounded-2xl border border-white/30 px-4 py-3 text-sm">
          Upload Audio
        </button>
        <button className="w-full rounded-2xl border border-white/10 px-4 py-3 text-sm text-white/60">
          Fetch from YouTube
        </button>
      </div>
    </div>
  );
}
