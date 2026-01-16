import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { demoTimeline } from "@/lib/remotion";

export default function TravelComposition() {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill className="bg-black text-white">
      <div className="flex h-full flex-col justify-between px-20 py-24">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">
            Atlas Studio
          </p>
          <h1 className="mt-4 text-5xl font-semibold">
            Journey Highlights
          </h1>
        </div>

        <div className="space-y-8">
          {demoTimeline.map((segment, index) => {
            const startFrame = index * 90;
            const opacity = interpolate(
              frame,
              [startFrame - 15, startFrame],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return (
              <div key={segment.id} style={{ opacity }}>
                <p className="text-sm text-white/50">
                  {segment.from} → {segment.to}
                </p>
                <p className="text-2xl font-semibold">{segment.story}</p>
                <div
                  className="mt-2 h-1 w-24 rounded-full"
                  style={{ backgroundColor: segment.color }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}
