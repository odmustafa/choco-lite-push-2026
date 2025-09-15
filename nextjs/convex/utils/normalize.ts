// Utilities to normalize location data and avoid duplicates

export type NormalizedCityInput = {
  name: string;
  state: string; // Can be full name or two-letter
  country?: string | null | undefined;
};

// Map of US state names -> 2-letter postal abbreviations
// Source: USPS standard; limited to common variants we expect from Eventbrite
const STATE_ABBREVIATIONS: Record<string, string> = {
  'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR', 'california': 'CA',
  'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE', 'district of columbia': 'DC',
  'florida': 'FL', 'georgia': 'GA', 'hawaii': 'HI', 'idaho': 'ID', 'illinois': 'IL',
  'indiana': 'IN', 'iowa': 'IA', 'kansas': 'KS', 'kentucky': 'KY', 'louisiana': 'LA',
  'maine': 'ME', 'maryland': 'MD', 'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN',
  'mississippi': 'MS', 'missouri': 'MO', 'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV',
  'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY',
  'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH', 'oklahoma': 'OK', 'oregon': 'OR',
  'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD',
  'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT', 'vermont': 'VT', 'virginia': 'VA',
  'washington': 'WA', 'west virginia': 'WV', 'wisconsin': 'WI', 'wyoming': 'WY',
};

export function toStateAbbrev(input: string): string {
  if (!input) return input;
  const s = input.trim();
  // If already looks like 2-letter code
  if (/^[A-Za-z]{2}$/.test(s)) return s.toUpperCase();
  const key = s.toLowerCase();
  const abbr = STATE_ABBREVIATIONS[key];
  return abbr ?? s.toUpperCase();
}

export function normalizeCityName(name: string): string {
  const trimmed = (name ?? '').trim();
  // Collapse multiple spaces and Title Case each word
  const collapsed = trimmed.replace(/\s+/g, ' ');
  return collapsed
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function normalizeCity(input: NormalizedCityInput) {
  return {
    name: normalizeCityName(input.name),
    state: toStateAbbrev(input.state),
    country: (input.country ?? 'US').toUpperCase() === 'USA' ? 'US' : (input.country ?? 'US'),
  } as const;
}

