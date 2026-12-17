
## Day 2 — Deterministic Cost Optimization Engine

**Date:** December 17, 2026

### Objective

Build an auditable, deterministic optimization engine that
estimates AI workload expenditure and identifies cost-saving
opportunities without relying on an LLM for financial calculations.

### Implemented Modules

| Module | Responsibility |
|--------|----------------|
| pricing/catalog.ts | Unified provider pricing catalog |
| pricing/lookup.ts | Model lookup and context-dependent pricing |
| pricing/tiers.ts | Task-specific quality and context eligibility |
| pricing/quality-evidence.ts | Model quality evidence registry |
| engine/calculator.ts | Baseline monthly expenditure |
| engine/caching.ts | Provider-specific prompt caching |
| engine/batch.ts | Batch traffic expenditure |
| engine/routing.ts | Split-traffic cost calculation |
| engine/commitment.ts | Hypothetical committed-capacity pricing |
| engine/allocation.ts | Combined traffic allocation costs |
| engine/candidates.ts | Cost-optimal candidate selection |
| engine/comparisons.ts | Top-three eligible model comparisons |
| engine/savings.ts | Monthly and annual savings calculations |
| engine/optimizer.ts | Optimization orchestration |

### Architecture Decisions

#### ADR-004: Deterministic Financial Calculations

Decision:
All financial calculations are performed using TypeScript
functions and versioned provider pricing data.

Reason:
LLM-generated financial estimates are difficult to reproduce,
validate, and audit.

Trade-off:
Pricing data must be maintained as providers update their rates.

#### ADR-005: Optimize Final Cost Rather Than List Price

Decision:
Evaluate eligible models across supported caching and batch
configurations before selecting the recommended model.

Reason:
A higher-priced model may become cheaper after applying
supported discounts.

Trade-off:
Candidate evaluation requires additional computation.

#### ADR-006: Evidence-Based Model Eligibility

Decision:
Evaluate model suitability using task-specific quality
evidence, user quality requirements, and context limits.

Reason:
A cheaper model is not automatically a suitable replacement.

Trade-off:
Models with insufficient evidence may be excluded from
recommendations even when they could perform adequately.

#### ADR-007: Separate Conditional Routing Scenarios

Decision:
Keep routing savings separate from primary optimization
results until workload-specific quality is validated.

Reason:
The assumed proportion of simpler requests is not measured
from production traffic.

Trade-off:
Headline savings may be more conservative.

#### ADR-008: Conservative Discount Stacking

Decision:
Combine cache and batch discounts only where supported.
Evaluate hypothetical commitment pricing as an alternative
to existing discounts rather than automatically stacking it.

Reason:
Unverified discount stacking can overstate financial savings.

Trade-off:
Potential commercial savings may be underestimated.

### Financial Invariants

The optimization engine checks that:

1. Traffic allocation shares sum to one.
2. Reconstructed costs match selected candidate costs.
3. Primary optimized expenditure does not exceed baseline.
4. Incremental savings reconcile with total savings.
5. Conditional routing costs reconcile independently.
6. Commitment scenarios do not increase expenditure.

### Significant Bug

The model comparison engine passed its standalone tests,
but three optimizer integration tests failed.

Root cause:
The modelComparisons property was calculated but omitted
from the optimizer return object and LineOptimizationResult.

Resolution:
Updated the TypeScript contract and returned modelComparisons
from optimizeLine().

Lesson:
New result properties must be integrated into both runtime
objects and compile-time contracts.

### Verification

- Implemented tests passing: 184
- Individual test failures: 0
- Production build: Successful
- Build-time TypeScript verification: Successful
- Security and backend integration tests: Pending
- Final coverage percentage: Pending verification
- Pricing catalog: 19 models across 6 providers
- Unit test suites passing: 19
- Pending security tests: 12
- Planned backend integration tests: 27
- Full test-suite verification: Pending final rerun
- Remote CI verification: Pending

### Known Limitations

- Model quality classifications are provisional.
- Quality evidence coverage varies by task and provider.
- Cache hit rate is assumed to be 80%.
- Conditional routing assumes a 30% simpler-request share.
- Commitment pricing assumes a hypothetical 20% discount.
- Infrastructure, taxes, and migration costs are excluded.
- Provider pricing must be periodically reverified.
- Some providers lack a complete three-tier model selection.

### Technical Debt

- Expand task-specific quality evidence, particularly for
  summarization and underrepresented model categories.
- Reverify provider pricing and context-dependent rates.
- Implement pending security and backend integration tests.
- Validate caching and routing assumptions against real workloads.
- Complete public report sanitization and API rate limiting.
- Generate and review the final code coverage report.

### Next Milestone

Day 3: User interface, workload input, AI-assisted extraction,
and optimization results visualization.
