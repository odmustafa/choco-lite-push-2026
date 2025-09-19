'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect } from 'react';
import { SparklesIcon, TicketIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';


function formatDateRange(startMs: number, endMs?: number) {
  const start = new Date(startMs);
  const end = endMs ? new Date(endMs) : undefined;
  const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(start);
  const day = start.getUTCDate();
  const year = start.getUTCFullYear();
  if (end) {
    const sameMonth = end.getUTCFullYear() === year && end.getUTCMonth() === start.getUTCMonth();
    if (sameMonth) {
      return `${monthLong} ${day}-${end.getUTCDate()}, ${year}`;
    }
    const endFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(end);
    const startFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(start);
    return `${startFmt} – ${endFmt}`;
  }
  return `${monthLong} ${day}, ${year}`;
}

function UpcomingShowFooterCard() {
  const show = useQuery(api.shows.getNextUpcomingShowWithDetails, {});

  if (show === undefined) {
    return (
      <div className="show-details" aria-busy="true">
        <div className="show-city">Loading…</div>
      </div>
    );
  }
  if (!show) {
    return (
      <div className="show-details">
        <div className="show-city">No upcoming shows at the moment.</div>
      </div>
    );
  }

  const cityLine = show.city ? `${show.city.name}, ${show.city.state}` : '';
  const dateLine = formatDateRange(show.date, show.endDate);
  const venueName = show.venue?.name ?? 'TBA Venue';
  const venueAddress = show.venue?.address ?? '';
  const doors = show.startTime ? `Doors: ${show.startTime}` : undefined;
  const detailsUrl = show.slugYear && show.slugCity && show.slugDate
    ? `/shows/${show.slugYear}/${show.slugCity}/${show.slugDate}`
    : '/shows';
  const ticketUrl = show.eventbriteUrl ?? detailsUrl;
  const ticketTarget = show.eventbriteUrl ? '_blank' : undefined;
  const ticketRel = show.eventbriteUrl ? 'noopener' : undefined;

  return (
    <div className="show-details">
      {cityLine ? <div className="show-city">{cityLine}</div> : null}
      <ul className="show-info">
        <li>{dateLine}</li>
        <li>{venueName}</li>
        {venueAddress ? <li>{venueAddress}</li> : null}
        {doors ? <li>{doors}</li> : null}
      </ul>
      <div className="show-cta flex items-center gap-2 mt-2">
        <a href={ticketUrl} target={ticketTarget} rel={ticketRel} className="btn btn-primary !py-1 !px-2 text-sm inline-flex items-center gap-1">
          <TicketIcon className="h-4 w-4 md:hidden" aria-hidden="true" />
          <span className="hidden md:inline">Tickets</span>
        </a>
        <Link href={detailsUrl} className="btn btn-secondary !py-1 !px-2 text-sm inline-flex items-center gap-1">
          <InformationCircleIcon className="h-4 w-4 md:hidden" aria-hidden="true" />
          <span className="hidden md:inline">Details</span>
        </Link>
      </div>
    </div>
  );
}

export default function Footer() {
  useEffect(() => {
    // Easter Egg functionality for social icons
    let hoverSequence: number[] = [];
    const correctSequence = [0, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 0]; // Left to right, then right to left
    let isEasterEggActive = false;

    const socialIcons = document.querySelectorAll('.footer-social a');

    const resetSequence = () => {
      hoverSequence = [];
    };

    const createSmokeParticles = (element: Element) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.className = 'smoke-particle';
        particle.style.position = 'fixed';
        particle.style.left = centerX + (Math.random() - 0.5) * 20 + 'px';
        particle.style.top = centerY + (Math.random() - 0.5) * 20 + 'px';
        particle.style.zIndex = '9999';
        document.body.appendChild(particle);

        setTimeout(() => {
          particle.remove();
        }, 2000);
      }
    };

    const triggerEasterEgg = () => {
      if (isEasterEggActive) return;
      isEasterEggActive = true;

      // Phase 1: Glow effect
      socialIcons.forEach((icon, index) => {
        setTimeout(() => {
          icon.classList.add('easter-egg-glow');
        }, index * 100);
      });

      // Phase 2: Explode and scatter
      setTimeout(() => {
        socialIcons.forEach((icon) => {
          icon.classList.remove('easter-egg-glow');
          icon.classList.add('easter-egg-explode');

          setTimeout(() => {
            createSmokeParticles(icon);
            icon.classList.remove('easter-egg-explode');
            icon.classList.add('easter-egg-scatter');

            // Random scatter directions
            const randomX = (Math.random() - 0.5) * 400;
            const randomY = (Math.random() - 0.5) * 400;
            (icon as HTMLElement).style.transform = `translate(${randomX}px, ${randomY}px) scale(0.5) rotate(${Math.random() * 360}deg)`;
          }, 400);
        });
      }, 1000);

      // Phase 3: Return to original positions
      setTimeout(() => {
        socialIcons.forEach((icon, index) => {
          setTimeout(() => {
            icon.classList.remove('easter-egg-scatter');
            icon.classList.add('easter-egg-return');
            (icon as HTMLElement).style.transform = '';

            setTimeout(() => {
              icon.classList.remove('easter-egg-return');
              isEasterEggActive = false;
            }, 1000);
          }, index * 150);
        });
      }, 3000);
    };

    socialIcons.forEach((icon, index) => {
      icon.addEventListener('mouseenter', () => {
        if (isEasterEggActive) return;

        hoverSequence.push(index);

        // Check if sequence matches the correct pattern
        const isCorrectSoFar = hoverSequence.every((val, i) => val === correctSequence[i]);

        if (!isCorrectSoFar) {
          resetSequence();
          hoverSequence.push(index);
        }

        // Check if complete sequence is achieved
        if (hoverSequence.length === correctSequence.length &&
          hoverSequence.every((val, i) => val === correctSequence[i])) {
          triggerEasterEgg();
          resetSequence();
        }

        // Reset if sequence gets too long without matching
        if (hoverSequence.length > correctSequence.length) {
          resetSequence();
        }
      });
    });

    // Reset sequence after period of inactivity
    let resetTimer: NodeJS.Timeout;
    const resetAfterDelay = () => {
      clearTimeout(resetTimer);
      resetTimer = setTimeout(resetSequence, 3000);
    };

    socialIcons.forEach(icon => {
      icon.addEventListener('mouseenter', resetAfterDelay);
    });

    // Initialize confetti functionality
    const confettiButton = document.getElementById('footer-confetti-trigger');
    const canvas = document.getElementById('confetti-canvas') as HTMLCanvasElement;

    if (confettiButton && canvas) {
      confettiButton.addEventListener('click', () => {
        // Confetti animation will be implemented later
        console.log('Confetti triggered!');
      });
    }

    return () => {
      clearTimeout(resetTimer);
    };
  }, []);

  return (
    <>
      {/* Footer */}
      <footer className="site-footer" id="site-footer" role="contentinfo">
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-brand">
            <Link className="brand-ft" href="/" aria-label="Chocolate and Art Show home">
              <Image
                src="/images/brand/choco-logo.png"
                width={32}
                height={32}
                alt="Chocolate and Art Show"
              />
              <span>Chocolate and Art Show</span>
            </Link>
            <p className="footer-tagline">Where art meets chocolate, and creativity flows.</p>

            {/* Newsletter Signup (Mailchimp embedded form) */}
            <div className="footer-newsletter" aria-labelledby="newsletter-title">
              <h3 id="newsletter-title" className="sr-only">Subscribe to our newsletter</h3>
              <form
                action={process.env.NEXT_PUBLIC_MAILCHIMP_FORM_ACTION || '#'}
                method="post"
                target="_blank"
                noValidate
                className="newsletter-form"
                aria-describedby="newsletter-help"
              >
                <label htmlFor="newsletter-email" className="newsletter-label">Get show updates in your inbox</label>
                <div className="newsletter-controls">
                  <input
                    id="newsletter-email"
                    name="EMAIL"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="newsletter-input"
                    aria-required="true"
                    aria-label="Email address"
                  />
                  <button type="submit" className="btn btn-primary">Subscribe</button>
                </div>
                {/* Honeypot to prevent bots (Mailchimp recommends a hidden field) */}
                <div style={{ position: 'absolute', left: '-5000px' }} aria-hidden="true">
                  <input type="text" name={process.env.NEXT_PUBLIC_MAILCHIMP_HONEYPOT_NAME || 'b_fake_fake'} tabIndex={-1} defaultValue="" />
                </div>
                <p id="newsletter-help" className="newsletter-help text-sm text-muted-foreground">
                  We use Mailchimp. You can unsubscribe at any time.
                </p>
                {process.env.NEXT_PUBLIC_MAILCHIMP_FORM_ACTION ? null : (
                  <p className="text-xs text-yellow-400 mt-2">
                    Mailchimp form action not configured. Set NEXT_PUBLIC_MAILCHIMP_FORM_ACTION in .env.local.
                  </p>
                )}
              </form>
            </div>

          </div>

          {/* Quick Links Section */}
          <div className="footer-section">
            <h3>Quick Links</h3>
            <nav className="footer-nav" aria-label="Footer navigation">
              <Link href="/shows">Buy Tickets</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/faq">FAQ</Link>
            </nav>
          </div>

          {/* Get Involved Section */}
          <div className="footer-section">
            <h3>Get Involved</h3>
            <nav className="footer-nav" aria-label="Get involved navigation">
              <Link href="/artist-application">Apply as Artist</Link>
              <Link href="/vendor-application">Apply as Vendor</Link>
              <Link href="/exhibitors">Meet our Exhibitors</Link>
              <Link href="/contact">Contact Us</Link>
            </nav>
          </div>

          {/* Upcoming Show Section */}
          <div className="footer-section upcoming-show-card">
            <h3>Upcoming Show:</h3>
            <UpcomingShowFooterCard />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <div className="footer-legal">
              <small>© 2025 Chocolate and Art Show. All rights reserved.</small>
              <small>An immersive experience celebrating art, music, and artisan chocolate.</small>
            </div>

            {/* Social Icons */}
            <nav className="footer-social" aria-label="Social links">
              <a href="https://www.facebook.com/ChocolateAndArtShowDallas" target="_blank" rel="noopener"
                aria-label="Facebook">
                <Image src="/images/brand/ico/facebook-white.svg" alt="Facebook" width={24} height={24} />
              </a>
              <a href="https://www.instagram.com/chocolateandartshow/" target="_blank" rel="noopener" aria-label="Instagram">
                <Image src="/images/brand/ico/instagram-white.svg" alt="Instagram" width={24} height={24} />
              </a>
              <a href="https://www.youtube.com/@ChocolateAndArtShow" target="_blank" rel="noopener" aria-label="YouTube">
                <Image src="/images/brand/ico/youtube-white.svg" alt="YouTube" width={24} height={24} />
              </a>
              <a href="https://vimeo.com/chocolateandartshow" target="_blank" rel="noopener" aria-label="Vimeo">
                <Image src="/images/brand/ico/vimeo-white.svg" alt="Vimeo" width={24} height={24} />
              </a>
              <a href="https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089" target="_blank"
                rel="noopener" aria-label="Eventbrite">
                <Image src="/images/brand/ico/eventbrite-white.svg" alt="Eventbrite" width={24} height={24} />
              </a>
              <Link href="/contact" aria-label="Email">
                <Image src="/images/brand/ico/mail-white.svg" alt="Email" width={24} height={24} />
              </Link>

            </nav>

            {/* Celebrate button */}
            <div className="footer-celebrate">
              <button className="btn-modern" id="footer-confetti-trigger" aria-label="Celebrate Dallas">
                <span className="btn-modern__inner">
                  <SparklesIcon className="celebrate-icon" />
                  Celebrate
                </span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      <canvas id="confetti-canvas" className="confetti-canvas" aria-hidden="true"></canvas>
    </>
  );
}
