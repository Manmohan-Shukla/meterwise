<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.


## Meterwise — Project-Specific Agent Instructions

### Architecture

- Use Next.js App Router and strict TypeScript.
- Follow the existing modular directory structure.
- Keep financial calculations independent of the presentation layer.
- Use Zod for runtime input validation.
- Use Prisma and PostgreSQL for database operations.
- Keep database credentials and API keys server-side.

### Financial Correctness

- All cost calculations must be deterministic.
- Never use an LLM to calculate financial estimates.
- Use the versioned provider pricing catalog.
- Preserve task-specific model quality requirements.
- Prevent duplicate savings across optimization levers.
- Do not stack unsupported provider discounts.
- Keep conditional routing savings separate.
- Preserve full numeric precision until presentation.

### AI Integration

- Use LLMs only for structured workload extraction.
- Validate all AI-generated responses.
- Identify inferred fields explicitly.
- Allow users to review and modify extracted data.
- Provide manual fallback when AI extraction fails.
- Enforce rate limits and the daily AI expenditure cap.

### Testing

- Preserve all existing financial regression tests.
- Add tests when introducing new business logic.
- Never disable tests to conceal implementation failures.
- Never use meaningless assertions to inflate test counts.
- Mark unfinished tests explicitly using it.todo().

### Security

- Never commit secrets or actual environment credentials.
- Validate and limit all external inputs.
- Exclude personal information from public reports.
- Keep sensitive operations on the server.

### Documentation

- Update BUILD_LOG.md after each development day.
- Document significant architectural decisions in DEVLOG.md.
- Maintain ARCHITECTURE.md when system behavior changes.
- Record pricing sources in PRICING_SOURCES.md.
- Record model quality evidence in MODEL_TIERS.md.
- Document limitations honestly.

### Verification

Before considering an implementation complete, run:

- npm run test:unit
- npm run typecheck
- npm run lint
- npm run build

Do not claim successful verification without actual results.


<!-- END:nextjs-agent-upgrade -->
