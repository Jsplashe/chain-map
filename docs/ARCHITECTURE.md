# Chain Map — Architecture & Scaffold Plan

SaaS MVP for supply chain mapping with suppliers, products, risk scoring, and AI summaries. Tech stack: **Next.js App Router**, **TypeScript**, **Tailwind**, **shadcn/ui**, **Supabase Auth**, **Supabase Postgres**, **Stripe**.

---

## 1. Folder Structure

```
chain-map/
├── app/
│   ├── (auth)/                    # Auth layout group
│   │   ├── login/
│   │   ├── signup/
│   │   └── layout.tsx
│   ├── (dashboard)/               # Main app layout group (requires auth)
│   │   ├── layout.tsx             # Sidebar, workspace switcher
│   │   ├── page.tsx               # Dashboard home
│   │   ├── suppliers/
│   │   ├── products/
│   │   ├── upload/
│   │   ├── risk/
│   │   ├── summaries/
│   │   └── settings/
│   │       ├── billing/
│   │       └── workspace/
│   ├── api/                       # Route handlers
│   │   ├── auth/
│   │   ├── webhooks/
│   │   │   └── stripe/
│   │   └── ...
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                        # shadcn components (generated)
│   ├── layout/                    # Shell, sidebar, header, workspace-switcher
│   ├── shared/                    # Buttons, cards, tables, forms used across features
│   └── features/                  # Feature-specific components
│       ├── auth/
│       ├── suppliers/
│       ├── products/
│       ├── upload/
│       ├── risk/
│       ├── summaries/
│       └── billing/
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser client
│   │   ├── server.ts              # Server client (cookies)
│   │   └── middleware.ts          # Auth middleware helper
│   ├── stripe/
│   │   └── client.ts
│   ├── risk-scoring/              # Rules-based risk engine
│   │   ├── engine.ts              # Core scoring pipeline
│   │   ├── rules/                 # Rule definitions
│   │   │   ├── index.ts
│   │   │   └── types.ts
│   │   └── utils.ts
│   ├── ai-summaries/              # AI-generated summaries
│   │   ├── client.ts              # LLM / API client
│   │   ├── prompts.ts
│   │   └── types.ts
│   └── utils.ts                   # General helpers
├── hooks/                         # Shared React hooks
├── types/                         # Shared TS types (DB, API, domain)
├── config/                        # Env validation, constants
├── styles/
└── public/
```

**Design decisions:**
- **Route groups** `(auth)` and `(dashboard)` keep layouts separate and avoid nesting in the URL.
- **Feature-based** `components/features/*` and `lib/risk-scoring`, `lib/ai-summaries` keep modules bounded and testable.
- **Single `lib/supabase`** for all Supabase access; server vs client split for RSC safety.

---

## 2. Key Routes

| Purpose              | Route(s)                                      | Notes                                      |
|----------------------|-----------------------------------------------|--------------------------------------------|
| Marketing / landing  | `/`                                           | Optional; can redirect to login or dashboard |
| Auth                 | `/login`, `/signup`                           | Under `(auth)` layout                       |
| Dashboard home      | `/dashboard` or `/` (if app is post-login)    | Under `(dashboard)`                         |
| Suppliers            | `/suppliers`, `/suppliers/[id]`               | List + detail                              |
| Products             | `/products`, `/products/[id]`                 | List + detail, linked to suppliers         |
| CSV upload           | `/upload`                                     | Upload flow + mapping + preview             |
| Risk scoring         | `/risk`, `/risk/[entityType]/[id]`            | Rules config + per-entity scores            |
| AI summaries         | `/summaries` or under entity pages            | List and view summaries                     |
| Billing              | `/settings/billing`                           | Stripe portal, plan info                    |
| Workspace            | `/settings/workspace`                         | Invites, members, switch workspace          |

**API routes (examples):**
- `POST /api/auth/callback` — Supabase auth callback if needed
- `POST /api/webhooks/stripe` — Stripe webhooks (subscriptions, invoices)
- `POST /api/upload/csv` — Parse + validate CSV, optionally start import
- `GET/POST /api/risk/score` — Trigger or fetch risk scores
- `POST /api/summaries/generate` — Trigger AI summary for an entity

---

## 3. Shared Component Structure

- **`components/ui/`**  
  shadcn only. No business logic.

- **`components/layout/`**  
  - `AppShell.tsx` — Dashboard layout (sidebar + main).
  - `Sidebar.tsx`, `SidebarNav.tsx` — Nav items, workspace context.
  - `Header.tsx` — Top bar (breadcrumbs, user menu).
  - `WorkspaceSwitcher.tsx` — Dropdown to switch workspace (used in sidebar or header).

