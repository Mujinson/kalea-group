# Rules for src

- Web app = TanStack Start: pages in src/routes (CRM: admin/route.tsx layout; role apps: app/<role>), providers/head in __root.tsx, theme in src/styles.css, routing helpers via src/lib/router-compat.tsx. Why: required for the mobile app.
- /admin, /app/* and pages without language prefix use `ssr: false`; public pages render on the server, so no window/document/localStorage during render. Why: SSR crashes otherwise.
- Own server endpoints: src/routes/api/<name>.ts + src/lib/api/<name>.server.ts, called via invokeApi (src/lib/appApi.ts); cron, webhooks, MCP and mail stay in supabase/functions. Why: fixed URLs for external callers.
- Tests: `bun test src supabase`. Why: suites use bun:test/node:test, not vitest.
- Minimum pause (pause_start → pause_end): src/lib/pauseRule.ts (tested) for the UI, DB trigger enforce_min_pause_duration decides (admins exempt); change both together. Why: the app only hints.
- Phone API: roles map to app sections in src/lib/phoneRole.server.ts (every operation calls requireDirezione/requireOperaio); the worker day is built by src/lib/phoneDay.ts (tested) on top of timbrature.ts and pauseRule.ts. Why: phone and web console must apply the same clock-in rules, and RLS alone does not say which section a user gets.
- Phone photos travel as a reduced JPEG in base64 inside a zod operation and are stored by src/lib/phonePhotos.server.ts as the caller (storage policy decides). Why: the phone API body is capped at 1 MB and the phone never talks to storage directly.
- Quote revisions: src/lib/quoteRevision.ts (tested) copies the saved quote as a new draft numbered <number>/B, /C…; sale, site and sent/accepted dates stay on the original, quote_data.revisionOf links back. Why: new-number generators only match plain KAL-YYYY-NNN, so revisions never consume a progressive.
- Team area installs from the browser (manifest only, no service worker): __root.tsx head serves public/app.webmanifest + app icons on /app and /admin, the public site keeps site.webmanifest; /app redirects by role. Role-app colours come from the op-* tokens in src/styles.css. Why: one link for Android and iPhone without stores, and previews must never cache.
