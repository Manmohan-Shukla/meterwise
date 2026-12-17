# BUILD_LOG.md — Meterwise

## Project Overview

**Project:** Meterwise — LLM Cost Optimization Platform  
**Assignment:** Credex Web Development Internship — Round 1  
**Development Start:** December 16, 2026  
**Development Approach:** Test-Driven Development (TDD) with AI-assisted engineering  
**Development Duration:** 6 days

---


# Day 1 — December 16, 2026


## Day 1 — 2026-12-16

**Hours worked:** [Actual hours]

**Shipped today:**
- Analyzed the Credex assignment and established a six-day development roadmap.
- Initialized the Next.js application with TypeScript.
- Established the modular project architecture.
- Configured Vitest and V8 coverage infrastructure.
- Created reusable workload and pricing fixtures.
- Wrote initial unit tests for the deterministic optimization engine.
- Configured Prisma and PostgreSQL infrastructure.
- Established shared TypeScript data contracts.
- Configured GitHub Actions for continuous integration.
- Investigated dependency, Prisma, environment variable, and TypeScript compilation issues.

**Learned:**
- Node.js runtime versions and TypeScript definitions must be compatible.
- Dependency conflicts should be resolved rather than bypassed.
- Prisma generation requires appropriate environment configuration.
- Local environment variables are not automatically available in CI.
- Test-driven development requires explicit module contracts.
- Financial calculations must be independently reproducible and testable.

**Stuck on:**
- Vitest and Node.js type-definition incompatibility.
- Prisma initialization directory conflict.
- Prisma schema validation errors.
- ESLint peer dependency compatibility.
- Missing DIRECT_URL in GitHub Actions.
- Next.js generated LayoutProps type availability.
- TypeScript compilation failures caused by unimplemented engine modules.

**Tomorrow:**
- Implement the versioned provider pricing catalog.
- Implement task-specific model quality eligibility.
- Build the deterministic cost calculator.
- Implement all five optimization levers.
- Prevent duplicate savings through financial reconciliation.
- Complete optimizer orchestration.
- Execute unit tests and verify production compilation.

### Detailed Engineering Record

The following sections document the technical implementation,
debugging process, architectural decisions, and AI assistance
during Day 1.


## Phase 1: Project Foundation, Infrastructure and Test-First Development

### 1. Project Planning

**Objective**

Understand the assignment requirements and establish a structured development roadmap before implementing the application.

**Activities**

- Analyzed the project requirements and expected deliverables.
- Divided the development process into manageable stages.
- Identified the deterministic pricing and optimization engine as a core component.
- Planned the application architecture, testing strategy, database infrastructure, deployment, and documentation.
- Prioritized financial calculation correctness before UI development.

**Engineering Decision**

Build and validate the deterministic engine independently of the AI integration and presentation layer. Financial calculations should be reproducible and testable rather than dependent on probabilistic AI-generated outputs.

**AI Assistance**

Used ChatGPT to analyze project requirements, plan development milestones, and evaluate the proposed architecture.

---

### 2. Project Initialization and Directory Structure

**Objective**

Establish a maintainable and modular application foundation.

**Implementation**

Initialized the Next.js application with TypeScript and established the following planned directory structure:

```text
meterwise/
├── app/
│   ├── page.tsx
│   ├── optimizer/
│   ├── report/[id]/
│   └── api/
├── components/
│   ├── landing/
│   ├── workload/
│   ├── results/
│   └── ui/
├── lib/
│   ├── pricing/
│   ├── engine/
│   ├── ai/
│   ├── validation/
│   ├── security/
│   └── email/
├── prisma/
├── tests/
│   ├── fixtures/
│   └── unit/
├── public/
├── .github/
│   └── workflows/
├── .env.example
├── README.md
└── BUILD_LOG.md
```

**Engineering Decision**

Selected a modular architecture to achieve:

- Separation of concerns.
- Independent testing of business logic.
- Reduced coupling between UI and backend services.
- Centralized pricing and model eligibility rules.
- Maintainable AI integration.
- Easier debugging and future extensibility.

**AI Assistance**

Used ChatGPT to evaluate the directory structure and determine appropriate module boundaries.

---

### 3. Version Control and Development Environment

**Objective**

Establish a reproducible development environment and maintain a traceable development history.

