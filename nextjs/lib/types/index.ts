/**
 * TypeScript type definitions for the Chocolate and Art Show website
 */

export interface Artist {
  id: string;
  name: string;
  bio: string;
  portfolio: string[];
  socialLinks?: {
    instagram?: string;
    website?: string;
  };
}

export interface Event {
  id: string;
  title: string;
  date: string;
  venue: string;
  description: string;
  ticketUrl?: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface ContactForm {
  name: string;
  email: string;
  message: string;
  type: 'general' | 'artist' | 'vendor';
}

export interface NavigationItem {
  label: string;
  href: string;
  isExternal?: boolean;
}
