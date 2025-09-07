import {
  HeroSection,
  RgbWall,
  AboutSection,
  CtaBar,
  GallerySection
} from "@/components/sections";


export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <HeroSection />

      {/* RGB Wall Interstitial */}
      {/* <RgbWall /> */}

      {/* About Section */}
      <AboutSection />

      {/* CTA Bar Component */}
      <CtaBar />

      {/* Gallery Section */}
      <GallerySection />
    </>
  );
};