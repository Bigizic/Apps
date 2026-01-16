declare module 'ccapture.js' {
  export default class CCapture {
    constructor(options: Record<string, unknown>)
    start(): void
    stop(): void
    save(): void
    capture(canvas: HTMLCanvasElement): void
  }
}
