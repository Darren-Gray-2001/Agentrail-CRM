// POST /api/import  { rows: [ {company, contactName, ..., notes} ] }  (CSV is parsed in the browser)
import { handler, json, readJson, HttpError } from "../lib/http.mjs";
import { createLead, countLeads, MAX_LEADS } from "../lib/leads.mjs";

export default handler({
  POST: async (req) => {
    const { rows } = await readJson(req);
    if (!Array.isArray(rows) || rows.length === 0) throw new HttpError(400, "rows must be a non-empty list.");
    if (rows.length > 1000) throw new HttpError(400, "Import up to 1,000 rows at a time.");
    if ((await countLeads()) + rows.length > MAX_LEADS) throw new HttpError(409, `This version holds up to ${MAX_LEADS} leads.`);
    let created = 0;
    const skipped = [];
    for (const [i, row] of rows.entries()) {
      try {
        const note = typeof row.notes === "string" && row.notes.trim() ? [{ type: "Note", summary: row.notes.trim().slice(0, 500), outcome: "Imported from spreadsheet" }] : [];
        await createLead(row, note);
        created++;
      } catch (err) {
        skipped.push({ row: i + 1, reason: err?.issues ? err.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ") : "invalid row" });
      }
    }
    return json(200, { created, skipped });
  },
});

export const config = { path: "/api/import" };
