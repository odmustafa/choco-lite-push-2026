/**
 * Color constants for the Chocolate and Art Show website
 * These colors must never be changed - they define the brand identity
 */

export const COLORS = {
  // Primary colors - NEVER CHANGE
  PRIMARY_BACKGROUND: '#000000', // Pure black
  PRIMARY_PINK: '#ff2ebd',       // Neon pink
  SECONDARY_PINK: '#ff7ad6',     // Lighter pink

  // Text colors
  TEXT_PRIMARY: '#ffffff',       // White
  // TEXT_SECONDARY: '#eef2ff',     // Light blue-white
  TEXT_SECONDARY: '#a6a9b2',     // Light gray

  // Card colors
  CARD_BACKGROUND: '#1a1a1a',    // Dark gray
  CARD_BORDERS: '#333333',       // Medium gray
} as const;

export type ColorKey = keyof typeof COLORS;