**Environment**

| Component | Version |
|---|---|
| Node.js | v24.14.0 |
| npm | v11.9.0 |
| Next.js | 16.5.2 |
| Prisma CLI | 7.10.1 |
| Vitest | 5.1.2 |
| Version control | Git |
| CI platform | GitHub Actions |
| Database | PostgreSQL |
| Language | TypeScript |

**Engineering Decision**

Use consistent Node.js versions across local development and CI environments to minimize runtime and dependency incompatibilities.

Maintain strict TypeScript validation throughout the project, particularly within the financial calculation engine.

---

### 4. Testing Infrastructure Setup

**Objective**

Establish automated testing before implementing the pricing and optimization engine.

**Implementation**

Selected Vitest as the unit testing framework and V8 as the coverage provider.

Initial installation command:

```bash
npm install -D vitest @vitest/coverage-v8
```

#### Technical Blocker: npm Dependency Conflict

The installation failed with an `ERESOLVE` error.

The project contained:

```text
@types/node@20.19.43
```

However, Vitest 5.1.2 required compatible Node.js type definitions from version 22 or 24 and above.

#### Root Cause

The installed Node.js runtime and the project's Node.js type definitions were not aligned.

The actual runtime was Node.js v24.14.0, while the project still used Node.js 20 type definitions.

#### Resolution

Identified the compatible dependency configuration:

```bash
npm install -D @types/node@24
npm install -D vitest@5.1.2 @vitest/coverage-v8@5.1.2
```

#### Engineering Decision

Resolve the underlying dependency incompatibility instead of bypassing npm dependency validation using `--force` or `--legacy-peer-deps`.

#### AI Assistance

Used ChatGPT to:

- Analyze the npm dependency tree.
- Identify the incompatible peer dependency.
- Determine compatible package versions.
- Plan the Vitest configuration.

#### Outcome

Testing infrastructure was added, allowing development of unit tests for the core engine.

---

### 5. Database Infrastructure — Prisma Initialization

**Objective**

Establish PostgreSQL database infrastructure using Prisma ORM.

Initial command:

```bash
npx prisma init --datasource-provider postgresql
```

#### Technical Blocker

Prisma initialization failed with:

```text
ERROR A folder called prisma already exists in your project.
```

#### Root Cause

The `prisma/` directory had already been manually created during project scaffolding.

Prisma's initialization command expected to generate its own directory and configuration files.

#### Resolution

The proposed non-destructive resolution was to inspect the directory and remove it only if empty:

```bash
ls -la prisma
rmdir prisma
npx prisma init --datasource-provider postgresql
```

#### Engineering Decision

Prefer officially generated Prisma configuration over manually constructing initialization files.

#### AI Assistance

Used ChatGPT to diagnose the directory conflict and identify a safe resolution that avoided deleting existing files.

---

### 6. Database Schema Validation

**Objective**

Define and validate database models and their relationships.

#### Technical Blocker

Prisma CLI v7.10.1 returned nine `P1012` schema validation errors.

The errors originated from relation attributes in the Report and DailyBudget relationships.

Problematic declaration:

```prisma
report Report @relation(
  fields: [reportId],
  references: [id],
  onDelete: Cascade
)
```

#### Root Cause

The relation attributes were written across multiple lines, which the Prisma schema parser rejected.

#### Resolution

Identified the required single-line relation syntax:

```prisma
report Report @relation(fields: [reportId], references: [id], onDelete: Cascade)
```

Similarly, the DailyBudget relationship was corrected in the proposed schema:

```prisma
budget DailyBudget @relation(fields: [budgetDate], references: [date])
```

Validation commands:

```bash
npx prisma format
npx prisma validate
npx prisma generate
```

#### Engineering Decision

Preserve the intended foreign key relationships and cascade deletion behavior while correcting the schema syntax.

#### AI Assistance

Used ChatGPT to analyze all nine validation errors and identify their shared root cause rather than treating them as unrelated failures.

#### Verification Status

Prisma Client generation subsequently progressed in CI. Successful database connectivity and migration execution have not yet been independently confirmed.

---

### 7. Test-Driven Development Strategy

**Objective**

Define the expected behavior of the deterministic pricing and optimization engine before implementing its business logic.

**Implementation**

