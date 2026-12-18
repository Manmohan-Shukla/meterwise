
import type { Metadata } from "next";

import { getAllModels } from "@/lib/pricing/catalog";
import { createDefaultWorkload } from "@/lib/workload/defaults";

import { OptimizerClient } from "@/components/workload/optimizer-client";

export const metadata: Metadata = {
  title: "AI Cost Optimizer",
  description:
    "Analyze AI workloads, compare model costs, and discover potential savings across six AI providers.",
};

export default function OptimizerPage() {
  const models = getAllModels();

  const initialWorkload =
    createDefaultWorkload(models);

  return (
    <div className="container-app py-12 md:py-16">
      <div className="mb-10 max-w-3xl">
        <p className="text-sm font-semibold text-success">
          WORKLOAD OPTIMIZER
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
          Optimize your AI spending.
        </h1>

        <p className="mt-4 leading-relaxed text-muted-foreground">
          Configure your AI workloads and discover
          potential savings through model selection,
          prompt caching, batch processing, and more.
        </p>
      </div>

      <OptimizerClient
        models={models}
        initialWorkload={initialWorkload}
      />
    </div>
  );
}
