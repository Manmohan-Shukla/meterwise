
import type {
  ModelPricing,
  TaskType,
  QualityEvidence,
  QualityTier,
} from "@/lib/types";

type TaskQuality = Partial<
  Record<TaskType, QualityEvidence>
>;

const SOURCES = {
  openai:
    "https://developers.openai.com/api/docs/models",

  anthropic:
    "https://platform.claude.com/docs/en/models/overview",

  google:
    "https://aistudio.google.com/docs/models",

  mistral:
    "https://docs.mistral.ai/models",

  ministral8b:
    "https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12",

  deepseek:
    "https://api-docs.deepseek.com/quick_start/pricing/",

  groq:
    "https://console.groq.com/docs/models",
} as const;

function evidence(
  tier: QualityTier,
  sourceUrl: string,
  rationale: string
): QualityEvidence {
  return {
    tier,
    sourceUrl,
    rationale:
      `${rationale} Provisional provider-documentation-based classification; workload-specific evaluation is required.`,
  };
}

export const qualityEvidence: Record<
  string,
  TaskQuality
> = {
  // ==========================================
  // OPENAI
  // ==========================================

  "openai/gpt-6.3-astra": {
    "code-generation": evidence(
      "frontier",
      SOURCES.openai,
      "Flagship model positioned for complex coding and reasoning."
    ),

    "agentic-multistep": evidence(
      "frontier",
      SOURCES.openai,
      "Advanced reasoning model with multiple supported agent tools."
    ),
  },

  "openai/gpt-6.2-sol": {
    "code-generation": evidence(
      "standard",
      SOURCES.openai,
      "General-purpose model recommended for everyday coding."
    ),

    "agentic-multistep": evidence(
      "standard",
      SOURCES.openai,
      "Provider positions the model for agent workloads at scale."
    ),
  },

  "openai/gpt-6.1-terra": {
    chat: evidence(
      "standard",
      SOURCES.openai,
      "Provider emphasizes natural writing and efficient general reasoning."
    ),
  },

  "openai/gpt-6-luna": {
    "classification-extraction": evidence(
      "basic",
      SOURCES.openai,
      "Designed for focused high-volume tasks; constrained extraction is a proposed use case."
    ),
  },

  // ==========================================
  // ANTHROPIC
  // ==========================================

  "anthropic/claude-fable-5-2": {
    "agentic-multistep": evidence(
      "frontier",
      SOURCES.anthropic,
      "Positioned for demanding reasoning and long-horizon agent tasks."
    ),
  },

  "anthropic/claude-opus-5-5": {
    "code-generation": evidence(
      "frontier",
      SOURCES.anthropic,
      "Provider recommends the model for advanced agentic coding."
    ),

    "agentic-multistep": evidence(
      "frontier",
      SOURCES.anthropic,
      "Designed for extended agent workflows."
    ),
  },

  "anthropic/claude-sonnet-5-5": {
    chat: evidence(
      "standard",
      SOURCES.anthropic,
      "General-purpose Claude model balancing latency and capability."
    ),
  },

  "anthropic/claude-haiku-5-5": {
    "classification-extraction": evidence(
      "standard",
      SOURCES.anthropic,
      "Classification and extraction are explicitly recommended use cases."
    ),
  },

  // ==========================================
  // GOOGLE
  // ==========================================

  "google/gemini-4-carbon": {
    "code-generation": evidence(
      "frontier",
      SOURCES.google,
      "Provider positions the model for complex software engineering."
    ),
  },

  "google/gemini-4-neon": {
    "code-generation": evidence(
      "frontier",
      SOURCES.google,
      "Provider reports frontier-level capability for complex engineering workflows."
    ),
  },

  "google/gemini-4-hydrogen": {
    "code-generation": evidence(
      "standard",
      SOURCES.google,
      "Positioned for efficient everyday coding."
    ),

    "agentic-multistep": evidence(
      "standard",
      SOURCES.google,
      "Provider explicitly identifies agent workflows as a target use case."
    ),
  },

  // ==========================================
  // MISTRAL
  // ==========================================

  "mistral/mistral-large-4-0": {
    "code-generation": evidence(
      "standard",
      SOURCES.mistral,
      "Provider positions the model for advanced agentic coding."
    ),

    "agentic-multistep": evidence(
      "standard",
      SOURCES.mistral,
      "Agentic coding is an explicitly documented capability."
    ),
  },

  "mistral/mistral-small-2603": {
    "code-generation": evidence(
      "standard",
      SOURCES.mistral,
      "Hybrid model explicitly supporting coding and reasoning."
    ),
  },

  "mistral/ministral-8b-2512": {
    chat: evidence(
      "basic",
      SOURCES.ministral8b,
      "Supports conversational text completions."
    ),

    "classification-extraction": evidence(
      "basic",
      SOURCES.ministral8b,
      "Structured outputs support constrained extraction workflows."
    ),

    "rag-qa": evidence(
      "basic",
      SOURCES.ministral8b,
      "Document question answering is a documented feature."
    ),
  },

  // ==========================================
  // DEEPSEEK
  // ==========================================

  "deepseek-v4-pro": {},

  "deepseek/deepseek-v4-pro": {
    "classification-extraction": evidence(
      "basic",
      SOURCES.deepseek,
      "Supports JSON output for constrained extraction."
    ),

    "agentic-multistep": evidence(
      "basic",
      SOURCES.deepseek,
      "Supports reasoning and tool calls; complex workflow reliability requires evaluation."
    ),
  },

  "deepseek/deepseek-flash": {
    "classification-extraction": evidence(
      "basic",
      SOURCES.deepseek,
      "Supports JSON output."
    ),

    "agentic-multistep": evidence(
      "standard",
      SOURCES.deepseek,
      "The December 2026 update specifically targets extended agent tasks."
    ),
  },

  // ==========================================
  // GROQ
  // ==========================================

  "groq/openai/gpt-oss-120b": {
    "agentic-multistep": evidence(
      "basic",
      SOURCES.groq,
      "Documented reasoning, search and code-execution capabilities support constrained agent workflows."
    ),
  },
};

export function attachQualityEvidence(
  model: ModelPricing
): ModelPricing {
  const key =
    `${model.provider}/${model.modelId}`;

  return {
    ...model,

    qualityByTask: {
      ...model.qualityByTask,
      ...qualityEvidence[key],
    },
  };
}
