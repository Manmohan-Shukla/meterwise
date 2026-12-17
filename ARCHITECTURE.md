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