Created unit test files covering the following modules:

```text
tests/unit/
├── pricing.test.ts
├── model-tiers.test.ts
├── calculator.test.ts
├── caching.test.ts
├── batch.test.ts
├── routing.test.ts
├── commitment.test.ts
├── savings.test.ts
└── optimizer.test.ts
```

Created reusable workload and pricing fixtures:

```text
tests/fixtures/
├── workloads.ts
└── pricing.ts
```

**Engineering Decision**

Use controlled test fixtures instead of live provider pricing for unit tests.

This ensures:

- Reproducible expected results.
- Independence from external APIs.
- Protection against provider pricing changes.
- Faster test execution.
- Easier debugging of financial calculations.

#### Example Workload Fixture

```typescript
export const validWorkloadLine: WorkloadLine = {
  id: "workload-1",
  name: "Customer support chatbot",
  provider: "openai",
  modelId: "test-model",
  requestsPerMonth: 100_000,
  avgInputTokens: 1500,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0.2,
};
```

This fixture represents a workload containing 150 million monthly input tokens and 50 million monthly output tokens.

---

### 8. Optimizer Test Suite

**Objective**

Define the financial and operational invariants that the optimization engine must satisfy.

Created ten optimizer test cases:

| Test Case | Expected Behavior |
|---|---|
| Baseline calculation | Correct current monthly cost |
| Model replacement | Select an eligible lower-cost model |
| Quality preservation | Respect frontier quality requirements |
| Caching reconciliation | Prevent duplicate caching savings |
| Optimization safety | Never recommend a more expensive plan |
| Commitment discount | Apply commitment after optimization |
| Workload aggregation | Correctly aggregate multiple workload lines |
| Pricing version | Preserve catalog version |
| Traffic allocation | Request shares sum to one |
| Savings reconciliation | Savings equal actual cost reduction |

#### Financial Invariants

The optimization engine must satisfy:

```text
Optimized Cost <= Baseline Cost

Monthly Savings = Baseline Cost - Optimized Cost

Sum of Traffic Allocation Shares = 1
```

Commitment discounts should be applied according to the applicable commitment configuration after optimization.

#### Test Review Findings

Identified two areas requiring additional verification:

1. An `every()` assertion can pass on an empty allocation array. A non-empty allocation assertion should be included.
2. Expected monetary values and commitment discounts must be independently reconciled against pricing fixtures and explicit business rules.

#### AI Assistance

Used ChatGPT to review test coverage, identify potential false-positive assertions, and suggest additional edge cases.

---

### 9. TypeScript Type Inference Issues

**Technical Blocker**

TypeScript reported implicit `any` errors in optimizer test callbacks:

```text
Parameter 'allocation' implicitly has an 'any' type.
Parameter 'sum' implicitly has an 'any' type.
```

#### Root Cause Analysis

The optimizer implementation and its return-type contracts were not yet fully established, preventing reliable contextual type inference for allocation callbacks.

#### Proposed Resolution

Define explicit types for traffic allocations, optimized plans, and optimization results.

Example contract:

```typescript
interface TrafficAllocation {
  model: ModelPricing;
  requestShare: number;
  monthlyCost: number;
}
```

Use a typed allocation array:

```typescript
interface OptimizedPlan {
  allocations: TrafficAllocation[];
  monthlyCost: number;
}
```

Ensure the optimizer returns an explicitly defined result type.

#### Engineering Decision

Avoid disabling TypeScript strict mode or permanently suppressing compiler errors with `@ts-expect-error`.

Financial calculation structures should remain strongly typed to reduce runtime errors and improve maintainability.

#### Verification Status

Final type inference correctness remains pending until the optimizer contracts and implementation are completed.

---

### 10. GitHub Actions CI/CD Setup

**Objective**

Establish an automated quality-check pipeline to validate changes consistently.

**Planned Quality Gates**

- Dependency installation.
- Prisma Client generation.
- Prisma schema validation.
- ESLint validation.
- TypeScript type checking.
- Vitest unit tests.
- Code coverage reporting.
- Production build.

#### Technical Blocker 1: ESLint Peer Dependency Conflict

The initial CI execution reported compatibility warnings involving:

