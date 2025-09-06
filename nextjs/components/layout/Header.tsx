'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Handle hydration
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const toggleMobileMenu = () => {
    if (isMobileMenuOpen) {
      closeMobileMenu();
    } else {
      setIsMobileMenuOpen(true);
      setIsClosing(false);
    }
  };

  const closeMobileMenu = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsMobileMenuOpen(false);
      setIsClosing(false);
    }, 400); // Match animation duration
  };

  const handleMobileNavClick = (href: string, event: React.MouseEvent) => {
    event.preventDefault();

    // Start closing animation
    setIsClosing(true);

    // Navigate after animation completes
    setTimeout(() => {
      setIsMobileMenuOpen(false);
      setIsClosing(false);
      router.push(href);
    }, 600); // Allow time for staggered exit animation
  };

  const isActive = (href: string) => {
    // Prevent hydration mismatch by only checking pathname after hydration
    if (!isHydrated) return false;

    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  // Focus management for mobile menu
  useEffect(() => {
    if (isMobileMenuOpen && !isClosing) {
      // Focus the first link in the mobile menu when opened
      const firstLink = mobileMenuRef.current?.querySelector('a');
      firstLink?.focus();
    } else if (!isMobileMenuOpen) {
      // Return focus to menu button when closed
      menuButtonRef.current?.focus();
    }
  }, [isMobileMenuOpen, isClosing]);

  // Handle escape key to close mobile menu
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        closeMobileMenu();
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      {/* Navigation */}
      <nav className="nav" role="navigation" aria-label="Main navigation">
        <div className="nav-container">
          <Link href="/" className="nav-logo" aria-label="Chocolate & Art Show home">
            <Image
              src="/images/brand/choco-logo.png"
              alt="Chocolate & Art Show logo"
              width={48}
              height={48}
            />
            <span>Chocolate & Art Show</span>
          </Link>

          <ul className="nav-menu" role="menubar">
            <li role="none">
              <Link href="/" role="menuitem" className={isActive('/') ? 'active' : ''}>Home</Link>
            </li>
            <li role="none">
              <Link href="/artists" role="menuitem" className={isActive('/artists') ? 'active' : ''}>Artists</Link>
            </li>
            <li role="none">
              <Link href="/events/dallas-tx-2025-09-18-19" role="menuitem" className={isActive('/events/dallas-tx-2025-09-18-19') ? 'active' : ''}>Tickets</Link>
            </li>
            <li role="none">
              <Link href="/gallery" role="menuitem" className={isActive('/gallery') ? 'active' : ''}>Gallery</Link>
            </li>
            <li role="none">
              <Link href="/shows" role="menuitem" className={isActive('/shows') ? 'active' : ''}>Shows</Link>
            </li>
            <li role="none">
              <Link href="/faq" role="menuitem" className={isActive('/faq') ? 'active' : ''}>FAQ</Link>
            </li>
            <li role="none">
              <Link href="/contact" role="menuitem" className={isActive('/contact') ? 'active' : ''}>Contact</Link>
            </li>
          </ul>

          {/* Mobile Menu Button */}
          <button
            ref={menuButtonRef}
            className={`mobile-menu-btn${isMobileMenuOpen ? ' active' : ''}`}
            aria-label="Toggle mobile menu"
            aria-expanded={isMobileMenuOpen}
            onClick={toggleMobileMenu}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`mobile-menu-overlay${isMobileMenuOpen ? ' active' : ''}${isClosing ? ' closing' : ''}`}
        id="mobile-menu-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-menu-title"
        aria-hidden={!isMobileMenuOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            closeMobileMenu();
          }
        }}
      >
        <div ref={mobileMenuRef} className={`mobile-menu${isClosing ? ' closing' : ''}`}>
          <h2 id="mobile-menu-title" className="sr-only">Mobile Navigation Menu</h2>
          <nav role="navigation" aria-label="Mobile navigation">
            <a
              href="/"
              onClick={(e) => handleMobileNavClick('/', e)}
              className={`mobile-nav-item ${isActive('/') ? 'active' : ''}`}
              style={{ '--delay': '0' } as React.CSSProperties}
            >
              Home
            </a>
            <a
              href="/artists"
              onClick={(e) => handleMobileNavClick('/artists', e)}
              className={`mobile-nav-item ${isActive('/artists') ? 'active' : ''}`}
              style={{ '--delay': '1' } as React.CSSProperties}
            >
              Artists
            </a>
            <a
              href="/events/dallas-tx-2025-09-18-19"
              onClick={(e) => handleMobileNavClick('/events/dallas-tx-2025-09-18-19', e)}
              className={`mobile-nav-item ${isActive('/events/dallas-tx-2025-09-18-19') ? 'active' : ''}`}
              style={{ '--delay': '2' } as React.CSSProperties}
            >
              Tickets
            </a>
            <a
              href="/gallery"
              onClick={(e) => handleMobileNavClick('/gallery', e)}
              className={`mobile-nav-item ${isActive('/gallery') ? 'active' : ''}`}
              style={{ '--delay': '3' } as React.CSSProperties}
            >
              Gallery
            </a>
            <a
              href="/shows"
              onClick={(e) => handleMobileNavClick('/shows', e)}
              className={`mobile-nav-item ${isActive('/shows') ? 'active' : ''}`}
              style={{ '--delay': '4' } as React.CSSProperties}
            >
              Shows
            </a>
            <a
              href="/faq"
              onClick={(e) => handleMobileNavClick('/faq', e)}
              className={`mobile-nav-item ${isActive('/faq') ? 'active' : ''}`}
              style={{ '--delay': '5' } as React.CSSProperties}
            >
              FAQ
            </a>
            <a
              href="/contact"
              onClick={(e) => handleMobileNavClick('/contact', e)}
              className={`mobile-nav-item ${isActive('/contact') ? 'active' : ''}`}
              style={{ '--delay': '6' } as React.CSSProperties}
            >
              Contact
            </a>
          </nav>
        </div>
      </div>
    </>
  );
}
