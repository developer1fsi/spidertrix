# SpiderTrix

Plataforma ecommerce premium de productos personalizados con estética alienígena estilo Omnitrix. Los usuarios pueden personalizar remeras, tazas, mousepads, buzos, cuadros y más con sus propias imágenes.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/spidertrix run dev` — run the frontend (port 19992)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind CSS + Framer Motion
- State: Zustand (cart)
- Canvas editor: Konva + react-konva
- Charts: Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/db/src/schema/` — Drizzle DB schema (products, orders, designs, cart, coupons)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/spidertrix/src/` — React frontend
- `artifacts/spidertrix/src/pages/` — All pages (home, catalog, customizer, cart, login, panel, admin)
- `artifacts/spidertrix/src/lib/store.ts` — Zustand cart store
- `artifacts/spidertrix/src/components/` — Shared components (Background, SpiderSymbol, Navbar)

## Architecture decisions

- Contract-first API: OpenAPI spec → codegen → typed hooks used by frontend
- Background animation implemented as Canvas (particles) + SVG (circuit lines) — fully CSS/JS, no images
- SpiderTrix SVG symbol is hand-crafted geometric, animated with Framer Motion
- Cart state managed with Zustand (localStorage-backed)
- Admin routes share the same API as the customer-facing frontend

## Product

- Landing page with animated circuit background and SpiderTrix symbol
- Product catalog with category/price/sort filters
- Interactive customizer with drag & drop image upload and canvas editing (Konva)
- Shopping cart with coupon validation
- Customer dashboard: orders, saved designs, profile
- Admin dashboard: KPI stats, sales charts, product/order/coupon management

## User preferences

- Todo en español
- Paleta: verde neón #39FF14, negro #050505, verde oscuro #1a4a00, blanco frío #e8ffe0
- Fuentes: Orbitron (títulos), Share Tech Mono (código/precios), Exo 2 (cuerpo)
- Fondo animado con líneas de circuito (no fondo sólido)

## Gotchas

- `react-konva` has a peer dep warning on react@^19.2.0 but works fine with 19.1.0
- Background canvas runs at 60fps — avoid re-rendering parent components too often
- Always run codegen after OpenAPI spec changes before modifying routes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
