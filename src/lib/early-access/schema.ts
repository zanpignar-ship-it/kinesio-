import { z } from 'zod';
import { ORG_COUNTRIES } from '@/lib/auth/schemas';
import { routing } from '@/i18n/routing';

/** Early-access sign-up. Error messages are translation keys (messages/*.json). */
export const earlyAccessSchema = z.object({
  email: z.string().trim().toLowerCase().max(254, 'auth.errors.email').email('auth.errors.email'),
  company: z.string().trim().max(120, 'early.errors.company').optional().default(''),
  country: z
    .union([z.enum(ORG_COUNTRIES), z.literal('')])
    .optional()
    .default(''),
  locale: z.enum(routing.locales),
  consent: z.literal(true, { message: 'early.errors.consent' }),
});

export type EarlyAccessInput = z.infer<typeof earlyAccessSchema>;