- **`components/shared/`**  
  Reusable across features:
  - `DataTable.tsx`, `EmptyState.tsx`, `PageHeader.tsx`, `ConfirmDialog.tsx`
  - Form primitives that wrap `components/ui` and add validation (e.g. shared form fields).
  - Optional: `EntityCard.tsx`, `StatusBadge.tsx` for suppliers/products.

- **`components/features/<module>/`**  
  One folder per module (auth, suppliers, products, upload, risk, summaries, billing):
  - Module-specific forms, tables, cards, and dialogs.
  - Example: `features/upload/CSVUploader.tsx`, `features/risk/RiskScoreCard.tsx`, `features/summaries/SummaryPanel.tsx`.

**Composition:** Pages in `app/(dashboard)/*` import from `layout/` + `shared/` + `features/<module>`; avoid cross-feature imports where possible.

---

## 4. Lib Architecture

### 4.1 Risk scoring (`lib/risk-scoring/`)

- **Engine** (`engine.ts`):
  - Input: entity (supplier/product) + optional context (e.g. linked data).
  - Load rules from config/DB (rules can live in Postgres later).
  - Run rules in a defined order; aggregate outputs into a single score and breakdown.
  - Output: `{ score, level, breakdown[], triggeredRules[] }`.

- **Rules** (`rules/`):
  - Each rule: condition (e.g. “country in high-risk list”, “missing certification”) + weight/severity.
  - `types.ts`: `Rule`, `RuleResult`, `ScoreBreakdown`, `RiskLevel`.
  - Start with a small set of rules in code; later move to DB-driven rules.

- **Utils** (`utils.ts`): Normalization (e.g. country codes), thresholds (e.g. what counts as “high” risk).

This keeps scoring logic pure and testable; API routes and server actions only call the engine and persist results.

### 4.2 AI summaries (`lib/ai-summaries/`)

- **Client** (`client.ts`):
  - Single function to call your LLM provider (e.g. OpenAI, Vercel AI SDK, or Supabase Edge with an external API).
  - Accepts: entity type, entity id or payload, optional context (e.g. risk breakdown, product list).
  - Returns: structured summary (e.g. `{ summary: string, sections?: Record<string, string> }`).

- **Prompts** (`prompts.ts`):
  - Template functions per entity type (e.g. `supplierSummaryPrompt(supplier, risk)`).
  - Keep prompts in one place for tuning and safety.

- **Types** (`types.ts`): Request/response and section shapes.

Summaries can be generated on-demand or via background job; store results in Postgres and cache in UI.

---

## 5. Phased Implementation Order

| Phase | Scope | Outcome |
|-------|--------|--------|
| **1. Foundation** | Next.js + TS + Tailwind + shadcn, env config, Supabase project + Auth + one “workspaces” table | App runs; login/signup; optional workspace per user; `(auth)` and `(dashboard)` layouts with shell. |
| **2. Auth & workspaces** | Supabase Auth (email/password or OAuth), RLS, workspace membership table, middleware | Protected dashboard; workspace context; WorkspaceSwitcher in layout. |
| **3. Suppliers & products** | DB schema (suppliers, products, workspace_id), CRUD UI, basic list/detail routes | Can create/edit suppliers and products scoped to workspace. |
| **4. CSV upload** | Upload API, parser (e.g. papaparse), column mapping UI, validation, import into suppliers/products | Bulk import from CSV with mapping and error handling. |
| **5. Risk scoring** | `lib/risk-scoring` engine + 2–3 starter rules, DB field or table for score, UI to show score on entity pages | Visible risk score and breakdown on supplier/product. |
| **6. Dashboard & charts** | Dashboard page, aggregates (counts, risk distribution), charts (e.g. Recharts) from existing data | Home view with KPIs and simple charts. |
| **7. AI summaries** | `lib/ai-summaries` client + prompts, API route, optional background job, UI panel on entity pages | Generate and display AI summary for suppliers/products. |
| **8. Billing** | Stripe products/prices, customer creation (link to workspace or user), checkout + portal, webhook for subscription status | Paid plans; upgrade/downgrade and billing management. |

After Phase 1–2 you have a clean base; 3–4 give core data; 5–6 make it useful for risk; 7–8 add differentiation and monetization. You can adjust order (e.g. billing earlier if you need paywall from day one).

---

## Next Step: Initial Scaffold

Recommended first step:

1. Create Next.js app with App Router, TypeScript, Tailwind, ESLint, `src/` disabled (use project root for `app/`).
2. Add shadcn/ui and install a minimal set of components (e.g. Button, Card, Input, Label, DropdownMenu, Table).
3. Create the folder structure above (empty dirs and placeholder files where useful).
4. Add `.env.local` placeholders for Supabase and Stripe.
5. Implement a minimal root layout and one `(auth)` and one `(dashboard)` layout so the app runs and routes resolve.

I can generate the exact `create-next-app` command and the initial folder/file scaffold next (no feature logic yet).
