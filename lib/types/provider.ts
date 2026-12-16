export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
] as const;

export type Provider = (typeof PROVIDERS)[number];

export type ModelSize =
  | "flagship"
  | "mid-tier"
  | "small";

export type ModelReference = {
  provider: Provider;
  modelId: string;
};