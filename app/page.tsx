
import { Hero } from "@/components/landing/hero";
import { DemoPreview } from "@/components/landing/demo-preview";
import { ProviderStrip } from "@/components/landing/provider-strip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <DemoPreview />
      <ProviderStrip />
    </>
  );
}
