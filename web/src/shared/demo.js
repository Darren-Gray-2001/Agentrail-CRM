// Fictional demo pipeline (from docs/sample-pipeline.csv). Dates are relative to "today" so the
// Today page always has overdue, due and upcoming follow-ups.
const day = (offset, base = new Date()) => {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const at = (offset) => `${day(offset)}T15:00:00.000Z`;

export function demoLeads() {
  return [
    { company: "Brightwell Insurance", contactName: "Pat Moreno", title: "Senior Procurement Manager", email: "pat.moreno@brightwell.example", phone: "+1-555-0101", source: "Event", stage: "Negotiation", value: 96000, owner: "Founder (CEO)", nextFollowUp: day(0), notes: "Wants 30% off and a 3-year price lock. Fiscal year ends in 6 weeks.",
      activities: [{ type: "Email", summary: "Sent proposal: Enterprise, 15 governed agents, $96K/yr", outcome: "Procurement countered at 30% off", at: at(-5) }, { type: "Call", summary: "Negotiation call with Pat", outcome: "Will accept ~20% with a multi-year term", at: at(-3) }] },
    { company: "Ledgerline", contactName: "Dana Okafor", title: "VP Engineering", email: "dana@ledgerline.example", phone: "+1-555-0102", source: "Referral", stage: "Demo", value: 60000, owner: "Account Exec", nextFollowUp: day(1), notes: "Agent sent an internal note to a customer last quarter; model spend 40% over budget.",
      activities: [{ type: "Meeting", summary: "Demo with platform team", outcome: "Want a 45-day pilot", at: at(-5) }] },
    { company: "Corvane Health", contactName: "Ken Hsu", title: "CISO", email: "ken.hsu@corvane.example", phone: "+1-555-0103", source: "Inbound", stage: "Qualified", value: 120000, owner: "Account Exec", nextFollowUp: day(-4), notes: "Needs SOC 2 Type II and a BAA before a pilot.",
      activities: [{ type: "Call", summary: "Discovery with CISO", outcome: "Security questionnaire coming", at: at(-11) }] },
    { company: "Northpeak Legal", contactName: "Maya Chen", title: "Head of AI Platform", email: "maya@northpeak.example", phone: "+1-555-0104", source: "Free tier", stage: "Contacted", value: 30000, owner: "Founder (CEO)", nextFollowUp: null, notes: "",
      activities: [{ type: "Email", summary: "Intro email after free-tier signup", outcome: "", at: at(-15) }] },
    { company: "Quillon Bank", contactName: "Raj Patel", title: "Staff ML Engineer", email: "raj.patel@quillon.example", phone: "+1-555-0105", source: "Open-source", stage: "New", value: 45000, owner: "Solutions Engineer", nextFollowUp: day(0), notes: "Starred the SDK; 3 agents in production.", activities: [] },
    { company: "Harbor Retail", contactName: "Lucia Gomez", title: "Director of Engineering", email: "lucia@harbor.example", phone: "+1-555-0106", source: "Outbound", stage: "Proposal", value: 52000, owner: "Account Exec", nextFollowUp: day(-1), notes: "",
      activities: [{ type: "Email", summary: "Sent proposal", outcome: "", at: at(-8) }] },
    { company: "Tessel SaaS", contactName: "Owen Brooks", title: "CTO", email: "owen@tessel.example", phone: "+1-555-0107", source: "Event", stage: "Won", value: 34000, owner: "Founder (CEO)", nextFollowUp: null, notes: "Signed annual.",
      activities: [{ type: "Note", summary: "Contract signed", outcome: "Kickoff next week", at: at(-23) }] },
    { company: "Mirabel Health", contactName: "Ana Silva", title: "VP Platform", email: "ana@mirabel.example", phone: "+1-555-0108", source: "Outbound", stage: "Lost", value: 40000, owner: "Account Exec", nextFollowUp: null, notes: "Chose the Datadog add-on.",
      activities: [{ type: "Note", summary: "Closed lost", outcome: "Chose incumbent bundle", at: at(-44) }] },
    { company: "Fernhill Logistics", contactName: "Sam Ito", title: "Platform Lead", email: "sam.ito@fernhill.example", phone: "", source: "Partner", stage: "Contacted", value: 28000, owner: "Solutions Engineer", nextFollowUp: day(4), notes: "", activities: [] },
  ];
}
