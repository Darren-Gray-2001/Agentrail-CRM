import crypto from "node:crypto";
import { LeadInput, applyRules } from "./schema.mjs";
import { saveLead, listLeads } from "./store.mjs";

export const MAX_ACTIVITIES = 500;
export const MAX_LEADS = 5000;

export async function createLead(input, activities = []) {
  const now = new Date().toISOString();
  const data = LeadInput.parse(input);
  const acts = activities
    .map((a) => ({ id: crypto.randomUUID(), type: a.type, summary: a.summary, outcome: a.outcome || "", at: a.at || now }))
    .sort((x, y) => y.at.localeCompare(x.at))
    .slice(0, MAX_ACTIVITIES);
  const lead = applyRules({ id: crypto.randomUUID(), ...data, lastTouch: acts[0]?.at || null, createdAt: now, updatedAt: now, activities: acts });
  return saveLead(lead);
}

// List view: everything except the activity timeline.
export const summarize = ({ activities = [], ...lead }) => ({ ...lead, activityCount: activities.length });

export async function countLeads() {
  return (await listLeads()).length;
}
