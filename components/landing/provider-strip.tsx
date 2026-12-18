
const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral AI",
  "DeepSeek",
  "Groq",
] as const;

export function ProviderStrip() {
  return (
    <section
      id="providers"
      aria-labelledby="providers-heading"
      className="border-y border-border bg-card/30 py-10"
    >
      <div className="container-app">
        <h2
          id="providers-heading"
          className="
            text-center text-xs font-medium
            uppercase tracking-[0.18em]
            text-muted-foreground
          "
        >
          Compare pricing across leading AI providers
        </h2>

        <div
          className="
            mt-8 grid grid-cols-2 items-center
            gap-x-6 gap-y-8
            sm:grid-cols-3 lg:grid-cols-6
          "
        >
          {providers.map((provider) => (
            <div
              key={provider}
              className="
                text-center text-lg font-semibold
                tracking-tight text-muted-foreground
                transition-colors hover:text-foreground
              "
            >
              {provider}
            </div>
          ))}
        </div>

        <p className="mt-7 text-center text-xs text-muted-foreground">
          Independent pricing analysis.
          No provider affiliation or endorsement.
        </p>
      </div>
    </section>
  );
}
