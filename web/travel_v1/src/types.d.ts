declare module "ccapture.js" {
  export interface CCaptureSettings {
    format?: "webm" | "gif" | "png" | "jpg";
    framerate?: number;
    verbose?: boolean;
    name?: string;
    quality?: number;
  }

  export default class CCapture {
    constructor(settings: CCaptureSettings);
    start(): void;
    stop(): void;
    save(): void;
    capture(canvas: HTMLCanvasElement): void;
  }
}
