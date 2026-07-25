/**
 * Country dial codes + national-number length ranges used by the contact form
 * for the country-code dropdown and phone validation. `min`/`max` are the
 * number of digits in the national (subscriber) number, excluding the dial
 * code. Where a country has a fixed length, min === max.
 */
export interface Country {
  name: string;
  iso: string; // ISO 3166-1 alpha-2, used to derive the flag emoji
  dial: string; // e.g. "+91"
  min: number;
  max: number;
}

export const COUNTRIES: Country[] = [
  { name: 'India', iso: 'IN', dial: '+91', min: 10, max: 10 },
  { name: 'United States', iso: 'US', dial: '+1', min: 10, max: 10 },
  { name: 'United Kingdom', iso: 'GB', dial: '+44', min: 9, max: 10 },
  { name: 'United Arab Emirates', iso: 'AE', dial: '+971', min: 8, max: 9 },
  { name: 'Australia', iso: 'AU', dial: '+61', min: 9, max: 9 },
  { name: 'Canada', iso: 'CA', dial: '+1', min: 10, max: 10 },
  { name: 'Singapore', iso: 'SG', dial: '+65', min: 8, max: 8 },
  { name: 'Saudi Arabia', iso: 'SA', dial: '+966', min: 9, max: 9 },
  { name: 'Germany', iso: 'DE', dial: '+49', min: 6, max: 11 },
  { name: 'France', iso: 'FR', dial: '+33', min: 9, max: 9 },
  { name: 'Netherlands', iso: 'NL', dial: '+31', min: 9, max: 9 },
  { name: 'Spain', iso: 'ES', dial: '+34', min: 9, max: 9 },
  { name: 'Italy', iso: 'IT', dial: '+39', min: 9, max: 10 },
  { name: 'Ireland', iso: 'IE', dial: '+353', min: 7, max: 9 },
  { name: 'Switzerland', iso: 'CH', dial: '+41', min: 9, max: 9 },
  { name: 'Sweden', iso: 'SE', dial: '+46', min: 7, max: 9 },
  { name: 'Norway', iso: 'NO', dial: '+47', min: 8, max: 8 },
  { name: 'Denmark', iso: 'DK', dial: '+45', min: 8, max: 8 },
  { name: 'Finland', iso: 'FI', dial: '+358', min: 6, max: 10 },
  { name: 'Belgium', iso: 'BE', dial: '+32', min: 8, max: 9 },
  { name: 'Austria', iso: 'AT', dial: '+43', min: 4, max: 13 },
  { name: 'Portugal', iso: 'PT', dial: '+351', min: 9, max: 9 },
  { name: 'Poland', iso: 'PL', dial: '+48', min: 9, max: 9 },
  { name: 'Qatar', iso: 'QA', dial: '+974', min: 8, max: 8 },
  { name: 'Kuwait', iso: 'KW', dial: '+965', min: 8, max: 8 },
  { name: 'Bahrain', iso: 'BH', dial: '+973', min: 8, max: 8 },
  { name: 'Oman', iso: 'OM', dial: '+968', min: 8, max: 8 },
  { name: 'South Africa', iso: 'ZA', dial: '+27', min: 9, max: 9 },
  { name: 'New Zealand', iso: 'NZ', dial: '+64', min: 8, max: 10 },
  { name: 'Japan', iso: 'JP', dial: '+81', min: 9, max: 10 },
  { name: 'China', iso: 'CN', dial: '+86', min: 11, max: 11 },
  { name: 'Hong Kong', iso: 'HK', dial: '+852', min: 8, max: 8 },
  { name: 'Malaysia', iso: 'MY', dial: '+60', min: 7, max: 9 },
  { name: 'Indonesia', iso: 'ID', dial: '+62', min: 9, max: 12 },
  { name: 'Philippines', iso: 'PH', dial: '+63', min: 10, max: 10 },
  { name: 'Thailand', iso: 'TH', dial: '+66', min: 9, max: 9 },
  { name: 'Vietnam', iso: 'VN', dial: '+84', min: 9, max: 10 },
  { name: 'South Korea', iso: 'KR', dial: '+82', min: 9, max: 10 },
  { name: 'Bangladesh', iso: 'BD', dial: '+880', min: 10, max: 10 },
  { name: 'Pakistan', iso: 'PK', dial: '+92', min: 10, max: 10 },
  { name: 'Sri Lanka', iso: 'LK', dial: '+94', min: 9, max: 9 },
  { name: 'Nepal', iso: 'NP', dial: '+977', min: 10, max: 10 },
  { name: 'Brazil', iso: 'BR', dial: '+55', min: 10, max: 11 },
  { name: 'Mexico', iso: 'MX', dial: '+52', min: 10, max: 10 },
  { name: 'Argentina', iso: 'AR', dial: '+54', min: 10, max: 11 },
  { name: 'Chile', iso: 'CL', dial: '+56', min: 9, max: 9 },
  { name: 'Colombia', iso: 'CO', dial: '+57', min: 10, max: 10 },
  { name: 'Egypt', iso: 'EG', dial: '+20', min: 9, max: 10 },
  { name: 'Nigeria', iso: 'NG', dial: '+234', min: 7, max: 10 },
  { name: 'Kenya', iso: 'KE', dial: '+254', min: 9, max: 9 },
  { name: 'Israel', iso: 'IL', dial: '+972', min: 8, max: 9 },
  { name: 'Turkey', iso: 'TR', dial: '+90', min: 10, max: 10 },
  { name: 'Russia', iso: 'RU', dial: '+7', min: 10, max: 10 },
  { name: 'Ukraine', iso: 'UA', dial: '+380', min: 9, max: 9 },
  { name: 'Greece', iso: 'GR', dial: '+30', min: 10, max: 10 },
  { name: 'Czech Republic', iso: 'CZ', dial: '+420', min: 9, max: 9 },
  { name: 'Romania', iso: 'RO', dial: '+40', min: 9, max: 9 },
  { name: 'Hungary', iso: 'HU', dial: '+36', min: 8, max: 9 },
];

/** Fast lookup by dial code (first match wins for shared codes like +1). */
export const COUNTRY_BY_DIAL: Record<string, Country> = COUNTRIES.reduce(
  (acc, c) => {
    if (!acc[c.dial]) acc[c.dial] = c;
    return acc;
  },
  {} as Record<string, Country>,
);

export const DEFAULT_DIAL = '+91';

/** Convert an ISO 3166-1 alpha-2 code to its flag emoji. */
export function flagEmoji(iso: string): string {
  return iso
    .toUpperCase()
    .replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
}

/**
 * Shared phone validation used by the single PhoneInput component and every form.
 * Returns an error message, or null when valid (empty is treated as valid/optional).
 */
export function validatePhone(dial: string, phone: string): string | null {
  const raw = phone.trim();
  if (!raw) return null;
  if (!/^[0-9\s\-()]+$/.test(raw)) return 'Enter a valid phone number (digits only)';
  const digits = raw.replace(/\D/g, '');
  const c = COUNTRY_BY_DIAL[dial || DEFAULT_DIAL];
  const min = c?.min ?? 6;
  const max = c?.max ?? 15;
  if (digits.length < min || digits.length > max) {
    const range = min === max ? `${min}` : `${min}\u2013${max}`;
    return c ? `Enter a valid ${c.name} number (${range} digits)` : `Enter a valid phone number (${range} digits)`;
  }
  return null;
}
