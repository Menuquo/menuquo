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
