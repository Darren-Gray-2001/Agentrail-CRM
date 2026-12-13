// GET /api/leads → all leads (summary)   POST /api/leads → create a lead
import { handler, json, readJson, HttpError } from "../lib/http.mjs";
import { listLeads } from "../lib/store.mjs";
import { createLead, summarize, MAX_LEADS } from "../lib/leads.mjs";

export default handler({
  GET: async () => {
    const leads = await listLeads();
    leads.sort((a, b) => (a.company || "").localeCompare(b.company || ""));
    return json(200, { leads: leads.map(summarize) });
  },
  POST: async (req) => {
    if ((await listLeads()).length >= MAX_LEADS) throw new HttpError(409, `This version holds up to ${MAX_LEADS} leads.`);
    const lead = await createLead(await readJson(req));
    return json(201, { lead });
  },
});

export const config = { path: "/api/leads" };
