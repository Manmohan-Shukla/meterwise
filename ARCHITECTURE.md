### Intelligent Routing Strategy

Meterwise evaluates two independent routing scenarios:

**Original-model routing:** Retains 70% of requests on the customer's existing model and conditionally routes 30% of simpler requests to a cheaper small model. Caching and batch discounts are excluded to isolate routing savings.

**Optimized-model routing:** Evaluates conditional routing opportunities after selecting the primary cost-optimized model.

Both scenarios use deterministic token-cost calculations and task-specific model eligibility checks.

The 30% routing share is a modeling assumption rather than a measured workload characteristic. Both scenarios require representative workload evaluation before deployment.

Routing savings are presented separately and are not automatically added to primary optimization savings. Frontier-only workloads are excluded from lower-quality routing recommendations.


### Model Comparison Engine

The comparison engine evaluates up to three cost-effective models for each workload line.

Candidate models must satisfy task-specific quality requirements, context-window constraints and output-token limits.

Each eligible model is evaluated using the same deterministic allocation engine used by the primary optimizer. Supported caching and batch configurations are evaluated before ranking candidates by optimized monthly expenditure.

Each comparison includes list-price expenditure, optimized expenditure, monthly and annual savings, quality classification, pricing sources, quality evidence and migration tradeoffs.

Models without sufficient evidence are excluded. The engine returns fewer than three options when insufficient eligible models exist.

No additional LLM calls are required to generate model comparisons.


### Optimization Execution Order

Meterwise evaluates optimization opportunities in the
following sequence:

1. Calculate the current monthly expenditure using published
   provider token prices.
2. Evaluate eligible replacement models and their supported
   discount configurations.
3. Select the candidate with the lowest final optimized cost.
4. Reconstruct the incremental savings ledger using the
   selected model's list-price expenditure.
5. Apply eligible prompt caching.
6. Apply eligible batch processing.
7. Evaluate hypothetical committed-capacity pricing.
8. Evaluate independent conditional routing scenarios.
9. Generate up to three eligible model comparisons.

Candidate selection considers final optimized expenditure
rather than published token prices alone.

This prevents the engine from prematurely selecting a
lower-priced model that may be more expensive after
provider-specific discounts are considered.



### Prevention of Double-Counting

Meterwise reconstructs optimization savings through a
continuous financial ledger.

Each optimization step records:

- Optimization lever
- Cost before application
- Cost after application
- Incremental monthly savings
- Whether the lever was applied
- Explanation
- Assumptions
- Pricing source URLs

Savings are calculated as the difference between consecutive
cost states rather than independently estimated percentages.

Caching and batch calculations are performed against the
selected model rather than a model that has already been
replaced.

Cache and batch discounts are combined only when the provider
explicitly supports the combination.

Conditional routing and hypothetical commitment scenarios
are reported separately and must not be added together.

The engine verifies that incremental primary savings reconcile
with the difference between baseline and optimized expenditure.



### Committed Capacity Strategy

Meterwise evaluates a hypothetical Meterline committed-capacity
discount of 20% against the selected model's published
list-price expenditure.

The commitment scenario uses the lower of:

- Primary optimized monthly expenditure.
- Selected model list-price expenditure after the 20% discount.

This conservative approach avoids stacking unverified commercial
discounts with existing provider caching and batch discounts.

The commitment scenario cannot increase the recommended
monthly expenditure.

The 20% discount is an assignment-defined assumption rather
than a verified commercial offer. Actual eligibility, minimum
commitments, and contractual terms may vary.


### Financial Invariants

The deterministic optimization engine enforces the following
financial and structural invariants:

1. Traffic allocation shares must sum to one.
2. Token quantities and pricing rates must be non-negative.
3. Primary optimized expenditure must not exceed baseline
   expenditure, subject to floating-point tolerance.
4. Reconstructed plan costs must match selected candidate costs.
5. Incremental primary savings must reconcile with total
   primary savings.
6. Conditional routing costs must reconcile independently.
7. Commitment scenarios must not increase expenditure.
8. Alternative models must satisfy applicable quality and
   context-window eligibility requirements.
9. Annual savings equal monthly savings multiplied by twelve.

Financial calculations use full numeric precision internally.
Presentation-layer rounding must not influence candidate
selection or optimization decisions.
