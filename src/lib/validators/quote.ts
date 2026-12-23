import { z } from "zod";

/**
 * Quote request rules, shared by the quote drawer (inline errors as you type)
 * and POST /api/quotes (the final check). One schema, so the browser and the
 * server can never disagree about what is valid.
 */

export const QUOTE_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  companyMax: 160,
  phoneDigitsMin: 7,
  phoneDigitsMax: 15,
  noteMin: 12,
  noteMax: 2000,
  linesMax: 40,
  quantityMax: 999,
} as const;

/** Same shape as most real addresses: local@domain.tld, no spaces, a dot in the domain. */
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const digitsIn = (value: string) => value.replace(/\D/g, "").length;

export const QuoteFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(QUOTE_LIMITS.nameMin, "Enter your full name.")
    .max(QUOTE_LIMITS.nameMax, `Keep the name under ${QUOTE_LIMITS.nameMax} characters.`)
    .regex(/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u, "Use letters, spaces, dots, hyphens or apostrophes."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your work email.")
    .max(254, "That email address is too long.")
    .regex(EMAIL_PATTERN, "Enter a valid email, like name@company.com."),
  company: z
    .string()
    .trim()
    .max(QUOTE_LIMITS.companyMax, `Keep the company name under ${QUOTE_LIMITS.companyMax} characters.`)
    .optional()
    .default(""),
  phone: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((value) => value === "" || /^\+?[\d\s()-]+$/.test(value), "Use digits, spaces, + ( ) or - only.")
    .refine(
      (value) =>
        value === "" ||
        (digitsIn(value) >= QUOTE_LIMITS.phoneDigitsMin && digitsIn(value) <= QUOTE_LIMITS.phoneDigitsMax),
      `A phone number has ${QUOTE_LIMITS.phoneDigitsMin}–${QUOTE_LIMITS.phoneDigitsMax} digits.`,
    ),
  message: z
    .string()
    .trim()
    .min(QUOTE_LIMITS.noteMin, `Add a little more detail (at least ${QUOTE_LIMITS.noteMin} characters).`)
    .max(QUOTE_LIMITS.noteMax, `Keep the note under ${QUOTE_LIMITS.noteMax} characters.`),
});

export const QuoteLineSchema = z.object({
  productId: z.string().trim().min(1).max(191),
  sku: z.string().trim().min(1).max(191),
  name: z.string().trim().min(1).max(255),
  quantity: z
    .number()
    .int("Quantities are whole numbers.")
    .min(1, "Each line needs at least 1 unit.")
    .max(QUOTE_LIMITS.quantityMax, `Up to ${QUOTE_LIMITS.quantityMax} units per line.`),
});

export const QuoteRequestSchema = QuoteFieldsSchema.extend({
  source: z.string().trim().max(512).optional().nullable(),
  lines: z
    .array(QuoteLineSchema)
    .min(1, "Add at least one product to the quote list.")
    .max(QUOTE_LIMITS.linesMax, `A quote can hold up to ${QUOTE_LIMITS.linesMax} lines.`),
  website: z.string().max(512).optional().nullable(),
  formToken: z.string().max(200).optional().nullable(),
  recaptchaToken: z.string().max(4096).optional().nullable(),
});

export type QuoteField = keyof z.infer<typeof QuoteFieldsSchema>;
export type QuoteFieldErrors = Partial<Record<QuoteField, string>>;

export const QUOTE_FIELDS: readonly QuoteField[] = ["name", "email", "company", "phone", "message"];

/** First error message per field, for inline display. Empty object = valid. */
export function quoteFieldErrors(values: Record<QuoteField, string>): QuoteFieldErrors {
  const result = QuoteFieldsSchema.safeParse(values);
  if (result.success) return {};
  const errors: QuoteFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as QuoteField;
    if (QUOTE_FIELDS.includes(field) && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/** One field's error, for checking as the visitor leaves the field. */
export function quoteFieldError(field: QuoteField, value: string): string | undefined {
  const result = QuoteFieldsSchema.shape[field].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}