```text
eslint@10.17.0
eslint-plugin-import@2.32.0
eslint-plugin-jsx-a11y@6.10.2
eslint-plugin-react@7.37.5
```

Several Next.js ESLint plugins declared support only through ESLint 9.

#### Resolution

Aligned ESLint with the compatible dependency ecosystem:

```bash
npm install -D eslint@9.39.5
```

#### Outcome

Subsequent CI logs no longer reported the previous ESLint peer dependency conflicts.

#### Remaining Trade-off

ESLint 9.39.5 generated a deprecation warning. This remains a maintenance consideration, but it was not responsible for the CI failure.

A future upgrade should be evaluated when the relevant Next.js plugins support a compatible maintained ESLint version.

---

#### Technical Blocker 2: Node.js Version Mismatch

The project required:

```json
{
  "engines": {
    "node": "24.x"
  }
}
```

However, the initial GitHub Actions runner used Node.js v22.23.5.

This generated an `EBADENGINE` warning.

#### Resolution

Identified Node.js 24 as the required CI runtime:

```yaml
- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: "24"
    cache: npm
```

#### Outcome

The Node.js engine mismatch warning was not present in the subsequent shared CI logs.

#### Engineering Decision

Maintain consistent runtime versions across development, CI, and deployment environments.

---

#### Technical Blocker 3: Missing Prisma Environment Variables

The CI pipeline failed during:

```bash
npm ci
```

The package installation lifecycle triggered:

```bash
prisma generate
```

Prisma configuration loading failed with:

```text
PrismaConfigEnvError:
Cannot resolve environment variable: DIRECT_URL.
```

#### Root Cause

The required database connection URL existed in the local `.env` file but was unavailable inside the GitHub Actions runner.

The local environment and the CI environment are isolated.

#### Resolution Options Evaluated

**Option A: GitHub Actions Secrets**

Provide real database connection URLs through repository secrets when database integration tests require an active connection.

**Option B: Non-sensitive Placeholder URLs**

Provide placeholder URLs for database-independent CI checks:

```yaml
env:
  DATABASE_URL: "postgresql://ci:ci@localhost:5432/meterwise"
  DIRECT_URL: "postgresql://ci:ci@localhost:5432/meterwise"
```

These variables must be available before `npm ci` executes because Prisma Client generation runs during the postinstall lifecycle.

#### Engineering Decision

Prefer database-independent CI checks for deterministic engine unit tests. Real database credentials should only be introduced when integration testing requires them.

Never commit actual database credentials to the public repository.

#### Outcome

A subsequent CI execution progressed beyond dependency installation and reached TypeScript type checking.

The exact environment-variable configuration ultimately applied should be confirmed against the committed workflow.

---

### 11. CI TypeScript Validation Failures

**Objective**

Ensure that the project compiles successfully in a clean CI environment.

#### Technical Blocker

The CI pipeline failed while executing:

```bash
npx tsc --noEmit
```

Ten TypeScript errors were reported.

#### Issue A: Missing Next.js Generated Layout Type

```text
app/layout.tsx(20,50):
error TS2304: Cannot find name 'LayoutProps'.
```

**Root Cause Analysis**

The root layout depended on a Next.js-generated global type that was unavailable during the standalone TypeScript check in the clean CI environment.

**Resolution Options**

Generate Next.js route types before type checking:

```bash
npx next typegen
npx tsc --noEmit
```

Alternatively, use an explicit root layout type:

```typescript
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Existing layout implementation
}
```

Final verification is pending.

#### Issue B: Unimplemented Engine Modules

Nine `TS2306` errors were reported because test files imported modules that were not yet recognized as valid TypeScript modules.

Affected files:

```text
lib/engine/batch.ts
lib/engine/caching.ts
lib/engine/calculator.ts
lib/engine/commitment.ts
lib/engine/optimizer.ts
lib/engine/routing.ts
lib/engine/savings.ts
lib/pricing/tiers.ts
lib/pricing/lookup.ts
```

#### Root Cause Analysis

The tests were created before the corresponding business-logic implementations were completed.

The scaffolded modules were missing the required exports.

#### Resolution Plan

- Establish explicit TypeScript function contracts.
- Implement pricing lookup and model eligibility.
- Implement baseline cost calculations.
- Implement individual optimization strategies.
- Implement savings reconciliation.
- Integrate the modules into the optimizer.
- Execute the corresponding unit tests after each implementation.

