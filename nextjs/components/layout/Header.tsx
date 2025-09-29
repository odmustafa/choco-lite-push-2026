'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { UserButton, SignInButton, SignUpButton, SignedIn, SignedOut, ClerkLoaded } from '@clerk/nextjs';
import WelcomeBanner from '@/components/ui/WelcomeBanner';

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
      {/* Welcome Banner */}
      <WelcomeBanner />

      {/* Navigation */}
      <nav className="nav" role="navigation" aria-label="Main navigation">
        <div className="nav-container">
          <Link href="/" className="nav-logo" aria-label="Chocolate and Art Show home">
            <Image
              src="/images/brand/choco-logo.png"
              alt="Chocolate and Art Show logo"
              width={48}
              height={48}
            />
            <span>Chocolate and Art Show</span>
          </Link>

          {/* Navigation center section - menu + auth closer together */}
          <div className="nav-center">
            <ul className="nav-menu" role="menubar">
              <li role="none">
                <Link href="/" role="menuitem" className={isActive('/') ? 'active' : ''}>Home</Link>
              </li>
              <li role="none">
                <Link href="/shows" role="menuitem" className={isActive('/shows') ? 'active' : ''}>Shows</Link>
              </li>
              <li role="none">
                <Link href="/apply" role="menuitem" className={isActive('/apply') ? 'active' : ''}>Apply</Link>
              </li>
              <li role="none">
                <Link href="/gallery" role="menuitem" className={isActive('/gallery') ? 'active' : ''}>Gallery</Link>
              </li>
              <li role="none">
                <Link href="/faq" role="menuitem" className={isActive('/faq') ? 'active' : ''}>FAQ</Link>
              </li>
              <li role="none">
                <Link href="/contact" role="menuitem" className={isActive('/contact') ? 'active' : ''}>Contact</Link>
              </li>
            </ul>

            {/* Authentication Section */}
            <div className="auth-section">
              <ClerkLoaded>
                <SignedIn>
                  <div className="auth-user-section">
                    <Link href="/dashboard" className="auth-dashboard-link">
                      Dashboard
                    </Link>
                    <UserButton
                      appearance={{
                        elements: {
                          avatarBox: 'w-8 h-8 border-2 border-pink-500 rounded-full hover:border-pink-400 transition-colors',
                          userButtonPopoverCard: 'bg-gray-900 border border-pink-500',
                          userButtonPopoverActionButton: 'text-white hover:bg-pink-500',
                          userButtonPopoverActionButtonText: 'text-white',
                          userButtonPopoverFooter: 'hidden'
                        }
                      }}
                    />
                  </div>
                </SignedIn>
                <SignedOut>
                  <div className="auth-buttons">
                    <SignInButton mode="modal">
                      <button className="auth-btn auth-btn-signin">
                        Sign In
                      </button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="auth-btn auth-btn-signup">
                        Sign Up
                      </button>
                    </SignUpButton>
                  </div>
                </SignedOut>
              </ClerkLoaded>
            </div>
          </div>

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

            {/* Mobile Authentication Section - Moved to Top */}
            <ClerkLoaded>
              <SignedIn>
                <div
                  className="mobile-auth-top"
                  style={{ '--delay': '0' } as React.CSSProperties}
                >
                  <UserButton
                    appearance={{
                      elements: {
                        avatarBox: 'w-8 h-8 border-2 border-pink-500 rounded-full',
                        userButtonPopoverCard: 'bg-gray-900 border border-pink-500',
                        userButtonPopoverActionButton: 'text-white hover:bg-pink-500',
                        userButtonPopoverActionButtonText: 'text-white'
                      }
                    }}
                  />
                  <Link
                    href="/dashboard"
                    onClick={(e) => handleMobileNavClick('/dashboard', e)}
                    className={`mobile-dashboard-link ${isActive('/dashboard') ? 'active' : ''}`}
                  >
                    Dashboard
                  </Link>
                </div>
              </SignedIn>
              <SignedOut>
                <div
                  className="mobile-auth-top mobile-auth-buttons"
                  style={{ '--delay': '0' } as React.CSSProperties}
                >
                  <SignInButton mode="modal">
                    <button className="mobile-auth-btn mobile-auth-signin">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="mobile-auth-btn mobile-auth-signup">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </SignedOut>
            </ClerkLoaded>

            {/* Navigation Items */}
            <Link
              href="/"
              onClick={(e) => handleMobileNavClick('/', e)}
              className={`mobile-nav-item ${isActive('/') ? 'active' : ''}`}
              style={{ '--delay': '1' } as React.CSSProperties}
            >
              Home
            </Link>
            <Link
              href="/shows"
              onClick={(e) => handleMobileNavClick('/shows', e)}
              className={`mobile-nav-item ${isActive('/shows') ? 'active' : ''}`}
              style={{ '--delay': '2' } as React.CSSProperties}
            >
              Shows
            </Link>
            <Link
              href="/apply"
              onClick={(e) => handleMobileNavClick('/apply', e)}
              className={`mobile-nav-item ${isActive('/apply') ? 'active' : ''}`}
              style={{ '--delay': '3' } as React.CSSProperties}
            >
              Apply
            </Link>
            <Link
              href="/gallery"
              onClick={(e) => handleMobileNavClick('/gallery', e)}
              className={`mobile-nav-item ${isActive('/gallery') ? 'active' : ''}`}
              style={{ '--delay': '4' } as React.CSSProperties}
            >
              Gallery
            </Link>
            <Link
              href="/faq"
              onClick={(e) => handleMobileNavClick('/faq', e)}
              className={`mobile-nav-item ${isActive('/faq') ? 'active' : ''}`}
              style={{ '--delay': '5' } as React.CSSProperties}
            >
              FAQ
            </Link>
            <Link
              href="/contact"
              onClick={(e) => handleMobileNavClick('/contact', e)}
              className={`mobile-nav-item ${isActive('/contact') ? 'active' : ''}`}
              style={{ '--delay': '6' } as React.CSSProperties}
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
