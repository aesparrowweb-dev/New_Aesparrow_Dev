'use client';

import { COUNTRIES, COUNTRY_BY_DIAL, flagEmoji } from '@/lib/countries';

/**
 * The ONE reusable phone input for the entire app (contact, service pages, free
 * assessment, careers, chatbot, popups). Country flag + dial code selector and a
 * numeric-only number field with per-country max-length. Pair with
 * `validatePhone()` from lib/countries for submit-time validation.
 */
export function PhoneInput({
  countryCode,
  phone,
  onCountry,
  onPhone,
  roundedClass = 'rounded-full',
  compact = false,
  placeholder = 'Phone number',
}: {
  countryCode: string;
  phone: string;
  onCountry: (dial: string) => void;
  onPhone: (digits: string) => void;
  /** literal Tailwind radius class, e.g. "rounded-full" or "rounded-lg" */
  roundedClass?: string;
  compact?: boolean;
  placeholder?: string;
}) {
  const max = COUNTRY_BY_DIAL[countryCode]?.max ?? 15;
  const pad = compact ? 'py-2.5 text-sm' : 'py-3 text-[15px]';
  return (
    <div
      className={`flex items-stretch overflow-hidden border border-white/10 bg-white/5 transition hover:border-white/20 focus-within:border-brand-400 focus-within:bg-white/[0.07] focus-within:ring-2 focus-within:ring-brand-500/30 ${roundedClass}`}
    >
      <select
        aria-label="Country code"
        className={`shrink-0 cursor-pointer border-0 bg-transparent pl-4 pr-1 text-white focus:outline-none [&>option]:bg-slate-900 [&>option]:text-white ${pad}`}
        value={countryCode}
        onChange={(e) => onCountry(e.target.value)}
      >
        {COUNTRIES.map((c) => (
          <option key={`${c.iso}${c.dial}`} value={c.dial}>
            {flagEmoji(c.iso)} {c.dial}
          </option>
        ))}
      </select>
      <span className="my-2 w-px shrink-0 bg-white/15" aria-hidden />
      <input
        className={`min-w-0 flex-1 border-0 bg-transparent px-4 text-white placeholder:text-slate-500 focus:outline-none ${pad}`}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={max}
        placeholder={placeholder}
        value={phone}
        onChange={(e) => onPhone(e.target.value.replace(/[^0-9]/g, ''))}
      />
    </div>
  );
}
