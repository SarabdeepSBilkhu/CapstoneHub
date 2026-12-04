# CapstoneHub

Monorepo containing two implementations of the **CapstoneHub** platform:

| Directory | Stack | Purpose | Docs |
|---|---|---|---|
| `CapstoneHub-NextJS/` | Next.js 16, React 19, Prisma 6, PostgreSQL, JWT, Zod, Vitest, Tailwind CSS | Full-stack application with App Router, REST API routes, server-side auth, and PostgreSQL persistence | [CapstoneHub-NextJS README](./CapstoneHub-NextJS/README.md) |
| `CapstoneHub-ReactJS/` | React 19, Vite 6, React Router, Zustand, Zod, Recharts, Tailwind CSS | Client-side React SPA | [CapstoneHub-ReactJS README](./CapstoneHub-ReactJS/README.md) |

---

## Repository Structure

```text
CapstoneHub/
├── CapstoneHub-NextJS/     # Full-stack Next.js + Prisma + PostgreSQL app (deployed on Railway)
├── CapstoneHub-ReactJS/    # Client-side React + Vite app
└── README.md
```

---

## Running Locally

### Next.js (`CapstoneHub-NextJS`)

```bash
cd CapstoneHub-NextJS
npm install
cp .env.example .env   # Configure DATABASE_URL and JWT_SECRET
npx prisma generate
npm run seed
npm run dev
```

Runs at `http://localhost:3000`.

### React (`CapstoneHub-ReactJS`)

```bash
cd CapstoneHub-ReactJS
npm install
npm run dev
```

---

## Deployment on Railway (`CapstoneHub-NextJS` only)

Because both projects live in this repository, configure Railway to build and deploy only `CapstoneHub-NextJS`:

1. In the **Railway Dashboard**, open your service → **Settings** → **Source**.
2. Set **Root Directory** to `CapstoneHub-NextJS`.
   - Railway will automatically pick up `CapstoneHub-NextJS/railway.json` (Nixpacks build, `prisma generate` + `next build`, and `prisma db push` + `next start`).
3. *(Optional)* Set **Watch Paths** to `/CapstoneHub-NextJS/**` so commits to `CapstoneHub-ReactJS` do not trigger unnecessary redeploys.
4. Add required environment variables (such as `DATABASE_URL` and `JWT_SECRET`) under the service's **Variables** tab.
