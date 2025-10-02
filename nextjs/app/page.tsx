import {
  HeroSection,
  GallerySection,
  ExperienceHighlights,
  SponsorsSection,
  MilestoneBanner,
  HomeFeaturedArtistLoader,
  HomeMusicSpotlightLoader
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

      {/* Featured Artist (admin-managed; renders when available) */}
      <RevealOnScroll>
        <HomeFeaturedArtistLoader />
      </RevealOnScroll>

      {/* Music Spotlight */}
      <RevealOnScroll>
        <HomeMusicSpotlightLoader />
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