// All storage goes through here. On Netlify: Netlify Blobs (store "crm", one JSON doc per lead).
// In tests (CRM_MEMORY_STORE=1): an in-memory Map with the same interface.
import { getStore } from "@netlify/blobs";

const memory = new Map();
const memoryStore = {
  async get(key) { return memory.has(key) ? structuredClone(memory.get(key)) : null; },
  async setJSON(key, value) { memory.set(key, structuredClone(value)); },
  async delete(key) { memory.delete(key); },
  async list({ prefix = "" } = {}) { return { blobs: [...memory.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
};

const store = () => (process.env.CRM_MEMORY_STORE ? memoryStore : getStore({ name: "crm", consistency: "strong" }));
const KEY = (id) => `leads/${id}`;

export async function getLead(id) {
  if (!/^[0-9a-f-]{36}$/.test(id || "")) return null;
  return store().get(KEY(id), { type: "json" });
}
export async function saveLead(lead) {
  await store().setJSON(KEY(lead.id), lead);
  return lead;
}
export async function deleteLead(id) {
  await store().delete(KEY(id));
}
export async function listLeads() {
  const s = store();
  const { blobs } = await s.list({ prefix: "leads/" });
  const leads = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return leads.filter(Boolean);
}
export const resetMemoryStore = () => memory.clear();
