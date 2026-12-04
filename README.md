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