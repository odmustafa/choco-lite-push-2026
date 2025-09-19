/**
 * Event constants for the Chocolate and Art Show Dallas
 * These details must remain accurate and consistent
 */

export const EVENT_DETAILS = {
  name: 'Chocolate and Art Show Dallas',
  dates: 'September 18-19, 2025',
  days: ['Thursday', 'Friday'],
  venue: {
    name: 'Lofty Spaces',
    address: '816 Montgomery St, Dallas, TX 75215',
  },
  ageRequirement: '21+',
  doors: '7:00 PM',
  capacity: 'Limited, intimate setting',
} as const;

export const SOCIAL_LINKS = {
  facebook: '#',
  instagram: '#',
  youtube: '#',
  vimeo: '#',
  eventbrite: '#',
  email: 'mailto:info@chocolateartshow.com',
} as const;
