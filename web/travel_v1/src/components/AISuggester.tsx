import { useMemo, useState } from "react";
import type { Stop } from "../types";

type Props = {
  onApplyStops: (stops: Stop[]) => void;
};

const cityBank: Record<string, Array<{ name: string; coords: [number, number] }>> = {
  beach: [
    { name: "Bali, Indonesia", coords: [115.1889, -8.4095] },
    { name: "Santorini, Greece", coords: [25.4615, 36.3932] },
    { name: "Tulum, Mexico", coords: [-87.455, 20.211] }
  ],
  city: [
    { name: "Tokyo, Japan", coords: [139.6917, 35.6895] },
    { name: "New York City, USA", coords: [-74.006, 40.7128] },
    { name: "Barcelona, Spain", coords: [2.1734, 41.3851] }
  ],
  nature: [
    { name: "Queenstown, New Zealand", coords: [168.6626, -45.0312] },
    { name: "Banff, Canada", coords: [-115.5708, 51.1784] },
    { name: "Reykjavik, Iceland", coords: [-21.8174, 64.1265] }
  ]
};

const pickDefault = () => [
  { name: "Paris, France", coords: [2.3522, 48.8566] },
  { name: "Rome, Italy", coords: [12.4964, 41.9028] },
  { name: "Cairo, Egypt", coords: [31.2357, 30.0444] }
];

export default function AISuggester({ onApplyStops }: Props) {
  const [prompt, setPrompt] = useState("");

  const suggestions = useMemo(() => {
    const key = Object.keys(cityBank).find((word) =>
      prompt.toLowerCase().includes(word)
    );
    return key ? cityBank[key] : pickDefault();
  }, [prompt]);

  const apply = () => {
    const startDate = new Date();
    const stops: Stop[] = suggestions.map((suggestion, index) => ({
      id: `ai-${suggestion.name}-${index}`,
      name: suggestion.name,
      coords: suggestion.coords,
      date: new Date(
        startDate.getTime() + index * 1000 * 60 * 60 * 24 * 3
      )
        .toISOString()
        .slice(0, 10),
      note: "AI suggested stop",
      photos: []
    }));
    onApplyStops(stops);
  };

  return (
    <div className="glass-card">
      <h3>AI Route Helper</h3>
      <p>Describe your vibe and get instant route ideas.</p>
      <input
        placeholder="e.g. beach + nightlife + sunrise"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
      />
      <div className="row">
        <button className="pill" onClick={apply}>
          Suggest Route
        </button>
      </div>
      <div className="suggestion-list">
        {suggestions.map((item) => (
          <span key={item.name} className="chip">
            {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}
