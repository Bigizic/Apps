# Atlas Studio

Next-generation travel animation studio (Next.js 15 + R3F + Remotion).

## Folder Structure

```
app/
  api/
    auth/[...nextauth]/route.ts
    render/route.ts
  layout.tsx
  page.tsx
  studio/page.tsx
components/
  Globe.tsx
  MediaOverlayPanel.tsx
  MusicPanel.tsx
  RouteControls.tsx
  TimelineEditor.tsx
components.json
lib/
  db.ts
  remotion.ts
  routes.ts
  utils.ts
remotion/
  Root.tsx
  TravelComposition.tsx
styles/
  globals.css
next-env.d.ts
package.json
postcss.config.js
tailwind.config.ts
tsconfig.json
```

## Notes

- Remotion compositions live in `remotion/` and can be bundled for server-side
  rendering with `@remotion/renderer`.
- The render API is intentionally stubbed to be offloaded to a queue/worker.
- Database uses Drizzle with PostgreSQL by default (SQLite via `file:` URL).

## Deployment

- Vercel serverless timeouts are too short for full renders; use background
  workers or a render service (AWS Lambda + SQS, Render.com, Fly.io).
- Pre-render short previews in the browser, then trigger full 60fps renders.
- Store render outputs in object storage (S3/R2) and serve via signed URLs.
