
import { Plus } from "lucide-react";

const faqs = [
  {
    question: "Is Meterwise free to use?",
    answer:
      "Yes. You can calculate estimated AI workload costs and explore optimization opportunities without creating an account.",
  },
  {
    question: "Which AI providers are supported?",
    answer:
      "Meterwise supports selected models from OpenAI, Anthropic, Google Gemini, Mistral AI, DeepSeek, and Groq.",
  },
  {
    question: "How accurate are the cost estimates?",
    answer:
      "Estimates are based on published provider pricing and your workload inputs. Actual costs may vary due to token usage, cache behavior, provider billing policies, taxes, and pricing changes.",
  },
  {
    question: "Does Meterwise require my API keys?",
    answer:
      "No. You only need to provide workload estimates such as request volumes, average token counts, and model information. Never submit API keys or other credentials.",
  },
  {
    question: "Does a cheaper model guarantee the same quality?",
    answer:
      "No. Model recommendations use task-specific quality classifications and available evidence. You should validate alternatives against representative production workloads before switching.",
  },
  {
    question: "How does AI-powered workload intake work?",
    answer:
      "You can describe your workload in plain English. AI extracts structured workload fields for you to review and edit. The cost engine then calculates savings deterministically.",
  },
  {
    question: "Can all optimization discounts be combined?",
    answer:
      "Not necessarily. Discount compatibility depends on provider pricing rules. Meterwise avoids unsupported combinations and evaluates conditional scenarios separately.",
  },
  {
    question: "What is the committed-capacity discount?",
    answer:
      "Meterwise evaluates an illustrative 20% discount on list pricing. This is a hypothetical scenario, not a guaranteed commercial offer or an automatic discount on every optimized workload.",
  },
];

export function FAQ() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="section-padding border-y border-border bg-card/30"
    >
      <div className="container-app">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold text-success">
            FAQ
          </p>

          <h2
            id="faq-heading"
            className="mt-3 text-3xl font-bold tracking-tight md:text-4xl"
          >
            Frequently asked questions.
          </h2>
        </div>

        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border bg-card"
            >
              <summary
                className="
                  flex cursor-pointer list-none
                  items-center justify-between gap-4
                  rounded-xl p-5 text-sm font-medium
                  [&::-webkit-details-marker]:hidden
                "
              >
                {faq.question}

                <Plus
                  className="
                    size-5 shrink-0 text-muted-foreground
                    transition-transform
                    group-open:rotate-45
                  "
                  aria-hidden="true"
                />
              </summary>

              <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
