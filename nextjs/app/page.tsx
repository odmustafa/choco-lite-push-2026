import {
  HeroSection,
  GallerySection,
  ExperienceHighlights,
  SponsorsSection,
  MilestoneBanner,
  ArtistSpotlight
} from "@/components/sections";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <RevealOnScroll>
        <HeroSection />
      </RevealOnScroll>

      {/* Milestone Banner */}
      <RevealOnScroll>
        <MilestoneBanner />
      </RevealOnScroll>

      {/* Artist Spotlight (renders only when wired with data) */}
      <RevealOnScroll>
        <ArtistSpotlight spotlight={null} />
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