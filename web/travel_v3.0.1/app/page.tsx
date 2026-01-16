import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-4">
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">
          Atlas Studio
        </p>
        <h1 className="text-4xl font-semibold md:text-6xl">
          Cinematic travel stories, rendered in minutes.
        </h1>
        <p className="max-w-2xl text-lg text-white/70">
          Build buttery-smooth globe routes, stitch memories, sync music, and
          ship vertical reels your audience can feel.
        </p>
      </header>

      <section className="flex flex-wrap gap-4">
        <Link
          href="/studio"
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black"
        >
          Open Studio
        </Link>
        <button className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold">
          View Demo Reel
        </button>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {[
          "Interactive 3D globe with cinematic lighting",
          "Timeline editor for legs, overlays, and music",
          "One-click render in 1080x1920 60fps",
        ].map((feature) => (
          <div
            key={feature}
            className="rounded-2xl border border-white/10 bg-white/5 p-6"
          >
            <p className="text-sm text-white/70">{feature}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
