"use client";

import { useState } from "react";

type Segment = {
  id: string;
  title: string;
  duration: number;
};

const initialSegments: Segment[] = [
  { id: "seg-1", title: "San Francisco → Tokyo", duration: 4 },
  { id: "seg-2", title: "Tokyo → Sydney", duration: 5 },
  { id: "seg-3", title: "Sydney → Paris", duration: 6 },
];

export default function TimelineEditor() {
  const [segments, setSegments] = useState(initialSegments);
  const [dragId, setDragId] = useState<string | null>(null);

  function handleDragStart(id: string) {
    setDragId(id);
  }

  function handleDrop(targetId: string) {
    if (!dragId || dragId === targetId) return;
    const next = [...segments];
    const fromIndex = next.findIndex((item) => item.id === dragId);
    const toIndex = next.findIndex((item) => item.id === targetId);
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    setSegments(next);
    setDragId(null);
  }

  return (
    <div className="mt-6 space-y-3">
      {segments.map((segment) => (
        <div
          key={segment.id}
          draggable
          onDragStart={() => handleDragStart(segment.id)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={() => handleDrop(segment.id)}
          className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3"
        >
          <div>
            <p className="text-sm font-medium">{segment.title}</p>
            <p className="text-xs text-white/50">
              Duration: {segment.duration}s
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70">
              −
            </button>
            <button className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70">
              +
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
