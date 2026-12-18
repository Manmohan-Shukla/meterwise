
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Database,
  ShieldCheck,
} from "lucide-react";

const repository =
  "https://github.com/Manmohan-Shukla/meterwise";

const productLinks = [
  {
    label: "Cost optimizer",
    href: "/optimizer",
  },
  {
    label: "How it works",
    href: "/#how-it-works",
  },
  {
    label: "Supported providers",
    href: "/#providers",
  },
  {
    label: "FAQ",
    href: "/#faq",
  },
];

const resourceLinks = [
  {
    label: "Methodology",
    href: "/#methodology",
    external: false,
  },
  {
    label: "Pricing sources",
    href: `${repository}/blob/main/PRICING_SOURCES.md`,
    external: true,
  },
  {
    label: "Model quality tiers",
    href: `${repository}/blob/main/MODEL_TIERS.md`,
    external: true,
  },
  {
    label: "GitHub repository",
    href: repository,
    external: true,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="container-app">

        {/* Main footer */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link
              href="/"
              aria-label="Meterwise home"
              className="inline-flex items-center gap-2.5"
            >
              <div
                className="
                  flex size-9 items-center
                  justify-center rounded-lg
                  bg-primary text-primary-foreground
                "
              >
                <Activity
                  className="size-5"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </div>

              <span className="text-xl font-bold tracking-tight">
                meterwise
                <span className="text-primary">.</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Make every token count. Transparent AI cost
              optimization for developers, startups, and
              modern engineering teams.
            </p>

            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              No account required to calculate your
              estimated AI workload costs.
            </p>
          </div>

          {/* Product navigation */}
          <nav aria-label="Product links">
            <h2 className="mb-4 text-sm font-semibold">
              Product
            </h2>

            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="
                      text-sm text-muted-foreground
                      transition-colors
                      hover:text-foreground
                    "
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Resources */}
          <nav aria-label="Resource links">
            <h2 className="mb-4 text-sm font-semibold">
              Resources
            </h2>

            <ul className="space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={
                      link.external
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="
                      inline-flex items-center gap-1
                      text-sm text-muted-foreground
                      transition-colors
                      hover:text-foreground
                    "
                  >
                    {link.label}

                    {link.external && (
                      <>
                        <ArrowUpRight
                          className="size-3"
                          aria-hidden="true"
                        />
                        <span className="sr-only">
                          (opens in a new tab)
                        </span>
                      </>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Transparency indicators */}
        <div
          className="
            flex flex-wrap items-center gap-x-8 gap-y-4
            border-t border-border py-5
          "
        >
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="size-4 text-success"
              aria-hidden="true"
            />
            <span className="text-xs text-muted-foreground">
              Deterministic calculations
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Database
              className="size-4 text-success"
              aria-hidden="true"
            />
            <span className="text-xs text-muted-foreground">
              Published provider pricing
            </span>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="border-t border-border py-5">
          <p className="max-w-4xl text-xs leading-relaxed text-muted-foreground">
            All cost estimates are based on published
            provider pricing and stated workload
            assumptions. Actual savings may vary depending
            on usage patterns, model performance, cache
            behavior, and provider pricing changes.
            Meterwise is not affiliated with the AI
            providers listed on this platform.
          </p>
        </div>

        {/* Copyright */}
        <div
          className="
            flex flex-col gap-2 border-t border-border
            py-5 text-xs text-muted-foreground
            sm:flex-row sm:items-center sm:justify-between
          "
        >
          <p>© 2026 Meterwise.</p>
          <p>Built for smarter AI spending.</p>
        </div>
      </div>
    </footer>
  );
}
