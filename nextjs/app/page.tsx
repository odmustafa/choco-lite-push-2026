import {
  HeroSection,
  GallerySection,
  ExperienceHighlights,
  SponsorsSection
} from "@/components/sections";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <RevealOnScroll>
        <HeroSection />
      </RevealOnScroll>

      {/* Experience Highlights */}
      <RevealOnScroll>
        <ExperienceHighlights />
      </RevealOnScroll>

      {/* Past Sponsors */}
      <RevealOnScroll>
        <SponsorsSection />
      </RevealOnScroll>

      {/* Gallery Section */}
      <RevealOnScroll>
        <GallerySection />
      </RevealOnScroll>
    </>
  );
};