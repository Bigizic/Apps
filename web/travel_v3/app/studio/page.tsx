import Globe from "../../components/Globe";
import TimelineEditor from "../../components/TimelineEditor";
import MediaOverlayPanel from "../../components/MediaOverlayPanel";
import MusicPanel from "../../components/MusicPanel";
import RouteControls from "../../components/RouteControls";

export default function StudioPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 gap-6 bg-[#050505] px-6 py-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="flex flex-col gap-6">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#0d0d16] via-[#050505] to-black p-6">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h2 className="text-xl font-semibold">Globe Preview</h2>
              <p className="text-sm text-white/60">
                Drag to rotate. Routes update live as you edit the timeline.
              </p>
            </div>
            <button className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white/80">
              Render Preview
            </button>
          </div>
          <div className="mt-6 aspect-[9/16] w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
            <Globe />
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold">Timeline</h3>
              <p className="text-sm text-white/60">
                Drag legs, set durations, and align overlays.
              </p>
            </div>
            <button className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black">
              Add Segment
            </button>
          </div>
          <TimelineEditor />
        </div>
      </section>

      <aside className="flex flex-col gap-6">
        <RouteControls />
        <MediaOverlayPanel />
        <MusicPanel />
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-lg font-semibold">Publish</h3>
          <p className="text-sm text-white/60">
            Generate a cinematic MP4 and a shareable link.
          </p>
          <button className="mt-4 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black">
            Render &amp; Download
          </button>
        </div>
      </aside>
    </main>
  );
}
