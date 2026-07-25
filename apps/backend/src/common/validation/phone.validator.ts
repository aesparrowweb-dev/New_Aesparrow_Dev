import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

/**
 * National-number digit-length ranges per dial code (excluding the dial code).
 * Mirrors the frontend `countries.ts` table. Where a country has a fixed
 * length, min === max (e.g. India +91 → exactly 10). Unknown dial codes fall
 * back to a permissive 6–15 (E.164 subscriber range).
 */
const DIAL_LENGTHS: Record<string, [number, number]> = {
  '+91': [10, 10], // India
  '+1': [10, 10], // US / Canada
  '+44': [9, 10], // UK
  '+971': [8, 9], // UAE
  '+61': [9, 9], // Australia
  '+65': [8, 8], // Singapore
  '+966': [9, 9], // Saudi Arabia
  '+49': [6, 11], // Germany
  '+33': [9, 9], // France
  '+31': [9, 9], // Netherlands
  '+34': [9, 9], // Spain
  '+39': [9, 10], // Italy
  '+353': [7, 9], // Ireland
  '+41': [9, 9], // Switzerland
  '+46': [7, 9], // Sweden
  '+47': [8, 8], // Norway
  '+45': [8, 8], // Denmark
  '+358': [6, 10], // Finland
  '+32': [8, 9], // Belgium
  '+351': [9, 9], // Portugal
  '+48': [9, 9], // Poland
  '+974': [8, 8], // Qatar
  '+965': [8, 8], // Kuwait
  '+973': [8, 8], // Bahrain
  '+968': [8, 8], // Oman
  '+27': [9, 9], // South Africa
  '+64': [8, 10], // New Zealand
  '+81': [9, 10], // Japan
  '+86': [11, 11], // China
  '+852': [8, 8], // Hong Kong
  '+60': [7, 9], // Malaysia
  '+62': [9, 12], // Indonesia
  '+63': [10, 10], // Philippines
  '+66': [9, 9], // Thailand
  '+84': [9, 10], // Vietnam
  '+82': [9, 10], // South Korea
  '+880': [10, 10], // Bangladesh
  '+92': [10, 10], // Pakistan
  '+94': [9, 9], // Sri Lanka
  '+977': [10, 10], // Nepal
  '+55': [10, 11], // Brazil
  '+52': [10, 10], // Mexico
  '+54': [10, 11], // Argentina
};

const FALLBACK: [number, number] = [6, 15];

export function phoneRange(dial?: string): [number, number] {
  return (dial && DIAL_LENGTHS[dial]) || FALLBACK;
}

/**
 * Cross-field validator: the phone value must contain digits only (with
 * optional spaces / dashes / parens as separators — no letters or symbols) and
 * its digit count must match the range for the sibling `countryCode` (dial).
 * Optional — empty/undefined passes (the field is not required).
 */
export function IsPhoneForCountry(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isPhoneForCountry',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          if (value == null || value === '') return true; // optional
          if (typeof value !== 'string') return false;
          // Digits + common separators only — reject any letter/symbol.
          if (!/^[0-9\s\-()]+$/.test(value)) return false;
          const digits = value.replace(/\D/g, '');
          const dial = (args.object as { countryCode?: string }).countryCode;
          const [min, max] = phoneRange(dial);
          return digits.length >= min && digits.length <= max;
        },
        defaultMessage(args: ValidationArguments): string {
          const dial = (args.object as { countryCode?: string }).countryCode;
          const [min, max] = phoneRange(dial);
          const range = min === max ? `${min}` : `${min}–${max}`;
          return `Phone must contain only digits and be ${range} digits for ${dial ?? 'the selected country'}.`;
        },
      },
    });
  };
}
