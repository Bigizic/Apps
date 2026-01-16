export type TravelSegment = {
  id: string;
  from: string;
  to: string;
  duration: number;
  story: string;
  color: string;
};

export const demoTimeline: TravelSegment[] = [
  {
    id: "seg-1",
    from: "San Francisco",
    to: "Tokyo",
    duration: 120,
    story: "Crossing the Pacific at golden hour.",
    color: "#60a5fa",
  },
  {
    id: "seg-2",
    from: "Tokyo",
    to: "Sydney",
    duration: 150,
    story: "Neon nights, sunrise flights.",
    color: "#a855f7",
  },
  {
    id: "seg-3",
    from: "Sydney",
    to: "Paris",
    duration: 180,
    story: "Finale in the city of lights.",
    color: "#f97316",
  },
];
