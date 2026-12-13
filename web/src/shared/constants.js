// Shared by the browser and the Netlify Functions.
export const STAGES = ["New", "Contacted", "Qualified", "Demo", "Proposal", "Negotiation", "Won", "Lost"];
export const OPEN_STAGES = STAGES.filter((s) => s !== "Won" && s !== "Lost");
export const SOURCES = ["Inbound", "Free tier", "Open-source", "Event", "Referral", "Outbound", "Partner", "Other"];
export const ACTIVITY_TYPES = ["Call", "Email", "Meeting", "Note"];
// Suggested follow-up interval (days) when a lead enters a stage without a date (docs/04-workflow.md).
export const DEFAULT_FOLLOW_UP_DAYS = { New: 1, Contacted: 3, Qualified: 3, Demo: 2, Proposal: 3, Negotiation: 2 };
export const isOpen = (lead) => OPEN_STAGES.includes(lead.stage);
