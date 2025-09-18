// Utilities to normalize location and address data to avoid duplicates

export type NormalizedCityInput = {
  name: string;
  state: string; // Can be full name or two-letter
  country?: string | null | undefined;
};

// Map of US state names -> 2-letter postal abbreviations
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
  if (/^[A-Za-z]{2}$/.test(s)) return s.toUpperCase();
  const abbr = STATE_ABBREVIATIONS[s.toLowerCase()];
  return abbr ?? s.toUpperCase();
}

export function normalizeCityName(name: string): string {
  const trimmed = (name ?? '').trim();
  const collapsed = trimmed.replace(/\s+/g, ' ');
  return collapsed
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// Ensure single spacing and space after commas, no space before commas
export function normalizeWhitespaceAndCommas(s: string): string {
  let out = (s ?? '').trim().replace(/\s+/g, ' ');
  out = out.replace(/\s*,\s*/g, ', '); // normalize comma spacing
  out = out.replace(/\s+,/g, ','); // no space before comma
  return out;
}

// Expand common street suffix abbreviations when they appear at the end of a segment
const SUFFIX_MAP: [RegExp, string][] = [
  [/\bSt\.?\b(?=(\s*,|\s*$))/gi, 'Street'],
  [/\bAve\.?\b(?=(\s*,|\s*$))/gi, 'Avenue'],
  [/\bBlvd\.?\b(?=(\s*,|\s*$))/gi, 'Boulevard'],
  [/\bRd\.?\b(?=(\s*,|\s*$))/gi, 'Road'],
  [/\bDr\.?\b(?=(\s*,|\s*$))/gi, 'Drive'],
  [/\bPkwy\.?\b(?=(\s*,|\s*$))/gi, 'Parkway'],
  [/\bCt\.?\b(?=(\s*,|\s*$))/gi, 'Court'],
  [/\bLn\.?\b(?=(\s*,|\s*$))/gi, 'Lane'],
  [/\bTer\.?\b(?=(\s*,|\s*$))/gi, 'Terrace'],
  [/\bPl\.?\b(?=(\s*,|\s*$))/gi, 'Place'],
];

export function expandStreetAbbreviations(s: string): string {
  let out = s;
  for (const [re, full] of SUFFIX_MAP) {
    out = out.replace(re, full);
  }
  return out;
}

export function normalizeAddress(address: string): string {
  let out = normalizeWhitespaceAndCommas(address);
  out = expandStreetAbbreviations(out);
  return out;
}

export function normalizeVenueName(name: string): string {
  // Normalize whitespace and title-case
  const out = normalizeWhitespaceAndCommas(name);
  return out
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
