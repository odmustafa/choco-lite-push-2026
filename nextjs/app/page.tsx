import {
  HeroSection,
  RgbWall,
  AboutSection,
  CtaBar,
  GallerySection
} from "@/components/sections";
// neon db test
import { neon } from "@neondatabase/serverless";

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <HeroSection />

      {/* RGB Wall Interstitial */}
      <RgbWall />

      {/* About Section */}
      <AboutSection />

      {/* CTA Bar Component */}
      <CtaBar />

      {/* Gallery Section */}
      <GallerySection />
    </>
  );
};