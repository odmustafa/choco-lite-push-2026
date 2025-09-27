import {
  HeroSection,
  GallerySection,
  ExperienceHighlights,
  SponsorsSection
} from "@/components/sections";


export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <HeroSection />

      {/* RGB Wall Interstitial */}
      {/* <RgbWall /> */}

      {/* About Section */}
      {/* <AboutSection /> */}

      {/* CTA Bar Component */}
      {/* <CtaBar /> */}
      {/* Experience Highlights */}
      <ExperienceHighlights />

      {/* Past Sponsors */}
      <SponsorsSection />

      {/* Gallery Section */}
      <GallerySection />
    </>
  );
};