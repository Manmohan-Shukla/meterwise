# Pricing Sources

**Pricing snapshot:** 2026-12-17

**Catalog version:** 2026-12-17-v2

**Currency:** USD per million tokens

## Official pricing sources

| Provider | Official source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini | https://aistudio.google.com/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models |

## Standard pricing snapshot

| Model | Input | Output | Cache read |
|---|---:|---:|---:|
| GPT-6.3 Astra | 8.00 | 40.00 | 0.40 |
| GPT-6.2 Sol | 2.00 | 10.00 | 0.10 |
| GPT-6.1 Terra | 1.00 | 5.00 | 0.05 |
| GPT-6 Luna | 0.10 | 0.50 | 0.01 |
| Claude Fable 5.2 | 8.00 | 40.00 | 0.20 |
| Claude Opus 5.5 | 4.00 | 20.00 | 0.20 |
| Claude Sonnet 5.5 | 2.00 | 10.00 | 0.10 |
| Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 |
| Gemini 4 Carbon | 4.00 | 20.00 | 0.20 |
| Gemini 4 Neon | 3.00 | 15.00 | 0.15 |
| Gemini 4 Hydrogen | 1.50 | 7.50 | 0.075 |
| Mistral Large 4 | 0.70 | 2.10 | 0.07 |
| Mistral Small 4 | 0.15 | 0.60 | Not modeled |
| Ministral 3 3B | 0.10 | 0.10 | Not modeled |
| Ministral 3 8B | 0.15 | 0.15 | Not modeled |
| DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 |
| DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 |
| GPT-OSS 120B | 0.33 | 0.71 | Not modeled |
| GPT-OSS 20B | 0.17 | 0.36 | Not modeled |

## Pricing methodology

- Use publicly available paid API prices.
- Normalize token prices to USD per million tokens.
- Resolve context-dependent pricing before calculating expenditure.
- Use provider-specific cache read and write prices.
- Apply batch discounts only to eligible traffic.
- Combine discounts only where compatible pricing is established.
- Keep calculations deterministic and independent of LLM responses.

## Provider-specific assumptions

### OpenAI

Standard-context pricing includes 30-minute cache writes. Long-context output pricing uses a conservative 2x multiplier pending reconciliation of conflicting official pricing views.

### Anthropic

Uses five-minute cache-write pricing. Claude Haiku 5.5 has a separate pricing tier for requests exceeding 100,000 input tokens.

### Google

Uses paid standard pricing and implicit caching. Batch-cache pricing is supported. A conservative synchronous output limit is used.

The 4,096-token cache threshold is provisional.

Google has announced cache-write pricing changes effective January 12, 2027. The catalog must be reviewed before that date.

### DeepSeek

Uses peak-hour pricing. Off-peak discounts are excluded from the primary estimate because request scheduling is not collected from the user.

### Mistral and Groq

Unverified cache or batch discounts are excluded from calculations.

## Model coverage limitations

The catalog contains 19 models across six providers.

DeepSeek currently publishes prices for two distinct text models. Groq publishes standard token prices for two general-purpose production text models in its supported-model listing.

Missing model categories are documented rather than populated with duplicate aliases or invented prices.

## General limitations

- Actual token consumption may differ between models.
- Cache hit rates are estimates.
- Cache eligibility and retention depend on provider-specific behavior.
- Tool calls, taxes, infrastructure and regional surcharges are excluded.
- Pricing is a dated snapshot, not a live billing quotation.
- Meterline's 20% committed-capacity discount is a fictional assignment assumption.

## Maintenance procedure

Review official pricing pages before changing the catalog.

Update the provider definitions, pricing version, verification date and regression tests together.

Historical reports retain their original calculated results and pricing version.