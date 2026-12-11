# heckatron

Next.js 16 · Prisma 8 (ORM) · PostgreSQL · Railway

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS 4 |
| ORM | Prisma 8 (PSL contract, postgres driver) |
| Database | PostgreSQL 15+ |
| Hosting | Railway (heckatron.com) |

## Local development

```bash
# 1. Copy env and fill in your local Postgres URL
cp .env.example .env
# edit DATABASE_URL in .env

# 2. Install dependencies
npm install

# 3. Create tables from the contract
npm run db:init

# 4. Start dev server
npm run dev
```

App: http://localhost:3000  
Health check: http://localhost:3000/api/health

## Prisma schema workflow

The contract lives in `src/prisma/contract.prisma`.

```bash
# After editing contract.prisma, regenerate the JSON/d.ts companions:
npm run contract:emit

# Commit contract.prisma, contract.json, contract.d.ts together
git add src/prisma/contract.prisma src/prisma/contract.json src/prisma/contract.d.ts
git commit -m "feat(schema): ..."

# Apply the updated schema to the database
npm run db:init
```

## Querying

```typescript
import { db } from "@/prisma/db";

const users = await db.orm.public.User.findMany();

const user = await db.orm.public.User
  .where({ email: "alice@example.com" })
  .first();

await db.orm.public.User.create({ email: "bob@example.com" });
```

## Railway deployment

1. Create a Railway project at [railway.com](https://railway.com)
2. Add a **PostgreSQL** service — Railway injects `DATABASE_URL` automatically
3. Connect this GitHub repo as the web service
4. Add custom domain `heckatron.com` → CNAME to your Railway URL
5. Push to `main` — builds and deploys automatically

Build: `npm ci && npm run build` (nixpacks.toml)  
Start: `npx prisma db init && npm start` (railway.json)

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL URL (auto-provided by Railway Postgres service) |
| `NODE_ENV` | — | Set to `production` by Railway |

## Project structure

```
src/
  app/
    page.tsx              # Home page
    api/health/route.ts   # GET /api/health
  prisma/
    contract.prisma       # Data schema — edit this
    contract.json         # Compiled contract — commit this
    contract.d.ts         # TypeScript types — commit this
    db.ts                 # Database client
prisma.config.ts          # Prisma CLI config
railway.json              # Railway deployment
nixpacks.toml             # Build config for Railway
```
