# Waterlily Survey (MVP)

A focused intake survey capturing **demographic, health, and financial** context.  
Single hardcoded survey · one submission per email · read-only review after submit.

## Stack

- **Frontend:** Vite + React + TypeScript + Tailwind v4, React Router, React Hook Form, Zod
- **Backend:** Node 20 + Express
- **DB:** SQLite via Prisma
- **API style:** REST

## Features

- Multi-step wizard with **per-step validation** (Zod) and a **progress bar**
- **Email pre-check**: if a submission exists, skip straight to **Review**
- Server enforces **one submission per email** (unique index)
- Read-only **Review** page grouped by sections
- Clean, responsive UI (Tailwind)

## Getting Started

### 1) Server

```bash
cd server
npm install
# set DB (already in .env): DATABASE_URL="file:./dev.db"
npm run prisma:migrate -- --name init
npm run dev
# -> [server] listening on http://localhost:5001
```

### 2) Client

```bash
cd ../client
npm install
npm run dev
# -> http://localhost:5173 (Vite proxy forwards /api to :5001)
```

### App Routes
- /start – enter email; pre-checks if submission exists (routes to Review if yes)

- /survey – multi-step wizard with validation + progress

- /review – read-only summary of saved answers

## API 
### POST **/api/responses**

```json
{
  "email": "you@example.com",
  "answers": { /* validated fields */ }
}
```
- 201 Created, or 409 if this email already submitted.

### GET  **/api/responses/me?email=you@example.com**

- 201 Created, or 409 if this email already submitted.

## Data Model (Prisma)
```prisma
model Response {
  id          String   @id @default(cuid())
  email       String   @unique
  answers     Json
  submittedAt DateTime @default(now())
}
```


# Additional Notes
## Scope & Constraints
- *Timebox*: 2–3 hours. I optimized for correctness, clarity, and delivery speed over breadth.

- *Scope decisions*: Single, hardcoded survey; one submission per email; read-only review. No editing after submit.

- *Reasoning*: Keeps the problem focused on data capture and validation, the core of Waterlily’s intake flow.

## Design Choices & Trade-offs
### Frontend
- **Vite + React + TypeScript (no Next.js)**: The brief specifies React + TS; Vite gives very fast dev builds without the routing/opinion overhead of Next.js.
*Trade-off*: No built-in serverless routes; I added an Express server instead (simple in this case).

- **Tailwind v4**: Rapid, consistent styling. Used the v4 import + neutral slate palette.
*Trade-off*: Utility-first CSS over component library; faster for this scope, fewer dependencies.

- **React Router**: Simple three routes (/start, /survey, /review).
*Trade-off*: No SSR; acceptable for a form app.

- **React Hook Form + Zod**: High-performance forms with schema-first validation. Per-step validation + final full-payload validation.
*Trade-off*: Slightly more wiring than HTML5-only validation, but gives precise control and shared rules with backend.

- **No TanStack Query**: Data flow is tiny (create + fetch mine).
*Trade-off*: Manual fetch calls; avoids cache/invalidations complexity for this MVP.

### Backend
- **Express on Node 20**: Minimal, familiar REST API.
*Trade-off*: No framework magic; explicit setup but very quick here.

- **SQLite + Prisma**: Single-table schema, fast local dev, typed client, easy migrations. Unique email constraint enforces “one submission per user.”
*Trade-off*: SQLite is not for high concurrency; suitable for MVP/local dev. Prisma adds a build step, but pays off with types and migrations.

- **REST (not GraphQL)**: Fewer moving parts for two endpoints.
*Trade-off*: Less flexible querying, which we don’t need here.

### Auth & Identity
- **No third-party auth (e.g., Clerk)**: The brief lists auth as an improvement. I enforced uniqueness by email + client pre-check to meet the requirement inside the timebox.
*Trade-off*: Email alone isn’t strong identity. Good enough for this exercise; would add real auth next.

### Data Model
- **Single table Response { id, email (unique), answers (JSON), submittedAt }:**
*Trade-off*: JSON is flexible and fast to ship; for production, you might normalize key fields for analytics and indexing.

### UX
**Multi-step wizard + progress bar**: Improves completion and maps nicely to sections (demographics, health, etc.).
*Trade-off*: Slightly more code than a single long form, but clearer for users.

**Pre-check on /start**: If the email already has a submission, route directly to Review.
*Trade-off*: An extra GET before entering the wizard, but better UX and avoids duplicate attempts.

### Validation Strategy
**Shared rules (client + server)**: Email format, ZIP ^\d{5}$, visits 0–50, and “None” cannot be combined with other chronic conditions.
*Trade-off*: Duplicate definitions (client/server), but ensures consistency and prevents bad writes.

### Error Handling
**Typed ApiError on client**: Surfaces HTTP status (e.g., 409) to control navigation and messages.
*Trade-off*: Small wrapper over fetch instead of ad-hoc try/catch in each component.

### Developer Experience
- **Prisma singleton**: Safe with hot reload.

- **Vite dev proxy /api → :5001**: No CORS noise in dev.

- **Prisma Studio**: Quick inspection of saved responses.

## What I’d Do With More Time
### Highest impact first:
1. Auth & Sessions: Add Clerk (or similar). Store userId alongside email; gate review by session.
2. Autosave & Resume: Persist in-progress answers to localStorage and restore on reload.
3. Admin/Export: Protected table/list view, CSV export, basic filters.
4. Accessibility polish: Programmatic focus between steps, ARIA live regions for errors, keyboard navigation audit.
5. Analytics-ready schema: Normalize key fields (age band, income band, etc.) for querying; add indexes.
6. Testing: Component tests for field renderers, contract tests for API schemas, and a minimal e2e happy path.
7. Observability: Request logging, basic metrics, and structured error logs.
8. Docker Compose: One command to run client + server; add a production server start script.
9. UI polish: Empty-state and error components, toasts instead of alerts, and small motion for step transitions.

## Known Limitations (Intentional for MVP)
- **Email as identity**: Not robust—used here to meet “one submission” quickly.

- **No edit after submit**: Matches the brief (“read-only review”).

- **Single survey hardcoded**: Faster to ship; can be refactored later to fetch dynamic question sets.

- **Refresh on Review requires email context**: For MVP, the Start page re-captures email and routes appropriately.

## Summary 
- I prioritized validation, UX clarity, and correctness over broader features. The result is a small, clean codebase that satisfies the brief, demonstrates trade-off thinking, and has a clear path to production-ready features (auth, autosave, admin, testing, and containerization).