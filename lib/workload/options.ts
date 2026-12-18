
import type {
  Provider,
  TaskType,
  QualityRequirement,
} from "@/lib/types";

export const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral AI",
  deepseek: "DeepSeek",
  groq: "Groq",
};

export const TASK_OPTIONS: {
  value: TaskType;
  label: string;
  description: string;
}[] = [
  {
    value: "chat",
    label: "Chat / conversation",
    description:
      "Customer support, assistants, and conversational AI.",
  },
  {
    value: "classification-extraction",
    label: "Classification / extraction",
    description:
      "Categorization, entity extraction, and structured data.",
  },
  {
    value: "summarization",
    label: "Summarization",
    description:
      "Document summaries and content compression.",
  },
  {
    value: "code-generation",
    label: "Code generation",
    description:
      "Programming assistants and code generation.",
  },
  {
    value: "rag-qa",
    label: "RAG / question answering",
    description:
      "Retrieval-augmented generation and knowledge search.",
  },
  {
    value: "agentic-multistep",
    label: "Agentic / multi-step",
    description:
      "Tool calling, planning, and multi-step workflows.",
  },
];

export const QUALITY_OPTIONS: {
  value: QualityRequirement;
  label: string;
  description: string;
}[] = [
  {
    value: "frontier",
    label: "Must stay frontier",
    description:
      "Prioritize the highest supported quality tier.",
  },
  {
    value: "good-enough",
    label: "Good enough",
    description:
      "Balance model capability and cost efficiency.",
  },
  {
    value: "cheapest",
    label: "Cheapest that works",
    description:
      "Prioritize affordability within supported task eligibility.",
  },
];

export const MAX_WORKLOAD_LINES = 20;

export const WORKLOAD_STORAGE_KEY =
  "meterwise-workload-v1";
