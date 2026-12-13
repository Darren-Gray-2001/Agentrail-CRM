// POST /api/leads/:id/activities  → log a call/email/meeting/note (optionally reschedule)
// DELETE /api/leads/:id/activities/:activityId
import crypto from "node:crypto";
import { handler, json, readJson, HttpError } from "../lib/http.mjs";
import { getLead, saveLead } from "../lib/store.mjs";
import { ActivityInput, applyRules } from "../lib/schema.mjs";
import { MAX_ACTIVITIES } from "../lib/leads.mjs";

async function load(id) {
  const lead = await getLead(id);
  if (!lead) throw new HttpError(404, "Lead not found. It may have been deleted.");
  return lead;
}

export default handler({
  POST: async (req, { id }) => {
    const lead = await load(id);
    const input = ActivityInput.parse(await readJson(req));
    const now = new Date().toISOString();
    const activity = { id: crypto.randomUUID(), type: input.type, summary: input.summary, outcome: input.outcome, at: input.at ? new Date(input.at).toISOString() : now };
    lead.activities = [activity, ...(lead.activities || [])].sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_ACTIVITIES);
    lead.lastTouch = lead.activities[0].at;
    if (input.nextFollowUp !== undefined) lead.nextFollowUp = input.nextFollowUp;
    lead.updatedAt = now;
    return json(201, { lead: await saveLead(applyRules(lead)), activity });
  },
  DELETE: async (_req, { id, activityId }) => {
    const lead = await load(id);
    const before = lead.activities.length;
    lead.activities = lead.activities.filter((a) => a.id !== activityId);
    if (lead.activities.length === before) throw new HttpError(404, "Activity not found.");
    lead.lastTouch = lead.activities[0]?.at || null;
    lead.updatedAt = new Date().toISOString();
    return json(200, { lead: await saveLead(lead) });
  },
});

export const config = { path: ["/api/leads/:id/activities", "/api/leads/:id/activities/:activityId"] };
