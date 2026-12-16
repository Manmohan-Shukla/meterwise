# Meterwise — Build Log

## Day 1 — 2026-12-16

**Hours worked:** [Enter actual hours worked]

**Shipped today:**
- Initialized the Next.js application with TypeScript, Tailwind CSS, and Shadcn UI.
- Set up the GitHub repository and modular project structure.
- Configured Vitest and Playwright for unit, integration, and end-to-end testing.
- Defined TypeScript domain contracts for workloads, model pricing, optimization strategies, reports, and API responses.
- Implemented Zod-based workload validation.
- Designed the PostgreSQL database schema using Prisma, with separate models for reports, leads, AI usage, daily budgets, and rate limiting.
- Prepared 74 unit test cases covering workload validation, cost calculation, pricing lookup, model quality eligibility, caching, batch processing, routing, commitment discounts, and optimization.

**Learned:**
- LLM cost calculations should remain deterministic rather than depend on AI-generated estimates.
- Model quality must be evaluated against individual task types rather than model size alone.
- Optimization strategies interact, making sequential cost calculation necessary to avoid double-counting savings.
- A persistent spending ledger with atomic reservations is necessary to enforce an AI spending cap across concurrent requests.
- Synthetic pricing fixtures make unit tests independent of changing provider prices.

**Stuck on:**
- Encountered dependency compatibility issues while configuring Vitest.
- Encountered Prisma schema validation errors while defining database relationships.
- Core engine tests are awaiting their corresponding implementations.
- Provider-specific caching rules and interactions between caching and batch pricing require further investigation.

**Tomorrow:**
- Research official pricing for the six supported LLM providers.
- Build a versioned pricing catalog with verifiable sources.
- Establish task-specific model quality tiers using public evidence.
- Implement the deterministic cost calculation and optimization engine.
- Execute the core unit tests and resolve failures.
- Document pricing sources, assumptions, and engineering trade-offs.