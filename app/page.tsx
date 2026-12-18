
import { Hero } from "@/components/landing/hero";
import { DemoPreview } from "@/components/landing/demo-preview";
import { ProviderStrip } from "@/components/landing/provider-strip";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Methodology } from "@/components/landing/methodology";
import { FAQ } from "@/components/landing/faq";
import { CTA } from "@/components/landing/cta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <DemoPreview />
      <ProviderStrip />
      <Features />
      <HowItWorks />
      <Methodology />
      <FAQ />
      <CTA />
    </>
  );
}
