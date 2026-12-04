# CapstoneHub — NextJS Subject Project

> **Subject:** NextJS  
> **Stack:** Next.js 16 · React 19 · Prisma 6 · PostgreSQL (Railway) · JWT · Bcrypt · Zod · Vitest · Tailwind CSS  
> **Data:** Live PostgreSQL database (Railway) — real API routes, server-side rendering, Prisma ORM

---

## What This Project Demonstrates

This is a **full-stack Next.js application** that showcases Next.js-specific features using the App Router.

| Concept | Where It's Used |
|---|---|
| **App Router** | `src/app/` — file-based routing with layout.jsx, loading.jsx |
| **API Routes** | `src/app/api/` — 15 REST endpoints using `NextRequest` / `NextResponse` |
| **Server Components** | `page.jsx` files — `async` components that call Prisma directly |
| **Client Components** | `'use client'` directives on interactive UI files |
| **Server-Side Auth** | `src/lib/auth.js` — JWT via `next/headers` cookies |
| **Prisma ORM** | `src/lib/prisma.js` — type-safe PostgreSQL queries |
| **Middleware** | Route protection via `middleware.js` (JWT cookie validation) |
| **Zod Validation** | API-level request body validation |
| **Vitest** | 19 test files, 108 unit tests for API routes and lib utilities |

---

## API Routes (15 total)

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user (bcrypt hash) |
| POST | `/api/auth/login` | Login — sets JWT cookie |
| POST/GET | `/api/auth/session` | Get/clear session |
| GET | `/api/projects` | List all projects (with relations) |
| POST | `/api/projects/create` | Create a project (Sponsor) |
| POST | `/api/projects/approve` | Approve / reject project (Admin) |
| POST | `/api/projects/apply` | Submit team application (Student) |
| POST | `/api/projects/allocate` | Allocate team to project (Admin) |
| POST | `/api/projects/reject-application` | Reject a single application |
| POST | `/api/projects/publish` | Publish to public showcase |
| DELETE | `/api/projects/delete` | Delete a project |
| POST | `/api/milestones/action` | Submit / review milestones |
| POST | `/api/meetings/create` | Record supervisor meeting |
| GET | `/api/evaluations` | List evaluations for a project |
| POST | `/api/evaluations/submit` | Submit examiner rubric scores |

---

## Roles & Demo Accounts

| Role | Email | Password |
|---|---|---|
| Student | `student@capstonehub.edu` | `password123` |
| Supervisor | `supervisor@capstonehub.edu` | `password123` |
| Examiner | `examiner@capstonehub.edu` | `password123` |
| Sponsor | `sponsor@novalabs.io` | `password123` |
| Admin | `admin@capstonehub.edu` | `password123` |

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Add your DATABASE_URL (Railway PostgreSQL) and JWT_SECRET

# 3. Generate Prisma client
npx prisma generate

# 4. Seed the database
npm run seed

# 5. Start dev server
npm run dev
```

App runs at **http://localhost:3000**

---

## Testing

```bash
# Run all 108 unit tests
npm test

# Run live CRUD integration test against PostgreSQL
npm run test:crud

# Build verification (24 routes)
npm run build
```

---

## Project Structure

```
src/
├── app/
│   ├── api/                    # 15 Next.js API route handlers
│   │   ├── auth/login|register|session
│   │   ├── projects/ (create|approve|apply|allocate|publish|delete|reject-application|route)
│   │   ├── milestones/action
│   │   ├── meetings/create
│   │   └── evaluations/ (route|submit)
│   ├── dashboard/page.jsx      # Server component → getCurrentUser()
│   ├── evaluation/page.jsx     # Client component with useSearchParams
│   ├── login/page.jsx          # Client component with form
│   ├── marketplace/page.jsx    # Server component → Prisma query
│   ├── showcase/page.jsx       # Server component → Prisma query
│   ├── workspace/[id]/page.jsx # Server component → Prisma with relations
│   ├── layout.jsx              # Root layout with Navbar
│   └── globals.css
├── components/
│   ├── navbar.jsx
│   └── ui/ (badge|button|card|input)
├── context/toast-context.jsx
├── lib/
│   ├── auth.js                 # JWT + next/headers
│   ├── prisma.js               # Prisma client singleton
│   ├── store.js                # Zustand (client)
│   ├── utils.js                # cn(), formatDate
│   └── validations.js          # Zod schemas
├── tests/                      # 19 Vitest test files
prisma/
└── schema.prisma               # PostgreSQL schema
scripts/
├── seed.js                     # Database seeder
└── test-crud-live.js           # Live DB integration test
```

---

> **Note:** For the pure client-side React version (no server, no database, mock data only) — see the companion **ReactJS project** (`CapstoneHub-React/`).