#### Engineering Decision

Do not disable CI checks, exclude failing tests, or introduce artificial implementations solely to achieve a passing pipeline.

The current failures represent an incomplete test-first development stage. The next milestone is to move from compilation failures to executable failing assertions, followed by passing implementations.

---

### 12. AI Usage and Human Verification

**AI Tool Used:** ChatGPT

| Activity | AI Contribution | Human Responsibility |
|---|---|---|
| Project planning | Suggested development stages | Evaluate requirements and priorities |
| Architecture | Proposed module boundaries | Implement directory structure |
| Vitest setup | Diagnosed dependency conflicts | Execute installation commands |
| Prisma initialization | Identified directory conflict | Inspect local files |
| Prisma validation | Suggested relation syntax corrections | Validate schema |
| Test development | Reviewed test cases and invariants | Verify fixtures and expected results |
| TypeScript debugging | Suggested explicit type contracts | Integrate and validate types |
| CI troubleshooting | Analyzed installation and compilation logs | Modify workflow and inspect CI runs |
| Documentation | Structured engineering records | Confirm accuracy against actual work |

**AI Usage Principles**

- AI-generated suggestions are treated as proposals rather than automatically verified solutions.
- Financial calculation correctness must be established through independent calculations and automated tests.
- Dependency changes must be validated against actual runtime requirements.
- AI-generated code must be reviewed before integration.
- Secrets and production credentials must not be exposed.
- Failed attempts and unresolved issues must be documented rather than omitted.

---

### 13. Current Development Status

#### Completed or Observed

- [x] Initial project planning.
- [x] Modular directory structure created.
- [x] Git repository initialized.
- [x] Vitest testing infrastructure added.
- [x] Workload and pricing fixtures created.
- [x] Nine core unit test files created.
- [x] Ten optimizer test cases written.
- [x] Prisma configuration established.
- [x] GitHub Actions workflow executing.
- [x] CI progressed beyond dependency installation.
- [x] Previous ESLint peer dependency warnings no longer reported.
- [x] CI type-checking failures identified.

#### Pending Verification or Implementation

- [ ] Confirm final dependency versions.
- [ ] Confirm Prisma schema validation.
- [ ] Verify PostgreSQL connectivity.
- [ ] Complete initial database migration.
- [ ] Resolve Next.js LayoutProps type error.
- [ ] Complete shared TypeScript contracts.
- [ ] Remove unnecessary TypeScript error suppressions.
- [ ] Implement pricing catalog lookup.
- [ ] Implement model quality eligibility.
- [ ] Implement baseline cost calculator.
- [ ] Implement caching optimization.
- [ ] Implement batch optimization.
- [ ] Implement model routing.
- [ ] Implement commitment discounts.
- [ ] Implement savings reconciliation.
- [ ] Implement optimizer orchestration.
- [ ] Execute all unit tests successfully.
- [ ] Generate coverage report.
- [ ] Pass TypeScript validation.
- [ ] Pass production build.
- [ ] Achieve successful CI execution.

---

### 14. Engineering Lessons Learned

1. Runtime versions and TypeScript type definitions must be aligned.
2. Peer dependency conflicts should be resolved at their source rather than bypassed.
3. Framework initialization commands may conflict with manually scaffolded directories.
4. Local environment variables are not automatically available in CI environments.
5. Package lifecycle scripts can introduce environment dependencies during installation.
6. Generated framework types may require an explicit generation step in clean environments.
7. Test-first development requires valid module contracts before meaningful assertion failures can be observed.
8. Financial optimization requires strong invariants to prevent inaccurate or duplicated savings.
9. A passing CI pipeline should represent actual code correctness rather than disabled validation.
10. AI-assisted development still requires human review and empirical verification.

---

### 15. Next Development Milestone

**Phase 2: Deterministic Pricing and Optimization Engine**

Implementation order:

1. Shared TypeScript data contracts.
2. Pricing catalog lookup.
3. Model quality eligibility.
4. Baseline monthly cost calculator.
5. Prompt caching optimization.
6. Batch processing optimization.
7. Lower-cost model routing.
8. Commitment discounts.
9. Savings reconciliation.
10. Optimizer orchestration.

