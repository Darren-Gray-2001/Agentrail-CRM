// POST /api/demo → load the fictional demo pipeline, only when there are no leads yet.
import { handler, json, HttpError } from "../lib/http.mjs";
import { createLead, countLeads } from "../lib/leads.mjs";
import { demoLeads } from "../../src/shared/demo.js";

export default handler({
  POST: async () => {
    if ((await countLeads()) > 0) throw new HttpError(409, "Demo data can only be loaded into an empty CRM.");
    for (const { activities, ...lead } of demoLeads()) await createLead(lead, activities);
    return json(201, { created: demoLeads().length });
  },
});

export const config = { path: "/api/demo" };
