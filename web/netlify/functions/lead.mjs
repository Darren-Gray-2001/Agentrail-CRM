// GET / PUT / DELETE /api/leads/:id
import { handler, json, readJson, HttpError } from "../lib/http.mjs";
import { getLead, saveLead, deleteLead } from "../lib/store.mjs";
import { LeadPatch, applyRules } from "../lib/schema.mjs";

async function load(id) {
  const lead = await getLead(id);
  if (!lead) throw new HttpError(404, "Lead not found. It may have been deleted.");
  return lead;
}

export default handler({
  GET: async (_req, { id }) => json(200, { lead: await load(id) }),
  PUT: async (req, { id }) => {
    const lead = await load(id);
    const patch = LeadPatch.parse(await readJson(req));
    const updated = applyRules({ ...lead, ...patch, id: lead.id, activities: lead.activities, createdAt: lead.createdAt, lastTouch: lead.lastTouch, updatedAt: new Date().toISOString() });
    return json(200, { lead: await saveLead(updated) });
  },
  DELETE: async (_req, { id }) => {
    await load(id);
    await deleteLead(id);
    return json(200, { deleted: id });
  },
});

export const config = { path: "/api/leads/:id" };
