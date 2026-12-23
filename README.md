# MENQUO

**Digital menu platform for restaurants + partner/reseller platform.**

MENQUO turns your restaurant menu into a fast, mobile-first experience your guests will love — and gives you one dashboard to update it in seconds.

## What's included

- **Restaurant dashboard**: Menu CRUD (categories, items, images, availability), QR code generation/download, team management, public menu at `/r/[slug]`
- **Partner dashboard**: Client restaurant onboarding, commercial terms, claim invitations, commission tracking
- **Admin views**: Restaurant/partner/invitation oversight
- **Auth & roles**: Owner, Manager, Partner Manager, Staff, Viewer with server-side permission enforcement
- **Honest billing UI**: Read-only subscription records; no Stripe configured (Vercel Pro required before charging customers)

## Design system

- **Primary**: Terracotta `#B84632`
- **Accent**: Sage `#7D9B76`
- **Neutrals**: Warm off-white `#FDF9F5`, Dark `#2B1A12`
- **Fonts**: Inter (UI) + Plus Jakarta Sans (headlines)

## Quick start

```bash
cd menuquo
npm install --legacy-peer-deps
cp .env.example .env.local  # edit with your Supabase credentials
npm run db:migrate
npm run db:seed
npm run dev
```

The dev server starts at `http://localhost:3000`.

## Demo accounts (seeded locally)

| Role | Email | Password |
|------|-------|----------|
| Restaurant owner | owner@demo.menquo.in | demo123456 |
| Partner | partner@demo.menquo.in | demo123456 |
| Admin | admin@demo.menquo.in | demo123456 |

## Environment

Required in `.env.local`:

```
POSTGRES_URL=postgresql://...
AUTH_SECRET=<32+ char random string>
BASE_URL=http://localhost:3000
```

### Running on the network (test from a phone)

`npm run dev` and `npm run start` bind to `0.0.0.0`, so the app is reachable from
other devices on your LAN, not just the machine itself.

1. Find your LAN IP (e.g. `ip -4 addr` → often `192.168.x.x`).
2. Set `BASE_URL` in `.env.local` to that address so generated URLs are phone-reachable:

   ```
   BASE_URL=http://192.168.1.4:3000
   ```

3. Restart the dev server, then regenerate the demo QR codes (they embed `BASE_URL`):

   ```bash
   npx tsx scripts/backfill-demo.ts
   ```

4. Open the menu on your phone at `http://192.168.1.4:3000/r/spice-garden-bangalore`,
   or scan a printed/generated QR — it now points at the LAN address.

QR redirects (`/q/[id]`) and the sign-in redirect resolve against the request's
`Host` / `x-forwarded-host` header, so they always point back at whatever host the
client reached — correct on `localhost`, on the LAN IP, and behind a proxy in
production.

## Project structure

```
menuquo/
├── app/
│   ├── (auth)/           # sign-in, sign-up, invite claim
│   ├── (dashboard)/      # restaurant owner workspace
│   ├── (partner)/        # partner/reseller workspace
│   ├── (admin)/          # admin oversight
│   ├── r/[slug]/         # public mobile menu
│   ├── q/[id]/           # QR redirect + scan count
│   └── api/              # (none — all mutations are Server Actions)
├── components/
│   ├── menuquo/          # MENQUO-specific components
│   └── ui/               # shadcn/ui primitives
├── lib/
│   ├── auth/             # roles, permissions, session, invitations
│   ├── db/               # Drizzle schema, queries, seed
│   └── actions/          # Server Actions (restaurant, menu, qr, team, partner, admin, account)
├── middleware.ts         # protects /dashboard, /partner, /admin, /onboarding
├── tests/                # permission unit tests (20 passing)
└── scripts/              # backfill-demo.ts, reset-demo-state.ts
```

## Testing

```bash
npm test        # 20 unit tests (permissions, slugify)
npx tsc --noEmit
npm run build
```

## License

MIT — see [LICENSE](LICENSE).
