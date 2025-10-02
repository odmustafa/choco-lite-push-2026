import {
  HeroSection,
  GallerySection,
  ExperienceHighlights,
  SponsorsSection,
  MilestoneBanner,
  HomeSpotlightLoader
} from "@/components/sections";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import ChangelogCone from "@/components/ui/ChangelogCone";

export default function Home() {
  return (
    <>
      <ChangelogCone />

      {/* Hero Section */}
      <RevealOnScroll>
        <HeroSection />
      </RevealOnScroll>

      {/* Milestone Banner */}
      <RevealOnScroll>
        <MilestoneBanner />
      </RevealOnScroll>

      {/* Artist Spotlight (admin-managed; renders when available) */}
      <RevealOnScroll>
        <HomeSpotlightLoader />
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