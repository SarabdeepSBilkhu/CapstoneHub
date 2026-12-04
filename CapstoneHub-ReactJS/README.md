# CapstoneHub — ReactJS Subject Project

> **Subject:** ReactJS  
> **Stack:** Vite · React 19 · React Router v6 · Zustand · React Hook Form · Zod · Recharts · Tailwind CSS  
> **Data:** 100% static mock data — no server, no database required

---

## What This Project Demonstrates

This is a **standalone React application** that showcases core ReactJS concepts through a fully functional capstone management platform UI.

| Concept | Where It's Used |
|---|---|
| **Component Architecture** | `src/components/ui/` — reusable Button, Card, Badge, Input with forwardRef & variant props |
| **useState / useEffect** | Every page — form state, modal toggles, async loading states |
| **Context API** | `ToastContext` — global toast notification system |
| **React Hook Form + Zod** | Login form, project creation modal — type-safe validation |
| **Zustand State Management** | `useAuthStore` (auth session), `useFilterStore` (marketplace filters), `useUIStore` (preferences with persistence) |
| **React Router v6** | App-level routing, protected routes, URL params (`/workspace/:id`), search params (`/evaluation?projectId=`) |
| **Recharts** | Radar chart on Evaluation and Workspace pages |
| **Conditional Rendering** | Role-based dashboard views (Student / Supervisor / Examiner / Sponsor / Admin) |
| **Lifting State Up** | Dashboard manages all project state, passes down handlers as props |
| **Mock Async Patterns** | `await new Promise(r => setTimeout(r, 600))` to simulate API calls |

---

## Roles & Demo Accounts

| Role | Email | Password |
|---|---|---|
| Student | `student@capstonehub.edu` | `password123` |
| Supervisor | `supervisor@capstonehub.edu` | `password123` |
| Examiner | `examiner@capstonehub.edu` | `password123` |
| Sponsor | `sponsor@novalabs.io` | `password123` |
| Admin | `admin@capstonehub.edu` | `password123` |

Use the **Demo Persona Switcher** on the login page for 1-click fill.

---

## Pages

| Route | Description |
|---|---|
| `/` | Home — React concepts overview |
| `/login` | Auth form with Zod validation + persona switcher |
| `/marketplace` | Project listings with live search & category filter (Zustand) |
| `/showcase` | Public showcase of completed projects |
| `/dashboard` | Role-specific dashboard (5 different views) |
| `/workspace/:id` | Project workspace — Overview, Milestones, Meetings, Evaluations, IP tabs |
| `/evaluation` | Multi-examiner rubric grading with radar chart |

---

## Running Locally

```bash
cd CapstoneHub-React
npm install
npm run dev
```

App runs at **http://localhost:5173**

---

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable primitive components
│   │   ├── badge.jsx
│   │   ├── button.jsx
│   │   ├── card.jsx
│   │   └── input.jsx
│   ├── Navbar.jsx       # React Router navigation
│   └── ProtectedRoute.jsx
├── context/
│   └── toast-context.jsx  # Context API example
├── lib/
│   ├── mockData.js      # All static demo data (no DB needed)
│   ├── store.js         # Zustand stores (auth, filters, UI)
│   ├── utils.js         # cn() helper, formatDate
│   └── validations.js   # Zod schemas
├── pages/
│   ├── HomePage.jsx
│   ├── LoginPage.jsx    # React Hook Form + Zod
│   ├── DashboardPage.jsx  # Role-based conditional rendering
│   ├── MarketplacePage.jsx  # useMemo + filter state
│   ├── ShowcasePage.jsx
│   ├── WorkspacePage.jsx  # useParams, tabbed UI, Recharts
│   └── EvaluationPage.jsx  # useSearchParams, multi-examiner
├── App.jsx              # BrowserRouter + Routes
└── main.jsx
```

---

> **Note:** This project is intentionally **server-free**. All data lives in `src/lib/mockData.js`.
> For the full-stack version with real PostgreSQL, API routes, Prisma ORM, JWT authentication,
> and SSR — see the companion **NextJS project** (`CapstoneHub/`).
