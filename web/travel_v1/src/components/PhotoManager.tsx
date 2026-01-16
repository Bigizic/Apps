import type { Stop } from "../types";

type Props = {
  stop: Stop | null;
  onUpdate: (id: string, updates: Partial<Stop>) => void;
};

export default function PhotoManager({ stop, onUpdate }: Props) {
  if (!stop) {
    return (
      <div className="glass-card">
        <h3>Photos</h3>
        <p>Select a stop to add photos.</p>
      </div>
    );
  }

  const handleFiles = (files: FileList | null) => {
    if (!files) {
      return;
    }
    const urls = Array.from(files).map((file) =>
      URL.createObjectURL(file)
    );
    onUpdate(stop.id, { photos: [...stop.photos, ...urls] });
  };

  return (
    <div className="glass-card">
      <div className="row row-space">
        <h3>Photos for {stop.name}</h3>
        <label className="pill ghost">
          Upload
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => handleFiles(event.target.files)}
            hidden
          />
        </label>
      </div>
      <div className="photo-grid">
        {stop.photos.length === 0 ? (
          <div className="empty">Upload images for slideshow popups.</div>
        ) : null}
        {stop.photos.map((photo, index) => (
          <img key={`${stop.id}-${index}`} src={photo} alt="Travel stop" />
        ))}
      </div>
    </div>
  );
}
