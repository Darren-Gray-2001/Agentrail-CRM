// Every call to the Netlify Functions goes through here. No secrets live in the browser.
const KEY = "crm-app-password";
export const getPassword = () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } };
export const setPassword = (v) => { try { sessionStorage.setItem(KEY, v); } catch { /* ignore */ } };

export class ApiError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code; }
}

export async function api(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { "content-type": "application/json", "x-app-password": getPassword() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) {
    if (res.status === 404 && !data.error) throw new ApiError("The API isn't available here. Run `netlify dev` locally or use the deployed site.", 404);
    throw new ApiError(data.error || `Request failed (${res.status}).`, res.status, data.code);
  }
  return data;
}

export const listLeads = () => api("/leads").then((d) => d.leads);
export const getLead = (id) => api(`/leads/${id}`).then((d) => d.lead);
export const createLead = (lead) => api("/leads", { method: "POST", body: lead }).then((d) => d.lead);
export const updateLead = (id, patch) => api(`/leads/${id}`, { method: "PUT", body: patch }).then((d) => d.lead);
export const deleteLead = (id) => api(`/leads/${id}`, { method: "DELETE" });
export const logActivity = (id, activity) => api(`/leads/${id}/activities`, { method: "POST", body: activity }).then((d) => d.lead);
export const deleteActivity = (id, activityId) => api(`/leads/${id}/activities/${activityId}`, { method: "DELETE" }).then((d) => d.lead);
export const importRows = (rows) => api("/import", { method: "POST", body: { rows } });
export const loadDemo = () => api("/demo", { method: "POST" });
