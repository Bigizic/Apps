import { useRef } from "react";

type Props = {
  audioSrc: string;
  onChange: (src: string) => void;
};

export default function AudioPicker({ audioSrc, onChange }: Props) {
  const lastObjectUrlRef = useRef<string | null>(null);

  const handleFile = (file: File | null) => {
    if (!file) {
      return;
    }
    if (lastObjectUrlRef.current) {
      URL.revokeObjectURL(lastObjectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    lastObjectUrlRef.current = url;
    onChange(url);
  };

  return (
    <div className="glass-card">
      <h3>Background Music</h3>
      <label>
        Audio URL
        <input
          placeholder="https://...mp3"
          value={audioSrc}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      <div className="row">
        <label className="pill ghost">
          Upload Audio
          <input
            type="file"
            accept="audio/*"
            hidden
            onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
          />
        </label>
      </div>
      {audioSrc ? <audio className="audio-preview" src={audioSrc} controls /> : null}
    </div>
  );
}
