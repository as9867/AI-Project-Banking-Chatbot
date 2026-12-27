# Conversational Data Analyst

A full-stack TypeScript demo that turns natural-language banking questions into **approved query plans**, executes parameterised SQL against SQLite, and returns explainable text, tables, KPI values, and charts.

## Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example server/.env
npm run seed
npm run dev
```

Open **http://localhost:5173**. The API runs at http://localhost:4000.

To run tests and production builds:

```bash
npm test
npm run build
```

No LLM key is required. The included deterministic intent/planning layer is a mocked AI implementation, making the demo reproducible and safe to run offline.

## Architecture

- `client/`: React + TypeScript + Vite chat interface; renders answer, KPI, table and Recharts visualisations.
- `server/`: Express + TypeScript API, Zod request validation, SQLite repository and orchestration services.
- `server/src/agents/`: small, typed workflow roles. These are not just renamed functions:
  1. **Intent Router** — classifies the question and chooses the relevant dataset/metric.
  2. **Query Planner** — converts the intent into a typed, allowlisted query plan.
  3. **SQL Policy Validator** — verifies plan shape, allowed tables/columns, limits and parameter types; rejects anything outside policy.
  4. **Query Executor** — maps the approved plan to fixed parameterised SQL templates and executes read-only queries.
  5. **Answer Composer** — turns rows into an explanation and chart/table/KPI presentation contract.
- `server/src/db/`: schema, deterministic synthetic seed data, and database connection.

## Workflow and orchestration

`POST /api/chat` → Zod validation → Intent Router → Query Planner → SQL Policy Validator → Query Executor → Answer Composer → structured API response.

Each stage returns a typed object and can terminate the workflow with a controlled error. The planner never emits executable SQL. Only the executor owns SQL templates. This separates AI recommendations (intent/plan) from executable actions (validated template selection).

## Datasets and assumptions

Synthetic banking data only:
- `customers`, `branches`
- `onboarding_applications` (retail/SME, status, rejection reason, dates)
- `transactions` (customer, branch, segment, amount, date)

Dates and values are fabricated for demonstration. No real customer information is included.

## Safety, termination and retry handling

- Only `SELECT` templates are present; no user-supplied SQL is accepted.
- Fixed query IDs and allowlisted dimensions/metrics; SQL parameters are bound.
- Maximum result size is capped at 100 rows.
- Request length and input are validated; unknown intents return `UNSUPPORTED_QUESTION`.
- Each workflow stage has a defined failure boundary; errors return stable codes and a request ID.
- The UI offers a retry action without silently changing the user's question.
- Audit events record request ID, selected intent, plan ID, outcome and row count (never raw personal data or generated SQL).
- Browser CORS is restricted to the configured client origin. Helmet adds security headers.

## API

`POST /api/chat`
```json
{ "question": "Show monthly onboarding applications by customer segment" }
```

Response shape:
```json
{
  "success": true,
  "data": {
    "question": "...",
    "intent": "onboarding_monthly_segment",
    "dataset": "onboarding_applications",
    "explanation": "...",
    "answer": "...",
    "columns": [],
    "rows": [],
    "visualization": { "type": "line", "xKey": "month", "series": [] },
    "kpis": [],
    "plan": { "id": "...", "description": "..." }
  },
  "meta": { "requestId": "...", "durationMs": 12 }
}
```

`GET /api/health` reports service health.

## Automated tests

`npm test` runs unit tests for intent routing, safe query planning and policy rejection.

## AI tools disclosure

This implementation was prepared with ChatGPT assistance. The developer should review the code, run the tests, and be ready to explain the architecture. Personal decisions reflected in the design: deterministic mock AI rather than requiring an external LLM; allowlisted plans rather than free-form SQL; SQLite for zero-setup reproducibility; explicit workflow roles and typed contracts.

## Known limitations

- Intent recognition is rule-based and supports a curated set of question patterns.
- SQLite is used for a local exercise; production should use PostgreSQL or another managed relational database.
- Authentication, tenant-level authorisation, rate limiting and a durable audit store are not implemented.
- Chart output is limited to the supported result types.

## Productionisation

Use an authenticated API gateway; enforce tenant-scoped row-level access; move to managed PostgreSQL with migrations; add rate limits, request timeouts, observability and durable audit logs; introduce a provider-backed LLM only for intent/plan suggestions; validate every suggestion against a strict schema and policy; use read-only database credentials, query cost/time limits and human approval for any future write action. Add evaluation datasets, prompt/version tracking, regression tests and monitoring before enabling autonomy.
