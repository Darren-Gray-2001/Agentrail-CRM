import { z } from "zod";
import { STAGES, SOURCES, ACTIVITY_TYPES, isOpen } from "../../src/shared/constants.js";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD");
const trimmed = (max) => z.string().trim().max(max);

export const LeadInput = z.object({
  company: trimmed(120).min(1, "company is required"),
  contactName: trimmed(120).min(1, "contact name is required"),
  title: trimmed(120).default(""),
  email: z.union([z.literal(""), z.string().trim().max(200).email("not a valid email")]).default(""),
  phone: trimmed(40).default(""),
  source: z.enum(SOURCES).default("Other"),
  stage: z.enum(STAGES).default("New"),
  value: z.coerce.number().min(0).max(100_000_000).default(0),
  owner: trimmed(80).default(""),
  nextFollowUp: date.nullable().default(null),
  notes: trimmed(5000).default(""),
});
export const LeadPatch = LeadInput.partial();

export const ActivityInput = z.object({
  type: z.enum(ACTIVITY_TYPES),
  summary: trimmed(500).min(1, "summary is required"),
  outcome: trimmed(500).default(""),
  at: z.string().datetime({ offset: true }).optional(),
  nextFollowUp: date.nullable().optional(), // optionally reschedule in the same step
});

// Rule 4 (docs/04-workflow.md): closed leads have no follow-up date.
export function applyRules(lead) {
  if (!isOpen(lead)) lead.nextFollowUp = null;
  return lead;
}
