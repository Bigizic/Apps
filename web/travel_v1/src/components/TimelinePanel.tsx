import type { Stop } from "../types";

type Props = {
  stops: Stop[];
  selectedStopId: string | null;
  onSelect: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Stop>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: "up" | "down") => void;
};

export default function TimelinePanel({
  stops,
  selectedStopId,
  onSelect,
  onUpdate,
  onRemove,
  onMove
}: Props) {
  return (
    <div className="glass-card">
      <div className="row row-space">
        <h3>Timeline</h3>
        <span className="chip">{stops.length} stops</span>
      </div>
      <div className="timeline">
        {stops.map((stop, index) => (
          <div
            key={stop.id}
            className={`timeline-item ${
              selectedStopId === stop.id ? "active" : ""
            }`}
            onClick={() => onSelect(stop.id)}
          >
            <div className="timeline-header">
              <strong>{stop.name}</strong>
              <div className="row">
                <button
                  className="icon-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onMove(stop.id, "up");
                  }}
                  disabled={index === 0}
                >
                  ↑
                </button>
                <button
                  className="icon-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onMove(stop.id, "down");
                  }}
                  disabled={index === stops.length - 1}
                >
                  ↓
                </button>
                <button
                  className="icon-button danger"
                  onClick={(event) => {
                    event.stopPropagation();
                    onRemove(stop.id);
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            <label>
              Date
              <input
                type="date"
                value={stop.date}
                onChange={(event) =>
                  onUpdate(stop.id, { date: event.target.value })
                }
              />
            </label>
            <label>
              Caption
              <input
                placeholder="Add custom caption"
                value={stop.note ?? ""}
                onChange={(event) =>
                  onUpdate(stop.id, { note: event.target.value })
                }
              />
            </label>
          </div>
        ))}
        {stops.length === 0 ? (
          <div className="empty">Click the map or search to add stops.</div>
        ) : null}
      </div>
    </div>
  );
}
