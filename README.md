# Frame — Pinterest-style visual portfolio

Next.js 15 (App Router) · TypeScript · Tailwind · Prisma/PostgreSQL · Auth.js · Cloudinary

## Setup
```bash
npm install
cp .env.example .env        # fill in DATABASE_URL, AUTH_SECRET, Cloudinary keys
npx prisma db push          # or: npx prisma migrate dev --name init
npm run db:seed             # creates the admin user + starter categories
npm run dev
```
Open http://localhost:3000, sign in at `/admin/login` with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (min. 12 chars), then upload projects. The site has no hard-coded projects; everything comes from the database.

## Structure
- `app/` routes: `/`, `/projects/[slug]`, `/categories`, `/categories/[slug]`, `/about`, `/admin/**`, `/api/upload`, `sitemap.ts`, `robots.ts`
- `lib/actions/` server actions (all re-check the admin session), `lib/queries.ts` read queries, `lib/validations.ts` shared Zod schemas
- `auth.ts` + `lib/auth.config.ts` + `middleware.ts` Auth.js (credentials, JWT sessions); `/admin/*` is guarded by middleware, the admin layout, every action and the upload route
- `components/projects/masonry-grid.tsx` JS-balanced masonry with infinite scroll (server action pagination)

## Security notes
- Upload route: admin only, rate-limited, MIME + magic-byte + 8 MB validation, Cloudinary secret stays server-side.
- Rich text is sanitised on save and on render. Link URLs must be http(s).
- Rate limiter is in-memory (per instance); use Redis/Upstash if you run several instances.
- Behind a proxy set `AUTH_TRUST_HOST=true`.
