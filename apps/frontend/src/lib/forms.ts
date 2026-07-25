import { z } from 'zod';
import { env } from './env';
import { COUNTRY_BY_DIAL, DEFAULT_DIAL } from './countries';

/** Service options shown in the "Service Type" dropdown. */
export const SERVICE_TYPES = [
  'Cybersecurity Consulting',
  'VAPT & Security Testing',
  'Governance, Risk & Compliance',
  'Risk Assessment',
  'Incident Response',
  'Cloud Security',
  'Other / Not sure yet',
];

export const contactSchema = z
  .object({
    firstName: z.string().min(1, 'Please enter your first name'),
    lastName: z.string().min(1, 'Please enter your last name'),
    email: z.string().email('Enter a valid email'),
    countryCode: z.string().optional().or(z.literal('')),
    phone: z.string().min(1, 'Please enter your phone number'),
    serviceType: z.string().min(1, 'Please select service'),
    query: z.string().min(10, 'Tell us a bit more (min 10 characters)'),
  })
  .superRefine((data, ctx) => {
    const raw = (data.phone ?? '').trim();
    if (!raw) return; // required-ness handled by the field rule above

    // Allow digits plus common separators; reject anything else.
    if (!/^[0-9\s\-()]+$/.test(raw)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: 'Enter a valid phone number (digits only)',
      });
      return;
    }

    const digits = raw.replace(/\D/g, '');
    const country = COUNTRY_BY_DIAL[data.countryCode || DEFAULT_DIAL];
    const min = country?.min ?? 6;
    const max = country?.max ?? 15;

    if (digits.length < min || digits.length > max) {
      const range = min === max ? `${min}` : `${min}–${max}`;
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: country
          ? `Enter a valid ${country.name} number (${range} digits)`
          : `Enter a valid phone number (${range} digits)`,
      });
    }
  });

export type ContactInput = z.infer<typeof contactSchema>;

export async function submitContact(input: ContactInput, captchaToken?: string): Promise<void> {
  // Map the form fields onto the backend Lead contract (name/subject/message).
  const payload = {
    name: `${input.firstName} ${input.lastName}`.trim(),
    email: input.email,
    countryCode: input.countryCode || undefined,
    phone: input.phone || undefined,
    subject: input.serviceType || undefined,
    message: input.query,
    captchaToken,
  };
  const res = await fetch(`${env.browserApiUrl}/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { message?: string | string[] };
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(msg ?? 'Submission failed. Please try again.');
  }
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const res = await fetch(`${env.browserApiUrl}/newsletter/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, source: 'footer' }),
  });
  if (!res.ok) throw new Error('Subscription failed. Please try again.');
}
