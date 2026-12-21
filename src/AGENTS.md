# Rules for src

- Web app = TanStack Start: pages in src/routes (CRM: admin/route.tsx layout; role apps: app/<role>), providers/head in __root.tsx, theme in src/styles.css, routing helpers via src/lib/router-compat.tsx. Why: required for the mobile app.
- /admin, /app/* and pages without language prefix use `ssr: false`; public pages render on the server, so no window/document/localStorage during render. Why: SSR crashes otherwise.
- Own server endpoints: src/routes/api/<name>.ts + src/lib/api/<name>.server.ts, called via invokeApi (src/lib/appApi.ts); cron, webhooks, MCP and mail stay in supabase/functions. Why: fixed URLs for external callers.
- Tests: `bun test src supabase`. Why: suites use bun:test/node:test, not vitest.
- Minimum pause (pause_start → pause_end): src/lib/pauseRule.ts (tested) for the UI, DB trigger enforce_min_pause_duration decides (admins exempt); change both together. Why: the app only hints.