**Acceptance Criteria**

- All engine modules expose strongly typed interfaces.
- Baseline calculations match independently derived expected values.
- Optimization respects model quality requirements.
- Caching, batching, and routing do not double-count savings.
- Traffic allocations remain mathematically consistent.
- Optimized costs never exceed baseline costs.
- Unit tests pass.
- TypeScript validation passes.
- GitHub Actions CI passes.

---

**Day 1 Status:** In progress.

**Current Development Stage:** Test-first development — RED phase.

**Current Blocker:** Incomplete pricing and optimization modules and unresolved TypeScript compilation errors.

**Immediate Priority:** Implement the deterministic engine in dependency order and validate each module against its corresponding test suite.

---



## Day 2 — 2026-12-17

**Hours worked:** [Actual hours]

**Shipped today:**
- Implemented a versioned pricing catalog covering 19 models across six AI providers: OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq.
- Implemented task-specific model quality classifications and context-window eligibility checks.
- Built the deterministic monthly cost calculator.
- Implemented all five optimization levers:
  - Model replacement
  - Prompt caching
  - Batch processing
  - Intelligent routing
  - Committed capacity
- Implemented traffic allocation and provider-specific discount calculations.
- Built candidate selection based on final optimized expenditure rather than list prices alone.
- Implemented incremental savings reconciliation to prevent double-counting.
- Added separate conditional routing and original-model routing scenarios.
- Implemented top-three eligible model comparisons with pricing sources, quality evidence, and trade-offs.
- Expanded the implemented test suite to 184 passing tests.
- Successfully generated a Next.js production build.
- Documented pricing sources, model quality methodology, and optimization assumptions.

**Learned:**
- The model with the lowest published token price is not necessarily the cheapest after caching and batch discounts.
- Provider-specific caching and batch pricing cannot be treated as universal discounts.
- Model recommendations require task-specific quality evidence rather than generic model-size classifications.
- Financial calculations need explicit reconciliation invariants to prevent misleading savings.
- Routing opportunities should be presented as conditional estimates until workload-specific quality is validated.
- TypeScript interfaces and runtime return objects must remain synchronized when extending an API contract.

**Stuck on:**
- Initial test failures caused by inconsistent workload fixtures.
- Preventing duplicate savings when replacing models and applying caching or batch discounts.
- Determining whether hypothetical committed-capacity discounts should stack with existing provider discounts.
- Three optimizer integration tests failed because modelComparisons was calculated but omitted from the returned result and type contract.
- Empty integration test files prevented the full test and coverage commands from completing successfully.
- Some providers do not offer a complete flagship, mid-tier, and small-model selection.
- Public model quality evidence remains incomplete for certain task categories.

**Tomorrow:**
- Build the responsive landing page and workload optimizer interface.
- Implement manual multi-workload input with validation and local persistence.
- Build the natural-language AI intake service.
- Display extracted workload fields with inference indicators.
- Allow users to review and edit AI-generated workload data.
- Connect the frontend to the deterministic optimization engine.
- Build the results dashboard with savings breakdowns and model comparisons.



### End-of-Day Verification

| Metric | Result |
|--------|--------|
| Supported providers | 6 |
| Pricing catalog models | 19 |
| Implemented tests passing | 184 |
| Individual test failures | 0 |
| Pending security tests | 12 |
| Planned integration tests | 27 |
| Production build | Successful |
| Build-time TypeScript | Successful |
| Full-suite rerun | Pending confirmation |
| Coverage report | Pending confirmation |
| Remote CI | Pending confirmation |

### AI Assistance and Human Verification

**AI tool used:** ChatGPT

AI assistance was used for implementation planning, code
generation, financial algorithm design, test development,
debugging, and documentation.

Generated implementations were evaluated through synthetic
pricing fixtures, independently calculated expected values,
automated tests, TypeScript compilation, and production builds.

A significant integration issue was discovered when the model
comparison engine passed its standalone tests but failed three
optimizer tests. The result property was missing from both the
runtime return object and the TypeScript contract.

The integration was corrected, and all 184 implemented tests
subsequently passed.

### End-of-Day Status

The core deterministic optimization engine is implemented.

Backend integration, security enforcement, comprehensive model
quality evidence, and user-facing functionality remain pending.
