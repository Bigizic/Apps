import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import CCapture from "ccapture.js";

type Props = {
  map: mapboxgl.Map | null;
};

type SizeSnapshot = {
  width: string;
  height: string;
};

export default function VideoExporter({ map }: Props) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isVerticalMode, setIsVerticalMode] = useState(false);
  const capturerRef = useRef<CCapture | null>(null);
  const rafRef = useRef<number | null>(null);
  const originalSizeRef = useRef<SizeSnapshot | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const toggleVerticalMode = () => {
    if (!map) {
      return;
    }
    const container = map.getContainer() as HTMLElement;
    if (!isVerticalMode) {
      originalSizeRef.current = {
        width: container.style.width,
        height: container.style.height
      };
      container.style.width = "1080px";
      container.style.height = "1920px";
      container.classList.add("video-vertical");
      map.resize();
      setIsVerticalMode(true);
    } else {
      const original = originalSizeRef.current;
      if (original) {
        container.style.width = original.width;
        container.style.height = original.height;
      }
      container.classList.remove("video-vertical");
      map.resize();
      setIsVerticalMode(false);
    }
  };

  const startCapture = () => {
    if (!map || isCapturing) {
      return;
    }
    const canvas = map.getCanvas();
    const capturer = new CCapture({
      format: "webm",
      framerate: 60,
      quality: 90,
      name: "travel-route"
    });
    capturer.start();
    capturerRef.current = capturer;
    setIsCapturing(true);

    const captureLoop = () => {
      capturer.capture(canvas);
      rafRef.current = requestAnimationFrame(captureLoop);
    };
    captureLoop();
  };

  const stopCapture = () => {
    if (!capturerRef.current) {
      return;
    }
    capturerRef.current.stop();
    capturerRef.current.save();
    capturerRef.current = null;
    setIsCapturing(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  return (
    <div className="glass-card">
      <h3>Video Export</h3>
      <p>Capture a 9:16 vertical recording using CCapture.js.</p>
      <div className="row">
        <button className="pill ghost" onClick={toggleVerticalMode}>
          {isVerticalMode ? "Exit 9:16" : "Enter 9:16"}
        </button>
        <button className="pill" onClick={startCapture} disabled={isCapturing}>
          Start Capture
        </button>
        <button className="pill ghost" onClick={stopCapture}>
          Stop & Download
        </button>
      </div>
      <small>
        Keep the tab focused while recording for best results. Exported file is
        WebM.
      </small>
    </div>
  );
}
