## Development

Vite + React 19 + Tailwind 4. `npm run dev` (port 5173).

`npm run build` type-checks, builds the client, builds `src/entry-server.tsx` for SSR, then
`scripts/prerender.mjs` writes a static HTML file per page into `dist/` (with meta, OG,
JSON-LD), plus `404.html`, the sitemap and old-URL redirects.

Pages and their URLs/SEO live in `src/routes.ts`. Adding a page: add it to `PAGES` there,
to `PAGES_BY_KEY` in `src/App.tsx`, and to `SOURCE` in `scripts/prerender.mjs`.

Deployed on Vercel (settings in `vercel.json`).
