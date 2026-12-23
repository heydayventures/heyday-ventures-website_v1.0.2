import { z } from "zod";
import { CONTACT_TOPICS, type ContactTopic } from "@/lib/contact-topics";

const TOPIC_IDS = CONTACT_TOPICS.map((topic) => topic.id) as [ContactTopic, ...ContactTopic[]];
const TOPIC_LABEL = Object.fromEntries(CONTACT_TOPICS.map((topic) => [topic.id, topic.label])) as Record<
  ContactTopic,
  string
>;

/** Body accepted by POST /api/contact (contact form, careers form). */
export const ContactSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(255).optional().nullable(),
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+()\d\s-]*$/, "Use digits, spaces, + ( ) or -")
    .optional()
    .nullable(),
  topic: z.enum(TOPIC_IDS).optional().nullable(),
  message: z.string().trim().min(12).max(5000),
  source: z.string().trim().max(512).optional().nullable(),
  /** Honeypot: real visitors never see or fill this field. */
  website: z.string().max(512).optional().nullable(),
  /** Signed token from /api/form-token (lib/form-guard.ts). */
  formToken: z.string().max(200).optional().nullable(),
  /** Google reCAPTCHA v3 token, when reCAPTCHA is configured. */
  recaptchaToken: z.string().max(4096).optional().nullable(),
});

export type ContactInput = z.infer<typeof ContactSchema>;

export function contactTopicLabel(topic: ContactTopic | null | undefined) {
  return topic ? TOPIC_LABEL[topic] : null;
}

/** Topic and phone have no columns of their own, so they lead the stored message. */
export function composeContactMessage(input: ContactInput) {
  const header = [
    input.topic ? `Topic: ${TOPIC_LABEL[input.topic]}` : null,
    input.phone ? `Phone: ${input.phone}` : null,
  ].filter(Boolean);
  return header.length > 0 ? `${header.join("\n")}\n\n${input.message}` : input.message;
}
