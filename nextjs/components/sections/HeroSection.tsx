'use client';

import { monoton } from "@/lib/fonts";

export default function HeroSection() {
  return (
    <section className="hero" aria-label="Dallas Hero">
      <div className="overlay" aria-hidden="true"></div>

      <div className="hero-content">
        {/* Hidden h1 for accessibility */}
        <h1 className="sr-only">Chocolate & Art Show Dallas - September 18-19, 2025</h1>

        {/* Neon Sign */}
        <div className="neon-sign" role="img" aria-label="Chocolate and Art Show neon sign">
          <div className={`neon-line line-1 ${monoton.className}`} data-text="CHOCOLATE" aria-hidden="true">
            CHOCOLATE
          </div>
          <div className={`neon-line line-2 ${monoton.className}`} data-text="& ART" aria-hidden="true">
            AND ART
          </div>
          <div className={`neon-line line-3 ${monoton.className}`} data-text="SHOW" aria-hidden="true">
            SHOW
          </div>
        </div>

        {/* Cialdini-framed CTAs */}
        <div className="hero-cta">
          <h2 className="cta-title">Dallas — September 18-19, 2025</h2>
          <div className="ticket-buttons">
            <a
              className="btn-textured"
              href="/events/dallas-tx-2025-09-18-19/"
              aria-label="Dallas Tickets - 2 nights only"
            >
              Dallas Tickets — 2 nights only (Thu + Fri). Join 10,000+ art lovers.
            </a>
          </div>
          <div className="cta-secondary">
            <a href="#subscribe" aria-label="Join the Insider List">
              Join the Insider List — early‑bird drops + lineup first.
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
