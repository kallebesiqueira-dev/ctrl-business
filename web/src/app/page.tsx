import { LandingHeader } from "@/components/landing/header";
import {
  Hero,
  FlowSection,
  HowItWorks,
  AgentsSection,
  FeatureSections,
  FinalCta,
} from "@/components/landing/sections";
import { PricingSection } from "@/components/landing/pricing";
import { FaqSection } from "@/components/landing/faq";
import { LandingFooter } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <Hero />
      <FlowSection />
      <HowItWorks />
      <AgentsSection />
      <FeatureSections />
      <PricingSection />
      <FaqSection />
      <FinalCta />
      <LandingFooter />
    </>
  );
}
