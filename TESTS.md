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



# Testing Strategy

## Overview

Meterwise uses automated testing to verify financial correctness,
model eligibility, provider-specific pricing behavior, input
validation, and optimization consistency.

The testing strategy separates deterministic unit tests,
backend integration tests, and browser-based end-to-end tests.

## Testing Stack

- Vitest: Unit and integration testing
- V8: Code coverage
- Playwright: End-to-end browser testing
- TypeScript: Static type verification
- ESLint: Static code analysis
- GitHub Actions: Continuous integration

## Running Tests

Install dependencies:

    npm ci

Run all tests:

    npm run test

Run unit tests:

    npm run test:unit

Run integration tests:

    npm run test:integration

Generate coverage:

    npm run test:coverage

Run browser tests:

    npm run test:e2e

Run static verification:

    npm run typecheck
    npm run lint

Verify production compilation:

    npm run build

## Implemented Test Coverage

| Component | Tested behavior |
|-----------|-----------------|
| Workload validation | Valid and invalid inputs |
| Pricing catalog | Model availability and unique identifiers |
| Pricing lookup | Provider and model resolution |
| Context pricing | Context-dependent pricing thresholds |
| Quality tiers | Task-specific eligibility |
| Quality evidence | Source-backed model classifications |
| Calculator | Baseline token expenditure |
| Caching | Cache reads, writes, misses, and eligibility |
| Batch processing | Eligible traffic partitioning |
| Routing | Split-traffic expenditure |
| Commitment | Hypothetical discounts and non-stacking |
| Allocation | Combined discounts and traffic reconciliation |
| Candidates | Selection using final optimized expenditure |
| Model comparisons | Ranking, eligibility, and trade-offs |
| Optimizer | End-to-end deterministic cost reconciliation |
| Savings | Monthly, annual, and percentage savings |

## Financial Regression Example

Synthetic workload:

- Monthly requests: 100,000
- Average input tokens: 2,000
- Average output tokens: 500
- Input price: $5 per million tokens
- Output price: $15 per million tokens

Expected baseline expenditure:

    Input cost  = 100,000 × 2,000 / 1,000,000 × 5
                = $1,000

    Output cost = 100,000 × 500 / 1,000,000 × 15
                = $750

    Total cost  = $1,750/month

Expected primary optimization:

| Metric | Expected result |
|--------|-----------------|
| Baseline monthly cost | $1,750 |
| Optimized monthly cost | $350 |
| Monthly savings | $1,400 |
| Annual savings | $16,800 |
| Savings percentage | 80% |
| Commitment scenario | $280/month |
| Conditional optimized routing | $266/month |
| Original-model routing | $1,246/month |

These are synthetic regression fixtures, not measured customer
savings or real provider quotations.

The alternative scenarios are evaluated independently and
must not be added together.

## Day 2 Verification Snapshot

Date: December 17, 2026

| Metric | Result |
|--------|--------|
| Implemented tests passing | 184 |
| Individual test failures | 0 |
| Pending security tests | 12 |
| Planned integration tests | 27 |
| Production build | Successful |
| Build-time TypeScript | Successful |
| Coverage percentage | Pending verification |

## Pending Integration Tests

- AI workload extraction and schema validation
- AI timeout and malformed-response handling
- Database report persistence
- Lead persistence and deduplication
- Atomic AI budget reservation
- Concurrent budget enforcement
- API input validation
- Public report retrieval
- Personal information exclusion
- Transactional email delivery
- Email failure handling

## Pending Security Tests

- IP-based rate limiting
- Rate-limit window expiration
- Concurrent request enforcement
- Maximum AI input length
- Daily AI expenditure cap
- Sensitive information exclusion
- Lead input validation

## Pending End-to-End Tests

- Manual workload creation
- Multiple workload lines
- Workload persistence across reloads
- AI-assisted workload extraction
- Manual fallback after AI failure
- Optimization results rendering
- Public report sharing
- Lead submission

## Coverage Goals

Internal engineering targets:

- Deterministic engine statement coverage: at least 90%
- Financial calculation branch coverage: at least 85%

Coverage targets are engineering goals, not verified results.

## Testing Principles

1. Never use placeholder assertions to inflate test counts.
2. Explicitly mark unfinished tests using it.todo().
3. Test financial calculations against independently
   calculated expected values.
4. Use synthetic fixtures for deterministic regression tests.
5. Do not call paid external APIs during unit tests.
6. Treat skipped and TODO tests as incomplete.
7. Do not claim production readiness based solely on unit tests.
