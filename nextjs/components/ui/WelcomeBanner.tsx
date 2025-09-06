'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';

export default function WelcomeBanner() {
  const { user, isSignedIn } = useUser();
  const [showBanner, setShowBanner] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasShownBanner, setHasShownBanner] = useState(false);

  useEffect(() => {
    // Only show banner if user just signed in and we haven't shown it yet
    if (isSignedIn && user?.firstName && !hasShownBanner) {
      setHasShownBanner(true);
      setIsVisible(true);

      // Small delay to ensure smooth transition
      const showTimer = setTimeout(() => {
        setShowBanner(true);
      }, 100);

      // Start hiding after 4 seconds
      const hideTimer = setTimeout(() => {
        setShowBanner(false);
      }, 4100);

      // Remove from DOM after fade out completes
      const removeTimer = setTimeout(() => {
        setIsVisible(false);
      }, 4600);

      return () => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
        clearTimeout(removeTimer);
      };
    }
  }, [isSignedIn, user?.firstName, hasShownBanner]);

  // Reset banner state when user signs out
  useEffect(() => {
    if (!isSignedIn) {
      setHasShownBanner(false);
      setShowBanner(false);
      setIsVisible(false);
    }
  }, [isSignedIn]);

  if (!isSignedIn || !user?.firstName || !isVisible) {
    return null;
  }

  return (
    <div
      className={`welcome-banner ${showBanner ? 'show' : 'hide'}`}
      role="alert"
      aria-live="polite"
    >
      Welcome, {user.firstName}! 🎨
    </div>
  );
}
