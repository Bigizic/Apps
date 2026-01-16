import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);

  if (!payload) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // In production, enqueue a render job to a worker with @remotion/renderer.
  // Vercel serverless has tight timeouts; use a queue (e.g. SQS + Lambda, or
  // a dedicated render service) for the actual render.
  return NextResponse.json(
    {
      jobId: `render_${Date.now()}`,
      status: "queued",
    },
    { status: 202 }
  );
}
