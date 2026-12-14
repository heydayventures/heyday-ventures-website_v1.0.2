/** Enquiry topics on the contact form; ids match the API's accepted values. */
export const CONTACT_TOPICS = [
  { id: "quote", label: "Quote or pricing" },
  { id: "demo", label: "Product demo" },
  { id: "datasheet", label: "Datasheet" },
  { id: "support", label: "Technical support" },
  { id: "partnership", label: "Partnership or dealership" },
  { id: "other", label: "Something else" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["id"];

export function isContactTopic(value: unknown): value is ContactTopic {
  return CONTACT_TOPICS.some((topic) => topic.id === value);
}
