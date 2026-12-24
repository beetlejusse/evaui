import CtaPanel from "@/components/cta-panel";
import FaqSplit from "@/components/faq-split";
import FeaturesBento from "@/components/features-bento";
import FooterColumns from "@/components/footer-columns";
import HeroProduct from "@/components/hero-product";
import IntegrationsBeams from "@/components/integrations-beams";
import LogoCloud from "@/components/logo-cloud";
import PricingTiers from "@/components/pricing-tiers";
import { LandingHeader } from "@/components/saas-landing/landing-header";
import StatsBand from "@/components/stats-band";
import TestimonialsWall from "@/components/testimonials-wall";

/** Every section is a file of its own in your components folder. Reorder or drop them here. */
export default function LandingPage() {
  return (
    <div id="top" className="bg-background">
      <LandingHeader />
      <main>
        <HeroProduct />
        <LogoCloud />
        <div id="features" className="scroll-mt-16">
          <FeaturesBento />
        </div>
        <div id="integrations" className="scroll-mt-16">
          <IntegrationsBeams />
        </div>
        <StatsBand />
        <TestimonialsWall />
        <div id="pricing" className="scroll-mt-16">
          <PricingTiers />
        </div>
        <div id="questions" className="scroll-mt-16">
          <FaqSplit />
        </div>
        <CtaPanel />
      </main>
      <FooterColumns />
    </div>
  );
}
