# Product Management System

Laptop catalogue built with **Next.js (App Router)**, **PocketBase**, **Redis**, **Chart.js** and **Recharts**.

## Setup
1. `npm install`
2. Download PocketBase (https://pocketbase.io), run `./pocketbase serve`, and create a superuser at http://127.0.0.1:8090/_/
3. Start local Redis with Docker: `docker run -d --name laptop-redis -p 127.0.0.1:6379:6379 redis:latest`. On later runs use `docker start laptop-redis`.
4. Copy `.env.local.example` to `.env.local` and fill in the PocketBase settings. For local Redis use `REDIS_URL=redis://127.0.0.1:6379`.
5. `npm run seed` (creates the `products` collection and the 10 baseline laptops: 4 Dell, 4 Lenovo, 2 Acer; it preserves existing records)
6. `npm run dev` then open the local address printed by Next.js (usually http://localhost:3000)

## Pages
| Route | Purpose |
|---|---|
| `/` | Home: all text is read from Redis |
| `/products` | List all products |
| `/products/add` | Add form |
| `/products/[id]` | View one product |
| `/products/[id]/edit` | Edit form |
| `/admin` | Bar graph (Chart.js) and line graph (Recharts) of laptops per brand |

API: `GET/POST /api/products`, `GET/PUT/DELETE /api/products/[id]`

## Redis cache (`lib/redis.js`)
All homepage copy, feature labels, and action-button labels are stored as one JSON value under the key `home:text`. On load the page calls Redis `GET`. If the key is missing (first load) the defaults are written with `SET`; an older cached object is safely filled with new labels. The page shows a small badge (`redis-hit` / `redis-miss` / `fallback`) so the cache working is visible in screenshots. If Redis is unreachable it falls back to default text instead of crashing.

## Optimisations
1. **Data caching with on-demand revalidation.** `lib/products.js` caches the PocketBase product query for 60 seconds with the `products` tag. The list and products API reuse this cached query. Every create, update and delete route calls `revalidateTag('products')`, so a product change refreshes the cached list.
2. **Code splitting with dynamic imports.** Chart.js and Recharts are heavy, so `components/Charts.js` loads them with `next/dynamic` (`ssr: false`). They only download on `/admin`, keeping every other page's JavaScript small.
3. *(bonus)* `next/font` self-hosts Inter at build time (no external font request, no layout shift) and `compress: true` enables gzip.

## Graph types (A-grade)
- **Bar graph (Chart.js via react-chartjs-2):** compares separate categories. Each bar is one brand, and height shows quantity. It uses a `<canvas>`, and you register the pieces you need (scales, `BarElement`) so unused code is tree-shaken.
- **Line graph (Recharts):** joins points with a line, so it is best for trends over an ordered axis such as time. Here the x-axis is brand, so the line mainly shows the comparison; with a date field it would show change over time. Recharts renders **SVG** from declarative React components (`<LineChart>`, `<XAxis>`, `<Line>`).

## Tests
`npm run dev` in one terminal, `npm test` in another. The test command reads `.env.local` so it uses the configured app address. See `tests/TEST_PLAN.md`.

## Catalogue tools
The products page supports instant search across brand, model and description, brand filtering, and price sorting. A result count and clear-filters action help when no products match.

Product photos are optional. Add or replace a JPG, PNG or WebP (up to 5 MB) in the product form. Run `npm run seed` once after updating an existing installation to add the image field without changing existing products.
