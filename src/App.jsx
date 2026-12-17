import React, { useState, useMemo, useEffect, useRef } from "react";
import { MoreVertical, Printer, PanelLeftClose, PanelLeftOpen, Info, AlertCircle, ChevronsUpDown, RefreshCw, Mail, Wallet, AlertOctagon, Flag, GripVertical, Zap, ChevronLeft, Ban, ArrowLeft, UserX, Check, Minus, Paperclip, MessageSquare, Copy, Link, ArchiveRestore, Archive, Tag, CircleDollarSign, ArrowRightLeft, Clock, TimerOff, Gavel, Command, CalendarDays, Activity, ClipboardList, LayoutDashboard, TrendingUp, FileSpreadsheet, CalendarCheck, Headphones, Receipt, Stethoscope, UserRound, ScrollText, Upload, Users, Inbox, Pill, Home, Landmark, FileBarChart, CalendarPlus, ShieldCheck, Bot, FileSearch, Banknote, Database, FileText, ChevronRight, ChevronDown, CheckCircle2, AlertTriangle, X, Search, Sparkles, Send, Loader2, BarChart3, Circle, PanelLeft, Bell, Mic, BookOpen, Settings, HelpCircle, Download, Plus, ThumbsUp, ThumbsDown, ZoomIn, ZoomOut, ArrowUp, ArrowRight, SkipForward, ListChecks, SlidersHorizontal, ListFilter, ChevronUp, History, UserPlus, ArrowLeftRight, CircleHelp, Calendar, ShieldPlus, Lightbulb, Wrench } from "lucide-react";

/* ============================================================
   ATI DEMO, Claims page prototype (Claims is the only active page)
   All data is fictional. Payers, patients and amounts are synthetic.
   ============================================================ */

const CONTRACT_TEXT = "PROVIDER PARTICIPATION AGREEMENT\n\nCascadia Mutual Health (\"Payer\") and Ridgeline Physical Therapy Group (\"Provider\")\n\nEffective Date: January 1, 2025\nTerm: through December 31, 2027\n\n1. PARTIES AND FACILITIES\n1.1 This Agreement covers outpatient physical therapy services rendered at Provider facilities in Hartford CT, Stamford CT, Springfield MA, and Worcester MA.\n1.2 Payer entities covered by this Agreement are Cascadia Commercial and Cascadia Medicare Advantage.\n\n4. COMPENSATION\n4.1 Choice PPO (Cascadia Commercial). Provider shall be paid 78% of the Cascadia Outpatient Therapy Fee Schedule (Exhibit B) per unit of service, at all Provider facilities in CT and MA.\n4.2 Select HMO (Cascadia Commercial). Provider shall be paid a flat rate of $64.00 per visit, regardless of units billed, up to four units per visit. This rate applies at Provider facilities in CT only.\n4.3 Annual Escalator. On January 1 of each year beginning January 1, 2026, the rates in Sections 4.1 and 4.2 shall increase by 2.5%.\n4.4 Senior Plus (Cascadia Medicare Advantage). Provider shall be paid 95% of the current Medicare Physician Fee Schedule (Exhibit C) per unit of service, at all Provider facilities in CT and MA. Section 4.3 does not apply to Senior Plus.\n\n5. LICENSE AND STATE REQUIREMENTS\n5.1 Services furnished by a physical therapist assistant (PTA) and billed with modifier CQ shall be paid at 85% of the applicable rate.\n5.2 In Massachusetts, every claim line must identify the supervising licensed physical therapist as rendering provider. Lines without this identifier are not payable.\n\n6. UTILIZATION\n6.1 Select HMO members are covered for 30 visits per plan year. Authorization is required beginning with visit 13.\n\n9. DISPUTES\n9.1 Provider may dispute any payment that differs from the rates in this Agreement.\n9.2 Payment disputes must be submitted in writing within 180 days of the remittance date.\n\nEXHIBIT B. CASCADIA OUTPATIENT THERAPY FEE SCHEDULE (2025)\nCPT 97110 Therapeutic exercise, per 15 minutes: $42.00\nCPT 97140 Manual therapy, per 15 minutes: $39.50\nCPT 97530 Therapeutic activities, per 15 minutes: $48.00\nCPT 97112 Neuromuscular re-education, per 15 minutes: $46.00\nCPT 97161 Physical therapy evaluation, low complexity: $138.00\n\nEXHIBIT C. MEDICARE PHYSICIAN FEE SCHEDULE REFERENCE (national amounts)\nCPT 97110: $29.50\nCPT 97140: $27.80\nCPT 97530: $34.10\nCPT 97112: $33.40\nCPT 97161: $98.20";
/* ---------- helpers ---------- */
const TODAY = "2026-11-18";
const r2 = (n) => Math.round(n * 100) / 100;
const fmt = (n, d = 2) => (n == null || isNaN(n) ? "n/a" : (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
const fmtDate = (s) => (s ? new Date(s + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
const addDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-");
const rng32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- reference data ---------- */
const CPT = { "97110": "Therapeutic exercise", "97140": "Manual therapy", "97530": "Therapeutic activities", "97112": "Neuromuscular re-education", "97161": "PT evaluation, low complexity" };
const CPT_LIST = Object.keys(CPT);
const CHARGE = { "97110": 85, "97140": 80, "97530": 95, "97112": 90, "97161": 210 };
const FS_CASCADIA = { "97110": 42, "97140": 39.5, "97530": 48, "97112": 46, "97161": 138 };
const FS_MEDICARE = { "97110": 29.5, "97140": 27.8, "97530": 34.1, "97112": 33.4, "97161": 98.2 };
const FS_MEDICAID = { "97110": 21.4, "97140": 20.1, "97530": 24.8, "97112": 24.1, "97161": 71 };
const METHOD = { percent_of_fee_schedule: "% of fee schedule", per_visit: "Per visit", per_unit: "Per unit", case_rate: "Case rate", per_diem: "Per diem", per_code: "Flat rate per code", percent_of_billed_charges: "% of billed charges", other: "Other", multiple: "Multiple" };

/* ---------- contract model ---------- */
const NUMBERS = { cascadia: "CTR-2025-0147", summit: "CTR-2024-0112", keystone: "CTR-2025-0063" };
function buildContract({ contract, plans, feeSchedules, terms }, extra = {}) {
  const c = { ...contract, ...extra };
  c.feeSchedules = feeSchedules || {};
  c.number = c.number || NUMBERS[c.id] || "CTR-" + String(c.effectiveStart || "2026").slice(0, 4) + "-0000";
  c.rows = plans.flatMap((p) => {
    const fs = (feeSchedules && feeSchedules[p.feeSchedule]) || {};
    const mk = (cpt) => ({
      id: `${c.id}-${slug(p.plan)}-${slug(cpt)}`, contractId: c.id, svc: cpt === "All PT codes" ? "All PT services" : (CPT[cpt] || cpt), year: null, basis: null, payer: p.payer, payerGroup: p.payerGroup, planType: p.planType, plan: p.plan, cpt,
      method: p.method, base: fs[cpt] != null ? Number(fs[cpt]) : null, discount: p.discountPct != null ? Number(p.discountPct) : null,
      flat: p.flatRate != null ? Number(p.flatRate) : null, facility: p.facilities || "All facilities", state: p.states || "",
      units: p.method === "per_visit" ? `Per visit, max ${p.maxUnits || 4} units` : "Per unit", apptType: cpt === "97161" ? "Evaluation only" : "All",
      start: c.effectiveStart, end: c.effectiveEnd, escalates: !!p.escalates, source: p.source || "",
    });
    return p.method === "per_visit" ? [mk("All PT codes")] : CPT_LIST.map(mk);
  });
  c.plans = plans;
  c.terms = (terms || []).map((t, i) => ({
    ...t, id: `${c.id}-t${i}`,
    ruleKey: /escalat|increas|\brise|\braise|annual|1\.0\d\d/i.test((t.summary || "") + " " + (t.then || "")) ? "escalator" : /\bPTA\b|\bCQ\b|assistant/i.test((t.summary || "") + " " + (t.then || "")) ? "pta" : null,
  }));
  return c;
}

const CASCADIA_RAW = {
  contract: { id: "cascadia", masterPayer: "Cascadia Mutual Health", provider: "Ridgeline Physical Therapy Group", effectiveStart: "2025-01-01", effectiveEnd: "2027-12-31", escalatorPct: 2.5, escalatorStart: "2026-01-01", ptaPct: 85, disputeDays: 180 },
  plans: [
    { payer: "Cascadia Commercial", payerGroup: "Commercial", planType: "PPO", plan: "Choice PPO", method: "percent_of_fee_schedule", discountPct: 78, feeSchedule: "B", facilities: "All facilities", states: "CT, MA", escalates: true, source: "78% of the Cascadia Outpatient Therapy Fee Schedule" },
    { payer: "Cascadia Commercial", payerGroup: "Commercial", planType: "HMO", plan: "Select HMO", method: "per_visit", flatRate: 64, maxUnits: 4, facilities: "Hartford, Stamford", states: "CT", escalates: true, source: "flat rate of $64.00 per visit" },
    { payer: "Cascadia Medicare Advantage", payerGroup: "Medicare", planType: "Medicare Advantage", plan: "Senior Plus", method: "percent_of_fee_schedule", discountPct: 95, feeSchedule: "C", facilities: "All facilities", states: "CT, MA", escalates: false, source: "95% of the current Medicare Physician Fee Schedule" },
  ],
  feeSchedules: { B: FS_CASCADIA, C: FS_MEDICARE },
};
const CASCADIA_TERMS = [
  { section: "4.3", category: "Rate", summary: "Choice PPO and Select HMO rates rise 2.5% each January 1, starting 2026.", when: "Plan is Choice PPO or Select HMO and service date is on or after 1/1/2026", then: "Multiply the contracted rate by 1.025", source: "On January 1 of each year beginning January 1, 2026" },
  { section: "5.1", category: "License", summary: "Services by a PTA billed with modifier CQ are paid at 85% of the rate.", when: "Claim line has modifier CQ", then: "Pay 85% of the contracted rate", source: "billed with modifier CQ" },
  { section: "5.2", category: "State", summary: "Massachusetts lines must name the supervising licensed PT as rendering provider.", when: "Facility state is MA", then: "Hold the claim if any line is missing the supervising PT", source: "supervising licensed physical therapist" },
  { section: "6.1", category: "Authorization", summary: "Select HMO covers 30 visits per plan year, with authorization from visit 13.", when: "Select HMO visit number is 13 or higher", then: "Require authorization before the visit is scheduled", source: "Authorization is required beginning with visit 13" },
  { section: "9.2", category: "Appeals", summary: "Payment disputes must be filed within 180 days of the remittance date.", when: "An underpayment is found on a Cascadia remittance", then: "Set the appeal deadline to remittance date plus 180 days", source: "within 180 days of the remittance date" },
];
const CASCADIA_CANON = buildContract({ ...CASCADIA_RAW, terms: CASCADIA_TERMS }, { file: "Cascadia_Participation_Agreement_2025.pdf", uploaded: "Today" });

const SUMMIT = buildContract({
  contract: { id: "summit", masterPayer: "Summit Care Alliance", provider: "Ridgeline Physical Therapy Group", effectiveStart: "2024-07-01", effectiveEnd: "2027-06-30", escalatorPct: null, escalatorStart: null, ptaPct: 100, disputeDays: 150 },
  plans: [{ payer: "Summit Commercial", payerGroup: "Commercial", planType: "PPO", plan: "Summit PPO", method: "percent_of_fee_schedule", discountPct: 82, feeSchedule: "C", facilities: "All facilities", states: "CT, MA, RI", escalates: false, source: "" }],
  feeSchedules: { C: FS_MEDICARE },
  terms: [
    { section: "3.2", category: "License", summary: "Services by a PTA are paid at 100% of the contracted rate.", when: "Claim line has modifier CQ", then: "Pay 100% of the contracted rate", source: "" },
    { section: "8.1", category: "Appeals", summary: "Payment disputes must be filed within 150 days of the remittance date.", when: "An underpayment is found on a Summit remittance", then: "Set the appeal deadline to remittance date plus 150 days", source: "" },
  ],
}, { file: "Summit_Care_Agreement_2024.pdf", uploaded: "Mar 2026" });

const KEYSTONE = buildContract({
  contract: { id: "keystone", masterPayer: "Keystone Health Partners", provider: "Ridgeline Physical Therapy Group", effectiveStart: "2025-04-01", effectiveEnd: "2027-03-31", escalatorPct: null, escalatorStart: null, ptaPct: 100, disputeDays: 120 },
  plans: [{ payer: "Keystone Medicaid", payerGroup: "Medicaid", planType: "Medicaid managed care", plan: "Keystone Medicaid", method: "per_unit", feeSchedule: "M", facilities: "Hartford, Stamford", states: "CT", escalates: false, source: "" }],
  feeSchedules: { M: FS_MEDICAID },
  terms: [{ section: "7.4", category: "Appeals", summary: "Payment disputes must be filed within 120 days of the remittance date.", when: "An underpayment is found on a Keystone remittance", then: "Set the appeal deadline to remittance date plus 120 days", source: "" }],
}, { file: "Keystone_Medicaid_Addendum_2025.pdf", uploaded: "Mar 2026" });

const CANON = { cascadia: CASCADIA_CANON, summit: SUMMIT, keystone: KEYSTONE };

/* ---------- expected allowed engine ---------- */
function calcUnit(row, contract, dos, on, cq) {
  const steps = [];
  let v;
  if (row.method === "percent_of_fee_schedule") {
    if (row.base == null) { steps.push({ k: "miss", label: `${row.discount}% of ${row.basis || "a fee schedule"}`, note: "That fee schedule is not in this contract", value: null }); return { steps, amount: null }; }
    steps.push({ k: "fs", label: `Fee schedule, CPT ${row.cpt}`, note: row.basisResolved ? "Loaded schedule: " + row.basisResolved : "Contract exhibit", value: row.base });
    v = r2((row.base * row.discount) / 100);
    steps.push({ k: "disc", label: `Contracted rate, ${row.discount}% of fee schedule`, note: `${fmt(row.base)} x ${row.discount}%`, value: v });
  } else if (row.method === "percent_of_billed_charges") {
    steps.push({ k: "billed", label: `${row.discount}% of billed charges`, note: "Depends on the billed amount of each claim", value: null }); return { steps, amount: null };
  } else if (row.method === "per_visit") {
    v = row.flat; steps.push({ k: "flat", label: "Flat visit rate", note: "Paid once per visit", value: v });
  } else if (row.base == null && row.flat != null) {
    v = row.flat; steps.push({ k: "flat", label: METHOD[row.method] || "Contracted rate", note: "As written in the contract", value: v });
  } else if (row.base == null) {
    steps.push({ k: "na", label: "No rate found for this row", note: "", value: null }); return { steps, amount: null };
  } else {
    v = row.base; steps.push({ k: "unit", label: `Contracted unit rate, CPT ${row.cpt}`, note: "Per 15 minute unit", value: v });
  }
  if (row.escalates && contract.escalatorPct && contract.escalatorStart && dos >= contract.escalatorStart) {
    const active = !!on[contract.id + ":escalator"];
    const nv = active ? r2(v * (1 + contract.escalatorPct / 100)) : v;
    steps.push({ k: "esc", rule: "escalator", label: `Annual escalator, +${contract.escalatorPct}%`, note: `Applies to service dates from ${fmtDate(contract.escalatorStart)}`, value: nv, active, draft: on[contract.id + ":escalator"] === "draft" });
    v = nv;
  }
  if (cq && contract.ptaPct != null && row.method !== "per_visit") {
    const active = !!on[contract.id + ":pta"];
    const nv = active ? r2((v * contract.ptaPct) / 100) : v;
    steps.push({ k: "pta", rule: "pta", label: `PTA services (modifier CQ), paid at ${contract.ptaPct}%`, note: "Applies when a PTA delivers the service", value: nv, active, draft: on[contract.id + ":pta"] === "draft" });
    v = nv;
  }
  return { steps, amount: v };
}
const findRow = (contract, claim, cpt) => {
  const rows = contract.rows.filter((r) => r.plan.toLowerCase().includes(claim.planKey));
  return rows.find((r) => r.cpt === cpt) || rows.find((r) => r.method === "per_visit") || null;
};
function expectedLines(claim, contract, on) {
  return claim.lines.map((l, i) => {
    const row = findRow(contract, claim, l.cpt);
    if (!row) return null;
    if (row.method === "per_visit") return i === 0 ? calcUnit(row, contract, claim.dos, on, false).amount : 0;
    return r2(calcUnit(row, contract, claim.dos, on, l.cq).amount * l.units);
  });
}

/* ---------- synthetic claims ---------- */
const PLAN_META = {
  choice: { plan: "Choice PPO", master: "Cascadia Mutual Health", contractId: "cascadia", group: "Commercial", w: 30 },
  select: { plan: "Select HMO", master: "Cascadia Mutual Health", contractId: "cascadia", group: "Commercial", w: 12 },
  senior: { plan: "Senior Plus", master: "Cascadia Mutual Health", contractId: "cascadia", group: "Medicare", w: 12 },
  summit: { plan: "Summit PPO", master: "Summit Care Alliance", contractId: "summit", group: "Commercial", w: 30 },
  keystone: { plan: "Keystone Medicaid", master: "Keystone Health Partners", contractId: "keystone", group: "Medicaid", w: 16 },
};
const ALL5 = ["choice", "select", "senior", "summit", "keystone"];
const FACILITIES = [
  { name: "Hartford", state: "CT", plans: ALL5 }, { name: "Stamford", state: "CT", plans: ALL5 },
  { name: "Springfield", state: "MA", plans: ["choice", "senior", "summit"] }, { name: "Worcester", state: "MA", plans: ["choice", "senior", "summit"] },
  { name: "Providence", state: "RI", plans: ["summit"] },
];
const ON_ALL = { "cascadia:escalator": true, "cascadia:pta": true, "summit:pta": true };
const ON_NOESC = { "cascadia:escalator": false, "cascadia:pta": true, "summit:pta": true };
const HERO_ID = "CLM-26-30418";

const FIRST = ["Maya", "Marcus", "Elena", "Tomas", "Priya", "Noah", "Lucia", "Owen", "Sofia", "Daniel", "Amara", "Ravi", "Hana", "Leo", "Nina", "Jonas"];
const LAST = ["Okafor", "Lindqvist", "Ramos", "Haddad", "Whitcomb", "Nakamura", "Abara", "Petrov", "Calloway", "Duarte", "Eriksen", "Fontaine", "Gupta", "Hollis", "Ibarra", "Jensen"];
const PROVIDERS = ["Dr. Imani Brooks", "Dr. Carlos Vega", "Dr. Helen Park", "Dr. Theo Marsh", "Dr. Aiko Tanaka"];
function makeClaim(i, forced) {
  const rnd = rng32(1000 + i * 31);
  const f = forced || {};
  const fac = f.facility ? FACILITIES.find((x) => x.name === f.facility) : FACILITIES[Math.floor(rnd() * FACILITIES.length)];
  let planKey = f.planKey;
  if (!planKey) {
    const tot = fac.plans.reduce((s, k) => s + PLAN_META[k].w, 0); let x = rnd() * tot;
    for (const k of fac.plans) { x -= PLAN_META[k].w; if (x <= 0) { planKey = k; break; } }
    planKey = planKey || fac.plans[0];
  }
  const gap = 21 + Math.floor(rng32(555 + i)() * 10);
  const post = addDays("2025-12-10", Math.floor(rnd() * 343));
  const dos = f.dos || addDays(post, -gap);
  const a = rnd();
  const apptType = f.apptType || (a < 0.1 ? "Evaluation" : a < 0.8 ? "Follow-up" : a < 0.9 ? "Re-evaluation" : "Discharge");
  let lineSpec = f.lines;
  if (!lineSpec) {
    if (apptType === "Evaluation") lineSpec = [["97161", 1]].concat(rnd() < 0.5 ? [["97140", 1]] : []);
    else {
      const all4 = ["97110", "97140", "97530", "97112"];
      for (let k = all4.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); const tmp = all4[k]; all4[k] = all4[j]; all4[j] = tmp; }   // a fixed shuffle, so every browser builds the same claims
      const pool = all4.slice(0, 2 + Math.floor(rnd() * 3));
      lineSpec = pool.map((c) => [c, c === "97110" ? 1 + Math.floor(rnd() * 3) : 1 + Math.floor(rnd() * 2)]);
    }
  }
  const cqOn = f.cq != null ? f.cq : apptType !== "Evaluation" && rnd() < 0.3;
  const meta = PLAN_META[planKey];
  const claim = {
    id: f.id || `CLM-26-${30000 + i * 7}`, patient: f.patient || String.fromCharCode(65 + Math.floor(rnd() * 26)) + "." + String.fromCharCode(65 + Math.floor(rnd() * 26)) + ".",
    pid: f.pid || "PT-" + (40000 + Math.floor(rnd() * 9999)), dos, facility: fac.name, state: fac.state, planKey, plan: meta.plan, master: meta.master, contractId: meta.contractId, group: meta.group,
    apptType, cq: cqOn, remitDate: f.remit || (f.dos ? addDays(dos, gap) : post), remitId: "835-" + (700000 + i * 13),
    lines: lineSpec.map(([cpt, units]) => ({ cpt, units, cq: cqOn && cpt !== "97161", billed: CHARGE[cpt] * units })),
  };
  const contract = CANON[claim.contractId];
  const truth = expectedLines(claim, contract, ON_ALL);
  let pattern = null;
  let paid = truth.slice();
  const roll = rnd();
  if ((planKey === "choice" || planKey === "select") && dos < "2026-10-01" && (f.pattern === "escalator" || roll < 0.10)) { pattern = "escalator"; paid = expectedLines(claim, contract, ON_NOESC); }
  else if (planKey === "summit" && claim.lines.some((l) => l.cq) && (f.pattern === "pta" || roll < 0.20)) { pattern = "pta"; paid = truth.map((t, k) => (claim.lines[k].cq ? r2(t * 0.85) : t)); }
  else if (planKey === "keystone" && claim.lines.some((l) => l.cpt === "97110") && claim.lines.some((l) => l.cpt === "97530") && (f.pattern === "bundling" || roll < 0.17)) { pattern = "bundling"; paid = truth.map((t, k) => (claim.lines[k].cpt === "97530" ? 0 : t)); }
  claim.lines.forEach((l, k) => { l.paid = paid[k]; });
  claim.pattern = pattern;
  claim.billed = claim.lines.reduce((s, l) => s + l.billed, 0);
  claim.paid = r2(claim.lines.reduce((s, l) => s + l.paid, 0));
  const rx = rng32(7000 + i * 17);
  claim.name = f.name || FIRST[Math.floor(rx() * FIRST.length)] + " " + LAST[Math.floor(rx() * LAST.length)];
  claim.provider = f.provider || PROVIDERS[(FACILITIES.findIndex((x) => x.name === claim.facility) + Math.floor(rx() * 2)) % PROVIDERS.length];
  claim.assignee = f.assignee !== undefined ? f.assignee : rx() < 0.28 ? "LR" : null;
  return claim;
}
const HERO = makeClaim(0, { id: HERO_ID, patient: "M.O.", pid: "PT-48213", dos: "2026-08-14", facility: "Hartford", planKey: "choice", apptType: "Follow-up", lines: [["97110", 3], ["97140", 1], ["97530", 2]], cq: false, remit: "2026-09-08", pattern: "escalator", name: "Marcus Okafor", provider: "Dr. Imani Brooks", assignee: "LR" });
const CLAIMS = [HERO, ...Array.from({ length: 1499 }, (_, i) => makeClaim(i + 1))];
/* Team roster for assignment. Illustrative people, not real staff. */
const ROSTER = [
  { id: "LR", name: "Lorenza Ramirez", you: true, color: "#7fb2ea" },
  { id: "VV", name: "Victor Vang", color: "#86c17f" },
  { id: "AM", name: "Aabha Morey", color: "#f6e3e3" },
  { id: "DO", name: "Dana Ortiz", color: "#f5b14c" },
  { id: "ML", name: "Marcus Lee", color: "#c5b8e3" },
  { id: "NP", name: "Nina Patel", color: "#8fd0c4" },
  { id: "PN", name: "Priya Nair", color: "#f0c4a8" },
  { id: "SG", name: "Sofia Grant", color: "#b9c1f3" },
  { id: "TR", name: "Tom Reyes", color: "#a8d5e8" },
];
/* Tags in use on claims. Illustrative, written the way billers write them. */
const TAG_LIST = ["11-12-26: released in Waystar for WC", "11-10-26: per AI, paid by UHC secondary, awaiting payment to post", "11-10-26: placeholder, wait to be submitted", "11-06-26: released in Waystar for cred hold", "11-05-26: sent to Tina, needs Medicare DME", "11-04-26: submitted twice, wait for primary remit before secondary", "Needs medical records", "Waiting on payer callback", "High priority", "Recoupment risk"];
const seedTags = (id) => { const h = String(id).split("").reduce((a, ch) => (a * 37 + ch.charCodeAt(0)) % 10009, 3); return h % 4 === 0 ? [TAG_LIST[h % TAG_LIST.length]] : h % 9 === 1 ? [TAG_LIST[(h >> 2) % TAG_LIST.length], "High priority"] : []; };
const personOf = (id) => ROSTER.find((p) => p.id === id) || null;
/* Give some unassigned claims to teammates, the same claims every time, so selections show mixed owners */
CLAIMS.forEach((c) => { if (c.assignee) return; const h = String(c.id).split("").reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) % 10007, 5) % 10; if (h === 1) c.assignee = "VV"; else if (h === 2) c.assignee = "AM"; else if (h === 3) c.assignee = "DO"; });
/* an appeal history for the payers that were already on file, so recovery numbers have something behind them */
const SEED_APPEALS = (() => {
  const out = {}; const rr = rng32(91); let n = 3000;
  CLAIMS.forEach((c) => {
    if (c.pattern !== "pta" && c.pattern !== "bundling") return;
    if (daysBetween(c.remitDate, TODAY) < 50) return;
    const exp = r2(expectedLines(c, CANON[c.contractId], ON_ALL).reduce((s, x) => s + (x || 0), 0));
    if (exp - c.paid < 0.01) return;
    if (rr() > 0.55) return;
    const on = addDays(c.remitDate, 14 + Math.floor(rr() * 26));
    if (on > TODAY) return;
    let status = "Submitted", resp = null;
    if (daysBetween(on, TODAY) > 45) { status = rr() < (c.pattern === "pta" ? 0.8 : 0.25) ? "Won" : "Denied"; resp = addDays(on, 16 + Math.floor(rr() * 14)); }
    out[c.id] = { id: "APL-" + n++, status, on, resp };
  });
  return out;
})();
/* More scenarios: denials and a pending packet on three more payers, so Appeals has many packets.
   Illustrative data, built the same way every time. Allowed amount is 62% of the charge. */
const DENIAL_SETS = [
  { n: 40, master: "Illinois Blue Shield", plan: "Illinois Blue Shield PPO", kind: "partial", pattern: "den-doc" },
  { n: 36, master: "Wellmark Blue Cross Blue Shield of Iowa", plan: "Wellmark Blue Cross Blue Shield of Iowa", kind: "full", pattern: "den-pa" },
  { n: 28, master: "Iowa Blue Shield", plan: "Iowa Blue Shield", kind: "full", pattern: "den-pa" },
  { n: 18, master: "Wellmark Blue Cross Blue Shield of Iowa", plan: "Wellmark Blue Cross Blue Shield of Iowa", kind: "full", pattern: "den-max" },
  { n: 12, master: "Iowa Blue Shield", plan: "Iowa Blue Shield", kind: "full", pattern: "den-mr" },
  /* more groups seen in Workable Claims */
  { n: 14, master: "Illinois Blue Shield", plan: "Illinois Blue Shield", kind: "full", pattern: "den-wp" },
  { n: 12, master: "Illinois Blue Shield", plan: "Illinois Blue Shield", kind: "full", pattern: "den-dx" },
  { n: 10, master: "Illinois Blue Shield", plan: "Illinois Blue Shield", kind: "full", pattern: "den-nc" },
  { n: 12, master: "Wellmark Blue Cross Blue Shield of South Dakota", plan: "Wellmark Blue Cross Blue Shield of South Dakota", kind: "full", pattern: "den-pa" },
  { n: 12, master: "Iowa Blue Shield", plan: "Iowa Blue Shield", kind: "full", pattern: "den-max2" },
  { n: 12, master: "Iowa Blue Shield", plan: "Iowa Blue Shield", kind: "full", pattern: "den-bun" },
  { n: 10, master: "Iowa Blue Shield", plan: "Iowa Blue Shield", kind: "full", pattern: "den-pa2" },
  { n: 10, master: "Wellmark Blue Cross Blue Shield of Iowa", plan: "Wellmark Blue Cross Blue Shield of Iowa", kind: "full", pattern: "den-pa3" },
];
/* Work that is not an appeal yet: no payer decision, posting, not submitted, balances, submission errors. Illustrative. */
const EOB_MAIL = "Upload EOB: Payer sends EOB by mail", NO_DEC = "No decision information available, pending manual investigation";
const OPS_SETS = [
  { n: 1, st: "pending", ins: "Black & Jones Attorneys (Invoice)", next: EOB_MAIL, method: "EMAIL" },
  { n: 12, st: "pending", ins: "WC-One Call PT", next: NO_DEC, method: "WAYSTAR" },
  { n: 14, st: "pending", ins: "Illinois Blue Shield", next: NO_DEC, method: "WAYSTAR" },
  { n: 1, st: "pending", ins: "Vanderginst Law - Moline (Invoice)", next: EOB_MAIL, method: "EMAIL" },
  { n: 10, st: "pending", ins: "WC-One Call Medical - Physical Therapy", next: NO_DEC, method: "WAYSTAR" },
  { n: 24, st: "pending", ins: "Generic Payer (Auto-Forwarded)", next: EOB_MAIL, method: "CHC" },
  { n: 20, st: "pending", ins: "Tom Fowler Law (Invoice)", next: EOB_MAIL, method: "EMAIL" },
  { n: 16, st: "pending", ins: "United Healthcare MA", next: NO_DEC, method: "WAYSTAR" },
  { n: 12, st: "pending", ins: "St Ambrose University In Clinic (EPS)", next: EOB_MAIL, method: "EMAIL" },
  { n: 3, st: "pending", ins: "Pepping Balk Kincaid & Olson Ltd (Invoice)", next: EOB_MAIL, method: "EMAIL" },
  { n: 1, st: "pending", ins: "Kurt Niermann (Invoice)", next: EOB_MAIL, method: "EMAIL" },
  { n: 8, st: "pending", ins: "NF-State Farm Auto", next: NO_DEC, method: "WAYSTAR" },
  { n: 6, st: "pending", ins: "NF-State Farm Auto", next: EOB_MAIL, method: "WAYSTAR" },
  { n: 10, st: "inconclusive", ins: "Wellmark Blue Cross Blue Shield of Iowa", next: EOB_MAIL, method: "WAYSTAR" },
  { n: 30, st: "posting", next: "Awaiting Deposit Verification" },
  { n: 14, st: "posting", next: "Awaiting Automatic Posting" },
  { n: 25, st: "unsubmitted", next: "Unsupported by Clearinghouse" },
  { n: 12, st: "unresolved", next: "" },
  { n: 10, st: "suberr", next: "Supervising provider is not in appointment case for encounter" },
  { n: 10, st: "suberr", next: "This straight Medicare claim is on hold because the date of service was within the past six weeks. Please review the claim." },
];
(() => {
  let i = 0;
  DENIAL_SETS.forEach((set) => {
    for (let k = 0; k < set.n; k++, i++) {
      const c = makeClaim(3000 + i);
      const remit = addDays(TODAY, -(4 + ((i * 13) % 70)));
      Object.assign(c, { id: `CLM-26-${50000 + i * 7}`, master: set.master, plan: set.plan, planKey: "den", contractId: null, pattern: set.pattern, denial: { kind: set.kind }, remitDate: remit, dos: addDays(remit, -(18 + (i % 9))), appeal: undefined });
      c.lines.forEach((l, n) => { l.exp = r2(l.billed * 0.62); l.paid = set.kind === "partial" && n === 0 ? l.exp : 0; });
      c.paid = r2(c.lines.reduce((s2, l) => s2 + l.paid, 0));
      CLAIMS.push(c);
    }
  });
  let j = 0;
  OPS_SETS.forEach((set) => {
    for (let k = 0; k < set.n; k++, j++) {
      const c = makeClaim(6000 + j);
      const remit = addDays(TODAY, -(2 + ((j * 11) % 60)));
      Object.assign(c, { id: `CLM-26-${60000 + j * 7}`, master: set.ins || c.master, plan: set.ins || c.plan, planKey: "ops", contractId: null, pattern: null, ops: { st: set.st, next: set.next, method: set.method || "", noIns: !set.ins }, remitDate: remit, dos: addDays(remit, -(20 + (j % 9))), appeal: undefined });
      c.lines.forEach((l) => { l.exp = 0; l.paid = 0; });
      c.paid = 0;
      CLAIMS.push(c);
    }
  });
})();

const PATTERN = {
  escalator: { prob: 0.92, short: "Escalator not applied", carc: "CO-45" },
  pta: { prob: 0.74, short: "PTA rate cut applied", carc: "CO-45" },
  bundling: { prob: 0.31, short: "Payer edit on 97530", carc: "CO-97" },
  "den-doc": { prob: 0.45, short: "Documentation", carc: "CO-252", carcs: ["CO252", "CO45", "M127"] },
  "den-pa": { prob: 0.4, short: "Prior Auth", carc: "CO-197", carcs: ["CO197", "CO45"] },
  "den-max": { prob: 0.25, short: "Benefit Maximum", carc: "CO-273", carcs: ["CO273"] },
  "den-mr": { prob: 0.5, short: "Medical Record Packet", carc: "CO-252", carcs: ["CO252"] },
  "den-wp": { prob: 0.55, short: "Wrong Payer", cat: "Patient Coverage", carc: "CO-109", carcs: ["CO109", "N418"] },
  "den-dx": { prob: 0.5, short: "Diagnosis Code", carc: "CO-16", carcs: ["CO16", "M76"] },
  "den-nc": { prob: 0.2, short: "Service Not Covered", carc: "PR-272", carcs: ["PR272"] },
  "den-max2": { prob: 0.25, short: "Benefit Maximum", carc: "PR-119", carcs: ["PR119", "N45"] },
  "den-bun": { prob: 0.35, short: "Bundled", carc: "PR-59", carcs: ["PR59"] },
  "den-pa2": { prob: 0.35, short: "Prior Auth", carc: "PR-197", carcs: ["PR197", "PR59"] },
  "den-pa3": { prob: 0.35, short: "Prior Auth", carc: "CO-198", carcs: ["CO198"] },
};
function derive(claim, contracts, ruleOn, appeals) {
  const contract = contracts.find((c) => c.id === claim.contractId) || null;
  const d = { ...claim, contract, status: "no_contract", expected: null, variance: 0, lineExp: [], deadline: null, daysLeft: null, prob: 0, recover: 0, level: "", reason: "", appeal: appeals[claim.id] || null };
  if (claim.ops) { d.status = claim.ops.st; d.ops = claim.ops; d.lineExp = claim.lines.map(() => 0); d.expected = null; d.variance = 0; d.daysLeft = null; d.level = "Low"; return d; }
  if (claim.denial) {
    d.status = "denied";
    d.lineExp = claim.lines.map((l) => l.exp || 0);
    d.expected = r2(d.lineExp.reduce((s2, x) => s2 + x, 0));
    d.variance = r2(d.expected - claim.paid);
    d.deadline = addDays(claim.remitDate, 180); d.daysLeft = daysBetween(TODAY, d.deadline);
    const p = PATTERN[claim.pattern] || { prob: 0.4 };
    d.prob = p.prob; d.recover = r2(d.variance * p.prob); d.level = p.prob >= 0.45 ? "Medium" : "Low"; d.reason = p.short;
    return d;
  }
  if (!contract) return d;
  d.lineExp = expectedLines(claim, contract, ruleOn);
  d.expected = r2(d.lineExp.reduce((s, x) => s + (x || 0), 0));
  const v = r2(d.expected - claim.paid);
  d.status = v >= 0.01 ? "underpaid" : "ok";
  d.deadline = addDays(claim.remitDate, contract.disputeDays || 180);
  d.daysLeft = daysBetween(TODAY, d.deadline);
  if (d.status === "underpaid") {
    d.variance = v;
    const p = PATTERN[claim.pattern] || { prob: 0.5 };
    d.prob = d.daysLeft < 0 ? 0 : p.prob;
    d.recover = r2(v * d.prob);
    d.level = d.daysLeft < 0 ? "Closed" : d.prob >= 0.8 ? "High" : d.prob >= 0.5 ? "Medium" : "Low";
    const esc = contract.terms.find((t) => t.ruleKey === "escalator"), pta = contract.terms.find((t) => t.ruleKey === "pta");
    if (claim.pattern === "escalator") d.reason = `Section ${esc ? esc.section : "4.3"} raises the contracted rate ${contract.escalatorPct}% from ${fmtDate(contract.escalatorStart)}. The payer paid the 2025 rate.`;
    else if (claim.pattern === "pta") d.reason = `Contract pays PTA services at 100% of the rate. The payer reduced CQ lines to 85%.`;
    else if (claim.pattern === "bundling") d.reason = "The payer denied 97530 with a bundling edit (CO-97). The contract is silent on bundling, so this is a policy dispute.";
    else d.reason = "Paid amount is below the contracted rate.";
  }
  return d;
}

/* ---------- AI calls ---------- */
async function callAI(system, content) {
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system, messages: [{ role: "user", content }] }),
    });
    if (!r.ok) throw new Error("the AI service answered " + r.status);
    const d = await r.json();
    return (d.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  } catch (e) {
    const m = String((e && e.message) || e);
    LAST_AI_ERROR = /failed to fetch|networkerror|load failed|abort/i.test(m) ? "the request was blocked or could not reach the AI service" : m;
    throw e;
  }
}
function computeMarks(text, sources) {
  const marks = [];
  sources.forEach((s, idx) => {
    if (!s) return;
    const low = text.toLowerCase();
    let i = low.indexOf(s.toLowerCase());
    let len = s.length;
    if (i < 0) { const w = s.split(/\s+/).slice(0, 4).join(" "); i = low.indexOf(w.toLowerCase()); len = w.length; }
    if (i >= 0) marks.push({ start: i, end: i + len, idx });
  });
  return marks.sort((a, b) => a.start - b.start).filter((m, k, arr) => k === 0 || m.start >= arr[k - 1].end);
}

/* ---------- small UI ---------- */
const Chip = ({ tone = "", children }) => <span className={"chip " + tone}>{children}</span>;
const levelTone = { High: "moss", Medium: "amber", Low: "grey", Closed: "rust" };

/* ============================================================
   Doc viewer
   ============================================================ */
function DocPane({ text, marks = [], activeIdx = -1, shownIdx = [], nonce = 0, title, pdfName, zoom = 100 }) {
  const cont = useRef(null);
  const act = useRef(null);
  useEffect(() => {
    const c = cont.current, m = act.current;
    if (!c || !m) return;
    const top = m.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - c.clientHeight / 3;
    if (c.scrollTo) c.scrollTo({ top: Math.max(0, top), behavior: "smooth" }); else c.scrollTop = Math.max(0, top);
  }, [activeIdx, nonce]);
  if (text == null) return (
    <div className="docscroll" ref={cont}><div className="paper pdfcard"><FileText size={28} /><div className="b">{pdfName}</div><div className="muted">PDF sent to Athelas AI for reading. Page preview is not available in this prototype, so selecting a row cannot scroll the document.</div></div></div>
  );
  const parts = []; let pos = 0;
  marks.forEach((m, k) => {
    if (m.start > pos) parts.push(<span key={"t" + k}>{text.slice(pos, m.start)}</span>);
    const shown = shownIdx.includes(m.idx) || m.idx === activeIdx;
    parts.push(<mark key={"m" + k} ref={m.idx === activeIdx ? act : null} className={m.idx === activeIdx ? "hl active" : shown ? "hl" : "hl off"}>{text.slice(m.start, m.end)}</mark>);
    pos = m.end;
  });
  parts.push(<span key="end">{text.slice(pos)}</span>);
  return (
    <div className="docscroll" ref={cont}>
      <div className="paper">{title ? <div className="paper-title">{title}</div> : null}<div className="paper-body" style={{ fontSize: 13 * zoom / 100 }}>{parts}</div></div>
    </div>
  );
}


/* ============================================================
   PDF viewing and reading (pdf.js from cdnjs, loaded on demand)
   ============================================================ */
const PDFJS_VER = "3.11.174";
const PDFJS_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VER}/pdf.min.js`;
const PDFJS_WORKER = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VER}/pdf.worker.min.js`;
let pdfjsPromise = null;
function loadPdfJs() {
  if (typeof window === "undefined" || window.__NO_PDFJS__) return Promise.resolve(null);
  if (window.pdfjsLib) {
    if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    return Promise.resolve(window.pdfjsLib);
  }
  if (!pdfjsPromise) {
    pdfjsPromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = PDFJS_URL; s.async = true;
      const to = setTimeout(() => resolve(null), 9000);
      s.onload = () => { clearTimeout(to); const lib = window.pdfjsLib; if (lib) { if (!lib.GlobalWorkerOptions.workerSrc) lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; resolve(lib); } else resolve(null); };
      s.onerror = () => { clearTimeout(to); resolve(null); };
      document.head.appendChild(s);
    }).then((v) => { if (!v) pdfjsPromise = null; return v; });
  }
  return pdfjsPromise;
}
const normStr = (s) => String(s || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ").trim();
const firstWords = (s, n) => String(s || "").split(/\s+/).slice(0, n).join(" ");

function lineify(items) {
  const rows = [];
  [...items].filter((i) => i.str.trim()).sort((a, b) => a.y - b.y || a.x - b.x).forEach((it) => {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - it.y) < 3) last.items.push(it); else rows.push({ y: it.y, items: [it] });
  });
  return rows.map((r) => r.items.sort((a, b) => a.x - b.x).map((i) => i.str.trim()).join("  ")).join("\n");
}
async function indexPdf(pdf, onProgress) {
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const items = [];
    for (const it of tc.items) {
      if (typeof it.str !== "string" || !it.str) continue;
      const t = it.transform; const fh = Math.hypot(t[2], t[3]) || it.height || 10;
      items.push({ str: it.str, x: t[4], y: vp.height - t[5], top: vp.height - t[5] - fh, w: it.width, h: fh });
    }
    let norm = ""; const mi = [], mc = [];
    items.forEach((it, k) => {
      const s = it.str;
      for (let c = 0; c < s.length; c++) {
        let ch = s[c].toLowerCase();
        if (ch === "\u2019" || ch === "\u2018") ch = "'"; else if (ch === "\u201c" || ch === "\u201d") ch = '"'; else if (/\s/.test(ch)) ch = " ";
        if (ch === " " && (norm === "" || norm.endsWith(" "))) continue;
        norm += ch; mi.push(k); mc.push(c);
      }
      if (norm && !norm.endsWith(" ")) { norm += " "; mi.push(k); mc.push(s.length); }
    });
    pages.push({ n, w: vp.width, h: vp.height, items, norm, mi, mc, text: lineify(items) });
    if (onProgress && n % 10 === 0) onProgress(n, pdf.numPages);
  }
  return { pages, hasText: pages.some((p) => p.norm.length > 40) };
}
function spanRects(p, a, b, toEol) {
  const i0 = p.mi[a], i1 = p.mi[Math.max(a, b - 1)];
  const rects = [];
  for (let k = i0; k <= i1; k++) {
    const it = p.items[k]; const len = it.str.length || 1;
    const sc = k === i0 ? p.mc[a] : 0, ec = k === i1 ? Math.min(len, p.mc[Math.max(a, b - 1)] + 1) : len;
    rects.push({ left: it.x + (it.w * sc) / len, top: it.top, width: Math.max(2, (it.w * (ec - sc)) / len), height: it.h });
  }
  if (toEol) {
    const base = p.items[i1];
    for (let k = i1 + 1; k < p.items.length && Math.abs(p.items[k].y - base.y) < 3; k++) { const it = p.items[k]; rects.push({ left: it.x, top: it.top, width: it.w, height: it.h }); }
  }
  return rects;
}
function findInIndex(idx, needle, nth = 0, prefer = null, toEol = false) {
  const nd = normStr(needle);
  if (!idx || !nd) return null;
  const all = idx.pages.map((_, i) => i);
  let order = all;
  if (prefer != null && idx.pages[prefer - 1]) order = [prefer - 1, ...all.filter((i) => i !== prefer - 1)];
  let count = 0;
  for (const pi of order) {
    const p = idx.pages[pi]; let from = 0;
    while (true) {
      const at = p.norm.indexOf(nd, from);
      if (at < 0) break;
      if (count === nth) return { page: p.n, rects: spanRects(p, at, at + nd.length, toEol) };
      count++; from = at + nd.length;
    }
  }
  return null;
}
/* The two generic sample contracts keep a saved extraction, so the demo never dead-ends when the AI is unreachable.
   Real uploads never use this: if the AI is down for them, the app says so. */
function usePdfView(bytes) {
  const [v, setV] = useState({ status: bytes ? "loading" : "none" });
  useEffect(() => {
    let dead = false, doc = null;
    if (!bytes) { setV({ status: "none" }); return; }
    (async () => {
      const lib = await loadPdfJs();
      if (!lib) { if (!dead) setV({ status: "none" }); return; }
      try { doc = await lib.getDocument({ data: bytes.slice(0) }).promise; const index = await indexPdf(doc); if (!dead) setV({ status: "ready", pdf: doc, index }); } catch (e) { if (!dead) setV({ status: "none" }); }
    })();
    return () => { dead = true; if (doc && doc.destroy) { try { doc.destroy(); } catch (e) { /* ignore */ } } };
  }, [bytes]);
  return v;
}
function useWidth(ref) {
  const [w, setW] = useState(560);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 560));
    ro.observe(el); setW(el.clientWidth || 560);
    return () => ro.disconnect();
  }, []);
  return w;
}
const PageBox = React.memo(function PageBox({ n, pdf, w, h, scale, rootRef, rects }) {
  const wrap = useRef(null), canvas = useRef(null), task = useRef(null), on = useRef(false);
  useEffect(() => {
    const root = rootRef.current, el = wrap.current;
    if (!root || !el || typeof IntersectionObserver === "undefined") return;
    let dead = false;
    async function draw() {
      if (on.current) return; on.current = true;
      try {
        const page = await pdf.getPage(n); if (dead || !on.current) return;
        const dpr = window.devicePixelRatio || 1; const vp = page.getViewport({ scale: scale * dpr }); const c = canvas.current; if (!c) return;
        c.width = vp.width; c.height = vp.height; c.style.width = w * scale + "px"; c.style.height = h * scale + "px";
        task.current = page.render({ canvasContext: c.getContext("2d"), viewport: vp }); await task.current.promise;
      } catch (e) { /* cancelled */ }
    }
    function undraw() { on.current = false; if (task.current) { try { task.current.cancel(); } catch (e) { /* ignore */ } } const c = canvas.current; if (c) { c.width = 1; c.height = 1; } }
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? draw() : undraw())), { root, rootMargin: "1400px 0px" });
    io.observe(el);
    return () => { dead = true; io.disconnect(); undraw(); };
  }, [scale, pdf, n]);
  return (
    <div ref={wrap} className="pdfpage" data-page={n} style={{ width: w * scale, height: h * scale }}>
      <canvas ref={canvas} />
      {rects.map((r, i) => <div key={i} className={"pdfhl" + (r.strong ? " strong" : "")} style={{ left: r.left * scale, top: r.top * scale, width: r.width * scale, height: r.height * scale }} />)}
    </div>
  );
});
function PdfPane({ pdf, index, rectsByPage, focusPage, nonce = 0, zoom = 100, contRef, onPage, jump }) {
  const own = useRef(null);
  const cont = contRef || own;
  const width = useWidth(cont);
  const maxW = Math.max(...index.pages.map((p) => p.w), 100);
  const scale = Math.max(0.4, Math.min(3, ((width - 32) / maxW) * (zoom / 100)));
  const offsets = useMemo(() => { let y = 12; return index.pages.map((p) => { const top = y; y += p.h * scale + 12; return top; }); }, [index, scale]);
  const last = useRef(1);
  const scrollTo = (top) => { const c = cont.current; if (!c) return; const far = Math.abs(top - c.scrollTop) > 2500; if (c.scrollTo) c.scrollTo({ top: Math.max(0, top), behavior: far ? "auto" : "smooth" }); else c.scrollTop = Math.max(0, top); };
  const onScroll = () => {
    const c = cont.current; if (!onPage || !c) return;
    const y = c.scrollTop + c.clientHeight / 3; let lo = 0, hi = offsets.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (offsets[m] <= y) lo = m; else hi = m - 1; }
    if (lo + 1 !== last.current) { last.current = lo + 1; onPage(lo + 1); }
  };
  useEffect(() => {
    if (!focusPage || !cont.current) return;
    const strong = (rectsByPage[focusPage] || []).filter((r) => r.strong);
    const y = strong.length ? Math.min(...strong.map((r) => r.top)) * scale : 0;
    scrollTo(offsets[focusPage - 1] + y - cont.current.clientHeight / 3);
  }, [focusPage, nonce]);
  useEffect(() => { if (jump && offsets[jump.page - 1] != null) scrollTo(offsets[jump.page - 1] - 12); }, [jump]);
  return (
    <div className="pdfscroll" ref={cont} onScroll={onScroll}>
      <div className="pdfpages">
        {index.pages.map((p) => <PageBox key={p.n} n={p.n} pdf={pdf} w={p.w} h={p.h} scale={scale} rootRef={cont} rects={rectsByPage[p.n] || []} />)}
      </div>
    </div>
  );
}
function rectsFromHits(softHits, strongHit) {
  const out = {};
  (softHits || []).forEach((h) => { (out[h.page] = out[h.page] || []).push(...h.rects.map((r) => ({ ...r, strong: false }))); });
  if (strongHit) (out[strongHit.page] = out[strongHit.page] || []).push(...strongHit.rects.map((r) => ({ ...r, strong: true })));
  return out;
}

/* ============================================================
   Rates table
   ============================================================ */
/* ============================================================
   Upload and extraction flow
   ============================================================ */
/* ============================================================
   Contracts page
   ============================================================ */
/* Hover card on the Expected allowed amount: shows how the number was built (Allison's comment on the PM doc) */
function usePop(open, close) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) close(); };
    const k = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  return ref;
}

/* ============================================================
   Fee schedules: loading a schedule by itself, with its own QA
   ============================================================ */
/* QA for a fee schedule load. Every finding is either a check or a suggested action with an optional fix. */
/* a loaded schedule fills in rates that pointed at it: one row per CPT code when the contract gave no code */
/* Table Header (Design System 3.0): heading, one view tab, then filter, configuration, action and an inline Filled search */
function downloadCsv(name, header, lines) {
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const blob = new Blob([[header, ...lines].map((l) => l.map(esc).join(",")).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ---------- Contract Management: Fee schedules ---------- */
/* ---------- Contract Management: Payer Hierarchy ---------- */
/* ---------- Contract Management: Documents ---------- */
function DocModal({ doc, contracts, onClose }) {
  const c = contracts.find((x) => x.id === doc.id);
  const view = usePdfView(c && c.bytes);
  const hit = useMemo(() => (view.status === "ready" && doc.hl ? findInIndex(view.index, doc.hl, 0, doc.page) || findInIndex(view.index, firstWords(doc.hl, 4), 0, doc.page) : null), [view, doc]);
  const rects = useMemo(() => rectsFromHits([], hit), [hit]);
  const marks = doc.hl ? computeMarks(CONTRACT_TEXT, [doc.hl]) : [];
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal-card doc">
        <div className="modal-head"><div><div className="h2">{c ? c.file : "Contract"}</div><div className="muted">{c ? c.masterPayer : ""}</div></div><button className="icon" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="docbody">
          {view.status === "ready" ? <PdfPane pdf={view.pdf} index={view.index} rectsByPage={rects} focusPage={hit ? hit.page : null} nonce={1} zoom={100} />
            : view.status === "loading" ? <div className="docscroll"><div className="paper pdfcard"><Loader2 size={22} className="spin" /><div className="muted">Opening the document</div></div></div>
            : doc.id === "cascadia" ? <DocPane text={CONTRACT_TEXT} marks={marks} activeIdx={0} title={c ? c.file : ""} />
            : <div className="docscroll"><div className="paper pdfcard"><FileText size={28} /><div className="b">{c ? c.file : ""}</div><div className="muted">The stored PDF opens here in the product. This prototype keeps documents you upload during the session.</div></div></div>}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Claims
   ============================================================ */
const statusChip = (d) => {
  if (d.appeal) return d.appeal.status === "Submitted" ? <Chip tone="navy">Decision Pending</Chip> : d.appeal.status === "Won" ? <Chip tone="grey">Paid</Chip> : <Chip tone="rust">Full Denials</Chip>;
  if (d.status === "no_contract") return <Chip tone="grey">No contract on file</Chip>;
  if (d.status === "underpaid") return <Chip tone="grey">Paid</Chip>;
  return <Chip tone="grey">Paid as expected</Chip>;
};

/* ============================================================
   Claims: same structure as the current Claims page, with Underpayments as a custom view
   ============================================================ */
const CL_COLS = [["id", "Claim ID", 112], ["status", "Status", 168], ["tis", "Time in Status", 118], ["stage", "Stage", 118], ["patient", "Patient", 150], ["provider", "Provider", 150], ["dos", "Date of Service", 138], ["ins", "Insurances", 218],
  ["expected", "Expected allowed", 120], ["paid", "Actual payment", 116], ["variance", "Underpaid amount", 136], ["recover", "Recoverability", 168], ["by", "Appeal by", 92], ["asg", "Assignee", 84]];
const CL_DEFAULT = ["id", "status", "tis", "stage", "patient", "provider", "dos", "ins", "asg"];
const CL_UNDER = ["id", "status", "patient", "provider", "dos", "ins", "expected", "paid", "variance", "recover", "by", "asg"];
const CL_SORT = { dos: "Date of Service", recover: "Recoverability", variance: "Underpaid amount", tis: "Time in Status", id: "Claim ID" };
const CL_METHOD = { "Cascadia Mutual Health": "WAYSTAR", "Summit Care Alliance": "FAX", "Keystone Health Partners": "PORTAL", "Illinois Blue Shield": "WAYSTAR", "Wellmark Blue Cross Blue Shield of Iowa": "PORTAL", "Iowa Blue Shield": "FAX", "Wellmark Blue Cross Blue Shield of South Dakota": "PORTAL" };
function claimStatus(d) {
  /* an open appeal shows Decision Pending; won appeals read Paid; denied appeals go back to Full Denials (ready for a second level) */
  if (d.appeal && d.appeal.status === "Submitted") return { key: "pending", label: "Decision Pending", Icon: ArrowLeftRight, workable: true };
  if (d.appeal && d.appeal.status === "Won") return { key: "paid", label: "Paid", Icon: CheckCircle2, workable: false };
  if (d.appeal && d.appeal.status === "Denied") return { key: "denied", label: "Full Denials", Icon: Ban, workable: true };
  if (d.ops) return { pending: { key: "pending", label: "Decision Pending", Icon: ArrowLeftRight, workable: true }, inconclusive: { key: "inconclusive", label: "Decision Inconclusive", Icon: RefreshCw, workable: true }, posting: { key: "posting", label: "Payment Posting", Icon: FileText, workable: true }, unsubmitted: { key: "unsubmitted", label: "Unsubmitted", Icon: Mail, workable: true }, unresolved: { key: "unresolved", label: "Unresolved Balances", Icon: Wallet, workable: true }, suberr: { key: "suberr", label: "Submission Errors", Icon: AlertOctagon, workable: true } }[d.ops.st];
  if (d.status === "underpaid") return { key: "underpaid", label: "Paid", Icon: CheckCircle2, workable: true }; /* claim status never compares payment to the rate, so it reads Paid */
  if (d.status === "denied") return d.denial.kind === "partial" ? { key: "partial", label: "Partial Denials", Icon: Ban, workable: true } : { key: "denied", label: "Full Denials", Icon: Ban, workable: true };
  return { key: "paid", label: "Paid", Icon: CheckCircle2, workable: false };
}
function nextStep(d, st) {
  if (d.ops) return d.ops.next;
  if (d.denial) return PATTERN[d.pattern] ? PATTERN[d.pattern].short : "Review the denial";
  if (st.key === "underpaid") return d.daysLeft < 0 ? "Appeal window closed" : d.pattern === "escalator" ? "Appeal: contract escalator not applied" : d.pattern === "pta" ? "Appeal: PTA rate reduced" : "Review payer edit (CO-97)";
  if (st.key === "paid" && d.status === "no_contract") return "Check this payment against a contract";
  if (d.appeal) return d.appeal.status === "Denied" ? "Appeal denied" : ""; /* nothing extra while the payer decides */
  return "No action needed";
}
const StatusPill = ({ st }) => { const I = st.Icon; return <span className={"pill st-" + st.key}><I size={16} />{st.label}</span>; };
const Ring = ({ n }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="#d6d6d6" strokeWidth="2" /><circle cx="8" cy="8" r="6" fill="none" stroke="#2b5fd9" strokeWidth="2" strokeDasharray={`${(n / 4) * 37.7} 37.7`} transform="rotate(-90 8 8)" strokeLinecap="round" /></svg>
);
const CL_BUILTIN = ["all", "workable", "mine"];
const DEFAULT_VIEWS = [
  { id: "cv-under", name: "Underpayments", filters: [{ k: "under", op: "in", vals: ["More than $0"] }], grouping: "status", cols: CL_UNDER, sort: { k: "recover", dir: -1 } },
  { id: "cv-appeals", name: "Appeals", filters: [{ k: "status", op: "in", vals: ["Decision Pending"] }, { k: "subtype", op: "in", vals: ["Appeal"] }], grouping: "status", cols: ["id", "status", "tis", "stage", "patient", "provider", "dos", "ins", "variance", "asg"], sort: { k: "dos", dir: -1 } },
];
const colsToMap = (arr) => Object.fromEntries(CL_COLS.map(([k]) => [k, arr.includes(k)]));
/* Icon from Design System 3.0, Bulk Actions Bar (Material Symbols "download") */
const DsDownload = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path fill="currentColor" d="M9 12L5.25 8.25L6.3 7.1625L8.25 9.1125V3H9.75V9.1125L11.7 7.1625L12.75 8.25L9 12ZM4.5 15C4.0875 15 3.73438 14.8531 3.44063 14.5594C3.14688 14.2656 3 13.9125 3 13.5V11.25H4.5V13.5H13.5V11.25H15V13.5C15 13.9125 14.8531 14.2656 14.5594 14.5594C14.2656 14.8531 13.9125 15 13.5 15H4.5Z" /></svg>
);
/* ============================================================
   More Actions: command palette for selected claims.
   Built from Design System 3.0: Global Search (1304:11408), Context Menu Item (4142:43725),
   Key Symbol (1194:64330), Shotcut (1194:64420) and Overlay (24:6379).
   ============================================================ */
const DsSearchIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d="M3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10C17 11.6628 16.4202 13.1902 15.4518 14.3911L20.0304 18.9697L18.9697 20.0303L14.3911 15.4517C13.1903 16.4202 11.6628 17 10 17C6.13401 17 3 13.866 3 10ZM10 15.5C6.96243 15.5 4.5 13.0376 4.5 10C4.5 6.96243 6.96243 4.5 10 4.5C13.0376 4.5 15.5 6.96243 15.5 10C15.5 13.0376 13.0376 15.5 10 15.5Z" /></svg>
);
const DsCloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path fill="currentColor" d="M4.66874 14.3812L3.61874 13.3312L7.94999 8.99999L3.61874 4.66874L4.66874 3.61874L8.99999 7.94999L13.3312 3.61874L14.3812 4.66874L10.05 8.99999L14.3812 13.3312L13.3312 14.3812L8.99999 10.05L4.66874 14.3812Z" /></svg>
);
const Kbd = ({ children }) => <span className="kbd-k">{children}</span>;

/* Every bulk action, in the order and groups of the current product, plus four new ones.
   Each says what it does, how it runs, and which selected claims it applies to.
   elig(o) and cta(k, o) can depend on the options chosen in the detail pane. */
const hashId = (s) => String(s).split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
/* Illustrative: about 1 in 4 claims carries one to three submission errors, the same claims every time */
const SUBMIT_ERRORS = ["Missing referring provider NPI", "Modifier 59 not allowed with 97530", "Subscriber ID format does not match payer", "Diagnosis pointer missing on a line", "Rendering provider not enrolled with payer"];
const SUBMIT_ERROR_HELP = {
  "Missing referring provider NPI": "The payer requires a referring provider NPI for therapy services. Add it on each claim, or override if this plan does not need it.",
  "Modifier 59 not allowed with 97530": "The payer bundles 97530 with other timed codes when modifier 59 is used. Change the modifier, or override to send the claims as they are.",
  "Subscriber ID format does not match payer": "The member ID does not match this payer's format. Check the insurance card, or override if the ID was confirmed with the payer.",
  "Diagnosis pointer missing on a line": "At least one procedure line does not point to a diagnosis. Point the lines to a diagnosis before you submit.",
  "Rendering provider not enrolled with payer": "The rendering provider is not enrolled with this payer yet. Finish the enrollment, then submit again.",
};
/* how each error can be fixed in bulk; enrollment can only be overridden */
const SUBMIT_FIX = {
  "Missing referring provider NPI": { kind: "input", label: "Referring provider NPI", value: "1588664321", verb: "Add NPI" },
  "Modifier 59 not allowed with 97530": { kind: "select", label: "Replace modifier 59 with", options: ["XU, unusual non-overlapping service", "XS, separate structure", "Remove the modifier"], verb: "Change modifier" },
  "Subscriber ID format does not match payer": { kind: "button", verb: "Use ID from latest eligibility check" },
  "Diagnosis pointer missing on a line": { kind: "button", verb: "Point every line to diagnosis 1" },
};
const submitErrors = (d) => { const h = hashId(d.id); if (h % 4 !== 0) return []; const n = 1 + ((h >> 2) % 3); return [...new Set(Array.from({ length: n }, (_, i) => SUBMIT_ERRORS[(h + i * 2) % SUBMIT_ERRORS.length]))]; };
/* a claim can be submitted once every one of its errors is fixed or overridden */
/* Hard blocks cannot be overridden: the claim has to be fixed before it is submitted again */
const SUBMIT_HARD = new Set(["Diagnosis pointer missing on a line", "Rendering provider not enrolled with payer"]);
function errModel(chosen, fixed, over) {
  const err = chosen.filter((x) => submitErrors(x.d).length);
  const left = (x) => submitErrors(x.d).filter((t) => !fixed[t] && !(over[t] && !SUBMIT_HARD.has(t)));
  const ok = chosen.filter((x) => left(x).length === 0);
  const forced = err.filter((x) => left(x).length === 0 && submitErrors(x.d).some((t) => over[t] && !fixed[t] && !SUBMIT_HARD.has(t)));
  const byType = SUBMIT_ERRORS.map((t) => ({ t, rows: err.filter((x) => submitErrors(x.d).includes(t)) })).filter((g) => g.rows.length);
  return { err, ok, forced, byType, left, errCount: err.reduce((a, x) => a + submitErrors(x.d).length, 0), leftCount: err.reduce((a, x) => a + left(x).length, 0), held: err.filter((x) => left(x).length) };
}
/* Adjust: one screen instead of six steps. Everything starts selected, and each reason gets a suggested type. */
const ADJ_TYPES = [["CONTRACTUAL", "Contractual adjustment"], ["AUTHORIZATION", "Authorization"], ["BUNDLED", "Bundled services"], ["MISCELLANEOUS", "Miscellaneous or other"], ["BILLING ERROR", "Billing error"], ["CODING", "Coding"]];
const CARC_INFO = { "CO-45": { label: "Charge exceeds the contracted amount", type: "CONTRACTUAL" }, "CO-97": { label: "Paid as part of another service", type: "BUNDLED" }, "CO-252": { label: "Documentation or attachment required", type: "MISCELLANEOUS" }, "CO-197": { label: "Prior authorization missing", type: "AUTHORIZATION" }, "CO-273": { label: "Benefit maximum reached", type: "MISCELLANEOUS" }, "CO-109": { label: "Not covered by this payer, bill the correct payer", type: "MISCELLANEOUS" }, "CO-16": { label: "Claim is missing information", type: "BILLING ERROR" }, "PR-272": { label: "Service not covered by the plan", type: "MISCELLANEOUS" }, "PR-119": { label: "Benefit maximum reached", type: "MISCELLANEOUS" }, "PR-59": { label: "Reduced under multiple procedure rules", type: "BUNDLED" }, "PR-197": { label: "Prior authorization missing", type: "AUTHORIZATION" }, "CO-198": { label: "Authorization exceeded", type: "AUTHORIZATION" } };
const carcOf = (d) => (PATTERN[d.pattern] ? PATTERN[d.pattern].carc : "CO-45");
const lineBal = (d, i) => Math.max(0, r2((d.lineExp[i] || 0) - d.lines[i].paid));
/* Illustrative self-pay fee schedule, as the share of the insurance charge the patient pays.
   97530 has no self-pay rate, so claims with it keep insurance charges. */
const SELF_PAY = { "97110": 0.6, "97112": 0.6, "97140": 0.55, "97161": 0.7, "97162": 0.7 };
/* Illustrative: about 1 in 3 claims has a secondary insurance on file */
const SECONDARIES = ["AARP Medicare Supplement", "Cascadia Mutual Secondary", "Blue Shield Secondary"];
const secondaryOf = (d) => { const h = String(d.id).split("").reduce((a, ch) => (a * 41 + ch.charCodeAt(0)) % 10037, 11); return h % 3 === 0 ? SECONDARIES[h % SECONDARIES.length] : null; };
const fullBal = (d) => r2(d.lines.reduce((s, l, i) => s + lineBal(d, i), 0));
function nextCalc(chosen, o) {
  const withSec = chosen.filter((x) => secondaryOf(x.d));
  const m = adjCalc(withSec, { payers: o.payers, cpts: o.cpts, carcs: o.carcs });
  const noSec = chosen.filter((x) => !secondaryOf(x.d)).length, noBal = chosen.filter((x) => secondaryOf(x.d) && !(x.d.variance > 0)).length;
  const to = [...new Set(m.ok.map((x) => secondaryOf(x.d)))];
  return { ...m, skip: chosen.filter((x) => !secondaryOf(x.d) || !(x.d.variance > 0)), noSec, noBal, to };
}
function prCalc(chosen, o) {
  const m = adjCalc(chosen, { payers: o.payers, cpts: o.cpts, carcs: o.carcs });
  const has = chosen.filter((x) => x.d.variance > 0);
  const lines = (x) => x.d.lines.map((l, i) => ({ l, b: lineBal(x.d, i) })).filter((z) => z.b > 0 && m.C.includes(z.l.cpt));
  const insAmt = (x) => (m.P.includes("Primary") && m.R.includes(carcOf(x.d)) ? r2(lines(x).reduce((s, z) => s + z.b, 0)) : 0);
  const canSelf = (x) => lines(x).length > 0 && lines(x).every((z) => SELF_PAY[z.l.cpt] != null);
  const selfAmt = (x) => (canSelf(x) ? r2(lines(x).reduce((s, z) => s + r2(z.b * SELF_PAY[z.l.cpt]), 0)) : insAmt(x));
  const src = o.src || "ins";
  const withBal = has.filter((x) => insAmt(x) > 0);
  const amtOf = (x) => (src === "self" ? selfAmt(x) : src === "custom" ? (withBal.length === 1 ? Math.max(0, Number(o.charge) || 0) : 0) : insAmt(x));
  const ok = withBal.filter((x) => amtOf(x) > 0);
  const sum = (f) => r2(withBal.reduce((s, x) => s + f(x), 0));
  const left = r2(ok.reduce((s, x) => s + Math.max(0, fullBal(x.d) - amtOf(x)), 0));
  return { ...m, src, ok, withBal, converted: withBal.filter(canSelf).length, insTotal: sum(insAmt), selfTotal: sum(selfAmt), total: r2(ok.reduce((s, x) => s + amtOf(x), 0)), left, leftN: ok.filter((x) => fullBal(x.d) - amtOf(x) > 0.004).length, skip: chosen.filter((x) => !(x.d.variance > 0)) };
}
function adjCalc(chosen, o) {
  const has = chosen.filter((x) => x.d.variance > 0);
  const tally = (keyOf) => { const m = new Map(); has.forEach((x) => x.d.lines.forEach((l, i) => { const b = lineBal(x.d, i); if (!b) return; const k = keyOf(x, l); const t = m.get(k) || { k, amt: 0, ids: new Set() }; t.amt = r2(t.amt + b); t.ids.add(x.d.id); m.set(k, t); })); return [...m.values()].map((t) => ({ k: t.k, amt: t.amt, n: t.ids.size, ids: [...t.ids] })).sort((a, b) => (a.k < b.k ? -1 : 1)); };
  const payers = tally(() => "Primary"), cpts = tally((x, l) => l.cpt), carcs = tally((x) => carcOf(x.d));
  const on = (list, sel) => (sel ? sel : list.map((r) => r.k));
  const P = on(payers, o.payers), C = on(cpts, o.cpts), R = on(carcs, o.carcs);
  const amtOf = (x) => { if (!P.includes("Primary") || !R.includes(carcOf(x.d))) return 0; const full = r2(x.d.lines.reduce((s, l, i) => s + (C.includes(l.cpt) ? lineBal(x.d, i) : 0), 0)); return o.type === "custom" ? Math.min(Math.max(0, Number(o.amount) || 0), full) : full; };
  const ok = has.filter((x) => amtOf(x) > 0);
  const types = { ...Object.fromEntries(carcs.map((r) => [r.k, (CARC_INFO[r.k] || {}).type || ""])), ...(o.types || {}) };
  const usedR = R.filter((k) => ok.some((x) => carcOf(x.d) === k));
  return { payers, cpts, carcs, P, C, R, usedR, types, ok, skip: chosen.filter((x) => !(x.d.variance > 0)), total: r2(ok.reduce((s, x) => s + amtOf(x), 0)) };
}
const cc = (k) => (k === 1 ? "claim" : "claims");
function bulkActions(chosen, h) {
  const n = chosen.length, single = new Set(chosen.map((x) => x.d.pid)).size === 1;
  const all = () => ({ ok: chosen, skip: [] });
  const hard = (why) => () => ({ ok: [], skip: [], why });
  const onePatient = single ? all : hard("Please select claims from a single patient.");
  const soon = h.notInDemo;
  const underpaidOpen = (x) => x.d.status === "underpaid" && !x.d.appeal && x.d.daysLeft >= 0;
  const A = (o) => ({ elig: all, run: soon, cat: "Claims", ...o });
  return [
    { g: null, items: [
      A({ id: "submit", l: "Submit Claims", Icon: Send, cat: "Billing", mode: "Single step", opt: "submit", desc: "Sends the selected claims to the clearinghouse for each payer. Claims with submission errors are held back until every error on them is fixed or overridden.", undo: "Cannot be undone once the clearinghouse accepts the claims. Overrides are logged with your name and reason.",
        elig: (o) => { const m = errModel(chosen, {}, o.over || {}); return { ok: m.ok, skip: [], m, err: m.err, forced: m.forced }; },
        cta: (k, o, e) => (e.forced.length ? `Submit ${k} ${cc(k)}, override ${e.forced.length}` : `Submit ${k} ${cc(k)}`),
        ready: (o, e) => !(e.forced.length && !(o.reason || "").trim()),
        run: (c) => h.process("submit", c.ok) || h.done(c.e.forced.length ? `Submitted ${c.ok.length} ${cc(c.ok.length)}, ${c.e.forced.length} with override` : `Submitted ${c.ok.length} ${cc(c.ok.length)}`),
        review: (rows) => h.errors(rows) }),
      A({ id: "comment", l: "Comment on Claims", Icon: MessageSquare, mode: "Single step", opt: "comment", desc: "Adds the same comment to every selected claim. Mention teammates with @ and attach files if you need to.", undo: "You can edit or delete the comment on each claim later.",
        cta: (k, o) => `Comment on ${k} ${cc(k)}${(o.files || []).length ? `, ${o.files.length} ${o.files.length === 1 ? "file" : "files"}` : ""}`, ready: (o) => !!(o.text || "").trim(),
        run: (c) => h.quick("comment", c.ok, { files: (c.o.files || []).length }) || h.done(`Commented on ${c.ok.length} ${cc(c.ok.length)}${(c.o.files || []).length ? ` with ${c.o.files.length} ${c.o.files.length === 1 ? "file" : "files"}` : ""}`) }),
      A({ id: "attach", l: "Attach Documents", Icon: Paperclip, cat: "Documents", mode: "Single step", opt: "attach", isNew: true, desc: "Attaches the same files to every selected claim, for example a medical record or a signed form for an appeal. You no longer need a comment to do it.", undo: "You can remove an attachment from each claim later.",
        cta: (k, o) => ((o.files || []).length ? `Attach ${o.files.length} ${o.files.length === 1 ? "file" : "files"} to ${k} ${cc(k)}` : "Attach files"), ready: (o) => (o.files || []).length > 0,
        run: (c) => h.quick("attach", c.ok, { files: c.o.files.length }) }),
      A({ id: "copyids", l: "Copy Claim IDs", Icon: Copy, cat: "Share", mode: "Instant", closes: true, desc: "Copies the claim IDs to your clipboard, one per line. The claims stay selected.", undo: "", cta: (k) => `Copy ${k} ${k === 1 ? "ID" : "IDs"}`, run: h.copyIds }), /* one click: copy, close, confirm, keep the selection */
      A({ id: "copyurls", l: "Copy Claim URLs", Icon: Link, cat: "Share", mode: "Instant", closes: true, desc: "Copies a link to each claim, one per line, to share with your team. The claims stay selected.", undo: "", cta: (k) => `Copy ${k} ${k === 1 ? "link" : "links"}`, run: h.copyUrls }), /* one click: copy, close, confirm, keep the selection */
      A({ id: "notbill", alt: "Claims that were already submitted can be voided or written off instead, from the claim itself.", l: "Mark as Not Intended to Bill", Icon: ArchiveRestore, cat: "Billing", mode: "Instant", desc: "Takes the claims out of the billing queue, so nobody works or submits them.", undo: "You can undo it with Mark as Intended to Bill.", cta: (k) => `Mark ${k} ${cc(k)}` , run: (c) => h.quick("notbill", c.ok, { skipped: c.skipped }), elig: () => { const sub = chosen.filter((x) => x.d.remitDate); const ok = chosen.filter((x) => !x.d.remitDate); return { ok, skip: sub, reason: "Already has a submission", why: ok.length ? null : `Cannot mark as not intended to bill because ${n === 1 ? "the claim already has" : "all " + n + " claims already have"} a submission.` }; } }),
      A({ id: "bill", l: "Mark as Intended to Bill", Icon: Archive, cat: "Billing", mode: "Instant", desc: "Puts the claims back in the billing queue.", undo: "You can undo it with Mark as Not Intended to Bill.", cta: (k) => `Mark ${k} ${cc(k)}`, run: (c) => h.quick("bill", c.ok, { skipped: c.skipped }) }),
      A({ id: "assign", l: "Assign", Icon: UserPlus, key: "A", cat: "Work", mode: "Single step", opt: "assign", desc: "Gives the claims to one owner. They show up in that person's work queue, and in My Claims if it is you.", undo: "You can reassign or unassign the claims at any time.",
        cta: (k, o) => (o.to === undefined ? "Choose an assignee" : o.to === null ? `Unassign ${k} ${cc(k)}` : `Assign ${k} ${cc(k)} to ${personOf(o.to).you ? "me" : personOf(o.to).name}`), ready: (o) => o.to !== undefined,
        run: (c) => h.assignTo(c.o.to) }),
      A({ id: "tag", l: "Tag", Icon: Tag, key: "T", cat: "Work", mode: "Single step", opt: "tag", desc: "Adds or removes tags on the selected claims, so you can filter and find them later. A dash means only some of the claims have that tag.", undo: "You can add or remove tags again at any time.",
        cta: (k, o) => { const c = Object.values(o.tags || {}); const a = c.filter((v) => v === "add").length, r = c.filter((v) => v === "remove").length; return a || r ? `Update tags on ${k} ${cc(k)}` : "Choose tags"; },
        ready: (o) => Object.keys(o.tags || {}).length > 0,
        run: (c) => { const t = c.o.tags || {}; const add = Object.keys(t).filter((x) => t[x] === "add"), rem = Object.keys(t).filter((x) => t[x] === "remove"); h.tag(c.ok, add, rem); } }),
      A({ id: "adjust", l: "Adjust", Icon: CircleDollarSign, cat: "Financial", mode: "Single step", opt: "adjust", desc: "Adjusts the remaining balance on the selected claims in one screen. Everything starts selected with a suggested type, so you only change what is different. Use the full balance or a custom amount per claim.", undo: "Cannot be undone after the adjustment posts. Check the summary before you confirm.",
        elig: (o) => { const m = adjCalc(chosen, o); return { ok: m.ok, skip: m.skip, reason: "No remaining balance", why: chosen.some((x) => x.d.variance > 0) ? null : `Cannot adjust because ${n === 1 ? "the claim has" : "none of the " + n + " claims have"} a remaining balance.`, m, total: m.total }; },
        cta: (k, o, e) => `Adjust ${k} ${cc(k)}, -${fmt(e.total)}`, ready: (o, e) => e.total > 0 && e.m.usedR.every((r) => e.m.types[r]),
        run: (c) => h.process("adjust", c.ok) || h.done(`Adjusted ${c.ok.length} ${cc(c.ok.length)}, -${fmt(c.e.total)} (${c.e.m.usedR.map((r) => r + " " + c.e.m.types[r].toLowerCase()).join(", ")})`) }),
      A({ id: "appeal", l: "Appeals", isNew: true, Icon: Gavel, cat: "Financial", mode: "Single step", opt: "appeals", desc: "Group claims into packets by payer and reason, or one per claim, and choose which to include. In the next steps, you set the claims, procedures, materials and how each packet is sent.", undo: "",
        elig: (o) => { const tab = "send"; const m = apModel(chosen, tab, (o.t || {})[tab] || {}); return { ok: m.ok, skip: [], m, tab, total: m.total, why: null }; }, /* always show the detail, so skipped and overpaid claims are explained */
        cta: (k, o, e) => { const ao = (((o.t || {}).send || {}).autoOff) || {}; const na = e.m.live.filter((p) => p.auto && !ao[p.key]).length, n2 = e.m.live.length; return "Continue"; }, /* always go through Materials, even when every packet is automatic */
        ready: (o, e) => e.ok.length > 0,
        run: (c) => { const tt = (c.o.t || {}).send || {}, ao = tt.autoOff || {}; const allAuto = false; h.appeal(c.ok, { mode: "send", offL: tt.offL || {}, autoOff: ao, startReview: allAuto, groupBy: tt.groupBy || "reason" }); } }),
      A({ id: "pr", l: "Push to PR", Icon: UserRound, cat: "Financial", mode: "Single step", opt: "pr", desc: "Moves the remaining balance to patient responsibility in one screen. Keep the insurance charges, switch to the self-pay fee schedule, or enter a custom charge for one claim.", undo: "The patient is billed when the statement goes out. Until then you can move the balance back to the payer.",
        elig: (o) => { const m = prCalc(chosen, o); return { ok: m.ok, skip: m.skip, reason: "No remaining balance", why: chosen.some((x) => x.d.variance > 0) ? null : `Cannot push to PR because ${n === 1 ? "the claim has" : "none of the " + n + " claims have"} a remaining balance.`, m, total: m.total }; },
        cta: (k, o, e) => `Push ${fmt(e.total)} to PR on ${k} ${cc(k)}`, ready: (o, e) => e.total > 0,
        run: (c) => h.process("pr", c.ok) || h.done(`Pushed ${fmt(c.e.total)} to patient responsibility on ${c.ok.length} ${cc(c.ok.length)}${c.o.writeoff && c.e.m.left > 0 ? `, wrote off ${fmt(c.e.m.left)}` : ""}`) }),
      A({ id: "nextpayer", l: "Push to Next Payer", Icon: ArrowRightLeft, cat: "Billing", mode: "Single step", opt: "nextpayer", desc: "Moves the remaining balance to each claim's next payer on file, for example from primary to secondary, in one screen.", undo: "Cannot be undone once the next payer receives the claims.",
        elig: (o) => { const m = nextCalc(chosen, o); return { ok: m.ok, skip: m.skip, reason: m.noSec && m.noBal ? "No secondary insurance on file, or no remaining balance" : m.noSec ? "No secondary insurance on file" : "No remaining balance", why: chosen.some((x) => secondaryOf(x.d) && x.d.variance > 0) ? null : `Cannot push to the next payer because ${n === 1 ? "the claim has" : "none of the " + n + " claims have"} a secondary insurance and a remaining balance.`, m, total: m.total }; },
        cta: (k, o, e) => `Push ${fmt(e.total)} to next payer on ${k} ${cc(k)}`, ready: (o, e) => e.total > 0,
        run: (c) => h.process("nextpayer", c.ok) }),
      A({ id: "defer", l: "Defer", Icon: Clock, cat: "Work", mode: "Single step", desc: "Pauses work on the claims for 30 days. They leave the work queue until then.", undo: "You can undo it with Cancel Deferral.", cta: (k) => `Defer ${k} ${cc(k)} until ${SHORT_DATE(addDays(TODAY, 30))}`, run: (c) => h.quick("defer", c.ok) }),
      A({ id: "undefer", l: "Cancel Deferral", Icon: TimerOff, cat: "Work", mode: "Instant", desc: "Puts deferred claims back in the work queue right away.", undo: "You can defer them again.", cta: (k) => `Resume ${k} ${cc(k)}`, run: (c) => h.quick("undefer", c.ok, { skipped: c.skipped }), elig: hard(`Cannot cancel deferral because ${n} ${n === 1 ? "claim is" : "claims are"} not deferred.`) }),
      A({ id: "forms", l: "Download Submission Forms", Icon: Download, cat: "Share", mode: "Instant", closes: true, desc: "Downloads the submission form for each claim, such as the CMS-1500, as one PDF.", undo: "Nothing changes on the claims.", cta: (k) => `Download ${k} ${k === 1 ? "form" : "forms"}`, run: (c) => h.process("forms", c.ok) }),
      A({ id: "ai", l: "Ask Athelas AI", Icon: Sparkles, cat: "Assistant", mode: "Instant", desc: "Opens Athelas AI with the selected claims, so you can ask about them in plain language.", undo: "Nothing changes on the claims.", cta: () => "Open Athelas AI", run: h.ai , closes: true }),
    ] },
    { g: "Insurances", items: ["Primary", "Secondary", "Tertiary"].map((t) => A({ id: "ins-" + t, l: `Update ${t} Insurance`, Icon: ShieldPlus, cat: "Insurances", mode: "Single step", desc: `Changes the ${t.toLowerCase()} insurance on the patient's selected claims.`, undo: "Claims already submitted keep the old insurance until you resubmit.", cta: () => "Choose insurance", elig: onePatient })) },
    { g: "Providers", items: [["Supervising", "sup"], ["Referring", "ref"]].map(([t, id]) => A({ id, l: `Update ${t} Provider`, Icon: Stethoscope, cat: "Providers", mode: "Single step", desc: `Changes the ${t.toLowerCase()} provider on every selected claim.`, undo: "You can change it again before you submit.", cta: () => "Choose provider" })) },
    { g: "Prior Authorizations", items: ["Primary", "Secondary", "Tertiary"].map((t) => A({ id: "pa-" + t, l: `Edit ${t} Prior Authorization`, Icon: ShieldCheck, cat: "Prior Authorizations", mode: "Single step", desc: `Edits the ${t.toLowerCase()} prior authorization linked to the patient's selected claims.`, undo: "You can edit it again later.", cta: () => "Edit authorization", elig: onePatient })) },
    { g: "Navigation", items: [A({ id: "recent", l: "See Recently Viewed Claims", Icon: ArrowRight, cat: "Navigation", mode: "Instant", closes: true, desc: "Shows the claims you opened most recently.", undo: "Nothing changes on the claims.", cta: () => "Show claims", run: h.recent, elig: h.hasRecent ? all : hard("No recently viewed claims.") })] },
    { g: "Miscellaneous", items: [A({ id: "deselect", l: "Deselect All", Icon: ArrowRight, cat: "Selection", mode: "Instant", desc: "Clears the selection. Nothing changes on the claims.", undo: "You can select the claims again.", cta: () => "Deselect all", run: h.deselect, closes: true })] },
  ];
}
/* Appeal packets: one per payer and underpayment reason, as the appeal flow builds them */
/* why an action cannot run, as a short sentence */
const whyText = (why) => (why || "").replace(/^Cannot [^,]*? because /, "").replace(/^Please /, "").replace(/\.$/, "").replace(/^./, (c) => c.toUpperCase());
const evalAction = (it, o) => { const e = it.elig(o || {}); return { ...e, ok: e.ok || [], skip: e.skip || [], why: e.why || null }; };

/* A card for claims the action cannot run on, laid out like the AI suggestion card */
/* Tag (Design System 3.0, Tag page 1248:48090). Size S: 28px, 8px corners, color at 10%, 13px medium text. */
const TAG_RGB = { Red: "181,43,43", Orange: "194,112,35", Yellow: "199,162,42", Green: "42,153,83", Blue: "65,107,207", Indigo: "79,67,193", Neutral: "89,89,89" };
const DsTag = ({ color = "Neutral", icon, title, children }) => <span className="dstag" title={title} style={{ background: `rgba(${TAG_RGB[color] || TAG_RGB.Neutral},.1)` }}>{icon}{children}</span>;
/* "9 claims" chip that lists the claims */
function ClaimsChip({ rows, amount }) {
  const [open, setOpen] = useState(false);
  const ref = usePop(open, () => setOpen(false));
  return (
    <span className="popwrap" ref={ref} onKeyDown={(ev) => { if (open && ev.key === "Escape") { ev.stopPropagation(); setOpen(false); } }}>
      {rows.length === 1 ? <span className="xc-cnt one">{rows[0].d.id}{amount ? `, ${amount}` : ""}</span> : <button type="button" className="xc-cnt" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>{rows.length} {cc(rows.length)}{amount ? `, ${amount}` : ""}<ChevronDown size={14} aria-hidden="true" /></button>}
      {open && <ul className="menu xc-menu" role="listbox" aria-label="Claims">{rows.map((x) => <li key={x.d.id} role="option" aria-selected="false" className="xc-mi">{x.d.id}<span className="apt-s">, submitted {SHORT_DATE(subsOf(x.d)[0].date.replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2"))}</span></li>)}</ul>}
    </span>
  );
}
/* Appeal deadline chip: says what is due and when. Red within 7 days, yellow within 14, hidden after that. */
const SHORT_DATE = (iso) => { const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return `${m[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`; };
/* Same deadline, as text at the end of a card's explanation */
function DueText({ p }) {
  if (p.soon == null || p.soon > 14) return null;
  const date = addDays(TODAY, p.soon), rows = p.all || p.rows;
  const near = rows.filter((x) => x.d.daysLeft != null && x.d.daysLeft <= 14).length;
  const label = p.soon <= 0 ? "Appeal due today." : p.soon === 1 ? "Appeal due tomorrow." : p.soon <= 7 ? `Appeal due in ${p.soon} days.` : `Appeal due ${SHORT_DATE(date)}.`;
  return <span className={"due-txt" + (p.soon <= 7 ? " red" : "")} title={`${rows.length === 1 ? "This claim is" : `${near} of ${rows.length} claims are`} due within 14 days. The earliest is due ${mdy(date)}.`}>{label}</span>;
}
function DueTag({ p }) {
  if (p.soon == null || p.soon > 14) return null;
  const date = addDays(TODAY, p.soon), rows = p.all || p.rows;
  const near = rows.filter((x) => x.d.daysLeft != null && x.d.daysLeft <= 14).length;
  const label = p.soon <= 0 ? "Appeal due today" : p.soon === 1 ? "Appeal due tomorrow" : p.soon <= 7 ? `Appeal due in ${p.soon} days` : `Appeal due ${SHORT_DATE(date)}`;
  const tip = `${rows.length === 1 ? "This claim is" : `${near} of ${rows.length} claims are`} due within 14 days. The earliest is due ${mdy(date)}. Payers accept appeals for a limited time after the remittance.`;
  return <DsTag color={p.soon <= 7 ? "Red" : "Yellow"} title={tip} icon={<Clock size={14} aria-hidden="true" />}>{label}</DsTag>;
}
function ExceptionCard({ title, text, label, rows, action, lead, tags, badges, off, chips, textEnd, textStart, noFoot }) {
  const [open, setOpen] = useState(false);
  const ref = usePop(open, () => setOpen(false));
  const rest = rows.slice(1);
  return (
    <div className={"xc" + (lead ? " has-lead" : "") + (off ? " off" : "")}>
      <div className="xc-top">{lead}<p className="xc-t"><b>{title}{text ? ":" : ""}</b>{textStart && <> {textStart}</>}{text ? " " + text : ""}{textEnd && <> {textEnd}</>}</p>{badges && <span className="xc-badges">{badges}</span>}</div>
      {noFoot ? null : chips ? (
        <div className="xc-f xc-bar">
          {chips.filter(Boolean).map((c, i) => <React.Fragment key={i}>{c}</React.Fragment>)}
          <span className="grow" />
          {action}
        </div>
      ) : (
      <div className="xc-f">
        <span className="xc-k">{label}</span>
        <span className="xc-pill">{rows[0].d.id}</span>
        {rest.length > 0 && (
          <span className="popwrap" ref={ref} onKeyDown={(ev) => { if (open && ev.key === "Escape") { ev.stopPropagation(); setOpen(false); } }}>
            <button type="button" className="xc-more" aria-haspopup="listbox" aria-expanded={open} aria-label={`Show ${rest.length} more claims`} onClick={() => setOpen(!open)}>+{rest.length}<ChevronDown size={14} aria-hidden="true" /></button>
            {open && <ul className="menu xc-menu" role="listbox" aria-label="Claims">{rows.map((x) => <li key={x.d.id} role="option" aria-selected="false" className="xc-mi">{x.d.id}</li>)}</ul>}
          </span>
        )}
        {tags}
        <span className="grow" />
        {action}
      </div>
      )}
    </div>
  );
}

/* Assignee list, as in the product's "Bulk assign to" menu. Checkbox shows who owns the selected claims:
   checked = all of them, dash = some of them. compact is the bar popover, otherwise it fills the detail pane. */
function Avatar({ p, size = 32 }) {
  if (p.team) return <span className={"av team" + (p.ring ? " ring" : "")} style={{ width: size, height: size }} aria-hidden="true">{p.ring ? <span className="av-ring" /> : <UserX size={size * 0.5} />}</span>;
  return <span className="av" style={{ width: size, height: size, background: p.color, fontSize: size * 0.4 }} aria-hidden="true">{p.id}</span>;
}
function AssigneePicker({ rows, pending, onPick, compact, autoFocus }) {
  const [q, setQ] = useState("");
  const inp = useRef(null);
  useEffect(() => { if (autoFocus && inp.current) inp.current.focus(); }, []);
  const n = rows.length;
  const count = (id) => rows.filter((x) => x.d.assignee === id).length;
  const state = (id) => (pending !== undefined ? (pending === id ? "all" : "none") : count(id) === n && n > 0 ? "all" : count(id) > 0 ? "some" : "none");
  const norm = q.trim().toLowerCase();
  const match = (p) => !norm || p.name.toLowerCase().includes(norm);
  const teams = ROSTER.filter((p) => p.team && match(p));
  const owners = ROSTER.filter((p) => !p.team && count(p.id) > 0 && match(p));
  const rest = ROSTER.filter((p) => !p.team && count(p.id) === 0 && match(p)).sort((a, b) => a.name.localeCompare(b.name));
  const unassigned = rows.filter((x) => !x.d.assignee).length;
  const item = (p) => {
    const st = state(p.id), c = count(p.id);
    return (
      <button key={p.id} type="button" role="menuitemcheckbox" aria-checked={st === "all" ? "true" : st === "some" ? "mixed" : "false"} className={"ap-i" + (st !== "none" ? " sel" : "")} onClick={() => onPick(p.id, st)}>
        <Avatar p={p} size={compact ? 28 : 32} />
        <span className="ap-tx"><span className="ap-n">{p.name}{p.you ? " (you)" : ""}</span>{!compact && pending === undefined && c > 0 && <span className="ap-s">{c === n ? `Owns all ${n} selected` : `Owns ${c} of ${n} selected`}</span>}</span>
        <span className={"ap-cb " + st} aria-hidden="true">{st === "all" ? <Check size={14} /> : st === "some" ? <Minus size={14} /> : null}</span>
      </button>
    );
  };
  return (
    <div className={"ap" + (compact ? " compact" : "")}>
      <label className={compact ? "ap-search" : "tf-f"}>
        {!compact && <span className="tf-ic"><DsSearchIcon /></span>}
        <input ref={inp} value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Bulk assign to..." aria-label="Search people" />
      </label>
      <div className="ap-list" role="menu" aria-label="Assignees">
        {[...teams, ...owners].map(item)}
        {(teams.length + owners.length > 0) && rest.length > 0 && <div className="ap-div" role="separator" />}
        {rest.map(item)}
        {!teams.length && !owners.length && !rest.length && <div className="cmd-empty">No one matches "{q}".</div>}
      </div>
      {!compact && unassigned > 0 && pending === undefined && <div className="ad-v ap-foot">{unassigned} of {n} selected {unassigned === 1 ? "claim has" : "claims have"} no assignee.</div>}
      {!compact && pending !== undefined && <div className="ad-v ap-foot">{pending === null ? `All ${n} claims will be unassigned.` : `All ${n} claims will go to ${personOf(pending).name}.`} <button type="button" className="link" onClick={() => onPick(undefined)}>Clear</button></div>}
    </div>
  );
}

/* Tag list, as in the product's "Add or remove tags" menu, with a dash for tags on only some claims */
function TagPicker({ rows, o, set }) {
  const [q, setQ] = useState("");
  const pend = o.tags || {}, created = o.created || [];
  const n = rows.length;
  const count = (t) => rows.filter((x) => (x.d.tags || []).includes(t)).length;
  const base = (t) => { const c = count(t); return c === n && n > 0 ? "all" : c > 0 ? "some" : "none"; };
  const shown = (t) => (pend[t] === "add" ? "all" : pend[t] === "remove" ? "none" : base(t));
  /* cycle: none to all and back; all to none and back; some to all, to none, and back to some */
  const next = (t) => {
    const b = base(t), cur = pend[t], np = { ...pend };
    const to = b === "none" ? (cur ? null : "add") : b === "all" ? (cur ? null : "remove") : !cur ? "add" : cur === "add" ? "remove" : null;
    if (to) np[t] = to; else delete np[t];
    set({ tags: np });
  };
  const all = [...new Set([...created, ...rows.flatMap((x) => x.d.tags || []).filter((t) => !TAG_LIST.includes(t)), ...TAG_LIST])]; /* tags made earlier stay in the list */
  const norm = q.trim().toLowerCase();
  const list = all.filter((t) => !norm || t.toLowerCase().includes(norm));
  const exact = all.some((t) => t.toLowerCase() === norm);
  const create = () => { const t = q.trim(); if (!t || exact) return; set({ created: [t, ...created], tags: { ...pend, [t]: "add" } }); setQ(""); };
  const adds = Object.keys(pend).filter((t) => pend[t] === "add"), rems = Object.keys(pend).filter((t) => pend[t] === "remove");
  return (
    <div className="ap">
      <label className="tf-f">
        <span className="tf-ic"><DsSearchIcon /></span>
        <input value={q} onChange={(ev) => setQ(ev.target.value)} onKeyDown={(ev) => { if (ev.key === "Enter" && q.trim() && !exact) { ev.preventDefault(); ev.stopPropagation(); create(); } }} placeholder="Add or remove tags..." aria-label="Search or create tags" />
      </label>
      <div className="ap-list" role="menu" aria-label="Tags">
        {norm && !exact && <button type="button" className="ap-i tg-new" onClick={create}><Plus size={16} aria-hidden="true" /><span className="ap-tx"><span className="ap-n">Create tag "{q.trim()}"</span></span></button>}
        {list.map((t) => { const st = shown(t), c = count(t); return (
          <button key={t} type="button" role="menuitemcheckbox" aria-checked={st === "all" ? "true" : st === "some" ? "mixed" : "false"} className={"ap-i tg-i" + (pend[t] ? " chg" : "")} onClick={() => next(t)}>
            <span className="ap-tx"><span className="ap-n">{t}</span>{pend[t] ? <span className="ap-s tg-chg">{pend[t] === "add" ? `Adding to ${n - c} ${cc(n - c)}` : `Removing from ${c} ${cc(c)}`}</span> : c > 0 && c < n ? <span className="ap-s">On {c} of {n} selected</span> : null}</span>
            <span className={"ap-cb " + st} aria-hidden="true">{st === "all" ? <Check size={14} /> : st === "some" ? <Minus size={14} /> : null}</span>
          </button>
        ); })}
        {!list.length && !norm && <div className="cmd-empty">No tags yet.</div>}
      </div>
      {(adds.length > 0 || rems.length > 0) && <div className="ad-v ap-foot">{[adds.length && `Adding ${adds.length} ${adds.length === 1 ? "tag" : "tags"}`, rems.length && `removing ${rems.length} ${rems.length === 1 ? "tag" : "tags"}`].filter(Boolean).join(", ").replace(/^r/, "R")}. <button type="button" className="link" onClick={() => set({ tags: {} })}>Clear</button></div>}
    </div>
  );
}

/* ============================================================
   Submission errors, second level: every error type on the selected claims, with a bulk fix,
   an override, and the claims it affects. A claim is ready once all its errors are fixed or overridden.
   ============================================================ */
function SubmitErrorsScreen({ ids, claims, onCancel, onSubmit }) {
  const rows = useMemo(() => claims.filter((d) => ids.includes(d.id)).map((d) => ({ d })), [ids]);
  const [fixed, setFixed] = useState({}), [over, setOver] = useState({}), [vals, setVals] = useState({}), [open, setOpen] = useState({}), [reason, setReason] = useState("");
  const m = errModel(rows, fixed, over);
  const clean = rows.length - m.err.length;
  const needReason = m.forced.length > 0 && !reason.trim();
  const [spy, setSpy] = useState(m.byType[0] ? m.byType[0].t : null);
  const main = useRef(null);
  const onScroll = () => { const b = main.current; if (!b) return; const top = b.getBoundingClientRect().top + 24; let cur = m.byType[0] && m.byType[0].t; m.byType.forEach((g) => { const el = document.getElementById("er-" + slug(g.t)); if (el && el.getBoundingClientRect().top <= top) cur = g.t; }); if (b.scrollTop + b.clientHeight >= b.scrollHeight - 4 && m.byType.length) cur = m.byType[m.byType.length - 1].t; setSpy(cur); };
  const go = (t) => { setSpy(t); const el = document.getElementById("er-" + slug(t)); if (el) { el.scrollIntoView({ block: "start", behavior: "smooth" }); const b = el.querySelector("button"); if (b) b.focus({ preventScroll: true }); } };
  const navKey = (ev, i) => { if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); const n = m.byType[(i + (ev.key === "ArrowDown" ? 1 : -1) + m.byType.length) % m.byType.length]; const el = document.getElementById("nav-" + slug(n.t)); if (el) el.focus(); setSpy(n.t); } };
  return (
    <div className="bd">
      <div className="bd-top pn">
        <h1 className="bd-title pn-t">Resolve submission errors</h1>
        <div className="pn-ctl">
          <DsBtn kind="destructive-tertiary" onClick={onCancel}>Cancel</DsBtn>
          <DsBtn kind="primary" disabled={!m.ok.length || needReason} title={needReason ? "Add a reason for the override first" : undefined} onClick={() => onSubmit(m.ok.map((x) => x.d.id))} suffix={<Send size={16} aria-hidden="true" />}>Submit {m.ok.length} {cc(m.ok.length)}{m.forced.length ? `, override ${m.forced.length}` : ""}</DsBtn>
        </div>
      </div>
      <div className="bd-body">
        <nav className="bd-nav" aria-label="Error types">
          <div className="bd-nh">Errors</div>
          {m.byType.map((g, i) => { const st = fixed[g.t] ? "Fixed" : over[g.t] ? "Overridden" : `${g.rows.length} ${cc(g.rows.length)}`; return (
            <button key={g.t} id={"nav-" + slug(g.t)} type="button" aria-current={spy === g.t ? "true" : undefined} className={"bd-ni" + (spy === g.t ? " on" : "")} onKeyDown={(ev) => navKey(ev, i)} onClick={() => go(g.t)}><b>{g.t}</b><span>{st}</span></button>
          ); })}
        </nav>
        <main className="bd-main" ref={main} onScroll={onScroll}>
          <div className="er-sum" role="status">
            <div className="ad-sh">{m.ok.length} of {rows.length} claims ready to submit</div>
            <div className="ad-v">{clean} have no errors. {m.held.length} {m.held.length === 1 ? "is" : "are"} held back with {m.leftCount} {m.leftCount === 1 ? "error" : "errors"} left. <span className="ad-ill">Illustrative errors.</span></div>
            <div className="er-bar" aria-hidden="true"><i style={{ width: (rows.length ? (m.ok.length / rows.length) * 100 : 0) + "%" }} /></div>
            {m.forced.length > 0 && <DsField label="Reason for override (required, saved on each claim)" value={reason} onChange={setReason} error={needReason ? "Add a reason to submit overridden claims" : null} />}
          </div>
          {m.byType.map((g) => { const fx = SUBMIT_FIX[g.t], done = fixed[g.t], ov = over[g.t], others = g.rows.filter((x) => submitErrors(x.d).length > 1).length, v = vals[g.t] != null ? vals[g.t] : fx && (fx.value || (fx.options && fx.options[0])) || ""; return (
            <section key={g.t} id={"er-" + slug(g.t)} className={"apk bd-card er-card" + (done || ov ? " res" : "")}>
              <div className="apk-h">
                {done ? <CheckCircle2 size={18} className="bd-ok" aria-hidden="true" /> : ov ? <CheckCircle2 size={18} className="er-ov" aria-hidden="true" /> : <AlertTriangle size={18} className="ad-warn" aria-hidden="true" />}
                <div className="apk-t"><b>{g.t}</b><span>{g.rows.length} {cc(g.rows.length)}{others ? `, ${others} also ${others === 1 ? "has" : "have"} other errors` : ""}.</span></div>
                {done ? <span className="xc-done">Fixed<button type="button" className="link" onClick={() => setFixed({ ...fixed, [g.t]: null })}>Undo</button></span> : ov ? <span className="xc-done muted">Overridden<button type="button" className="link" onClick={() => setOver({ ...over, [g.t]: false })}>Undo</button></span> : null}
              </div>
              {!done && !ov && (
                <div className="er-fix">
                  <p className="ad-desc">{SUBMIT_ERROR_HELP[g.t]}</p>
                  <div className="er-acts">
                    {fx && fx.kind === "input" && <DsField label={fx.label} value={v} onChange={(x) => setVals({ ...vals, [g.t]: x })} />}
                    {fx && fx.kind === "select" && <DsField label={fx.label} type="select" options={fx.options} value={v} onChange={(x) => setVals({ ...vals, [g.t]: x })} />}
                    {fx ? <button type="button" className="dsb sm primary" disabled={fx.kind === "input" && !String(v).trim()} onClick={() => setFixed({ ...fixed, [g.t]: v || true })}>{fx.verb} on {g.rows.length}</button> : <span className="ad-v ad-muted">No bulk fix. Enroll the provider with the payer first.</span>}
                    {SUBMIT_HARD.has(g.t) ? <span className="er-hard"><Ban size={14} aria-hidden="true" />Fix before resubmitting</span> : <DsBtn kind="neutral" onClick={() => setOver({ ...over, [g.t]: true })}>Override on {g.rows.length}</DsBtn>}
                  </div>
                </div>
              )}
              <button type="button" className="apk-dis" aria-expanded={!!open[g.t]} onClick={() => setOpen({ ...open, [g.t]: !open[g.t] })}><ChevronRight size={16} className={open[g.t] ? "rot" : ""} aria-hidden="true" />Claims with this error ({g.rows.length})</button>
              {open[g.t] && (
                <div className="bd-in"><div className="apt">
                  <div className="apt-h"><span className="apt-c">Claim</span><span className="er-o">Other errors</span><span className="apt-v">Status</span></div>
                  {g.rows.map((x) => { const left = m.left(x), oth = submitErrors(x.d).filter((t) => t !== g.t); return (
                    <div key={x.d.id} className="apt-r"><span className="apt-c">{x.d.id}<span className="apt-s"> {x.d.master}</span></span><span className="er-o">{oth.length ? oth.map((t) => <span key={t} className={"er-chip" + (fixed[t] || over[t] ? " ok" : "")} title={t}>{t.split(" ").slice(0, 3).join(" ")}</span>) : <span className="apt-s">None</span>}</span><span className="apt-v">{left.length ? <span className="xc-held">{left.length} left</span> : <span className="xc-done"><CheckCircle2 size={14} aria-hidden="true" />Ready</span>}</span></div>
                  ); })}
                </div></div>
              )}
            </section>
          ); })}
          {!m.byType.length && <div className="ad-v">None of the selected claims have submission errors.</div>}
        </main>
      </div>
    </div>
  );
}

/* File drop zone and list, full width */
function FilePicker({ files, onChange, label }) {
  return (
    <div className="ad-fp">
      <span className="ad-k">{label}</span>
      <label className="ad-drop">
        <input type="file" multiple aria-label={label} onChange={(ev) => { const f = [...ev.target.files].map((x) => ({ name: x.name, size: x.size })); onChange([...files, ...f]); ev.target.value = ""; }} />
        <Paperclip size={18} aria-hidden="true" /><span>Drop files here or <u>browse</u></span>
      </label>
      {files.length > 0 && <ul className="ad-files">{files.map((f, i) => <li key={f.name + i}><FileText size={16} aria-hidden="true" /><span>{f.name}</span><button type="button" className="dsm-x" aria-label={"Remove " + f.name} onClick={() => onChange(files.filter((_, j) => j !== i))}><X size={14} /></button></li>)}</ul>}
    </div>
  );
}

/* Checkbox lists with amount pills, shared by Adjust and Push to PR */
function checkLists(o, set) {
const pick = (key, list, cur, k) => { const sel = cur ? [...cur] : list.map((r) => r.k); const nx = k === "*" ? (sel.length === list.length ? [] : list.map((r) => r.k)) : sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k]; set({ [key]: nx }); };
  const check3 = (st) => <span className={"ap-cb " + st} aria-hidden="true">{st === "all" ? <Check size={14} /> : st === "some" ? <Minus size={14} /> : null}</span>;
  const list3 = ({ title, sub, list, sel, okey, label }) => {
    const total = r2(list.reduce((s, r) => s + r.amt, 0));
    const stAll = sel.length === list.length ? "all" : sel.length ? "some" : "none";
    return (
      <div className="ad-sec">
        <div><div className="ad-sh">{title}</div>{sub && <div className="ad-v ad-muted">{sub}</div>}</div>
        <div className="adj-list">
          {list.length > 1 && <button type="button" className="adj-r all" role="checkbox" aria-checked={stAll === "all" ? "true" : stAll === "some" ? "mixed" : "false"} onClick={() => pick(okey, list, o[okey], "*")}>{check3(stAll)}<span className="adj-l">Select all</span><span className="adj-pill"><b>{fmt(total)}</b><i>|</i>{new Set(list.flatMap((r) => r.ids)).size}</span></button>}
          {list.map((r) => { const st = sel.includes(r.k) ? "all" : "none"; return (
            <button key={r.k} type="button" className="adj-r" role="checkbox" aria-checked={st === "all"} onClick={() => pick(okey, list, o[okey], r.k)}>{check3(st)}<span className="adj-l">{label ? label(r) : r.k}</span><span className="adj-pill"><b>{fmt(r.amt)}</b><i>|</i>{r.n}</span></button>
          ); })}
        </div>
      </div>
    );
  };
  return { list3 };
}

/* ============================================================
   Appeals: one page for every appeal path, picked with tabs.
   Send Package: self-serve packet, no claim limit.
   Underpayments: paid below contract, appeal or ask for repayment.
   Rules: only the latest paid or denied submission with a balance is appealable,
   an open appeal blocks a new one, and a second level follows a denied first level.
   ============================================================ */
/* Starting tab follows the selection: all underpayments open Underpayments, anything else opens Send Package. */
const apLevel = (d) => (d.appeal && d.appeal.status === "Denied" ? 2 : 1);
/* why a claim cannot be appealed on this tab, or null if it can */
function apBlock(d, tab) {
  if (d.appeal && d.appeal.status === "Submitted") return "An appeal is already open";
  if (d.appeal && d.appeal.status === "Won") return "Appeal won, nothing left to recover";
  if (d.ops) return { pending: "No payer decision yet", inconclusive: "Payer decision is inconclusive, check the EOB first", posting: "Payment is still being posted", unsubmitted: "Not submitted to the payer yet", unresolved: "Balance needs review before an appeal", suberr: "Has submission errors, fix them first" }[d.ops.st];
  if (d.over > 0) return "Overpaid. The payer paid more than expected, so there is nothing to appeal";
  if (!(d.variance > 0)) return "No balance remains";
  if (d.daysLeft != null && d.daysLeft < 0) return "Appeal window closed";
  if (tab === "under" && d.appeal) return "Not an underpayment, first appeal was denied";
  if (tab === "under" && d.denial) return "Denied, not an underpayment";
  return null;
}
/* The system decides which claims are underpayments: paid below the contract, not denied, first level */
/* Where the expected allowed amount comes from, and how sure the pricing engine is. Illustrative per payer.
   Priority: site contract, then PayerPrice, then Medicare, then the last 3 months of payments. */
const RATE_SRC = {
  "Cascadia Mutual Health": { src: "contract", label: "your contract", conf: "High" },
  "Summit Care Alliance": { src: "payerprice", label: "PayerPrice", conf: "Medium", doc: "PayerPrice_rate_report" },
  "Keystone Health Partners": { src: "medicare", label: "the Medicare fee schedule", conf: "Low", doc: "Medicare_MPFS_2026_rates" },
};
const rateSrc = (master) => RATE_SRC[master] || { src: "history", label: "the last 3 months of payments", conf: "Low", doc: "Payment_history_3_months" };
/* actual payment = payer allowed plus the patient's share. The demo splits the posted amount 80 / 15 / 5. */
const payParts = (d) => { const a = d.paid || 0; const coins = r2(a * 0.15), copay = r2(a * 0.05); return { payer: r2(a - coins - copay), deductible: 0, coins, copay, noncovered: 0, actual: a }; };
/* about 1 in 29 claims that were paid in full is overpaid, the same claims every time */
const overOf = (d) => (d.status === "ok" && !d.appeal && d.expected && hashId(d.id) % 29 === 0 ? r2(d.expected * 0.04 + 1.5) : 0);
/* Payers that accept appeals electronically, so a packet can be sent without building it by hand. Illustrative. */
/* Payers that take appeals electronically: the default send method for automatic packets. Illustrative. */
const AUTO_APPEAL = { "Illinois Blue Shield": "Availity", "Wellmark Blue Cross Blue Shield of Iowa": "Availity" };
/* A packet can be appealed automatically when the system found everything it needs for that reason, so the AI can build it.
   Illustrative: these reasons have their documents on file; low-confidence and second-level packets always need the biller. */
const AUTO_READY = new Set(["den-pa", "den-doc", "den-wp", "den-dx", "escalator"]);
const isUnder = (d) => !d.denial && apLevel(d) === 1 && ["escalator", "pta", "bundling"].includes(d.pattern);
function apModel(chosen, tab, t) {
  const offC = t.offC || {}, offL = t.offL || {};
  const elig = chosen.filter((x) => !apBlock(x.d, tab));
  const blocked = {}; chosen.forEach((x) => { const b = apBlock(x.d, tab); if (b) (blocked[b] = blocked[b] || []).push(x); });
  const lineKeys = (x) => x.d.lines.map((l, i) => ({ l, i, b: lineBal(x.d, i), key: x.d.id + "|" + i })).filter((z) => z.b > 0);
  /* underpayments start included when the contract is on file, otherwise the biller opts in */
  /* low-confidence underpayments start unselected, and so do contract-based ones with no contract on file */
  const isOff = (x) => { if (offC[x.d.id] !== undefined) return offC[x.d.id]; if (!isUnder(x.d)) return false; const rs = rateSrc(x.d.master); return rs.conf === "Low" || (rs.src === "contract" && !x.d.contract); }; /* low confidence starts unselected, in the "to review" bucket */
  const claimStake = (x) => (isOff(x) ? 0 : r2(lineKeys(x).filter((z) => !offL[z.key]).reduce((s, z) => s + z.b, 0)));
  const claimState = (x) => { if (isOff(x)) return "none"; const ls = lineKeys(x), on = ls.filter((z) => !offL[z.key]).length; return on === 0 ? "none" : on === ls.length ? "all" : "some"; };
  const g = new Map();
  elig.forEach((x) => { const lvl = apLevel(x.d); const k = t.groupBy === "claim" ? x.d.id : x.d.master + "|" + (lvl === 2 ? "l2" : x.d.pattern); /* one packet per claim, or per payer and reason */ const r = lvl === 2 ? "Second level, first appeal denied" : PATTERN[x.d.pattern] ? PATTERN[x.d.pattern].short : "Underpaid"; const p = g.get(k) || { key: k, master: x.d.master, reason: r, level: lvl, rows: [] }; p.rows.push(x); g.set(k, p); });
  const pk = [...g.values()].map((p) => { const inc = p.rows.filter((x) => claimStake(x) > 0); const under = p.level !== 2 && p.rows.every((x) => isUnder(x.d)); const ex = p.rows.find((x) => x.d.lines.some((l, i) => lineBal(x.d, i) > 0)); const exI = ex ? ex.d.lines.findIndex((l, i) => lineBal(ex.d, i) > 0) : -1; const rs = rateSrc(p.master); const why = under && ex ? `Expected ${fmt(ex.d.lineExp[exI])} for ${ex.d.lines[exI].cpt} on ${ex.d.id} from ${rs.label}, actual payment ${fmt(ex.d.lines[exI].paid)}.` : null; p = { ...p, under, why, rs, contract: rs.src === "contract" && !!(p.rows[0] && p.rows[0].d.contract), auto: p.level !== 2 && !(under && rs.conf === "Low") && p.rows[0] && AUTO_READY.has(p.rows[0].d.pattern) ? (AUTO_APPEAL[p.master] || "auto") : null }; const st = inc.length === 0 ? "none" : inc.length === p.rows.length && p.rows.every((x) => claimState(x) === "all") ? "all" : "some"; return { ...p, inc, st, amt: r2(inc.reduce((s, x) => s + claimStake(x), 0)), full: r2(p.rows.reduce((s, x) => s + fullBal(x.d), 0)), soon: Math.min(...p.rows.map((x) => (x.d.daysLeft == null ? 999 : x.d.daysLeft))), method: CL_METHOD[p.master] || "PORTAL" }; }).sort((a, b) => a.soon - b.soon || b.full - a.full);
  const ok = pk.flatMap((p) => p.inc);
  return { pk, ok, live: pk.filter((p) => p.inc.length), blocked, lineKeys, claimStake, claimState, total: r2(ok.reduce((s, x) => s + claimStake(x), 0)), anyOff: Object.values(offC).some(Boolean) || Object.values(offL).some(Boolean) };
}
const Box3 = ({ st, onClick, label, disabled }) => (
  <button type="button" role="checkbox" aria-checked={st === "all" ? "true" : st === "some" ? "mixed" : "false"} aria-label={label} disabled={disabled} className={"ap-cb btn " + st} onClick={(ev) => { ev.stopPropagation(); onClick(); }}>{st === "all" ? <Check size={14} /> : st === "some" ? <Minus size={14} /> : null}</button>
);
/* The submission a procedure belongs to. For the demo, each claim has one submission. Illustrative. */
/* Submissions on a claim, newest first. Illustrative: some claims were resubmitted after a rejection or denial. */
const latestSubType = (d) => (d.appeal ? "Appeal" : (1 + (hashId(d.id) % 3)) > 1 ? "Corrected" : "Initial");
const subsOf = (d) => subsOf0(d, d.appeal);
const subsOf0 = (d, ap) => { const base0 = subsBase(d); if (!ap) return base0; return [{ date: mdy(ap.on || TODAY), method: base0[0].method, id: ap.id || "APL", status: ap.status === "Submitted" ? "Pending" : ap.status === "Won" ? "Paid" : "Denied", type: "Appeal" }, ...base0]; };
const subsBase = (d) => { const h = hashId(d.id), n = 1 + (h % 3), base = subOf(d); const m = base.method; return Array.from({ length: n }, (_, i) => ({ date: mdy(addDays(d.dos, 3 + (n - 1 - i) * 21)), method: i === 0 ? m : ["Fax", "Waystar", "Payer portal"][(h + i) % 3], id: String(83900000 + ((h + i * 7919) * 31) % 99999), status: i === 0 ? (d.denial ? "Denied" : "Paid") : i === 1 ? "Rejected" : "Denied" })); };
const subOf = (d) => ({ date: mdy(addDays(d.dos, 3)), method: { WAYSTAR: "Waystar", FAX: "Fax", PORTAL: "Payer portal" }[CL_METHOD[d.master] || "PORTAL"], id: String(83900000 + (hashId(d.id) * 31) % 99999) });
/* Lets the biller flag a claim they took out of a packet, so someone follows up */
const FlagCtx = React.createContext({ setFlag: () => {} });
/* Saved appeal package drafts and a way to resume them. Drafts never change a claim's status. */
const DraftsCtx = React.createContext({ drafts: [], resume: () => {} });
function FlagControl({ d }) {
  const { setFlag } = React.useContext(FlagCtx);
  return d.flag
    ? <span className="fl-on"><Flag size={14} aria-hidden="true" />Flagged<DsBtn kind="tertiary" onClick={(ev) => { ev.stopPropagation(); setFlag(d.id, false); }}>Undo</DsBtn></span>
    : <DsBtn kind="tertiary" className="fl-btn" title="Can't finish this claim now? Flag it so someone follows up" onClick={(ev) => { ev.stopPropagation(); setFlag(d.id, true); }} prefix={<Flag size={14} aria-hidden="true" />}>Flag for follow-up</DsBtn>;
}
/* The claims table: claim, then submission, then procedures, with checkboxes. Used in the modal and in Create Appeal Package. */
function ApClaimsTable({ p, m, t, setT, onOpenClaim }) {
  const [openC, setOpenC] = useState({});
  const [openS, setOpenS] = useState({}); /* procedures open under a submission */
  const [chg, setChg] = useState({}); /* claims where the biller is changing the submission */
  const allOpen = p.rows.length > 0 && p.rows.every((x) => openC[x.d.id]);
  const offC = t.offC || {}, offL = t.offL || {};
  const setClaims = (rows, off) => { const c = { ...offC }, l = { ...offL }; rows.forEach((x) => { c[x.d.id] = off; if (!off) m.lineKeys(x).forEach((z) => { delete l[z.key]; }); }); setT({ offC: c, offL: l }); };
  const toggleClaim = (x) => setClaims([x], m.claimState(x) !== "none");
  const toggleLine = (x, z) => { const l = { ...offL, [z.key]: !offL[z.key] }; const c = { ...offC }; if (offC[x.d.id]) { c[x.d.id] = false; m.lineKeys(x).forEach((y) => { l[y.key] = y.key !== z.key; }); } setT({ offC: c, offL: l }); };
  const allSt = p.rows.every((x) => m.claimState(x) === "all") ? "all" : p.rows.some((x) => m.claimState(x) !== "none") ? "some" : "none";
  /* Submissions table, Claims file 11033:75660: one row per submission (the latest one to this payer for each claim);
     expanding a row shows its procedures in a nested table */
  const METHOD_CODE = { WAYSTAR: "WAYSTAR", FAX: "FAX", PORTAL: "PORTAL" };
  return (
    <div className="sbt-wrap sba sb3" role="table" aria-label={`Submissions in ${p.master}, ${p.reason}`}>
      <div className="sb3-tbl">
        <div className="sb3-r th" role="row">
          <span className="sb3-act"><button type="button" className="apt-x" aria-expanded={allOpen} aria-label={allOpen ? "Collapse all submissions" : "Expand all submissions"} title={allOpen ? "Collapse all" : "Expand all"} onClick={() => setOpenC(allOpen ? {} : Object.fromEntries(p.rows.map((x) => [x.d.id, true])))}><ChevronsUpDown size={16} /></button></span>
          <span className="sb3-act"><Box3 st={allSt} onClick={() => setClaims(p.rows, allSt !== "none")} label="Include all submissions" /></span>
          <span>ID</span><span>Created</span><span>Submitted</span><span>Status</span><span className="n">Total Charges</span><span>Index</span><span>Payer</span><span>Member ID</span><span>Type</span><span>Method</span><span />
        </div>
        {p.rows.map((x) => { const st = m.claimState(x), isOpen = !!openC[x.d.id], subs = subsOf(x.d), sb = subs[0], h = hashId(x.d.id), dx = DX[h % DX.length][0]; return (
          <React.Fragment key={x.d.id}>
            <div className={"sb3-r" + (st === "none" ? " off" : "")} role="row">
              <span className="sb3-act"><button type="button" className="apt-x" aria-expanded={isOpen} aria-label={`Show procedures for ${x.d.id}`} onClick={() => setOpenC({ ...openC, [x.d.id]: !isOpen })}><ChevronRight size={16} className={isOpen ? "rot" : ""} /></button></span>
              <span className="sb3-act"><Box3 st={st} onClick={() => toggleClaim(x)} label={`Include the submission for ${x.d.id}`} /></span>
              <span className="sb3-id" title={`Claim ${x.d.id}`}>{onOpenClaim ? <button type="button" className="link" onClick={(ev) => { ev.stopPropagation(); onOpenClaim(x.d); }}>{"ARC" + String(sb.id).slice(-6)}</button> : "ARC" + String(sb.id).slice(-6)}</span>
              <span>{mdy(addDays(x.d.dos, 1 + (subs.length - 1) * 21))}</span>
              <span>{sb.date}</span>
              <span><span className={"sbt-st " + sb.status.toLowerCase()}>{sb.status === "Paid" ? <CheckCircle2 size={14} aria-hidden="true" /> : sb.status === "Pending" ? <ArrowLeftRight size={14} aria-hidden="true" /> : sb.status === "Rejected" ? <AlertOctagon size={14} aria-hidden="true" /> : <Ban size={14} aria-hidden="true" />}{sb.status}</span></span>
              <span className="n">{fmt(x.d.lines.reduce((a2, l) => a2 + l.billed, 0))}</span>
              <span><span className="cd-ix">Primary</span></span>
              <span className="sbt-pay" title={x.d.plan}>{x.d.plan.toUpperCase()}</span>
              <span>{"XQ" + String(h * 9973).slice(0, 7)}</span>
              <span>{sb.type || (subs.length > 1 ? "Corrected" : "Initial")}</span>
              <span>{METHOD_CODE[CL_METHOD[x.d.master]] || "PORTAL"}</span>
              <span>{st === "none" && <FlagControl d={x.d} />}</span>
            </div>
            {isOpen && (
              <div className="sb3-exp" role="region" aria-label={`Procedures on ${x.d.id}`}>
                <div className="sb3-in" role="table">
                  <div className="sb3-pr th" role="row"><span className="sb3-act"><Box3 st={st} onClick={() => setClaims([x], st !== "none")} label={st === "all" ? `Deselect all procedures on ${x.d.id}` : `Select all procedures on ${x.d.id}`} /></span><span>Codes</span><span>Diagnosis Pointers</span><span>Modifiers</span><span className="n">Unit Charge</span><span className="n">Unit Count</span><span className="n">Total Charge</span></div>
                  {x.d.lines.map((l, li) => { const b = lineBal(x.d, li), key = x.d.id + "|" + li, inc = b > 0 && !offC[x.d.id] && !offL[key]; return (
                    <div key={key} className={"sb3-pr" + (b > 0 ? "" : " na")} role="row">
                      <span className="sb3-act">{b > 0 ? <Box3 st={inc ? "all" : "none"} onClick={() => toggleLine(x, { key })} label={`Include ${l.cpt} on ${x.d.id}`} /> : <span title="Paid as expected, nothing to appeal" />}</span>
                      <span>{l.cpt}</span>
                      <span><span className="sb3-dx">{dx}</span> <span className="sb3-more">+1</span></span>
                      <span>{l.cq ? "GP, CQ" : "GP"}</span>
                      <span className="n">{fmt(l.billed / l.units)}</span>
                      <span className="n">{l.units}</span>
                      <span className="n">{fmt(l.billed)}</span>
                    </div>
                  ); })}
                </div>
              </div>
            )}
          </React.Fragment>
        ); })}
      </div>
    </div>
  );
}
/* What a packet is, in one line, under its title */
function packetExplain(p) {
  if (p.level === 2) return "Includes the denial letter from the first appeal and new supporting documents.";
  if (p.under) return p.why;
  const d = p.rows[0] && p.rows[0].d, carc = d ? carcOf(d) : "";
  return d && d.denial ? `Denied with ${carc}${CARC_INFO[carc] ? ", " + CARC_INFO[carc].label.toLowerCase() : ""}.` : "Paid below the expected amount.";
}
/* A packet card in the modal, built like the Submit Claims cards: include it, see why, and turn auto-appeal on or off */
function ApPacketCard({ p, m, t, setT, inLow }) {
  const offC = t.offC || {}, offL = t.offL || {}, autoOff = t.autoOff || {};
  const setClaims = (rows, off) => { const c = { ...offC }, l = { ...offL }; rows.forEach((x) => { c[x.d.id] = off; if (!off) m.lineKeys(x).forEach((z) => { delete l[z.key]; }); }); setT({ offC: c, offL: l }); };
  const auto = p.auto && !autoOff[p.key];
  const sw = p.auto && p.st !== "none" ? (
    <button type="button" role="switch" aria-checked={auto} className={"asw" + (auto ? " on" : "")} title={auto ? "Everything needed was found, so Athelas AI builds this packet for you" : "You choose the documentation for this packet in Materials"} onClick={() => setT({ autoOff: { ...autoOff, [p.key]: auto } })}>
      <span className="asw-k" aria-hidden="true" /><span className="asw-l">Auto-appeal</span>
    </button>
  ) : null;
  const chips = [
    <ClaimsChip rows={p.rows} amount={fmt(p.inc.length ? p.amt : p.full)} />,
    p.under && <DsTag color="Orange">Underpayment</DsTag>,
    p.under && p.rs.conf === "Low" && !inLow && <DsTag color="Neutral" title="The expected amount may be off for this plan, so this packet starts unselected">Low confidence</DsTag>,
  ];
  return (
    <ExceptionCard off={p.st === "none"} lead={<Box3 st={p.st} onClick={() => setClaims(p.rows, p.st !== "none")} label={`Include packet ${p.master}, ${p.reason}`} />}
      title={`${p.master}, ${p.reason}`} text={packetExplain(p)} textStart={<DueText p={p} />} rows={p.rows} chips={chips} action={sw}
      />
  );
}
/* "Your drafts", like a saved-items row: stacked icons, names, count, and Manage to resume one */
/* Short wording for why claims can't be appealed, with what to do next */
const ERR_COPY = [
  ["No payer decision yet", "No payer decision yet", "Appeal once the payer decides."],
  ["Payment is still being posted", "Payment still posting", "Appeal once the payment posts."],
  ["Not submitted to the payer yet", "Not submitted yet", "Submit the claim first."],
  ["Payer decision is inconclusive", "Decision inconclusive", "Check the EOB first."],
  ["Has submission errors", "Submission errors", "Fix the errors, then submit."],
  ["Balance needs review", "Balance needs review", "Review the balance first."],
  ["Appeal window closed", "Appeal window closed", "The payer no longer accepts appeals for these."],
  ["An appeal is already open", "Appeal already open", "Wait for the payer's response."],
  ["No balance remains", "No balance left", "Nothing left to recover."],
  ["Appeal won", "Appeal won", "Nothing left to recover."],
  ["Overpaid", "Overpaid", "The payer paid more than expected."],
];
const errCopy = (why) => { const f = ERR_COPY.find(([k]) => why.startsWith(k)); return f ? [f[1], f[2]] : [why, ""]; };
function AppealsDetail({ rows, o, set, title, desc }) {
  const tab = "send";
  const t = (o.t || {})[tab] || {};
  const setT = (p) => set({ t: { ...(o.t || {}), [tab]: { ...t, ...p } } });
  const m = apModel(rows, tab, t);
  const autoOff = t.autoOff || {};
  const nErr = Object.values(m.blocked).reduce((a, r) => a + r.length, 0);
  /* Claims file 10990:47235: Auto-Appeal and Needs Review collapsed, Errors open */
  const autoPk = m.pk.filter((p) => p.auto && !autoOff[p.key]), revPk = m.pk.filter((p) => !(p.auto && !autoOff[p.key]));
  const sec = (k, def, label, id, children) => { const open = o[k] !== undefined ? !!o[k] : def; return (
    <div className="ap-s" key={k}>
      <h4 className="ap-sh"><button type="button" className="ap-shb" aria-expanded={open} aria-controls={id} onClick={() => set({ [k]: !open })}><span className="ap-shi" aria-hidden="true"><ChevronDown size={18} className={open ? "" : "rot-n"} /></span>{label}</button></h4>
      {open && <div id={id} className="ap-pk-list">{children}</div>}
    </div>
  ); };
  return (
    <>
      <div className="ap-top"><h3 className="ad-title">{title}</h3>
        <div className="ds-seg" role="radiogroup" aria-label="Create packets">
          {[["reason", "By payer and reason"], ["claim", "One per claim"]].map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={(t.groupBy || "reason") === v} className={"ds-segb" + ((t.groupBy || "reason") === v ? " on" : "")} onClick={() => setT({ groupBy: v, autoOff: {} })}>{l}</button>)}
        </div>
      </div>
      {desc && <p className="ad-desc">{desc}</p>}
      {m.pk.length === 0 && !nErr && <div className="ad-why"><AlertTriangle size={16} aria-hidden="true" /><span>None of the selected claims can be appealed.</span></div>}
      <div className="ap-secs">
        {autoPk.length > 0 && sec("openAuto", false, `Auto-Appeal (${autoPk.length})`, "ap-auto", autoPk.map((p) => <ApPacketCard key={p.key} p={p} m={m} t={t} setT={setT} />))}
        {revPk.length > 0 && sec("openRev", false, `Needs Review (${revPk.length})`, "ap-rev", revPk.map((p) => <ApPacketCard key={p.key} p={p} m={m} t={t} setT={setT} />))}
        {nErr > 0 && sec("openErr", true, `Errors (${nErr})`, "ap-err", Object.entries(m.blocked).sort((a2, b2) => b2[1].length - a2[1].length).map(([why, rs]) => { const [ttl, hint] = errCopy(why); return (
          <div key={why} role="listitem" className="errc"><ExceptionCard lead={<AlertCircle size={18} className="errl-ic" aria-hidden="true" />} title={ttl} text={hint} rows={rs} badges={<ClaimsChip rows={rs} />} noFoot /></div>
        ); }))}
      </div>
    </>
  );
}

/* ============================================================
   Create Appeal Package: step 2 of Send Package and Underpayments.
   One card per packet with claims, documentation, cover letter and payer form.
   Open Package shows a side panel with the package preview, documents and claims.
   ============================================================ */
const DOC_TABS = [["all", "All"], ["Patient", "Patient"], ["Chart Note", "Chart Note"], ["Medical File", "Medical File"], ["Fax", "Fax"], ["Other", "Other"]];
const docTabOf = (cat) => (["Patient", "Chart Note", "Medical File", "Fax"].includes(cat) ? cat : "Other");
/* Illustrative documents, the same every time */
function packetDocs(p, mode) {
  const pay = p.master.split(" ").slice(0, 2).join("_");
  const rs = rateSrc(p.master), useContract = !p.under || rs.src === "contract";
  const docs = useContract ? [{ id: "contract-full", name: `${pay}_Provider_Agreement_2024.pdf`, cat: "Contract", up: "03/02/2024" }, { id: "contract", name: `${pay}_Agreement_2024_excerpt.pdf`, cat: "Contract", up: "11/16/2026" }] : [{ id: "rate-ev", name: `${rs.doc}_${pay}.pdf`, cat: "Other", up: mdy(TODAY), ai: true }];
  if (p.under && useContract) docs.push({ id: "fee", name: `${pay}_Fee_Schedule_2026.pdf`, cat: "Contract", up: "11/16/2026" });
  if (p.under) docs.push({ id: "var", name: `Variance_worksheet_${slug(p.reason)}.pdf`, cat: "Other", up: mdy(TODAY), ai: true });
  p.rows.forEach((x, i) => {
    docs.push({ id: "835-" + x.d.id, name: `835-${702301 + hashId(x.d.id) % 9000}_${x.d.id}.pdf`, cat: "Remittance", up: mdy(x.d.remitDate || TODAY) });
    if (!p.under) docs.push({ id: "note-" + x.d.id, name: `Chart_note_${x.d.id}.pdf`, cat: "Chart Note", up: mdy(x.d.dos) });
    if (!p.under && i < 3) docs.push({ id: "mr-" + x.d.id, name: `Medical_record_${x.d.id}.pdf`, cat: "Medical File", up: mdy(x.d.dos) });
    if (x.d.denial) docs.push({ id: "eob-" + x.d.id, name: `EOB_denial_${x.d.id}.pdf`, cat: "Fax", up: mdy(x.d.remitDate) });
    if (x.d.pattern === "den-pa" && i < 6) docs.push({ id: "pa-" + x.d.id, name: `Prior_auth_${x.d.id}.pdf`, cat: "Patient", up: mdy(x.d.dos) });
    if (x.d.pattern === "den-doc" || x.d.pattern === "den-mr") docs.push({ id: "mr2-" + x.d.id, name: `Medical_record_${x.d.id}.pdf`, cat: "Medical File", up: mdy(x.d.dos) });
    if (p.level === 2) docs.push({ id: "den-" + x.d.id, name: `Appeal_denial_${x.d.id}.pdf`, cat: "Fax", up: mdy(x.d.appeal && x.d.appeal.on ? x.d.appeal.on : TODAY) });
  });
  return docs;
}
const EXPLAIN = {
  pta: "Contract pays PTA services at 100% of the rate. The payer reduced CQ lines to 85%.",
  escalator: "The 2026 contract escalator was not applied. The payer paid the 2025 rate.",
  bundling: "The payer bundled 97530 with 97110. The contract pays both codes separately.",
  "den-doc": "The payer asked for documentation. The attached medical records support each service.",
  "den-pa": "Prior authorization was approved before these visits. The approvals are attached.",
  "den-max": "These visits fall within the plan year benefit maximum.",
  "den-mr": "The requested medical records are attached for each claim.",
};
/* values used by the cover letter and the payer form, the same every time */
function packetValues(p) {
  const r = p.rows.map((x) => x.d), dos = r.map((d) => d.dos).sort(), rem = r.map((d) => d.remitDate).sort();
  const range = (a) => (a.length ? mdy(a[0]) + (a.length > 1 && a[0] !== a[a.length - 1] ? " to " + mdy(a[a.length - 1]) : "") : "");
  const cpts = [...new Set(r.flatMap((d) => d.lines.filter((l, i) => lineBal(d, i) > 0).map((l) => l.cpt)))];
  const pay = p.master.split(" ").slice(0, 2).join("_"), first = r[0];
  return {
    payer: p.master, plan: first.plan, level: p.level === 2 ? "Second-level appeal" : "First-level appeal", claims: String(r.length), amount: fmt(p.amt),
    dos: range(dos), remit: range(rem), cpts: cpts.join(", "), contract: `${pay}_Agreement_2024_excerpt.pdf, Section 3.2`,
    date: mdy(TODAY), deadline: mdy(addDays(TODAY, p.soon === 999 ? 90 : p.soon)),
    ids: r.slice(0, 3).map((d) => d.id).join(", ") + (r.length > 3 ? ` and ${r.length - 3} more` : ""),
    explain: (p.level === 2 ? "The first appeal was denied. " : "") + (EXPLAIN[first.pattern] || "The payment does not match the contract."),
    provider: "Cascade Physical Therapy", tin: "12-3456789 / 1234567890", contact: "Appeals Team", phone: "(860) 555-0187", address: "100 Main Street, Suite 200, Hartford, CT 06103",
  };
}
function letterText(p, ctx) {
  const v = packetValues(p), n = p.rows.length, den = !!p.rows[0].d.denial;
  const subj = den ? "Appeal of denied claims" : p.level === 2 ? "Second-level appeal" : "Underpayment dispute";
  const askLine = `Please reprocess these claims ${den ? "and pay them" : "at the contracted rate and remit the difference"} within 30 days.`;
  const extra = (ctx || "").trim() ? `\n\n${ctx.trim()}` : "";
  return `Re: ${subj}, ${n} ${cc(n)}\n\nTo the Provider Disputes Department, ${v.payer}:\n\n${v.explain}${extra}\n\nAn itemized worksheet lists each claim, remittance, ${den ? "billed amount and denial reason" : "contracted amount, paid amount, and shortfall"}. Total ${den ? "in dispute" : "shortfall"}: ${v.amount}.\n\n${askLine} Supporting documents are attached.\n\n${v.provider}, Revenue Cycle`;
}
/* Claim submission shown as a document, like the claim's submission view. Illustrative values, fixed per claim. */
const DX = [["M25.512", "Pain in left shoulder"], ["M54.50", "Low back pain, unspecified"], ["M25.561", "Pain in right knee"], ["S83.511A", "Sprain of ACL of right knee, initial"]];
const LONG_DATE = (s) => { const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return `${m[Number(s.slice(5, 7)) - 1]} ${Number(s.slice(8, 10))}, ${s.slice(0, 4)}`; };
const CdSec = ({ k, title, closed, toggle, children }) => (
  <div className="cd-sec">
    <button type="button" className="cd-sh" aria-expanded={!closed[k]} onClick={() => toggle(k)}><ChevronDown size={14} className={closed[k] ? "rot-n" : ""} aria-hidden="true" />{title}</button>
    {!closed[k] && children}
  </div>
);
/* rows are written in two-column pairs; in one column the left side comes first, then the right */
const CdGrid = ({ rows, pairs = true }) => <div className="cd-grid">{(pairs ? [...rows.filter((_, i) => i % 2 === 0), ...rows.filter((_, i) => i % 2 === 1)] : rows).map(([k, v], i) => <div key={k + i} className="cd-kv"><span>{k}</span><span>{v || "\u2013"}</span></div>)}</div>;
function ClaimDoc({ d }) {
  const [closed, setClosed] = useState({});
  const toggle = (k) => setClosed((c) => ({ ...c, [k]: !c[k] }));
  const h = hashId(d.id), [first, last] = d.name.split(" ");
  const st = d.denial ? (d.denial.kind === "partial" ? "Partially denied" : "Denied") : "Paid";
  const dob = `${String(1 + (h % 12)).padStart(2, "0")}/${String(1 + (h % 27)).padStart(2, "0")}/${1950 + (h % 50)}`;
  const zip = String(10000 + (h * 7) % 89999), dx = DX[h % DX.length], spouse = h % 4 === 0;
  const npi = (s) => String(1000000000 + (hashId(s) * 104729) % 899999999);
  const method = { WAYSTAR: "Waystar", FAX: "Fax", PORTAL: "Payer portal" }[CL_METHOD[d.master] || "PORTAL"];
  return (
    <article className="cd" aria-label={`Claim ${d.id} submission`}>
      <h2 className="cd-date">{LONG_DATE(d.remitDate || TODAY)}</h2>
      <div className="cd-meta">
        <div><span>Status</span><span className={"cd-st" + (d.denial ? " den" : "")}>{d.denial ? <X size={14} aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}{st}</span></div>
        <div><span>Index</span><span className="cd-ix">Primary</span></div>
        <div><span>Method</span><b>{method}</b></div>
        <div><span>Form Type</span><b>CMS</b></div>
        <div><span>Submitted By</span><b>{personOf(d.assignee) ? personOf(d.assignee).name : "Unknown"}</b></div>
        <div><span>Submission ID</span><b>{83900000 + (h * 31) % 99999}</b></div>
      </div>
      <h3 className="cd-h">Basic Information</h3>
      <CdSec k="pt" title="Patient" closed={closed} toggle={toggle}><CdGrid rows={[["First Name", first.toUpperCase()], ["Address Line 1", `PO BOX ${100 + (h % 800)}`], ["Middle Name", ""], ["Address Line 2", ""], ["Last Name", (last || "").toUpperCase()], ["City", d.facility.toUpperCase()], ["Date of Birth", dob], ["State", d.state || "CT"], ["Gender", h % 2 ? "Female" : "Male"], ["ZIP Code", zip]]} /></CdSec>
      <CdSec k="ins" title="Insurances" closed={closed} toggle={toggle}>
        <CdGrid rows={[["Name", d.plan.toUpperCase()], ["Policy Number", "XQ" + String(h * 9973).slice(0, 9)], ["Group Name", ""], ["Group Number", String(80000 + (h % 900))], ["Relationship", spouse ? "Spouse" : "Self"]]} />
        {spouse && <div className="cd-sub"><b>Subscriber Information</b><CdGrid rows={[["First Name", FIRST[h % FIRST.length].toUpperCase()], ["Address Line 1", `PO BOX ${100 + (h % 800)}`], ["Last Name", (last || "").toUpperCase()], ["City", d.facility.toUpperCase()], ["Date of Birth", `06/0${1 + (h % 8)}/19${70 + (h % 25)}`], ["State", d.state || "CT"], ["Gender", h % 2 ? "Male" : "Female"], ["ZIP Code", zip]]} /></div>}
      </CdSec>
      <CdSec k="pr" title="Providers" closed={closed} toggle={toggle}><CdGrid pairs={false} rows={[["Rendering Provider", d.provider], ["NPI", npi(d.provider)], ["Billing Provider", "Cascade Physical Therapy"], ["Billing NPI", npi("billing")], ["Taxonomy", "225100000X"], ["Tax ID", "**-***" + String(1000 + (h % 8999))]]} /></CdSec>
      <CdSec k="fac" title="Facility" closed={closed} toggle={toggle}><CdGrid rows={[["Facility Name", d.facility], ["Address Line 1", `${100 + (h % 900)} MAIN ST`], ["Place of Service Code", "11"], ["Address Line 2", ""], ["Admission Date", ""], ["City", d.facility.toUpperCase()], ["Discharge Date", ""], ["State", d.state || "CT"], ["NPI", npi(d.facility)], ["ZIP Code", zip]]} /></CdSec>
      <h3 className="cd-h">Procedure Information</h3>
      <CdSec k="dos" title="Date of Service" closed={closed} toggle={toggle}><div className="cd-grid one"><div className="cd-kv"><span>Date of Service</span><span>{mdy(d.dos)}</span></div></div></CdSec>
      <CdSec k="dx" title="Diagnoses" closed={closed} toggle={toggle}><div className="cd-tbl"><div className="cd-tr th two"><span>Code</span><span>Description</span></div><div className="cd-tr two"><span>{dx[0]}</span><span>{dx[1]}</span></div></div></CdSec>
      <CdSec k="px" title="Procedures" closed={closed} toggle={toggle}>
        <div className="cd-tbl">
          <div className="cd-tr th"><span>Procedure</span><span>Modifiers</span><span>Diagnoses</span><span className="n">Unit Charge</span><span className="n">Count</span><span className="n">Total Charge</span><span className="n">Paid</span></div>
          {d.lines.map((l, i) => <div key={i} className="cd-tr"><span>{l.cpt}</span><span>GP{l.cq ? ", CQ" : ""}</span><span>{dx[0]}</span><span className="n">{fmt(l.billed / l.units)}</span><span className="n">{l.units}</span><span className="n">{fmt(l.billed)}</span><span className="n">{fmt(l.paid)}</span></div>)}
          <div className="cd-tot">Total Charges: <b>{fmt(d.billed || d.lines.reduce((s, l) => s + l.billed, 0))}</b></div>
        </div>
      </CdSec>
      <h3 className="cd-h">Additional Claim Details</h3>
      <CdSec k="add" title="Additional Information" closed={closed} toggle={toggle}><CdGrid rows={[["Accident Date", ""], ["Illness Date", ""], ["Initial Treatment Date", mdy(addDays(d.dos, -(60 + (h % 90))))], ["Claim Control Number", ""], ["Claim Filing Code", d.master.includes("Blue") ? "BL" : "CI"], ["CLIA Number", ""], ["Claim Frequency Code", "1"], ["Additional Info", ""]]} /></CdSec>
    </article>
  );
}

function ClaimMini({ rows, onOpen }) {
  return (
    <div className="apt">
      <div className="apt-h"><span className="apt-c">Claim</span><span className="apt-v">At stake</span></div>
      {rows.map((x) => { const n = x.d.lines.filter((l, i) => lineBal(x.d, i) > 0).length; return <div key={x.d.id} className="apt-r"><span className="apt-c">{onOpen ? <button type="button" className="link" onClick={(ev) => { ev.stopPropagation(); onOpen(x.d); }}>{x.d.id}</button> : x.d.id}<span className="apt-s"> {n} {n === 1 ? "procedure" : "procedures"}</span></span><span className="apt-v">{fmt(fullBal(x.d))} at stake</span></div>; })}
    </div>
  );
}
function DocTable({ docs, off, onToggle, onAll, onOpen, onUpload, manual, uploadInBar }) { /* manual: the biller picks, so no AI tags and unselected rows are not greyed */
  const [tab, setTab] = useState("all"), [q, setQ] = useState(""), [search, setSearch] = useState(false);
  const list = docs.filter((d) => (tab === "all" || docTabOf(d.cat) === tab) && (!q || d.name.toLowerCase().includes(q.toLowerCase())));
  const on = list.filter((d) => !off[d.id]).length, st = on === list.length && list.length ? "all" : on ? "some" : "none";
  return (
    <div className="bd-docs">
      <div className="bd-tabs">
        <div className="bd-tl" role="tablist" aria-label="Document type">{DOC_TABS.map(([v, l]) => <button key={v} type="button" role="tab" aria-selected={tab === v} className={"bd-t" + (tab === v ? " on" : "")} onClick={() => setTab(v)}>{l}</button>)}</div>
        {uploadInBar && <label className="dsbtn neutral s uc-rep"><Upload size={16} aria-hidden="true" />Upload<input type="file" multiple onChange={(ev) => { onUpload([...ev.target.files].map((f) => f.name)); ev.target.value = ""; }} aria-label="Upload documents" /></label>}
        {search ? <span className="tf-f bd-q"><input autoFocus value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search files" aria-label="Search files" onBlur={() => { if (!q) setSearch(false); }} /></span> : <button type="button" className="dsm-x" aria-label="Search files" onClick={() => setSearch(true)}><Search size={16} /></button>}
      </div>
      <div className="bd-tbl" role="table" aria-label="Documents" tabIndex={0}>
        <div className="bd-r h" role="row"><Box3 st={st} label="Include all files" onClick={() => onAll(list.map((d) => d.id), st !== "none")} /><span>File</span><span>Category</span><span>Uploaded</span></div>
        {list.map((d) => (
          <div key={d.id} className={"bd-r" + (off[d.id] && !manual ? " off" : "")} role="row">
            <Box3 st={off[d.id] ? "none" : "all"} label={`Include ${d.name}`} onClick={() => onToggle(d.id)} />
            <span className="bd-f"><span className="bd-pdf">PDF</span><button type="button" className="link" onClick={() => onOpen(d)}>{d.name}</button>{d.ai && !manual && <span className="bd-ai"><Sparkles size={12} aria-hidden="true" />AI</span>}</span>
            <span>{d.cat}</span><span>{d.up}</span>
          </div>
        ))}
        {!list.length && <div className="bd-r"><span /><span className="apt-s">No files here.</span></div>}
      </div>
    </div>
  );
}
/* "+N" button that lists the rest of the documentation pills */
/* Outlined Text Field (Design System 3.0, node 67:9774): label above, 36px box, helper text below.
   Types used here: text, date, currency, select, phone and area (Text Area – Outline). */
let DSF_N = 0; /* unique ids for labels */
/* Search Field – Outline (Design System 3.0, node 70:14411), size S, used without its label */
function DsField({ label, value, onChange, type = "text", options, disabled, wide, helper, error, rows = 3 }) {
  const id = useMemo(() => "dsf-" + slug(label) + "-" + (++DSF_N), []);
  const ch = (v) => onChange && onChange(v);
  const box = "dsf-box" + (type === "area" ? " area" : "") + (type === "phone" ? " phone" : "");
  let control;
  if (type === "area") control = <textarea id={id} rows={rows} value={value} disabled={disabled} onChange={(e) => ch(e.target.value)} />;
  else if (type === "select") control = <><select id={id} value={value} disabled={disabled} onChange={(e) => ch(e.target.value)}>{(options || [value]).map((o) => <option key={o}>{o}</option>)}</select><ChevronDown size={18} className="dsf-ic" aria-hidden="true" /></>;
  else if (type === "currency") control = <><span className="dsf-pre" aria-hidden="true">$</span><input id={id} inputMode="decimal" value={String(value).replace(/^\$/, "")} disabled={disabled} onChange={(e) => ch("$" + e.target.value.replace(/[^0-9.,]/g, ""))} /></>;
  else if (type === "phone") control = <><span className="dsf-region" aria-label="Region United States"><span aria-hidden="true">🇺🇸</span><ChevronDown size={16} aria-hidden="true" /></span><input id={id} type="tel" value={value} disabled={disabled} onChange={(e) => ch(e.target.value)} /></>;
  else control = <><input id={id} value={value} disabled={disabled} onChange={(e) => ch(e.target.value)} />{type === "date" && <Calendar size={18} className="dsf-ic" aria-hidden="true" />}</>;
  return (
    <div className={"dsf" + (wide ? " wide" : "") + (error ? " err" : "") + (disabled ? " dis" : "")}>
      <label className="dsf-l" htmlFor={id}>{label}</label>
      <div className={box}>{control}</div>
      {(helper || error) && <span className="dsf-h">{error || helper}</span>}
    </div>
  );
}
function AiNote({ text }) {
  const [fb, setFb] = useState(null);
  return (
    <div className="ain"><Sparkles size={18} aria-hidden="true" /><span>{text}</span><span className="grow" />
      <button type="button" className={"bd-fbb" + (fb === "up" ? " on" : "")} aria-pressed={fb === "up"} aria-label="Helpful" onClick={() => setFb(fb === "up" ? null : "up")}><ThumbsUp size={16} /></button>
      <button type="button" className={"bd-fbb" + (fb === "down" ? " on" : "")} aria-pressed={fb === "down"} aria-label="Not helpful" onClick={() => setFb(fb === "down" ? null : "down")}><ThumbsDown size={16} /></button>
    </div>
  );
}
function SubCard({ title, right, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={"sbc" + (open ? " open" : "")}>
      <div className="sbc-h"><button type="button" className="sbc-t" aria-expanded={open} onClick={() => setOpen(!open)}><ChevronRight size={16} className={open ? "rot" : ""} aria-hidden="true" />{title}</button>{right}</div>
      {open && <div className="sbc-b">{children}</div>}
    </div>
  );
}
const FORM_TYPES = ["Provider payment dispute form", "Provider reconsideration request", "Second-level appeal request"];
/* PDF viewer with a toolbar: zoom, page navigation and download. Pages scroll inside the viewer. */
function PdfViewer({ pages, name, onDownload }) {
  const [zoom, setZoom] = useState(100), [pg, setPg] = useState(0);
  const box = useRef(null), refs = useRef([]);
  const n = pages.length;
  const go = (i) => { const k = Math.max(0, Math.min(n - 1, i)); setPg(k); const el = refs.current[k]; if (el && box.current) box.current.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" }); };
  const onScroll = () => { const b = box.current; if (!b) return; let cur = 0; refs.current.forEach((el, i) => { if (el && el.offsetTop - b.scrollTop <= b.clientHeight / 3) cur = i; }); setPg(cur); };
  return (
    <div className="pdf">
      <div className="pdf-bar pdf-bar2" role="toolbar" aria-label={`${name} controls`}>
        <span className="pdf-grp">
          <button type="button" className="pdf-ib ring" aria-label="Previous page" disabled={pg === 0} onClick={() => go(pg - 1)}><ChevronLeft size={18} /></button>
          <span className="pdf-pg">{pg + 1} of {n}</span>
          <button type="button" className="pdf-ib ring" aria-label="Next page" disabled={pg >= n - 1} onClick={() => go(pg + 1)}><ChevronRight size={18} /></button>
        </span>
        <span className="pdf-grp">
          <button type="button" className="pdf-ib" aria-label="Zoom out" title="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(zoom - 10)}><ZoomOut size={20} /></button>
          <select className="pdf-zs" aria-label="Zoom" value={[50, 75, 100, 125, 150, 200].includes(zoom) ? zoom : ""} onChange={(ev) => setZoom(Number(ev.target.value))}>{!([50, 75, 100, 125, 150, 200].includes(zoom)) && <option value="">{zoom}%</option>}{[50, 75, 100, 125, 150, 200].map((z) => <option key={z} value={z}>{z}%</option>)}</select>
          <button type="button" className="pdf-ib" aria-label="Zoom in" title="Zoom in" disabled={zoom >= 200} onClick={() => setZoom(zoom + 10)}><ZoomIn size={20} /></button>
        </span>
        <span className="pdf-grp">
          <button type="button" className="pdf-ib" aria-label={`Download ${name}`} title="Download" onClick={onDownload}><Download size={20} /></button>
          <button type="button" className="pdf-ib" aria-label="Print" title="Print" onClick={() => window.print()}><Printer size={20} /></button>
          <button type="button" className="pdf-ib" aria-label="More options" title="More options"><MoreVertical size={20} /></button>
        </span>
      </div>
      <div className="pdf-scroll" ref={box} onScroll={onScroll}>
        {pages.map((p, i) => (
          <section key={i} ref={(el) => { refs.current[i] = el; }} className="pdf-page" style={{ zoom: zoom / 100 }} aria-label={`Page ${i + 1}: ${p.title}`}>
            {p.body}
            <span className="pdf-num">{i + 1} / {n}</span>
          </section>
        ))}
      </div>
    </div>
  );
}
const saveText = (file, text) => { const b = new Blob([text], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
/* One page for a packet document, with content that fits its type. Illustrative. */
function DocPage({ d, p }) {
  const claim = p.rows.find((x) => d.id.endsWith(x.d.id));
  return (
    <div className="pg">
      <div className="pg-h"><b>{d.name}</b><span>{d.cat}, uploaded {d.up}</span></div>
      {d.cat === "Remittance" && claim ? (
        <>
          <p>Electronic remittance advice (835) for {claim.d.id}, {p.master}.</p>
          <div className="pg-t"><div className="pg-r th"><span>CPT</span><span>Units</span><span className="n">Billed</span><span className="n">Paid</span><span>CARC</span></div>
            {claim.d.lines.map((l, i) => <div key={i} className="pg-r"><span>{l.cpt}</span><span>{l.units}</span><span className="n">{fmt(l.billed)}</span><span className="n">{fmt(l.paid)}</span><span>{lineBal(claim.d, i) > 0 ? carcOf(claim.d) : ""}</span></div>)}
          </div>
        </>
      ) : d.cat === "Contract" ? (
        <><p><b>Section 3.2, Reimbursement.</b> Payer shall reimburse covered services at the rates in Exhibit A. Services by a physical therapist assistant are paid at 100% of the contracted rate. Rates increase each January 1 by the escalator in Exhibit B.</p><div className="pg-lines" aria-hidden="true">{[90, 96, 72, 88, 60].map((w, i) => <i key={i} style={{ width: w + "%" }} />)}</div></>
      ) : (
        <><p>{d.cat === "Chart Note" ? "Visit note: patient seen for therapy as planned. Treatment, minutes and response documented." : d.cat === "Medical File" ? "Medical record excerpt with plan of care, goals and visit history." : d.cat === "Fax" ? "Payer correspondence received by fax." : "Supporting document."}</p><div className="pg-lines" aria-hidden="true">{[94, 88, 97, 70, 85, 92, 64].map((w, i) => <i key={i} style={{ width: w + "%" }} />)}</div></>
      )}
    </div>
  );
}

/* ============================================================
   Review and send, for many packets: each packet gets a send method, a packet order
   (drag or arrow keys) and an activity log. Evolved from the single-claim review in the Claims file.
   ============================================================ */
const SEND_METHODS = [["mail", "Paper mail"], ["fax", "Fax"], ["email", "Email"], ["portal", "Payer portal"], ["download", "Download only"]];
const PAYER_CONTACT = {
  "Summit Care Alliance": { address: "PO Box 30432", city: "Hartford", state: "CT", zip: "06101", fax: "(860) 555-0190", email: "appeals@summitcare.example" },
  "Cascadia Mutual Health": { address: "PO Box 4410", city: "Portland", state: "OR", zip: "97208", fax: "(503) 555-0122", email: "disputes@cascadia.example" },
  "Keystone Health Partners": { address: "PO Box 8820", city: "Harrisburg", state: "PA", zip: "17105", fax: "(717) 555-0164", email: "appeals@keystone.example" },
  "Illinois Blue Shield": { address: "PO Box 805107", city: "Chicago", state: "IL", zip: "60680", fax: "(312) 555-0118", email: "appeals@ilbs.example" },
  "Wellmark Blue Cross Blue Shield of Iowa": { address: "PO Box 9232", city: "Des Moines", state: "IA", zip: "50306", fax: "(515) 555-0177", email: "appeals@wellmark.example" },
  "Iowa Blue Shield": { address: "PO Box 1290", city: "Des Moines", state: "IA", zip: "50305", fax: "(515) 555-0131", email: "appeals@iabs.example" },
};
const defaultMethod = (p) => ({ FAX: "fax", WAYSTAR: "portal", PORTAL: "portal" }[p.method] || "mail");
const sendIssue = (v) => (!v.m ? "Choose how to send it" : v.m === "mail" && !(v.address && v.city && v.state && v.zip) ? "Needs a mailing address" : v.m === "fax" && !(v.fax || "").replace(/\D/g, "").length ? "Needs a fax number" : v.m === "email" && !/.+@.+\..+/.test(v.email || "") ? "Needs an email address" : null);
/* Illustrative sending costs for the site: postage and printing for mail, per page for fax */
const sendCost = (v, pages) => (v.m === "mail" ? r2(0.85 + 0.06 * pages) : v.m === "fax" ? r2(0.12 * pages) : 0);
const sendLabel = (v, p) => (v.m === "auto" ? `Auto-appeal through ${v.via}` : v.m === "mail" ? `Paper mail to ${v.address}, ${v.city}` : v.m === "fax" ? `Fax to ${v.fax}` : v.m === "email" ? `Email to ${v.email}` : v.m === "portal" ? `${p.method === "WAYSTAR" ? "Waystar" : "Payer portal"} upload` : "Download only, you send it");
function ReviewPacket({ p, v, setV, items, moveItem, activity, open, toggle }) {
  const [drag, setDrag] = useState(null);
  const issue = sendIssue(v);
  const totalPages = items.reduce((s, it) => s + it.pages, 0);
  const cost = sendCost(v, totalPages);
  return (
    <div className="rv">
      <div className="rv-sec">
        <button type="button" className="rv-h" aria-expanded={open.send} onClick={() => toggle("send")}><ChevronRight size={16} className={open.send ? "rot" : ""} aria-hidden="true" /><b>Send by</b>{!v.m ? null : issue ? <span className="xc-held">{issue}</span> : <span className="rv-sub">{v.m === "portal" ? (p.method === "WAYSTAR" ? "Waystar" : "Payer portal") : SEND_METHODS.find((x) => x[0] === v.m)[1]}{cost ? `, ${fmt(cost)}` : ""}</span>}</button>
        {open.send && (
          <div className="rv-b"><div className="rv-grid" role="radiogroup" aria-label={`Send ${p.master} packet by`}>
            {SEND_METHODS.map(([m, l]) => (
              <div key={m} className="rv-opt">
                <button type="button" role="radio" aria-checked={v.m === m} className={"adj-r pr-r" + (v.m === m ? " on" : "")} onClick={() => setV({ m })}>
                  <span className={"pr-rd" + (v.m === m ? " on" : "")} aria-hidden="true" />
                  <span className="adj-l col"><span>{l}{m === defaultMethod(p) && <span className="adj-sug">Payer default</span>}</span><span className="adj-d">{m === "mail" ? "Printed and mailed to the payer's appeals address." : m === "fax" ? "Faxed to the payer's appeals line." : m === "email" ? "Sent as a PDF attachment." : m === "portal" ? `Uploaded to ${p.method === "WAYSTAR" ? "Waystar" : "the payer portal"} for you.` : "Download the PDF and send it yourself."}</span></span>
                </button>
              </div>
            ))}
          </div>
                {v.m === "mail" && <div className="fxg rv-in"><DsField label="Address" value={v.address || ""} onChange={(x) => setV({ address: x })} wide /><DsField label="City" value={v.city || ""} onChange={(x) => setV({ city: x })} /><DsField label="State" value={v.state || ""} onChange={(x) => setV({ state: x })} /><DsField label="ZIP code" value={v.zip || ""} onChange={(x) => setV({ zip: x })} /></div>}
                {v.m === "fax" && <div className="fxg rv-in"><DsField label="Fax number" type="phone" value={v.fax || ""} onChange={(x) => setV({ fax: x })} error={issue} /></div>}
                {v.m === "email" && <div className="fxg rv-in"><DsField label="Email" value={v.email || ""} onChange={(x) => setV({ email: x })} error={issue} /></div>}
            {cost > 0 && !issue && <div className="ds-alert info" role="note"><Info size={16} aria-hidden="true" /><span><b>{fmt(cost)}</b> {v.m === "mail" ? "covers postage and printing to mail this packet." : "covers the per-page fax fee for this packet."} Illustrative cost.</span></div>}
          </div>
        )}
      </div>
      <div className="rv-sec">
        <button type="button" className="rv-h" aria-expanded={open.order} onClick={() => toggle("order")}><ChevronRight size={16} className={open.order ? "rot" : ""} aria-hidden="true" /><b>Packet order</b><span className="rv-sub">{items.length} files, {totalPages} pages</span></button>
        {open.order && (
          <div className="rv-b">
            <div className="rv-tbl" role="table" aria-label="Packet order">
              <div className="rv-r th" role="row"><span /><span>#</span><span>File</span><span className="n">Pages</span><span className="n">Size</span></div>
              {items.map((it, i) => (
                <div key={it.id} role="row" className={"rv-r" + (drag === it.id ? " drag" : "")} draggable onDragStart={() => setDrag(it.id)} onDragEnd={() => setDrag(null)} onDragOver={(ev) => ev.preventDefault()} onDrop={() => { if (drag) moveItem(drag, i); setDrag(null); }}>
                  <button type="button" className="rv-grip" aria-label={`Move ${it.name}. Use the up and down arrows.`} title="Drag to reorder" onKeyDown={(ev) => { if (ev.key === "ArrowUp" || ev.key === "ArrowDown") { ev.preventDefault(); const to = i + (ev.key === "ArrowUp" ? -1 : 1); if (to >= 0 && to < items.length) { moveItem(it.id, to); setTimeout(() => { const g = document.querySelectorAll(`[data-rv="${slug(p.key)}"] .rv-grip`)[to]; if (g) g.focus(); }, 0); } } }}><GripVertical size={16} /></button>
                  <span className="rv-n">{i + 1}</span>
                  <span className="bd-f"><span className="bd-pdf">PDF</span><span className="rv-fn">{it.name}</span></span>
                  <span className="n">{it.pages}</span><span className="n">{it.size}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="rv-sec">
        <button type="button" className="rv-h" aria-expanded={open.act} onClick={() => toggle("act")}><ChevronRight size={16} className={open.act ? "rot" : ""} aria-hidden="true" /><b>Activity</b><span className="rv-sub">{activity.length} events</span></button>
        {open.act && (
          <ol className="rv-log">
            {activity.map((a, i) => <li key={i}><span className={"rv-dot" + (a.ai ? " ai" : "")} aria-hidden="true">{a.ai ? <Sparkles size={12} /> : <span />}</span><span className="rv-lt"><b>{a.who}</b> {a.what}</span><span className="rv-time">{a.when}</span></li>)}
          </ol>
        )}
      </div>
    </div>
  );
}

/* Drag handle on a column edge. Drag with the mouse, or focus it and use the left and right arrows. */
function ColResizer({ label, value, min, max, onChange, side = "right" }) {
  const start = (ev) => {
    ev.preventDefault(); const x0 = ev.clientX, v0 = value;
    const move = (e) => onChange(Math.max(min, Math.min(max, v0 + (side === "right" ? 1 : -1) * (e.clientX - x0))));
    const up = () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); document.body.style.cursor = ""; };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up); document.body.style.cursor = "col-resize";
  };
  return <span className={"colrs colrs-" + side} role="separator" aria-orientation="vertical" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={min} aria-valuemax={max} tabIndex={0} onMouseDown={start} onDoubleClick={() => onChange(null)} title="Drag to resize, double-click to reset" onKeyDown={(ev) => { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); const d = (ev.key === "ArrowRight" ? 1 : -1) * (side === "right" ? 1 : -1) * 24; onChange(Math.max(min, Math.min(max, value + d))); } }} />;
}
/* Button (Design System 3.0, node 3:25). Types: primary, secondary, tertiary, destructive-tertiary, neutral. Sizes s (28px) and m (36px). */
function DsBtn({ kind = "primary", size = "s", children, prefix, suffix, className = "", ...rest }) {
  return <button type="button" className={`dsbtn ${kind} ${size} ${className}`} {...rest}>{prefix}{children}{suffix}</button>;
}
/* Page control that shows where you are and jumps to any packet */
/* Step control from the Claims file Page Navigation (10947:241279): "1 of 2: Materials" with a menu of steps and their status */
function StepJump({ steps, current, onPick }) {
  const [open, setOpen] = useState(false);
  const ref = usePop(open, () => setOpen(false));
  const i = Math.max(0, steps.findIndex((x) => x.k === current));
  return (
    <span className="popwrap" ref={ref} onKeyDown={(ev) => { if (open && ev.key === "Escape") { ev.stopPropagation(); setOpen(false); } }}>
      <DsBtn kind="neutral" className="sj" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} suffix={<span className="sj-caret" aria-hidden="true" />}>{i + 1} of {steps.length}: {steps[i].l}</DsBtn>
      {open && (
        <div className="menu sj-menu" role="menu" aria-label="Steps">
          {steps.map((x, k) => (
            <button key={x.k} type="button" role="menuitem" disabled={x.off} aria-current={x.k === current ? "step" : undefined} className={"sj-i" + (x.k === current ? " on" : "")} onClick={() => { setOpen(false); onPick(x.k); }}>
              <span className={"sj-n" + (x.k === current ? " on" : "")} aria-hidden="true">{k + 1}</span>
              <span className="sj-tx"><span>{x.l}</span><span className="sj-st">{x.st}</span></span>
            </button>
          ))}
        </div>
      )}
    </span>
  );
}
function AppealBuilder({ ids, claims, mode, ask, initOffL, restore, initAutoOff, startReview, initGroupBy, initSub, onCancel, onSubmit, onDone, onSave }) {
  const rows = useMemo(() => claims.filter((d) => ids.includes(d.id)).map((d) => ({ d })), [ids]);
  const [cl, setCl] = useState({ offC: {}, offL: initOffL || {}, groupBy: initGroupBy || "reason", sub: initSub || {} }); /* claim and procedure choices and grouping, carried over from the modal */
  const cm = apModel(rows, "send", cl);
  const pk = cm.pk.map((p) => ({ ...p, all: p.rows, rows: p.inc })); /* rows = claims still included */
  const [S, setS] = useState(() => { const base = { off: {}, docOff: {}, skip: {}, open: {}, extra: {}, letters: {}, lv: {}, pf: {}, order: {}, send: {}, ropen: {}, ctx: {}, ctxOpen: {}, cfile: {}, autoOff: { ...(initAutoOff || {}) }, fb: null }; if (restore) Object.keys(restore).forEach((k) => { base[k] = { ...base[k], ...restore[k] }; }); return base; }) /* a resumed packet comes back with its choices */;
  const set = (k, v) => setS((s) => ({ ...s, [k]: { ...s[k], ...v } }));
  const [active, setActive] = useState(null); /* no packet is selected until the user picks one */
  useEffect(() => { openFirst(); }, []); /* the preview starts open */
  const [panel, setPanel] = useState(null); /* { key, tab, file } */
  /* the left menu follows the scroll: the packet at the top of the list is highlighted */
  const mainRef = useRef(null), raf = useRef(0);
  const [spy, setSpy] = useState(pk[0] ? pk[0].key : null);
  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const m = mainRef.current; if (!m) return;
      const top = m.getBoundingClientRect().top + 24;
      const atEnd = m.scrollTop + m.clientHeight >= m.scrollHeight - 4;
      let cur = pk[0] && pk[0].key;
      pk.forEach((p) => { const el = document.getElementById("pk-" + slug(p.key)); if (el && el.getBoundingClientRect().top <= top) cur = p.key; });
      if (atEnd && pk.length) { const last = pk[pk.length - 1]; const el = document.getElementById("pk-" + slug(last.key)); if (el && el.getBoundingClientRect().top < m.getBoundingClientRect().bottom) cur = last.key; }
      setSpy(cur);
    });
  };
  const [step, setStep] = useState(startReview ? "review" : "build");
  useEffect(() => { [".bd .bd-main", ".bd .bd-nav2"].forEach((q) => { const el = document.querySelector(q); if (el) el.scrollTop = 0; }); }, [step]); /* each step starts at the top */
  const [navOff, setNavOff] = useState(false); /* the packet list can collapse to a thin rail */
  const [navW, setNavW] = useState(300), [panW, setPanW] = useState(null); /* column widths the user can drag */
  const bodyRef = useRef(null);
  const docsOf = (p) => [...packetDocs(p, mode), ...((S.extra[p.key]) || [])];
  const live = pk.filter((p) => !S.off[p.key] && p.rows.length);
  const isAuto = (p) => !!p.auto && !S.autoOff[p.key]; /* AI builds the whole packet */
  /* open the preview on the first packet that needs review, or the first packet */
  const openFirst = () => { const f = pk.find((q) => !isAuto(q) && !S.off[q.key]) || pk.find((q) => !S.off[q.key]); if (f) { setActive(f.key); setPanel({ key: f.key, tab: "package", file: null }); } };
  /* for automatic underpayments, Athelas AI fills in what the payer needs to know (illustrative wording per reason) */
  const AI_CTX = {
    escalator: "The 2026 contract escalator raised the allowed amounts on January 1, 2026. The payer kept paying the 2025 rates on these claims, so each line is short by the escalator amount.",
    pta: "These visits were billed with the CQ modifier for services by a physical therapist assistant. The contract pays CQ lines at 100% of the rate, but the payer applied the 85% reduction.",
    bundling: "97530 was billed with modifier 59 because it was a separate and distinct service from the other therapy codes that day. The payer bundled it anyway.",
  };
  const aiCtx = (p) => (isAuto(p) && p.under ? AI_CTX[p.rows[0] && p.rows[0].d.pattern] || "The payer paid below the expected amount for these claims. The attached worksheet shows the expected amount and the shortfall for each line." : "");
  const ctxOf = (p) => (S.ctx[p.key] !== undefined ? S.ctx[p.key] : aiCtx(p));
  const ctxIsAi = (p) => S.ctx[p.key] === undefined && !!aiCtx(p);
  const ctxOpen = (p) => (S.ctxOpen[p.key] !== undefined ? !!S.ctxOpen[p.key] : !!(ctxOf(p) || "").trim()); /* context field opens on demand, or when it is filled in */
  const isAutoNow = isAuto;
  const autoPk = live.filter(isAuto), prepPk = pk.filter((p) => !isAuto(p));
  /* automatic packets start with every document selected; manual packets start with none */
  const docOffOf = (p, id) => { const v = S.docOff[p.key + "|" + id]; return v !== undefined ? v : !isAutoNow(p); };
  const docCount = (p) => docsOf(p).filter((d) => !docOffOf(p, d.id)).length;
  const totalDocs = live.reduce((s, p) => s + docCount(p), 0);
  const total = r2(live.reduce((s, p) => s + p.amt, 0));
  const nClaims = live.reduce((s, p) => s + p.rows.length, 0);
  const verb = "packets";
  const offMap = (p) => Object.fromEntries(docsOf(p).map((d) => [d.id, docOffOf(p, d.id)]));
  const sec = (p, k) => { const v = S.open[p.key + "|" + k]; if (v !== undefined) return !!v; const first = pk.find((q) => !isAuto(q)); return k === "docs" && !!first && first.key === p.key; }; /* only the first packet in Needs Review starts open, on Documentation */
  const toggleSec = (p, k) => set("open", { [p.key + "|" + k]: !sec(p, k) });
  /* selecting a card always shows the right column */
  const openPanel = (p, tab) => { if (S.off[p.key]) return; setActive(p.key); setPanel((cur) => ({ key: p.key, tab: tab || (cur && cur.key === p.key ? cur.tab : "package"), file: cur && cur.key === p.key && !tab ? cur.file : null })); }; /* a newly selected card always opens on Package; the selected card keeps its tab */
  const closePanel = () => { setPanel(null); setActive(null); }; /* same preview behavior in both steps */
  const pp = panel && pk.find((p) => p.key === panel.key);
  /* the package is one PDF: cover letter, payer form, then every document still included */
  /* files in the package, in the order the user set */
  const formOnOf = (p) => !S.skip[p.key + "|form"];
  const itemsOf = (p) => {
    const its = [];
    if (!S.skip[p.key + "|letter"] && docCount(p) > 0) its.push({ id: "letter", name: "Cover letter", pages: 1, size: "47 KB" });
    if (formOnOf(p)) its.push({ id: "form", name: (S.pf[p.key] || {}).type || (p.level === 2 ? FORM_TYPES[2] : FORM_TYPES[0]), pages: 2, size: "112 KB" });
    docsOf(p).filter((d) => !docOffOf(p, d.id)).forEach((d) => { const h = hashId(d.id); its.push({ id: d.id, name: d.name, pages: 1 + (h % 3), size: 60 + (h % 400) + " KB", doc: d }); });
    const ord = S.order[p.key] || [];
    return [...ord.map((id) => its.find((x) => x.id === id)).filter(Boolean), ...its.filter((x) => !ord.includes(x.id))];
  };
  const moveItem = (p) => (id, to) => { const ids = itemsOf(p).map((x) => x.id).filter((x) => x !== id); ids.splice(to, 0, id); set("order", { [p.key]: ids }); };
  const sendOf = (p) => ({ m: isAuto(p) ? (AUTO_APPEAL[p.master] ? "portal" : defaultMethod(p)) : null, ...(PAYER_CONTACT[p.master] || {}), ...(S.send[p.key] || {}) });
  const activityOf = (p) => {
    const a = [{ who: "Lorenza Ramirez", what: `started this packet for ${p.rows.length} ${cc(p.rows.length)}`, when: "Today, 9:12 AM" }];
    a.push({ ai: true, who: "Athelas AI", what: `selected ${docsOf(p).length} documents`, when: "Today, 9:12 AM" });
    if (edited(p, "docs")) a.push({ who: "Lorenza Ramirez", what: `changed the documents, ${docCount(p)} included`, when: "Today, 9:20 AM" });
    a.push({ ai: true, who: "Athelas AI", what: "drafted the cover letter", when: "Today, 9:13 AM" });
    if (S.skip[p.key + "|letter"]) a.push({ who: "Lorenza Ramirez", what: "skipped the cover letter", when: "Today, 9:21 AM" }); else if (edited(p, "letter")) a.push({ who: "Lorenza Ramirez", what: "edited the cover letter", when: "Today, 9:22 AM" });
    if (formOnOf(p) || S.skip[p.key + "|form"]) { a.push({ ai: true, who: "Athelas AI", what: "filled the payer form", when: "Today, 9:13 AM" }); if (S.skip[p.key + "|form"]) a.push({ who: "Lorenza Ramirez", what: "skipped the payer form", when: "Today, 9:23 AM" }); else if (edited(p, "form")) a.push({ who: "Lorenza Ramirez", what: "edited the payer form", when: "Today, 9:24 AM" }); }
    if (S.order[p.key]) a.push({ who: "Lorenza Ramirez", what: "changed the packet order", when: "Today, 9:30 AM" });
    a.push({ who: "Lorenza Ramirez", what: isAuto(p) ? "kept auto-appeal on, Athelas AI built the packet" : sendOf(p).m ? `set it to send by ${SEND_METHODS.find((x) => x[0] === sendOf(p).m)[1].toLowerCase()}` : "has not chosen how to send it yet", when: "Today, 9:31 AM" });
    const mins = (w) => { const m = w.match(/(\d+):(\d+)/); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
    return a.map((x, i) => ({ ...x, i })).sort((x, y) => mins(x.when) - mins(y.when) || x.i - y.i); /* oldest first */
  };
  const packagePages = (p) => {
    const pages = [];
    if (!S.skip[p.key + "|letter"] && docCount(p) > 0) pages.push({ title: "Cover letter", body: <div className="pg"><div className="pg-h"><b>Cover letter</b><span>{p.master}</span></div><pre className="pg-pre">{S.letters[p.key] != null ? S.letters[p.key] : letterText(p, ctxOf(p))}</pre></div> });
    const formOn = !S.skip[p.key + "|form"];
    if (formOn) { const v = { ...packetValues(p), ...(S.pf[p.key] || {}) }; const ft = (S.pf[p.key] || {}).type || (p.level === 2 ? FORM_TYPES[2] : FORM_TYPES[0]);
      pages.push({ title: ft, body: <div className="pg"><div className="pg-h"><b>{ft}</b><span>{v.payer}</span></div><div className="pg-form">{[["Date", v.date], ["Payer", v.payer], ["Plan", v.plan], ["Provider", v.provider], ["TIN / NPI", v.tin], ["Contact", v.contact + ", " + v.phone], ["Address", v.address], ["Claim ID(s)", v.ids], ["Service date(s)", v.dos], ["Remittance date(s)", v.remit], ["CPT codes", v.cpts], ["Amount in dispute", v.amount], ["Contract reference", v.contract], ["Explanation", v.explain]].map(([k, val]) => <div key={k}><span>{k}</span><span>{val}</span></div>)}</div></div> }); }
    docsOf(p).filter((d) => !docOffOf(p, d.id)).forEach((d) => pages.push({ title: d.name, body: <DocPage d={d} p={p} /> }));
    const order = itemsOf(p).map((x) => (x.id === "letter" ? "Cover letter" : x.id === "form" ? x.name : x.name));
    pages.sort((a, b) => order.indexOf(a.title) - order.indexOf(b.title));
    return pages.length ? pages : [{ title: "Empty", body: <div className="pg"><p>Nothing is included in this package yet.</p></div> }];
  };
  const contractIssue = (p) => (p.under && p.rs.src === "contract" && !p.contract && !S.cfile[p.key] ? "Needs the contract" : null);
  const issues = live.filter((p) => sendIssue(sendOf(p)) || contractIssue(p));
  const ready = live.filter((p) => !sendIssue(sendOf(p)) && !contractIssue(p));
  const needDocs = live.filter((p) => !isAuto(p) && docCount(p) === 0); /* manual packets need at least one document before review */
  const costOf = (p) => sendCost(sendOf(p), itemsOf(p).reduce((a, it) => a + it.pages, 0));
  const sendLabelAll = () => {
    const total = r2(ready.reduce((a, p) => a + costOf(p), 0));
    const lab = `Send (${live.length})`; /* "Send (13): $77.76" */
    return total ? `${lab}: ${fmt(total)}` : lab;
  };
  /* send the packets that are ready; packets still missing details are saved as drafts */
  const send = () => {
    if (!ready.length || issues.length) return; /* drafts are off for now, so every packet must be ready */
    const ok = ready.flatMap((p) => p.rows.map((x) => x.d.id));
    onSubmit(ok, "APL-" + (4100 + claims.filter((d) => d.appeal).length + 1), true);
    onDone(ready.map((p) => ({ id: p.key, label: `${p.master}, ${p.reason}` }))); /* the Claims page confirms the send */
  };
  /* everything that belongs to one packet, so it can be resumed later */
  const snapshot = (p) => {
    const k = p.key, pre = k + "|", pick = (o) => Object.fromEntries(Object.entries(o || {}).filter(([x]) => x === k || x.startsWith(pre)));
    const pids = p.rows.map((x) => x.d.id);
    const subPick = Object.fromEntries(Object.entries(cl.sub || {}).filter(([id]) => pids.includes(id)));
    return { key: k, groupBy: cl.groupBy, sub: subPick, title: cl.groupBy === "claim" ? `${pids[0]}, ${p.master}` : `${p.master}, ${p.reason}`, ids: pids, mode, ask, offL: Object.fromEntries(Object.entries(cl.offL || {}).filter(([x]) => pids.some((id) => x.startsWith(id + "|")))), S: { docOff: pick(S.docOff), skip: pick(S.skip), open: pick(S.open), extra: pick(S.extra), letters: pick(S.letters), lv: pick(S.lv), pf: pick(S.pf), order: pick(S.order), send: pick(S.send), ctx: pick(S.ctx), cfile: pick(S.cfile), autoOff: pick(S.autoOff) } };
  };
  const saveAll = () => { onSave(live.map(snapshot), `Saved ${live.length} ${live.length === 1 ? verb.replace(/s$/, "") : verb} as ${live.length === 1 ? "a draft" : "drafts"}. Resume from Appeals or the claim.`); onCancel(); };
  /* a section stops being AI generated once the user changes it */
  const edited = (p, k) => {
    if (k === "docs") return docsOf(p).some((d) => S.docOff[p.key + "|" + d.id] !== undefined && S.docOff[p.key + "|" + d.id] !== !isAutoNow(p)) || (S.extra[p.key] || []).length > 0;
    if (k === "letter") return S.letters[p.key] != null || Object.keys(S.lv[p.key] || {}).length > 0;
    if (k === "form") return Object.keys(S.pf[p.key] || {}).length > 0;
    return false;
  };
  const [regen, setRegen] = useState({});
  const regenerate = (p, k) => {
    setRegen((r) => ({ ...r, [p.key + "|" + k]: true }));
    setTimeout(() => {
      setS((st) => {
        const n = { ...st };
        if (k === "docs") { n.docOff = Object.fromEntries(Object.entries(st.docOff).filter(([key]) => !key.startsWith(p.key + "|"))); n.extra = { ...st.extra, [p.key]: [] }; }
        if (k === "letter") { n.letters = { ...st.letters }; delete n.letters[p.key]; n.lv = { ...st.lv }; delete n.lv[p.key]; }
        if (k === "form") { n.pf = { ...st.pf }; delete n.pf[p.key]; }
        return n;
      });
      setRegen((r) => ({ ...r, [p.key + "|" + k]: false }));
    }, 700);
  };
  const Row = ({ p, k, label, ai, right }) => {
    const ed = ai && edited(p, k), busy = regen[p.key + "|" + k];
    return (
      <div className="bd-sr"><button type="button" className="bd-sh" aria-expanded={sec(p, k)} onClick={(ev) => { ev.stopPropagation(); toggleSec(p, k); }}><ChevronRight size={16} className={sec(p, k) ? "rot" : ""} aria-hidden="true" />{ai && (busy ? <span className="ai-chip"><Sparkles size={14} aria-hidden="true" />Generating...</span> : !ed && <span className="ai-chip" title="AI generated"><Sparkles size={14} aria-hidden="true" />AI</span>)}{label}{ai && ed && !busy && <span className="bd-ed">Edited</span>}</button>
        {ed && !busy && <DsBtn kind="neutral" className="bd-rg" onClick={(ev) => { ev.stopPropagation(); regenerate(p, k); }} title="Replace your changes with a new AI version" prefix={<Sparkles size={16} aria-hidden="true" />}>Generate again</DsBtn>}
        {right}</div>
    );
  };
  const skipBtn = (p, k) => S.skip[p.key + "|" + k] ? <span className="xc-done muted">Skipped<DsBtn kind="tertiary" onClick={(ev) => { ev.stopPropagation(); set("skip", { [p.key + "|" + k]: false }); }}>Undo</DsBtn></span> : <DsBtn kind="neutral" onClick={(ev) => { ev.stopPropagation(); set("skip", { [p.key + "|" + k]: true }); }}>Skip</DsBtn>;
  return (
    <div className="bd" onKeyDown={(ev) => { const t = ev.target; if (ev.key === "Escape" && pp && !["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) { ev.preventDefault(); closePanel(); } }}>
      <div className="bd-top pn">
        <div className="pn-l">
          <h1 className="bd-title pn-t">Create Appeal Packages</h1>
        </div>
        <div className="pn-ctl">
          <StepJump steps={[{ k: "build", l: "Materials", st: step === "build" ? "In progress" : "Done" }, { k: "review", l: "Review and send", st: step === "review" ? "In progress" : "Pending", off: !live.length || needDocs.length > 0 }]} current={step} onPick={(k) => { if (k === step) return; if (k === "build") { setStep("build"); openFirst(); } else { const f = live[0]; setStep("review"); openFirst(); } }} />
          <span className="pn-div" aria-hidden="true" />
          {step === "build" ? <DsBtn kind="destructive-tertiary" onClick={onCancel}>Cancel</DsBtn> : <DsBtn kind="tertiary" onClick={() => { setStep("build"); openFirst(); }} prefix={<ArrowLeft size={18} aria-hidden="true" />}>Back</DsBtn>}
          {step === "build" ? <DsBtn kind="primary" disabled={!live.length || needDocs.length > 0} title={needDocs.length ? `Select documentation for ${needDocs.length} ${needDocs.length === 1 ? "packet" : "packets"} first` : undefined} onClick={() => { const f = live[0]; setStep("review"); openFirst(); }} suffix={<ArrowRight size={18} aria-hidden="true" />}>Continue</DsBtn>
            : <DsBtn kind="primary" disabled={!ready.length || issues.length > 0} title={issues.length ? `${issues.length} ${issues.length === 1 ? "packet needs" : "packets need"} a send method or delivery details` : "Costs are illustrative"} onClick={send} suffix={<Send size={16} aria-hidden="true" />}>{sendLabelAll()}</DsBtn>}
        </div>
      </div>
      <div ref={bodyRef} className={"bd-body" + (pp ? " withpanel" : "") + ((step === "build" ? pk : live).length <= 1 ? " single" : "")} style={{ gridTemplateColumns: [(step === "build" ? pk : live).length > 1 ? (navOff ? "44px" : navW + "px") : null, "minmax(0,1fr)", pp ? (panW ? panW + "px" : "minmax(0,1fr)") : null].filter(Boolean).join(" ") }}>
        {(step === "build" ? pk : live).length > 1 && navOff && <nav className="bd-rail" aria-label="Packets, collapsed">
          <button type="button" className="bd-rail-b" aria-label="Show the packet list" title="Show the packet list" aria-expanded="false" onClick={() => setNavOff(false)}><PanelLeftOpen size={18} /></button>
        </nav>}
        {(step === "build" ? pk : live).length > 1 && !navOff && <nav className="bd-nav bd-nav2" aria-label="Packets">
          <ColResizer label="Resize packet list" value={navW} min={220} max={440} onChange={(v) => setNavW(v == null ? 300 : v)} />
          <div className="bd-nsearch"><button type="button" className="bd-rail-b" aria-label="Collapse the packet list" title="Collapse the packet list" aria-expanded="true" onClick={() => setNavOff(true)}><PanelLeftClose size={18} /></button><label className="dsf-filled"><input value={S.navQ || ""} onChange={(ev) => setS((st) => ({ ...st, navQ: ev.target.value }))} placeholder="Search packets or claims" aria-label="Search packets or claims" />{S.navQ ? <button type="button" className="dss-x" aria-label="Clear search" onClick={() => setS((st) => ({ ...st, navQ: "" }))}><X size={14} /></button> : <Search size={16} aria-hidden="true" />}</label></div>
          {(() => {
            const b0 = pk;
            const q = (S.navQ || "").trim().toLowerCase();
            const match = (p) => !q || `${p.master} ${p.reason}`.toLowerCase().includes(q) || p.all.some((x) => x.d.id.toLowerCase().includes(q));
            const groups = [["grpAuto", "Auto-Appeal", b0.filter(isAuto)], ["grpMan", "Needs Review", b0.filter((p) => !isAuto(p))]];
            const autoOpen = S.grpAuto !== undefined ? !!S.grpAuto : !b0.some((p) => !isAuto(p)), manOpen = S.grpMan !== false;
            const flat = [];
            return groups.filter(([, , list]) => list.length).map(([k, label, list]) => { const open = k === "grpAuto" ? autoOpen : manOpen; const items = list.filter(match); return (
              <React.Fragment key={k}>
                <button type="button" className="bd-ng" aria-expanded={open} onClick={() => { setS((st) => ({ ...st, [k]: !open })); if (k === "grpAuto" && !open) closePanel(); }}><ChevronRight size={18} className={open ? "rot" : ""} aria-hidden="true" />{label} ({list.length})</button>
                {open && items.map((p) => { const on = (active || spy) === p.key; flat.push(p); return (
                  <button key={p.key} id={"bnav-" + slug(p.key)} type="button" aria-current={on ? "true" : undefined} className={"bd-ni2" + (on ? " on" : "")} onKeyDown={(ev) => { if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); const all = [...document.querySelectorAll(".bd-nav2 .bd-ni2")]; const i = all.indexOf(ev.currentTarget); const nx = all[(i + (ev.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]; if (nx) nx.focus(); } }} onClick={() => { openPanel(p); setSpy(p.key); setS((st) => ({ ...st, [k]: true })); const el = document.getElementById("pk-" + slug(p.key)); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }}>
                    <span className="bd-ni2-t"><b title={`${p.master}, ${p.reason}`}>{cl.groupBy === "claim" && p.all.length === 1 ? `${p.all[0].d.id}, ` : ""}{p.master}, {p.reason}</b><span>{p.rows.length} {cc(p.rows.length)}, {fmt(p.amt)} disputed</span></span>
                    {on && <Check size={18} className="bd-ni2-ck" aria-hidden="true" />}
                  </button>
                ); })}
              </React.Fragment>
            ); });
          })()}
        </nav>}
        <main className="bd-main" ref={mainRef} onScroll={onScroll}>
          <div className="bd-head"><h2 className="bd-h2">{live.length < pk.length ? `${live.length} of ${pk.length}` : pk.length} {pk.length === 1 ? verb.replace(/s$/, "") : verb}</h2><span className="bd-meta">{fmt(total)} disputed, {nClaims} {cc(nClaims)}</span></div>
          {(() => {
            const renderCard = (p) => { const off = !!S.off[p.key], docs = docsOf(p); return (
            <section key={p.key} id={"pk-" + slug(p.key)} className={"apk bd-card" + (off ? " off" : "") + (active === p.key && !off ? " act" : "")} onClick={(ev) => { if (ev.target.closest(".bd-in, button, input, textarea, label, a")) return; openPanel(p); }}>
              <div className="apk-h">
                <Box3 st={off ? "none" : "all"} label={`${step === "review" ? "Send" : "Include"} ${p.master}, ${p.reason}`} onClick={() => { set("off", { [p.key]: !off }); if (!off && active === p.key) closePanel(); }} /> {/* same checkbox in both steps, so a packet can be left out at review too */}
                <div className="apk-t"><p className="xc-t bd-xt"><b>{cl.groupBy === "claim" && p.all.length === 1 ? `${p.all[0].d.id}, ` : ""}{p.master}, {p.reason}:</b> <DueText p={p} /> {step === "review" ? <>{p.rows.length < p.all.length ? `${p.rows.length} of ${p.all.length}` : p.rows.length} {cc(p.all.length)}, {fmt(p.amt)} disputed. {itemsOf(p).length} {itemsOf(p).length === 1 ? "file" : "files"}{!sendOf(p).m && !contractIssue(p) ? "." : `, ${contractIssue(p) || sendIssue(sendOf(p)) || sendLabel(sendOf(p), p)}.`}</> : packetExplain(p)}</p>{p.under && <span className="bd-tags under"><DsTag color="Orange">Underpayment</DsTag>{step === "build" && !off && <DsBtn kind="tertiary" aria-expanded={ctxOpen(p)} onClick={(ev) => { ev.stopPropagation(); set("ctxOpen", { [p.key]: !ctxOpen(p) }); }} prefix={ctxOpen(p) ? null : <Plus size={16} aria-hidden="true" />}>{ctxOpen(p) ? "Hide context" : "Add context for the payer"}</DsBtn>}</span>}</div>
                {!(pp && pp.key === p.key) && <DsBtn kind="tertiary" className="bd-open-n" disabled={off} aria-label={`Preview the package for ${p.master}, ${p.reason}`} onClick={(ev) => { ev.stopPropagation(); openPanel(p); }}>Preview</DsBtn>} {/* in review the package is always open */}
              </div>
              {p.under && step === "build" && !off && (ctxOpen(p) || (p.rs.src === "contract" && !isAuto(p))) && <div className="uc-in uc-wide" onClick={(ev) => ev.stopPropagation()}><div className="uc">
                        {p.rs.src === "contract" && !isAuto(p) ? (
                          <>
                            <div className="ad-k">Contract (required)</div>
                            <p className="uc-why">The expected amount comes from your contract, so the payer needs to see it.</p>
                            {p.contract || S.cfile[p.key] ? (
                              <div className="uc-file"><span className="bd-pdf">PDF</span><span className="uc-n">{S.cfile[p.key] || `${p.master.split(" ").slice(0, 2).join("_")}_Provider_Agreement_2024.pdf`}</span><span className="apt-s">{S.cfile[p.key] ? "Uploaded, included in the package" : "On file, included in the package"}</span>
                                <label className="dsbtn neutral s uc-rep">Replace<input type="file" accept=".pdf" onChange={(ev) => { const f = ev.target.files[0]; if (f) set("cfile", { [p.key]: f.name }); ev.target.value = ""; }} /></label></div>
                            ) : (
                              <label className="ad-drop uc-req"><input type="file" accept=".pdf" onChange={(ev) => { const f = ev.target.files[0]; if (f) set("cfile", { [p.key]: f.name }); ev.target.value = ""; }} /><Upload size={18} aria-hidden="true" /><span>Upload the contract to send this packet</span></label>
                            )}
                          </>
                        ) : (
                          null
                        )}
                        {ctxOpen(p) && <>{ctxIsAi(p) && <span className="ai-chip uc-ai" title="Filled in by Athelas AI"><Sparkles size={14} aria-hidden="true" />AI</span>}<DsField label="Context for the payer (optional)" type="area" wide value={ctxOf(p) || ""} onChange={(val) => set("ctx", { [p.key]: val })} helper={ctxIsAi(p) ? "Filled in by Athelas AI from the contract and the remittances. It is added to the cover letter, and you can edit it." : "Added to the cover letter. If you edited the letter, generate it again to include this."} /></>}
                      </div></div>}
              {!off && step === "review" && <div data-rv={slug(p.key)}><ReviewPacket p={p} v={sendOf(p)} setV={(x) => set("send", { [p.key]: { ...(S.send[p.key] || {}), ...x } })} items={itemsOf(p)} moveItem={moveItem(p)} activity={activityOf(p)} open={{ send: S.ropen[p.key + "|send"] !== undefined ? !!S.ropen[p.key + "|send"] : !isAuto(p), order: !!S.ropen[p.key + "|order"], act: !!S.ropen[p.key + "|act"] }} toggle={(k) => set("ropen", { [p.key + "|" + k]: k === "send" ? !(S.ropen[p.key + "|send"] !== undefined ? !!S.ropen[p.key + "|send"] : !isAuto(p)) : !S.ropen[p.key + "|" + k] })} /></div>}
              {!off && step === "build" && (
                <div className="bd-secs">
                  {Row({ p, k: "claims", label: `Submissions (${p.rows.length} selected)`, ai: isAuto(p) })}
                  {sec(p, "claims") && <div className="bd-in"><ApClaimsTable p={{ ...p, rows: p.all }} m={cm} t={cl} setT={(x) => setCl((c) => ({ ...c, ...x }))} onOpenClaim={(d) => { setActive(p.key); setPanel({ key: p.key, tab: "claims", file: null, claim: d }); }} /></div>}
                  {Row({ p, k: "docs", label: `Documentation (${docCount(p)} selected)`, ai: isAuto(p), right: <label className="dsbtn neutral s uc-rep" onClick={(ev) => ev.stopPropagation()}><Upload size={16} aria-hidden="true" />Upload<input type="file" multiple aria-label={`Upload documents to ${p.master}, ${p.reason}`} onChange={(ev) => { const names = [...ev.target.files].map((f) => f.name); set("extra", { [p.key]: [...(S.extra[p.key] || []), ...names.map((nm, i) => ({ id: "up-" + nm + i, name: nm, cat: "Other", up: mdy(TODAY) }))] }); set("docOff", Object.fromEntries(names.map((nm, i) => [p.key + "|up-" + nm + i, false]))); set("open", { [p.key + "|docs"]: true }); ev.target.value = ""; }} /></label> })}
                  {sec(p, "docs") && <div className="bd-in"><DocTable manual={!isAuto(p)} docs={docs} off={offMap(p)} onToggle={(id) => set("docOff", { [p.key + "|" + id]: !docOffOf(p, id) })} onAll={(idsL, o) => set("docOff", Object.fromEntries(idsL.map((id) => [p.key + "|" + id, o])))} onOpen={(d) => { setActive(p.key); setPanel({ key: p.key, tab: "docs", file: d }); }} onUpload={(names) => set("extra", { [p.key]: [...(S.extra[p.key] || []), ...names.map((nm, i) => ({ id: "up-" + nm + i, name: nm, cat: "Other", up: mdy(TODAY) }))] })} /></div>}
                  {Row({ p, k: "letter", label: "Cover letter", ai: isAuto(p), right: skipBtn(p, "letter") })}
                  {sec(p, "letter") && !S.skip[p.key + "|letter"] && docCount(p) === 0 && <div className="bd-in"><p className="ad-v ad-muted">Select documentation first. Athelas AI writes the cover letter from the documents you choose.</p></div>}
                  {sec(p, "letter") && !S.skip[p.key + "|letter"] && docCount(p) > 0 && (() => { const v = { ...packetValues(p), ...(S.lv[p.key] || {}) }; const setV = (k) => (val) => set("lv", { [p.key]: { ...(S.lv[p.key] || {}), [k]: val } }); return (
                    <div className="bd-in sbcs">
                      <SubCard title="Claim and appeal values" defaultOpen={false}>
                        <div className="fxg">
                          <DsField label="Payer" value={v.payer} onChange={setV("payer")} />
                          <DsField label="Appeal level" type="select" options={["First-level appeal", "Second-level appeal"]} value={v.level} onChange={setV("level")} />
                          <DsField label="Claims in this packet" value={v.claims} disabled />
                          <DsField label="Amount disputed" type="currency" value={v.amount} disabled />
                          <DsField label="Service date(s)" type="date" value={v.dos} onChange={setV("dos")} />
                          <DsField label="Remit date(s)" type="date" value={v.remit} onChange={setV("remit")} />
                          <DsField label="Contract reference" value={v.contract} onChange={setV("contract")} wide />
                          <DsField label="Date" type="date" value={v.date} onChange={setV("date")} />
                          <DsField label="Appeal deadline" type="date" value={v.deadline} disabled helper={p.soon === 0 ? "Due today" : `${p.soon === 999 ? 90 : p.soon} ${p.soon === 1 ? "day" : "days"} left`} />
                        </div>
                      </SubCard>
                      <SubCard title="Document text">
                        <AiNote text={`Athelas AI suggested a cover letter based on the contract and the remittance ${p.rows[0].d.denial ? "denial reasons" : "variance"}.`} />
                        <DsField label="Edit document content here" type="area" rows={14} wide value={S.letters[p.key] != null ? S.letters[p.key] : letterText(p, ctxOf(p))} onChange={(val) => set("letters", { [p.key]: val })} />
                      </SubCard>
                    </div>
                  ); })()}
                  {Row({ p, k: "form", label: "Payer form", ai: isAuto(p), right: skipBtn(p, "form") })}
                  {sec(p, "form") && !S.skip[p.key + "|form"] && (() => { const base = packetValues(p), v = { ...base, ...(S.pf[p.key] || {}) }; const setV = (k) => (val) => set("pf", { [p.key]: { ...(S.pf[p.key] || {}), [k]: val } }); const ft = (S.pf[p.key] || {}).type || (p.level === 2 ? FORM_TYPES[2] : FORM_TYPES[0]); return (
                    <div className="bd-in sbcs">
                      <SubCard title="Payer form fields" defaultOpen={false} right={<span className="tf-f fx-sel"><select value={ft} onChange={(ev) => setV("type")(ev.target.value)} aria-label="Payer form type">{FORM_TYPES.map((t) => <option key={t}>{t}</option>)}</select></span>}>
                        <AiNote text="Athelas AI mapped these values. Click any box to edit it." />
                        <div className="fxg">
                          <DsField label="Today's date" type="date" value={v.date} onChange={setV("date")} />
                          <DsField label="Payer" value={v.payer} onChange={setV("payer")} />
                          <DsField label="Plan" value={v.plan} onChange={setV("plan")} />
                          <DsField label="Provider name" value={v.provider} onChange={setV("provider")} />
                          <DsField label="TIN / NPI" value={v.tin} onChange={setV("tin")} />
                          <DsField label="Contact name and title" value={v.contact} onChange={setV("contact")} />
                          <DsField label="Contact phone" type="phone" value={v.phone} onChange={setV("phone")} />
                          <span aria-hidden="true" />
                          <DsField label="Contact address" value={v.address} onChange={setV("address")} wide />
                          <DsField label="Claim ID(s)" value={v.ids} onChange={setV("ids")} wide />
                          <DsField label="Service date(s)" type="date" value={v.dos} onChange={setV("dos")} />
                          <DsField label="Remittance date(s)" type="date" value={v.remit} onChange={setV("remit")} />
                          <DsField label="CPT codes disputed" value={v.cpts} onChange={setV("cpts")} />
                          <DsField label="Amount in dispute" type="currency" value={v.amount} onChange={setV("amount")} />
                          <DsField label="Contract reference" value={v.contract} onChange={setV("contract")} wide />
                          <DsField label="Explanation of your request" type="area" value={v.explain} onChange={setV("explain")} wide />
                        </div>
                      </SubCard>
                    </div>
                  ); })()}
                </div>
              )}
            </section>
          ); };
            const base = pk; /* both steps list every packet; left-out ones stay so they can be checked again */ /* the same groups in both steps */
            const autos = base.filter(isAuto), mans = base.filter((p) => !isAuto(p));
            const autoOpen = S.grpAuto !== undefined ? !!S.grpAuto : mans.length === 0, manOpen = S.grpMan !== false; /* Auto-appeal opens by default when it is the only group */
            const head = (k, open, label, id, chip) => <h3 className="bd-acc" id={id}><button type="button" className="bd-acc-b" aria-expanded={open} onClick={() => { setS((st) => ({ ...st, [k]: !open })); if (k === "grpAuto" && !open) closePanel(); }}><span className="bd-acc-ic" aria-hidden="true"><ChevronDown size={18} className={open ? "" : "rot-n"} /></span>{chip}<span>{label}</span></button></h3>;
            return (
              <>
                {autos.length > 0 && <div className="bd-grp">{head("grpAuto", autoOpen, `Auto-Appeal (${autos.length})`, "grp-auto", <span className="ai-chip"><Sparkles size={14} aria-hidden="true" />AI</span>)}{autoOpen && autos.map(renderCard)}</div>}
                {mans.length > 0 && <div className="bd-grp">{head("grpMan", manOpen, `Needs Review (${mans.length})`, "grp-man")}{manOpen && mans.map(renderCard)}</div>}
              </>
            );
          })()}
        </main>
        {pp && (
          <aside className="bd-panel" aria-label="Package details">
            <ColResizer side="left" label="Resize package column" value={panW || (bodyRef.current ? (bodyRef.current.clientWidth - (pk.length > 1 ? navW : 0)) / 2 : 480)} min={320} max={bodyRef.current ? bodyRef.current.clientWidth - (pk.length > 1 ? navW : 0) - 360 : 900} onChange={(v) => setPanW(v)} />
            <div className="bd-ph">
              <div className="bd-tl" role="tablist">{[["package", "Package"], ["docs", "Documentation"], ["claims", "Claims"]].map(([v, l]) => <button key={v} type="button" role="tab" aria-selected={panel.tab === v} className={"bd-t" + (panel.tab === v ? " on" : "")} onClick={() => setPanel({ ...panel, tab: v, file: null, claim: null })}>{l}</button>)}</div>
              <span className="grow" /><button type="button" className="dsm-x" aria-label="Close panel" onClick={closePanel}><X size={16} /></button>
            </div>
            <div className="bd-pb">
              {false ? (() => { const pages = packagePages(pp); return <PdfViewer key={"r" + pp.key + itemsOf(pp).map((x) => x.id).join()} name={`${slug(pp.master + " " + pp.reason)}_package.pdf`} pages={pages} onDownload={() => saveText(`${slug(pp.master + " " + pp.reason)}_package.txt`, pages.map((x, i) => `Page ${i + 1}: ${x.title}`).join("\n"))} />; })() : panel.tab === "claims" && panel.claim ? (
                <>
                  <button type="button" className="bd-back" onClick={() => setPanel({ ...panel, claim: null })}><ArrowLeft size={16} aria-hidden="true" />{panel.claim.id}</button>
                  <PdfViewer key={"c" + panel.claim.id} name={`${panel.claim.id}_submission.pdf`} pages={[{ title: "Claim submission", body: <ClaimDoc d={panel.claim} /> }]} onDownload={() => saveText(`${panel.claim.id}_submission.txt`, `Claim ${panel.claim.id}\n${panel.claim.plan}\nDate of service ${mdy(panel.claim.dos)}\n` + panel.claim.lines.map((l) => `${l.cpt} x${l.units} billed ${fmt(l.billed)} paid ${fmt(l.paid)}`).join("\n"))} />
                </>
              ) : panel.tab === "claims" ? <div className="bd-pad"><ClaimMini rows={pp.rows} onOpen={(d) => setPanel({ ...panel, claim: d })} /></div> : panel.tab === "docs" && !panel.file ? (
                <div className="bd-pad"><DocTable uploadInBar manual={!isAuto(pp)} docs={docsOf(pp)} off={offMap(pp)} onToggle={(id) => set("docOff", { [pp.key + "|" + id]: !docOffOf(pp, id) })} onAll={(idsL, o) => set("docOff", Object.fromEntries(idsL.map((id) => [pp.key + "|" + id, o])))} onOpen={(d) => setPanel({ ...panel, file: d })} onUpload={(names) => set("extra", { [pp.key]: [...(S.extra[pp.key] || []), ...names.map((nm, i) => ({ id: "up-" + nm + i, name: nm, cat: "Other", up: mdy(TODAY) }))] })} /></div>
              ) : panel.file ? (
                <>
                  <button type="button" className="bd-back" onClick={() => setPanel({ ...panel, file: null })}><ArrowLeft size={16} aria-hidden="true" />{panel.file.name}</button>
                  <PdfViewer key={"f" + panel.file.id} name={panel.file.name} pages={[{ title: panel.file.name, body: <DocPage d={panel.file} p={pp} /> }]} onDownload={() => saveText(panel.file.name.replace(/\.pdf$/, ".txt"), `${panel.file.name}\n${panel.file.cat}, uploaded ${panel.file.up}`)} />
                </>
              ) : (() => { const pages = packagePages(pp); return <PdfViewer key={"p" + pp.key} name={`${slug(pp.master + " " + pp.reason)}_package.pdf`} pages={pages} onDownload={() => saveText(`${slug(pp.master + " " + pp.reason)}_package.txt`, pages.map((x, i) => `Page ${i + 1}: ${x.title}`).join("\n") + "\n\n" + (S.letters[pp.key] != null ? S.letters[pp.key] : letterText(pp, ctxOf(pp))))} />; })()}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

/* Options shown in the detail pane for the new single step actions */
function ActionOptions({ it, o, set, e, rowsAll }) {
  if (it.opt === "submit") { /* same layout as Appeals: title with the grouping control, description, then sections */
    const over = o.over || {}, m = e.m, by = o.by || "error";
    const ready = m.ok.filter((x) => !submitErrors(x.d).length);
    const byPayer = [...new Set(ready.map((x) => x.d.master))].map((mm) => ({ mm, rows: ready.filter((x) => x.d.master === mm) }));
    const sec = (k, def, label, id, children) => { const open = o[k] !== undefined ? !!o[k] : def; return (
      <div className="ap-s" key={k}>
        <h4 className="ap-sh"><button type="button" className="ap-shb" aria-expanded={open} aria-controls={id} onClick={() => set({ [k]: !open })}><span className="ap-shi" aria-hidden="true"><ChevronDown size={18} className={open ? "" : "rot-n"} /></span>{label}</button></h4>
        {open && <div id={id} className="ap-pk-list">{children}</div>}
      </div>
    ); };
    const status = (x) => (m.left(x).length ? <span className="xc-held">Held back</span> : <span className="xc-done"><CheckCircle2 size={16} aria-hidden="true" />Ready</span>);
    return (
      <>
        <div className="ap-top"><h3 className="ad-title">{it.l}</h3>
          {m.err.length > 0 && <div className="ds-seg" role="radiogroup" aria-label="Group errors by">{[["error", "By error"], ["claim", "By claim"]].map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={by === v} className={"ds-segb" + (by === v ? " on" : "")} onClick={() => set({ by: v })}>{l}</button>)}</div>}
        </div>
        {it.desc && <p className="ad-desc">{it.desc}</p>}
        <div className="ap-secs">
          {ready.length > 0 && sec("openReady", false, `Ready to submit (${ready.length})`, "sb-ready", byPayer.map((g) => (
            <div key={g.mm} className="errc"><ExceptionCard lead={<CheckCircle2 size={18} className="jb-ok" aria-hidden="true" />} title={g.mm} text={`${g.rows.length} ${g.rows.length === 1 ? "claim" : "claims"} with no errors.`} rows={g.rows} badges={<ClaimsChip rows={g.rows} />} noFoot /></div>
          )))}
          {m.byType.some((g) => SUBMIT_HARD.has(g.t)) && by === "error" && sec("openHard", true, `Fix before resubmitting (${m.byType.filter((g) => SUBMIT_HARD.has(g.t)).reduce((a, g) => a + g.rows.length, 0)})`, "sb-hard", m.byType.filter((g) => SUBMIT_HARD.has(g.t)).map((g) => (
            <div key={g.t} className="errc"><ExceptionCard lead={<Ban size={18} className="errl-ic" aria-hidden="true" />} title={g.t} text={SUBMIT_ERROR_HELP[g.t]} rows={g.rows} noFoot
              badges={<><ClaimsChip rows={g.rows} /><DsBtn kind="neutral" onClick={() => it.review(rowsAll)}>Fix</DsBtn></>} /></div>
          )))}
          {m.err.length > 0 && sec("openErr", true, `${by === "error" ? "Can be overridden" : "Errors"} (${by === "error" ? m.byType.filter((g) => !SUBMIT_HARD.has(g.t)).reduce((a, g) => a + g.rows.filter((x) => !over[g.t]).length, 0) : m.leftCount})`, "sb-err", <>
            {by === "error" ? m.byType.filter((g) => !SUBMIT_HARD.has(g.t)).map((g) => (
              <div key={g.t} className="errc"><ExceptionCard lead={<AlertCircle size={18} className={over[g.t] ? "jb-ok" : "errl-ic"} aria-hidden="true" />} title={g.t} text={SUBMIT_ERROR_HELP[g.t]} rows={g.rows} noFoot
                badges={<><ClaimsChip rows={g.rows} />{over[g.t] ? <span className="xc-done"><CheckCircle2 size={16} aria-hidden="true" />Overridden<button type="button" className="link" onClick={() => set({ over: { ...over, [g.t]: false } })}>Undo</button></span> : <DsBtn kind="neutral" onClick={() => set({ over: { ...over, [g.t]: true } })}>Override</DsBtn>}</>} /></div>
            )) : m.err.slice(0, 12).map((x) => (
              <div key={x.d.id} className="errc"><ExceptionCard lead={<AlertCircle size={18} className={m.left(x).length ? "errl-ic" : "jb-ok"} aria-hidden="true" />} title={`${x.d.id}, ${submitErrors(x.d).length} ${submitErrors(x.d).length === 1 ? "error" : "errors"}`} text={submitErrors(x.d).map((t) => (over[t] ? t + " (overridden)" : t)).join("; ") + "."} rows={[x]} badges={status(x)} noFoot /></div>
            ))}
            {by === "claim" && m.err.length > 12 && <div className="ad-v ad-muted">Showing 12 of {m.err.length} claims. Review all errors to see every claim.</div>}
            <DsBtn kind="neutral" className="ad-review" onClick={() => it.review(rowsAll)} prefix={<ListChecks size={16} aria-hidden="true" />}>Review and fix all {m.errCount} errors</DsBtn>
            {e.forced.length > 0 && <DsField label="Reason for override (required, saved on each claim)" value={o.reason || ""} onChange={(v) => set({ reason: v })} />}
          </>)}
        </div>
      </>
    );
  }
  if (it.opt === "adjust") {
    const m = e.m;
    const { list3 } = checkLists(o, set);
    const procs = m.C.filter((k) => m.cpts.some((r) => r.k === k));
    return (
      <>
        {list3({ title: "Payers", list: m.payers, sel: m.P, okey: "payers" })}
        {list3({ title: "Procedures", list: m.cpts, sel: m.C, okey: "cpts", label: (r) => <>{r.k}<span className="adj-d">{CPT[r.k] || ""}</span></> })}
        {list3({ title: "Adjustment reasons", sub: "CARC codes from the remittance.", list: m.carcs, sel: m.R, okey: "carcs", label: (r) => <>{r.k}<span className="adj-d">{(CARC_INFO[r.k] || {}).label || ""}</span></> })}
        {m.usedR.length > 0 && (
          <div className="ad-sec">
            <div className="ad-sh">Adjustment type</div>
            {m.usedR.map((r) => (
              <label key={r} className="adj-type"><span className="adj-tk">{r}</span>
                <span className="tf-f"><select value={m.types[r]} onChange={(ev) => set({ types: { ...(o.types || {}), [r]: ev.target.value } })} aria-label={`Adjustment type for ${r}`}><option value="" disabled>Select adjustment type</option>{ADJ_TYPES.map(([v, l]) => <option key={v} value={v}>{v}: {l}</option>)}</select></span>
                {(CARC_INFO[r] || {}).type === m.types[r] && <span className="adj-sug">Suggested</span>}
              </label>
            ))}
          </div>
        )}
        <div className="ad-sec">
          <div className="ad-sh">Amount</div>
          <div className="ad-seg" role="radiogroup" aria-label="Adjustment amount">
            {[["balance", "Full remaining balance"], ["custom", "Custom amount per claim"]].map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={(o.type || "balance") === v} className={"ad-segb" + ((o.type || "balance") === v ? " on" : "")} onClick={() => set({ type: v })}>{l}</button>)}
          </div>
          {o.type === "custom" && <label className="ad-fld"><span className="ad-k">Amount per claim, capped at each claim's balance</span><span className="tf-f ad-money"><span aria-hidden="true">$</span><input inputMode="decimal" value={o.amount || ""} onChange={(ev) => set({ amount: ev.target.value.replace(/[^0-9.]/g, "") })} placeholder="0.00" aria-label="Amount per claim in dollars" /></span></label>}
        </div>
        <label className="ad-fld wide"><span className="ad-sh">Notes</span><span className="tf-f ad-area"><textarea rows={2} value={o.notes || ""} onChange={(ev) => set({ notes: ev.target.value })} placeholder="Optional, saved on each claim" aria-label="Notes" /></span></label>
        <div className="adj-sum" aria-live="polite">
          <div><span>Payer</span><span>{m.P.join(", ") || "None"}</span></div>
          <div><span>Procedures</span><span>{procs.length ? procs.slice(0, 2).join(", ") + (procs.length > 2 ? ` + ${procs.length - 2} more` : "") : "None"}</span></div>
          <div><span>Adjustment</span><span>{m.usedR.join(", ") || "None"}</span></div>
          <div><span>Adjustment type</span><span>{m.usedR.map((r) => `${r} to ${m.types[r] || "not set"}`).join(", ") || "None"}</span></div>
          <div><span>Amount</span><span>{o.type === "custom" ? `${fmt(Number(o.amount) || 0)} per claim, capped` : "Full remaining balance"}</span></div>
          {(o.notes || "").trim() && <div><span>Notes</span><span>{o.notes.trim()}</span></div>}
          <div className="tot"><span>Total</span><span>-{fmt(e.total)}</span></div>
        </div>
      </>
    );
  }
  if (it.opt === "pr") {
    const m = e.m;
    const { list3 } = checkLists(o, set);
    const single = m.withBal.length === 1;
    const srcs = [
      ["ins", "Keep insurance charges", "Push the balance left after insurance, as billed.", fmt(m.insTotal), m.withBal.length, null],
      ["self", "Use the self-pay fee schedule", m.converted && m.converted < m.withBal.length ? `Converts ${m.converted} of ${m.withBal.length} claims. The rest keep insurance charges.` : "Reprice each procedure at the self-pay rate.", fmt(m.selfTotal), m.withBal.length, m.converted ? null : "No selected claim has a self-pay rate for every procedure."],
      ["custom", "Enter a custom charge", "Set the amount the patient owes.", null, null, single ? null : "Select a single claim to enter a custom charge."],
    ];
    const procs = m.C.filter((k) => m.cpts.some((r) => r.k === k));
    return (
      <>
        <div className="ad-sec">
          <div className="ad-sh">Balance to push</div>
          <div className="adj-list" role="radiogroup" aria-label="Balance to push">
            {srcs.map(([v, l, d, amt, cnt, why]) => (
              <button key={v} type="button" role="radio" aria-checked={m.src === v} aria-disabled={!!why} className={"adj-r pr-r" + (why ? " dis" : "") + (m.src === v ? " on" : "")} onClick={() => { if (!why) set({ src: v }); }}>
                <span className={"pr-rd" + (m.src === v ? " on" : "")} aria-hidden="true" />
                <span className="adj-l col"><span>{l}</span><span className="adj-d">{why || d}</span></span>
                {amt && !why && <span className="adj-pill"><b>{amt}</b><i>|</i>{cnt}</span>}
              </button>
            ))}
          </div>
          {m.src === "custom" && single && <label className="ad-fld"><span className="ad-k">Charge for {m.withBal[0].d.id}</span><span className="tf-f ad-money"><span aria-hidden="true">$</span><input inputMode="decimal" value={o.charge || ""} onChange={(ev) => set({ charge: ev.target.value.replace(/[^0-9.]/g, "") })} placeholder="0.00" aria-label="Custom charge in dollars" /></span></label>}
        </div>
        {list3({ title: "Payers", sub: "Move the balance from these payers.", list: m.payers, sel: m.P, okey: "payers" })}
        {list3({ title: "Procedures", list: m.cpts, sel: m.C, okey: "cpts", label: (r) => <>{r.k}<span className="adj-d">{CPT[r.k] || ""}</span>{m.src === "self" && SELF_PAY[r.k] == null && <span className="adj-sug warn">No self-pay rate</span>}</> })}
        {list3({ title: "Adjustment reasons", sub: "CARC codes from the remittance. Balance that no CARC accounts for is listed separately.", list: m.carcs, sel: m.R, okey: "carcs", label: (r) => <>{r.k}<span className="adj-d">{(CARC_INFO[r.k] || {}).label || ""}</span></> })}
        <label className="ad-fld wide"><span className="ad-sh">Notes</span><span className="tf-f ad-area"><textarea rows={2} value={o.notes || ""} onChange={(ev) => set({ notes: ev.target.value })} placeholder="Optional, saved on each claim" aria-label="Notes" /></span></label>
        <label className="ad-chk"><input type="checkbox" checked={!!o.writeoff} onChange={(ev) => set({ writeoff: ev.target.checked })} /><span><b>Write off remaining balance</b><span className="ad-sub">{m.left > 0 ? `${fmt(m.left)} is left on ${m.leftN} ${cc(m.leftN)} after this push.` : "Nothing is left after this push."}</span></span></label>
        <div className="adj-sum" aria-live="polite">
          <div><span>Balance</span><span>{srcs.find((x) => x[0] === m.src)[1]}</span></div>
          <div><span>From payer</span><span>{m.P.join(", ") || "None"}</span></div>
          <div><span>Procedures</span><span>{procs.length ? procs.slice(0, 2).join(", ") + (procs.length > 2 ? ` + ${procs.length - 2} more` : "") : "None"}</span></div>
          <div><span>Adjustment</span><span>{m.R.filter((r) => m.carcs.some((c) => c.k === r)).join(", ") || "None"}</span></div>
          {o.writeoff && m.left > 0 && <div><span>Write off</span><span>{fmt(m.left)}</span></div>}
          {(o.notes || "").trim() && <div><span>Notes</span><span>{o.notes.trim()}</span></div>}
          <div className="tot"><span>Patient owes</span><span>{fmt(e.total)}</span></div>
        </div>
      </>
    );
  }
  if (it.opt === "nextpayer") {
    const m = e.m;
    const { list3 } = checkLists(o, set);
    const procs = m.C.filter((k) => m.cpts.some((r) => r.k === k));
    return (
      <>
        {list3({ title: "Payers", sub: "Move the balance from these payers.", list: m.payers, sel: m.P, okey: "payers" })}
        {list3({ title: "Procedures", list: m.cpts, sel: m.C, okey: "cpts", label: (r) => <>{r.k}<span className="adj-d">{CPT[r.k] || ""}</span></> })}
        {list3({ title: "Adjustment reasons", sub: "CARC codes from the remittance. Balance that no CARC accounts for is listed separately.", list: m.carcs, sel: m.R, okey: "carcs", label: (r) => <>{r.k}<span className="adj-d">{(CARC_INFO[r.k] || {}).label || ""}</span></> })}
        <label className="ad-fld wide"><span className="ad-sh">Notes</span><span className="tf-f ad-area"><textarea rows={3} value={o.notes || ""} onChange={(ev) => set({ notes: ev.target.value })} placeholder="Add a note explaining the reason for this action" aria-label="Notes" /></span></label>
        <div className="adj-sum" aria-live="polite">
          <div><span>From payer</span><span>{m.P.join(", ") || "None"}</span></div>
          <div><span>To</span><span>{m.to.length ? (m.to.length === 1 ? m.to[0] : `${m.to.length} secondary payers`) : "None"}</span></div>
          <div><span>Procedures</span><span>{procs.length ? procs.slice(0, 2).join(", ") + (procs.length > 2 ? ` + ${procs.length - 2} more` : "") : "None"}</span></div>
          <div><span>Adjustment</span><span>{m.R.filter((r) => m.carcs.some((c) => c.k === r)).join(", ") || "None"}</span></div>
          {(o.notes || "").trim() && <div><span>Notes</span><span>{o.notes.trim()}</span></div>}
          <div className="tot"><span>Total</span><span>{fmt(e.total)}</span></div>
        </div>
        <div className="ad-v ad-muted">Secondary insurance is illustrative.</div>
      </>
    );
  }
  if (it.opt === "copyids") { /* same cards as the other details, one per payer */
    const byPayer = [...new Set(rowsAll.map((x) => x.d.master))].map((m) => ({ m, rows: rowsAll.filter((x) => x.d.master === m) }));
    return (
      <div className="ad-sec">
        <div className="ad-sh">{rowsAll.length} claim {rowsAll.length === 1 ? "ID" : "IDs"} to copy</div>
        {byPayer.map((g) => <div key={g.m} className="errc"><ExceptionCard lead={<Copy size={18} className="cp-ic" aria-hidden="true" />} title={g.m} text={`${g.rows.length} claim ${g.rows.length === 1 ? "ID" : "IDs"}, copied one per line.`} rows={g.rows} badges={<ClaimsChip rows={g.rows} />} noFoot /></div>)}
      </div>
    );
  }
  if (it.opt === "appeals") return <AppealsDetail rows={rowsAll} o={o} set={set} title={it.l} desc={it.desc} />;
  if (it.opt === "appeal") {
    const off = o.off || {};
    const live = e.pk.filter((g) => !off[g.key]);
    return (
      <div className="ad-sec">
        <div className="ad-sh">{live.length} of {e.pk.length} {e.pk.length === 1 ? "packet" : "packets"}, {fmt(r2(live.reduce((s, g) => s + g.amt, 0)))} disputed</div>
        {e.pk.map((g) => (
          <div key={g.key} className={"xc-wrap" + (off[g.key] ? " off" : "")}>
            <ExceptionCard title={`${g.master}, ${g.reason}`}
              text={`${g.rows.length} ${cc(g.rows.length)}, ${fmt(g.amt)} disputed. Sent by ${{ FAX: "fax", WAYSTAR: "Waystar", PORTAL: "payer portal" }[g.method] || g.method} with a cover letter, the payer appeal form, the contract excerpt, ${g.rows.length} ${g.rows.length === 1 ? "remittance" : "remittances"} and a variance worksheet. Earliest deadline ${mdy(addDays(TODAY, g.soon))}, ${g.soon === 0 ? "today" : `in ${g.soon} ${g.soon === 1 ? "day" : "days"}`}.`}
              label="Claims:" rows={g.rows}
              action={off[g.key]
                ? <span className="xc-done muted">Left out<button type="button" className="link" onClick={() => set({ off: { ...off, [g.key]: false } })}>Undo</button></span>
                : <button type="button" className="dsb sm secondary-n" disabled={live.length === 1} title={live.length === 1 ? "At least one packet is needed" : undefined} onClick={() => set({ off: { ...off, [g.key]: true } })}>Leave out</button>} />
            {!off[g.key] && <DueTag p={g} />}
          </div>
        ))}
      </div>
    );
  }
  if (it.opt === "tag") return <div className="ad-sec"><TagPicker rows={e.ok} o={o} set={set} /></div>;
  if (it.opt === "assign") return (
    <div className="ad-sec">
      <AssigneePicker rows={e.ok} pending={o.to} onPick={(id, st) => set({ to: id === undefined ? undefined : o.to === id ? undefined : st === "all" && o.to === undefined ? null : id })} />
    </div>
  );
  if (it.opt === "comment") return (
    <div className="ad-sec">
      <label className="ad-fld wide"><span className="ad-k">Comment</span><span className="tf-f ad-area"><textarea rows={4} value={o.text || ""} onChange={(ev) => set({ text: ev.target.value })} placeholder="Add a comment, @ to mention" aria-label="Comment" /></span></label>
      <FilePicker files={o.files || []} onChange={(files) => set({ files })} label="Attachments (optional)" />
    </div>
  );
  if (it.opt === "attach") return (
    <div className="ad-sec">
      <FilePicker files={o.files || []} onChange={(files) => set({ files })} label="Files" />
      <label className="ad-chk"><input type="checkbox" checked={o.comment !== false} onChange={(ev) => set({ comment: ev.target.checked })} /><span><b>Also add a comment that names the files</b><span className="ad-sub">Teammates see it in each claim's activity.</span></span></label>
    </div>
  );
  return null;
}
function MoreActionsPalette({ groups, count, onClose, initial, chosenRows, notify }) {
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState({});
  const input = useRef(null), list = useRef(null);
  const norm = q.trim().toLowerCase();
  const shown = groups.map((g) => ({ ...g, items: g.items.filter((it) => !norm || it.l.toLowerCase().includes(norm) || it.cat.toLowerCase().includes(norm)) })).filter((g) => g.items.length);
  const flat = shown.flatMap((g) => g.items);
  const [act, setAct] = useState(initial || (flat.some((it) => it.id === "appeal") ? "appeal" : flat[0] ? flat[0].id : null)); /* Appeals is selected when the modal opens */
  const cur = flat.find((it) => it.id === act) || flat[0] || null; /* falls back while the search changes */
  const o = cur ? opts[cur.id] || {} : {};
  const e = cur ? evalAction(cur, o) : null;
  const setO = (p) => setOpts((s) => ({ ...s, [cur.id]: { ...(s[cur.id] || {}), ...p } }));
  const k = e ? e.ok.length : 0;
  const ready = cur && !e.why && k > 0 && (!cur.ready || cur.ready(o, e));
  useEffect(() => { if (input.current) input.current.focus(); }, []);
  useEffect(() => { const el = list.current && list.current.querySelector('[data-act="1"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" }); }, [act]);
  const [done, setDone] = useState(null); /* confirmation for an instant action that just ran */
  const isInstant = (it) => it.mode === "Instant" && !it.opt;
  const runInstant = (it) => {
    const ev2 = evalAction(it, opts[it.id] || {}); if (ev2.why || !ev2.ok.length) return;
    onClose(); /* every one-click action closes the modal as soon as it is tapped; the card confirms */
    it.run({ ok: ev2.ok, o: {}, e: ev2, skipped: ev2.skip.length ? { reason: ev2.reason || "Does not apply", rows: ev2.skip } : null });
  };
  const run = () => { if (!cur) return; if (isInstant(cur)) { runInstant(cur); return; } if (!ready) return; onClose(); cur.run({ ok: e.ok, o, e }); };
  const pick = (id) => setAct(id);
  const detail = useRef(null), dlg = useRef(null);
  const rowEl = () => list.current && list.current.querySelector('[data-act="1"]');
  /* keyboard: arrows move the list, Enter runs the selected action, right arrow opens the detail,
     left arrow or Esc goes back to the list, Tab stays inside the dialog */
  const onKey = (ev) => {
    const t = ev.target, inDetail = detail.current && detail.current.contains(t), typing = t.tagName === "TEXTAREA" || t.tagName === "SELECT" || (t.tagName === "INPUT" && t !== input.current && !["checkbox", "radio"].includes(t.type));
    if (ev.key === "Escape") { ev.preventDefault(); if (inDetail) { const r = rowEl(); if (r) r.focus(); } else onClose(); return; }
    if (ev.key === "Tab" && dlg.current) { const f = [...dlg.current.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null); if (f.length) { const a = f[0], z = f[f.length - 1]; if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } } return; }
    if (ev.key === "ArrowRight" && (t.getAttribute("role") === "option" || (t === input.current && t.selectionStart === t.value.length))) { const f = detail.current && detail.current.querySelector('button:not([disabled]),input,select,textarea'); if (f) { ev.preventDefault(); f.focus(); } return; }
    if (ev.key === "ArrowLeft" && inDetail && !typing) { const r = rowEl(); if (r) { ev.preventDefault(); r.focus(); } return; }
    if (ev.key === "Enter" && t.tagName !== "TEXTAREA" && (t === input.current || t.getAttribute("role") === "option" || (inDetail && t.tagName === "INPUT" && !["checkbox", "radio"].includes(t.type)))) { ev.preventDefault(); run(); return; }
    const inSearch = ev.target === input.current;
    if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && (inSearch || ev.target.getAttribute("role") === "option")) {
      ev.preventDefault(); if (!flat.length) return;
      const i = flat.findIndex((it) => it.id === (cur && cur.id)), d = ev.key === "ArrowDown" ? 1 : -1;
      const nid = flat[(i + d + flat.length) % flat.length].id; pick(nid);
      if (!inSearch) setTimeout(() => { const r = rowEl(); if (r) r.focus(); }, 0);
      return;
    }
  };
  const row = (it) => {
    const I = it.Icon, on = cur && it.id === cur.id, ev0 = evalAction(it, opts[it.id]), dis = !!ev0.why;
    const sub = dis ? null : ev0.skip.length && isInstant(it) ? `${ev0.ok.length} of ${ev0.ok.length + ev0.skip.length} claims` : null;
    return (
      <button key={it.id} type="button" role="option" aria-selected={on} data-act={on ? "1" : undefined} className={"cmd-i" + (on ? " on" : "") + (dis ? " dis" : "")} tabIndex={on ? 0 : -1} title={isInstant(it) && !dis ? "Runs right away" : undefined} onMouseDown={(ev) => { if (isInstant(it) && !dis) ev.preventDefault(); }} onFocus={() => { if (cur && cur.id !== it.id) pick(it.id); }} onClick={() => { if (isInstant(it) && !dis) { runInstant(it); return; } pick(it.id); }} /* one-click actions run without showing a detail */>
        <span className="cmd-ic"><I size={18} aria-hidden="true" /></span>
        <span className="cmd-tx"><span className="cmd-l">{it.l}</span>{sub && <span className="cmd-sub">{sub}</span>}</span>
        {it.isNew && <span className="ad-new">New</span>}
        {done && done.id === it.id && <CheckCircle2 size={16} className="cmd-ok" aria-hidden="true" />}
        {!isInstant(it) && <ChevronRight size={20} className="cmd-chev" aria-hidden="true" />}
      </button>
    );
  };
  const I = cur ? cur.Icon : null;
  return (
    <div className="dsm-ov" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <div className="dsm split" role="dialog" aria-modal="true" aria-labelledby="dsm-t" onKeyDown={onKey} ref={dlg}>
        <div className="dsm-h">
          <div className="dsm-ht row-t"><h2 id="dsm-t" className="dsm-title">More actions</h2><span className="dstag dsm-tag" style={{ background: "rgba(89,89,89,.1)" }}>{count} selected</span></div>
          <button type="button" className="dsm-x" aria-label="Close" onClick={onClose}><DsCloseIcon /></button>
        </div>
        <div className="dsm-slot ma-body">
          <div className="ma-l">
            <div className="ma-search">
              <label className="dsf-filled">
                <input ref={input} placeholder="Search" value={q} onChange={(ev) => setQ(ev.target.value)} aria-label="Search actions" role="combobox" aria-expanded="true" aria-controls="cmd-list" />
                <Search size={16} aria-hidden="true" />
              </label>
            </div>
            <div className="cmd-body" id="cmd-list" role="listbox" aria-label="Actions" ref={list}>
              {shown.map((g, i) => (
                <div key={g.g || "top" + i} className="cmd-sec" role="group" aria-label={g.g || "Actions"}>
                  {g.g && <div className="cmd-gh">{g.g}</div>}
                  {g.items.map(row)}
                </div>
              ))}
              {!flat.length && <div className="cmd-empty">No actions match "{q}".</div>}
            </div>
          </div>
          <div className="ma-r" ref={detail}>
            {cur ? (
              <div className="ma-d" aria-live="polite">
                {!["appeals", "submit"].includes(cur.opt) && <h3 className="ad-title">{cur.l}</h3>}
                {!["appeals", "submit"].includes(cur.opt) && cur.desc && <p className="ad-desc">{cur.desc}</p>}
                {isInstant(cur) && !e.why && <div className="ad-one"><Zap size={14} aria-hidden="true" />Runs in one click from the list.</div>}
                {e.why ? (
                  <div className="ad-sec">
                    <div className="ad-sh">Not available for {count === 1 ? "this claim" : `these ${count} claims`}</div>
                    <div className="errc"><ExceptionCard lead={<Ban size={18} className="errl-ic" aria-hidden="true" />} title={e.reason || whyText(e.why)} text={e.reason ? whyText(e.why) + "." : ""} rows={e.skip.length ? e.skip : chosenRows} badges={<ClaimsChip rows={e.skip.length ? e.skip : chosenRows} />} noFoot /></div>
                    {cur.alt && <p className="ad-v ad-muted">{cur.alt}</p>}
                  </div>
                ) : (
                  <>
                    <ActionOptions key={cur.id} it={cur} o={o} set={setO} e={e} rowsAll={chosenRows} />
                    {e.skip.length > 0 && (
                      <div className="ad-sec">
                        <div className="ad-sh">{e.skip.length} {e.skip.length === 1 ? "claim" : "claims"} will be skipped</div>
                        <div className="errc"><ExceptionCard lead={<Ban size={18} className="cp-ic" aria-hidden="true" />} title={e.reason || "Does not apply"} text="These claims stay as they are." rows={e.skip} badges={<ClaimsChip rows={e.skip} />} noFoot /></div>
                      </div>
                    )}
                    {k === 0 && cur.opt !== "appeals" && <div className="ad-why"><AlertTriangle size={16} aria-hidden="true" /><span>No claims left to run on. Change the options above.</span></div>}
                  </>
                )}
                {cur.undo && !e.why && <p className="ad-note">{cur.undo}</p>}
              </div>
            ) : <div className="ma-d"><p className="ad-desc">No action selected.</p></div>}
          </div>
        </div>
        <div className="dsm-f">
          <div className="dsm-misc">
            <span className="cmd-sh">Enter<Kbd>↵</Kbd></span>
            <span className="cmd-sh">Move<Kbd>↑</Kbd><Kbd>↓</Kbd></span>
            <span className="cmd-sh">Details<Kbd>→</Kbd></span>
          </div>
          <div className="dsm-acts">
            <>
            <button type="button" className="dsb tertiary" onClick={onClose}>Cancel</button>
            <button type="button" className="dsb primary" disabled={!(isInstant(cur || {}) ? cur && !e.why && k > 0 : ready)} onClick={run}>{cur ? cur.cta(k || count, o, e) : "Run"}</button></>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== Bulk action confirmation: the element that takes the Bulk Actions bar spot ===== */
/* ===== Bulk action progress card (inspired by Drive's upload card): one card, bottom right =====
   Header says what is happening; collapse and close on the right. A status row holds Undo or the progress line.
   The list shows each claim (or packet) with a ring that turns into a check or an alert. 8 rows, scrolls, can expand. */
function JobCard({ job, raised, onUndo, onClose, onSkip, onShow }) {
  const [min, setMin] = useState(false), [all, setAll] = useState(false);
  const isProc = job.type === "processing", P = job.P || {};
  const unit = (n) => (P.unit || ["claim", "claims"])[n === 1 ? 0 : 1];
  const last = {}; (job.results || []).forEach((r) => { last[r.id] = r; });
  const okN = Object.values(last).filter((r) => r.ok).length, badN = Object.values(last).filter((r) => !r.ok).length;
  const total = job.all ? job.all.length : 0, working = job.phase === "working", pending = job.phase === "pending";
  const doneN = isProc ? job.idx + (job.round > 1 ? total - job.queue.length : 0) : job.idx;
  const pastWord = isProc ? P.past : job.past;
  let title, tone = "";
  if (job.type === "immediate") { title = job.text; tone = "ok"; }
  else if (pending || working) title = isProc ? `${P.ing} ${Math.min(job.idx + 1, job.queue.length)} of ${job.queue.length} ${unit(job.queue.length)}${P.tail || ""}` : job.pending;
  else if (job.phase === "done") { title = job.doneText; tone = "ok"; }
  else if (job.phase === "kept") { title = `${job.doneText} · ${job.skipped.ids.length} skipped`; tone = "ok"; }
  else if (badN) { title = isProc ? `${okN} ${pastWord}, ${badN} need attention` : `${okN} ${pastWord} · ${badN} failed`; tone = "warn"; }
  else { title = isProc ? `${okN} ${unit(okN)} ${pastWord}` : job.doneText; tone = "ok"; }
  const label = (id) => (job.labels && job.labels[id]) || id;
  /* failed groups first, then the rest in order */
  const failed = Object.values(last).filter((r) => !r.ok);
  const groups = [...new Set(failed.map((r) => r.reason))].map((reason) => ({ reason, rows: failed.filter((r) => r.reason === reason), sev: failed.find((r) => r.reason === reason).sev, fix: failed.find((r) => r.reason === reason).fix }));
  const rest = (job.all || []).filter((id) => !last[id] || last[id].ok);
  const current = working ? job.queue[job.idx] : null;
  const icon = (id) => { const r = last[id]; if (!r) return id === current ? <span className="jc-ring spin" aria-label="Working" /> : <span className="jc-ring" aria-label="Waiting" />; if (r.ok) return <CheckCircle2 size={18} className="jb-ok" aria-label="Done" />; return <AlertCircle size={18} className={r.sev === "soft" ? "jb-warn" : "jp-err"} aria-label="Needs attention" />; };
  const sk = job.skipped;
  const rows = job.type === "immediate" ? 0 : groups.reduce((a, g) => a + g.rows.length + 1, 0) + rest.length + (sk ? sk.ids.length + 1 : 0);
  return (
    <div className={"jc" + (raised ? " raised" : "") + (tone ? " " + tone : "") + (job.phase === "done" ? " fade" : "")} role="status" aria-live="polite">
      <div className="jc-h">
        {tone === "ok" && <CheckCircle2 size={18} className="jb-ok" aria-hidden="true" />}{tone === "warn" && <AlertTriangle size={18} className="jb-warn" aria-hidden="true" />}
        <b className="jc-t">{title}</b>
        {job.type !== "immediate" && <button type="button" className="jb-x" aria-label={min ? "Expand progress" : "Collapse progress"} aria-expanded={!min} onClick={() => setMin(!min)}><ChevronDown size={18} className={min ? "rot-n" : ""} /></button>}
        <button type="button" className="jb-x" aria-label="Close progress" onClick={onClose}><X size={18} /></button>
      </div>
      {!min && (pending || working) && (
        <div className="jc-s">
          <span>{pending ? "Starting in 4 seconds" : `${doneN} of ${total} done${okN || badN ? `, ${okN} ${pastWord}${badN ? `, ${badN} need attention` : ""}` : ""}`}</span>
          {pending && <DsBtn kind="tertiary" onClick={onUndo}>Undo</DsBtn>}
          {pending ? <span key={job.id + "d"} className="jb-line drain" aria-hidden="true" /> : <span className="jb-line prog" style={{ width: (total ? Math.round((doneN / total) * 100) : 0) + "%" }} aria-hidden="true" />}
        </div>
      )}
      {!min && rows > 0 && (
        <>
          <ul className={"jc-l" + (all ? " all" : "")} aria-label="Items">
            {sk && (job.phase === "kept" || job.phase === "partial") && (
              <>
                <li className="jc-g skip">
                  <div className="jc-gt"><Ban size={16} className="cp-ic" aria-hidden="true" /><b>Skipped: {sk.reason}</b><span className="jc-n">{sk.ids.length}</span></div>
                  <div className="jc-ga"><DsBtn kind="tertiary" onClick={() => onShow(sk.ids)}>Show in table</DsBtn></div>
                </li>
                {sk.ids.map((id) => <li key={"s" + id} className="jc-i"><Ban size={18} className="cp-ic" aria-label="Skipped" /><span className="jc-il">{id}</span></li>)}
              </>
            )}
            {groups.map((g) => (
              <React.Fragment key={g.reason}>
                <li className={"jc-g " + (g.sev === "soft" ? "soft" : "hard")}>
                  <div className="jc-gt"><AlertCircle size={16} className={g.sev === "soft" ? "jb-warn" : "jp-err"} aria-hidden="true" /><b>{g.reason}</b><span className="jc-n">{g.rows.length}</span></div>
                  {g.fix && <p className="jc-fix">{g.fix}</p>}
                  <div className="jc-ga">
                    {isProc && g.sev === "soft" && <DsBtn kind="neutral" disabled={working} onClick={() => onSkip(g.reason)}>Skip rule and resubmit</DsBtn>}
                    {!(isProc && g.sev === "soft") && <DsBtn kind="tertiary" onClick={() => onShow(g.rows.map((r) => r.id))}>Show in table</DsBtn>}
                  </div>
                </li>
                {g.rows.map((r) => <li key={r.id} className="jc-i">{icon(r.id)}<span className="jc-il" title={r.id}>{label(r.id)}</span></li>)}
              </React.Fragment>
            ))}
            {rest.map((id) => <li key={id} className="jc-i">{icon(id)}<span className="jc-il" title={id}>{label(id)}</span>{last[id] && last[id].round > 1 && <span className="jc-r">Round {last[id].round}</span>}</li>)}
          </ul>
          {rows > 8 && <button type="button" className="jc-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${total} ${unit(total)}`}</button>}
        </>
      )}
    </div>
  );
}
function ClaimsPage({ claims, view, setView, sel, setSel, setOpenClaim, startAppeal, onAskAI, onTag, onReviewErrors, queuedJob, onJobTaken, recent = [], loaded, goLoad, onAssign, toast, onAnalytics, customViews, onSaveView, onUpdateView, onDeleteView, preset, onPresetUsed }) {
  const custom = customViews.find((v) => v.id === view) || null;
  const kind = custom ? view : CL_BUILTIN.includes(view) ? view : "workable";
  const cfgOf = (v) => { const c = customViews.find((x) => x.id === v); return c ? { filters: [], grouping: c.grouping, cols: c.cols, sort: c.sort } : { filters: [], grouping: "status", cols: CL_DEFAULT, sort: { k: "dos", dir: -1 } }; };
  const baseFilters = custom ? custom.filters : [];
  const init = cfgOf(kind);
  const [filters, setFilters] = useState(init.filters);
  const [fOpen, setFOpen] = useState(false);
  const [dOpen, setDOpen] = useState(false);
  const [openChip, setOpenChip] = useState(null);
  const [naming, setNaming] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [grouping, setGrouping] = useState(init.grouping);
  const [cols, setCols] = useState(() => colsToMap(init.cols));
  const [collapsed, setCollapsed] = useState({});
  const [limits, setLimits] = useState({});
  const [sort, setSort] = useState(init.sort);
  const [done, setDone] = useState(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [asgOpen, setAsgOpen] = useState(false);
  const moreBtn = useRef(null);
  const asgRef = usePop(asgOpen, () => setAsgOpen(false)); /* the last bulk action, while the same claims stay selected */
  const fRef = usePop(fOpen, () => setFOpen(false)), dRef = usePop(dOpen, () => setDOpen(false)), cRef = usePop(!!openChip, () => setOpenChip(null));
  useEffect(() => { if (preset) { const m = {}; preset.filters.forEach((f) => { (m[f.k] = m[f.k] || { k: f.k, op: "in", vals: [] }).vals.push(f.v); }); setFilters(Object.values(m)); setCollapsed({}); onPresetUsed(); } }, [preset]);
  const prev = useRef(kind);
  useEffect(() => {
    if (prev.current === kind) return;
    prev.current = kind;
    const c = cfgOf(kind); setFilters(c.filters); setGrouping(c.grouping); setCols(colsToMap(c.cols)); setSort(c.sort); setCollapsed({}); setSel([]); setNaming(false); setOpenChip(null);
  }, [kind]);

  const all = useMemo(() => claims.map((d) => { const st = claimStatus(d); const pt = d.pattern ? PATTERN[d.pattern] : null; return { d, st, ins: d.ops && d.ops.noIns ? "" : (d.ops || d.plan.toLowerCase().includes(d.master.split(" ")[0].toLowerCase()) ? d.plan : d.master.split(" ")[0] + " " + d.plan).toUpperCase(), next: nextStep(d, st), cat: d.denial && pt ? pt.cat || "" : "", carcs: d.denial && pt ? pt.carcs || [pt.carc.replace("-", "")] : null, method: d.ops ? d.ops.method : d.denial ? "" : CL_METHOD[d.master] || "PORTAL", stage: st.key === "paid" ? { label: "Closed", n: 4 } : { label: "Payer 1", n: 1 }, tis: daysBetween(d.appeal ? d.appeal.on : d.remitDate, TODAY) }; }), [claims]);
  const inView = (x) => (kind === "workable" ? x.st.workable : kind === "mine" ? x.d.assignee === "LR" : true);
  const base = all.filter(inView);
  const allFilters = [...baseFilters, ...filters];
  const subType = (d) => latestSubType(d);
  const underBucket = (d) => (d.over > 0 ? "Overpaid" : d.status === "underpaid" && d.variance > 0 ? "More than $0" : "$0");
  const matchF = (k, v, x) => (k === "subtype" ? subType(x.d) === v : k === "under" ? underBucket(x.d) === v : k === "status" ? x.st.label === v : k === "payer" ? x.d.master === v : k === "facility" ? x.d.facility === v : k === "group" ? x.d.group === v : x.next === v);
  const passF = (f, x) => { if (!f.vals.length) return true; const hit = f.vals.some((v) => matchF(f.k, v, x)); return f.op === "out" ? !hit : hit; };
  const items = base.filter((x) => allFilters.every((f) => passF(f, x)));
  const underMode = allFilters.some((f) => f.k === "under" && f.op !== "out" && f.vals.includes("More than $0"));
  const FLABEL = { subtype: "Latest Submission Type", under: "Underpaid amount (planned)", status: "Claim Status", payer: "Payer", group: "Payer group", facility: "Facility", next: "Next step" };
  const fopts = [["subtype", ["Initial", "Corrected", "Appeal"]], ["under", ["More than $0", "$0", "Overpaid"]], ["status", [...new Set(all.map((x) => x.st.label))]], ["payer", [...new Set(all.map((x) => x.d.master))]], ["group", [...new Set(all.map((x) => x.d.group))]], ["facility", [...new Set(all.map((x) => x.d.facility))]], ["next", [...new Set(all.map((x) => x.next))]]];
  const setChip = (k, patch) => setFilters(filters.map((f) => (f.k === k ? { ...f, ...patch } : f)));
  const addField = (k) => { setFilters([...filters, { k, op: "in", vals: [] }]); setFOpen(false); setOpenChip({ k, kind: "val" }); };
  const sortVal = (x) => (sort.k === "dos" ? x.d.dos : sort.k === "recover" ? x.d.recover : sort.k === "variance" ? x.d.variance : sort.k === "tis" ? x.tis : x.d.id);
  const sorted = [...items].sort((a, b) => (sortVal(a) < sortVal(b) ? -1 : sortVal(a) > sortVal(b) ? 1 : 0) * sort.dir);
  const amountOf = (x) => (underMode ? x.d.variance : x.d.billed);
  const groups = [];
  if (grouping === "none") groups.push({ key: "all", head: null, items: sorted });
  else sorted.forEach((x) => {
    const key = grouping === "payer" ? x.d.master : [x.st.key, x.ins, x.cat, x.next, x.method, (x.carcs || []).join()].join("|");
    let g = groups.find((y) => y.key === key);
    if (!g) { g = { key, head: x, items: [] }; groups.push(g); }
    g.items.push(x);
  });
  groups.forEach((g) => { g.amount = r2(g.items.reduce((s, x) => s + amountOf(x), 0)); g.rec = g.items.reduce((s, x) => s + (x.d.recover || 0), 0); });
  groups.sort((a, b) => (underMode ? b.rec - a.rec : 0) || b.amount - a.amount);
  useEffect(() => { if (underMode && !custom) setCols((c) => ({ ...c, expected: true, paid: true, variance: true, recover: true, by: true })); }, [underMode]);
  const vcols = CL_COLS.filter(([k]) => cols[k]);
  const eligible = (x) => x.d.status === "underpaid" && !x.d.appeal && x.d.daysLeft >= 0;
  const nSel = items.filter((x) => sel.includes(x.d.id)).length;
  const allOn = items.length > 0 && nSel === items.length;
  const toggleAll = () => setSel(allOn ? sel.filter((id) => !items.some((x) => x.d.id === id)) : [...new Set([...sel, ...items.map((x) => x.d.id)])]);
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const chosen = all.filter((x) => sel.includes(x.d.id));
  const appealable = chosen.filter(eligible);
  const high = items.filter((x) => eligible(x) && x.d.level === "High");
  const noContract = all.filter((x) => x.d.status === "no_contract");
  const baseCols = custom ? custom.cols : CL_DEFAULT;
  const colKey = vcols.map(([k]) => k).join();
  const changed = grouping !== (custom ? custom.grouping : "status") || colKey !== CL_COLS.filter(([k]) => baseCols.includes(k)).map(([k]) => k).join();
  const sortChanged = !!custom && (sort.k !== custom.sort.k || sort.dir !== custom.sort.dir);
  const activeF = filters.filter((f) => f.vals.length > 0);
  const modified = activeF.length > 0 || changed || sortChanged;
  const resetAll = () => { const c = cfgOf(kind); setFilters([]); setGrouping(c.grouping); setCols(colsToMap(c.cols)); setSort(c.sort); setCollapsed({}); setOpenChip(null); };
  const sortBy = (k) => { if (!CL_SORT[k]) return; setSort(sort.k === k ? { k, dir: -sort.dir } : { k, dir: -1 }); };
  const exportRows = (rows, file, quiet) => { downloadCsv(file, vcols.map(([, l]) => l), rows.map((x) => vcols.map(([k]) => (k === "id" ? x.d.id : k === "status" ? x.st.label : k === "tis" ? x.tis + "d" : k === "stage" ? x.stage.label : k === "patient" ? x.d.name : k === "provider" ? x.d.provider : k === "dos" ? mdy(x.d.dos) : k === "ins" ? x.ins : k === "expected" ? fmt(x.d.expected) : k === "paid" ? fmt(x.d.paid) : k === "variance" ? fmt(x.d.variance) : k === "recover" ? x.d.level || "" : k === "by" ? (x.d.status === "underpaid" ? x.d.daysLeft + " days" : "") : x.d.assignee || "")))); if (!quiet) toast(`Exported ${rows.length} ${rows.length === 1 ? "claim" : "claims"} to ${file}`); };
  const exportCsv = () => exportRows(sorted, "claims.csv");
  const plural = (n) => n + " " + (n === 1 ? "claim" : "claims");
  const selKey = [...sel].sort().join();
  const after = done && done.key === selKey ? done : null; /* any change to the selection ends the "still selected" state */
  const finish = (text) => setDone({ text, key: [...sel].sort().join() });
  /* ===== Confirmation after an action commits: one element in the Bulk Actions bar spot =====
     immediate: copied, 3s. quick: 4s undo, then rows update, then done (4s) or failed (stays).
     processing: runs claim by claim with a results panel; finished stays until dismissed. */
  const [job, setJob] = useState(null), [jobPanel, setJobPanel] = useState(false), [failSim, setFailSim] = useState(false), [touched, setTouched] = useState({});
  const nameOf = (to) => (to === null ? null : personOf(to).you ? "you" : personOf(to).name.split(" ")[0]);
  const QUICK_FAIL = { assign: ["Locked by another user while they edit it", "Claim is closed, reopen it to assign"], tag: ["Claim is archived"], comment: ["Claim is archived"], attach: ["File type not accepted for this claim"], bill: ["Claim has an open appeal"], defer: ["Claim has an open appeal"], undefer: ["Claim is not deferred anymore"] };
  const PROC = {
    submit: { title: "Submit", ing: "Submitting", tail: "", past: "submitted", soft: "Payer rule: 97530 billed more than once this week", hard: "Missing referring provider NPI", fix: "Add the referring provider NPI on the claim, then submit again." },
    adjust: { title: "Adjust", ing: "Adjusting", tail: "", past: "adjusted", soft: "Adjustment is over the $50 review limit", hard: "Balance changed since you started", fix: "Open the claim, check the new balance, then adjust again." },
    pr: { title: "Push to PR", ing: "Pushing", tail: " to patient responsibility", past: "pushed to PR", soft: "Patient payment plan rule blocks new charges", hard: "No patient responsibility on file", fix: "Add the patient responsibility amount from the EOB, then push again." },
    nextpayer: { title: "Push to next payer", ing: "Pushing", tail: " to the next payer", past: "pushed", soft: "Next payer asks for a prior authorization number", hard: "No next payer on file", fix: "Add the next payer in the claim's insurances, then push again." },
    forms: { title: "Download forms", ing: "Downloading forms for", tail: "", past: "downloaded", soft: null, hard: "Form not available for this payer", fix: "Download the form from the payer portal instead." },
    appeals: { title: "Send", ing: "Sending", tail: "", past: "sent", unit: ["packet", "packets"], soft: null, hard: "The fax line did not answer", fix: "Try again later, or choose another send method." },
  };
  const startImmediate = (text) => setJob({ id: Date.now(), type: "immediate", phase: "done", text });
  const startQuick = (kind, rows, opt = {}) => {
    const ids = rows.map((x) => x.d.id), n = ids.length, c = `${n} ${n === 1 ? "claim" : "claims"}`;
    const who = kind === "assign" ? nameOf(opt.to) : null;
    const L = {
      assign: opt.to === null ? [`Unassigning ${c}`, `Unassigned ${c}`, "unassigned"] : [`Assigning ${c} to ${who}`, `Assigned ${c} to ${who}`, "assigned"],
      tag: [`Tagging ${c}`, `Tagged ${c}${opt.add && opt.add.length ? ` with ${opt.add.join(", ")}` : ""}${opt.rem && opt.rem.length ? `${opt.add && opt.add.length ? ", " : " by "}removing ${opt.rem.join(", ")}` : ""}`, "tagged"],
      comment: [`Commenting on ${c}`, `Commented on ${c}${opt.files ? ` with ${opt.files} ${opt.files === 1 ? "file" : "files"}` : ""}`, "commented"],
      attach: [`Attaching ${opt.files} ${opt.files === 1 ? "file" : "files"} to ${c}`, `Attached ${opt.files} ${opt.files === 1 ? "file" : "files"} to ${c}`, "attached"],
      bill: [`Marking ${c} as intended to bill`, `Marked ${c} as intended to bill`, "marked"],
      notbill: [`Marking ${c} as not intended to bill`, `Marked ${c} as not intended to bill`, "marked"],
      defer: [`Deferring ${c} until ${SHORT_DATE(addDays(TODAY, 30))}`, `Deferred ${c} until ${SHORT_DATE(addDays(TODAY, 30))}`, "deferred"],
      undefer: [`Canceling deferral on ${c}`, `Canceled deferral on ${c}`, "resumed"],
    }[kind];
    const applyMany = kind === "assign" ? (xs) => onAssign(xs, opt.to) : kind === "tag" ? (xs) => onTag(xs, opt.add || [], opt.rem || []) : null;
    const reasons = QUICK_FAIL[kind] || ["Claim changed while this was running"];
    const failAt = new Set(failSim ? (n >= 3 ? [1, n - 1] : [0]) : []);
    setJobPanel(false);
    setJob({ id: Date.now(), all: ids, skipped: opt.skipped ? { reason: opt.skipped.reason, ids: opt.skipped.rows.map((x) => x.d.id) } : null, type: "quick", kind, title: { assign: "Assign", tag: "Tag", comment: "Comment", attach: "Attach documents", bill: "Mark as intended to bill", notbill: "Mark as not intended to bill", defer: "Defer", undefer: "Cancel deferral" }[kind], phase: "pending", queue: ids, idx: 0, round: 1, results: [], pending: L[0], doneText: L[1], past: L[2], applyMany, tick: Math.max(40, Math.min(160, 2200 / Math.max(1, n))),
      outcome: (id, i) => (failAt.has(i) ? { ok: false, reason: reasons[i % reasons.length], sev: "hard" } : { ok: true }) });
  };
  const startProcess = (kind, rows) => startProcessItems(kind, rows.map((x) => ({ id: x.d.id })));
  const startProcessItems = (kind, items) => {
    const ids = items.map((x) => x.id), P = PROC[kind];
    setJobPanel(false);
    setJob({ id: Date.now(), all: ids, type: "processing", kind, P, title: P.title, phase: "working", queue: ids, labels: Object.fromEntries(items.map((x) => [x.id, x.label || x.id])), idx: 0, round: 1, results: [], resent: {}, tick: kind === "appeals" ? 450 : 170, apply: null,
      outcome: (id, i, round) => {
        if (!failSim || round > 1) return { ok: true };
        if (P.soft && i % 7 === 3) return { ok: false, reason: P.soft, sev: "soft" };
        if (i % 11 === 5) return { ok: false, reason: P.hard, sev: "hard", fix: P.fix };
        return { ok: true };
      } });
  };
  /* the job runs one claim at a time */
  useEffect(() => {
    if (!job) return undefined;
    let t;
    if (job.phase === "pending") t = setTimeout(() => setJob((j) => (j && j.id === job.id ? { ...j, phase: "working" } : j)), 4000);
    else if (job.phase === "working") {
      if (job.idx >= job.queue.length) {
        const last = {}; job.results.forEach((r) => { last[r.id] = r; });
        const bad = Object.values(last).filter((r) => !r.ok).length;
        setJob((j) => (j && j.id === job.id ? { ...j, phase: j.type === "processing" ? "finished" : bad ? "partial" : j.skipped ? "kept" : "done" } : j)); /* skipped claims keep the card open */
        if (job.kind === "forms") saveText("submission-forms.txt", job.results.filter((r) => r.ok).map((r) => `CMS-1500 for ${r.id}`).join("\n"));
      } else {
        t = setTimeout(() => {
          /* a few claims per tick keeps big selections quick while rows still update in order */
          const chunk = Math.max(1, Math.ceil(job.queue.length / (job.type === "processing" ? 40 : 18)));
          const ids = job.queue.slice(job.idx, job.idx + chunk);
          const res = ids.map((id, k) => ({ id, round: job.round, ...job.outcome(id, job.idx + k, job.round) }));
          const okIds = res.filter((r) => r.ok).map((r) => r.id);
          if (okIds.length && job.applyMany) job.applyMany(okIds); else if (job.apply) okIds.forEach((id) => job.apply(id));
          setTouched((tc) => { const n = { ...tc }; ids.forEach((id) => { n[id] = true; }); return n; });
          setJob((j) => (j && j.id === job.id ? { ...j, idx: j.idx + ids.length, results: [...j.results, ...res] } : j));
        }, job.tick);
      }
    } else if (job.phase === "done") t = setTimeout(() => setJob((j) => (j && j.id === job.id ? null : j)), job.type === "immediate" ? 3000 : 4000);
    return () => clearTimeout(t);
  }, [job]);
  useEffect(() => { if (!job) { const t = setTimeout(() => setTouched({}), 1200); return () => clearTimeout(t); } return undefined; }, [job]);
  const endJob = () => { setJob(null); setJobPanel(false); };
  useEffect(() => { if (queuedJob) { startProcessItems(queuedJob.kind, queuedJob.items); onJobTaken && onJobTaken(); } }, [queuedJob]); /* commits from a full view */
  const skipRule = (reason) => setJob((j) => { const ids = j.results.filter((r) => r.round === j.round && !r.ok && r.reason === reason).map((r) => r.id); return { ...j, phase: "working", queue: ids, idx: 0, round: j.round + 1, resent: { ...j.resent, [reason]: true } }; });
  const showInTable = (ids) => { setSel(ids); setTimeout(() => { const row = [...document.querySelectorAll(".clrow")].find((r) => r.textContent.includes(ids[0])); if (row) row.scrollIntoView({ block: "center", behavior: "smooth" }); }, 50); };
  const exportSelected = () => { const rows = sorted.filter((x) => sel.includes(x.d.id)); exportRows(rows, "selected-claims.csv", true); finish(`Downloaded ${plural(rows.length)}`); };
  const assignSelected = () => startQuick("assign", sorted.filter((x) => sel.includes(x.d.id)), { to: "LR" });
  const unassignSelected = () => startQuick("assign", sorted.filter((x) => sel.includes(x.d.id)), { to: null });
  const copyText = (text) => { try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).catch(() => {}); return; } } catch (e) { /* fall back */ } const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) { /* ignore */ } t.remove(); };
  const selRows = () => sorted.filter((x) => sel.includes(x.d.id));
  const closeCmd = () => { setCmdOpen(false); setTimeout(() => { if (moreBtn.current) moreBtn.current.focus(); }, 0); };
  const askAI = () => onAskAI && onAskAI(selRows().map((x) => x.d));
  const actionGroups = bulkActions(selRows(), {
    notInDemo: () => toast("Not part of this demo"),
    copyIds: () => { const r = selRows(); copyText(r.map((x) => x.d.id).join("\n")); startImmediate(`Copied ${r.length} claim ${r.length === 1 ? "ID" : "IDs"}`); },
    copyUrls: () => { const r = selRows(); copyText(r.map((x) => "https://air.example.com/claims/" + x.d.id).join("\n")); startImmediate(`Copied ${r.length} claim ${r.length === 1 ? "URL" : "URLs"}`); },
    assign: () => startQuick("assign", selRows(), { to: "LR" }),
    quick: (kind, rows, opt) => { startQuick(kind, rows, opt); return true; },
    process: (kind, rows) => { startProcess(kind, rows); return true; },
    errors: (rows) => { setCmdOpen(false); onReviewErrors && onReviewErrors(rows.map((x) => x.d.id)); },
    tag: (ok, add, rem) => startQuick("tag", ok, { add, rem }),
    assignTo: (id) => startQuick("assign", selRows(), { to: id }),
    appeal: (ok, opt) => startAppeal(ok.map((x) => x.d.id), opt),
    done: (text) => finish(text),
    ai: askAI,
    recent: () => toast("Not part of this demo"),
    hasRecent: recent.length > 0,
    deselect: () => setSel([]),
  });
  useEffect(() => {
    if (!sel.length) { setCmdOpen(false); setAsgOpen(false); return; }
    const h = (e) => {
      const t = e.target, typing = t && ((t.tagName === "INPUT" && !["checkbox", "radio"].includes(t.type)) || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); setCmdOpen(true); return; }
      if (typing || cmdOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "a" || e.key === "A") { e.preventDefault(); setAsgOpen(true); }
      if (e.key === "t" || e.key === "T") { e.preventDefault(); setCmdOpen("tag"); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [sel.length, cmdOpen]);
  const startSave = () => {
    if (custom) { onUpdateView(custom.id, { filters: allFilters, grouping, cols: CL_COLS.map(([k]) => k).filter((k) => cols[k]), sort }); setFilters([]); return; }
    setSaveName(""); setNaming(true); setOpenChip(null);
  };
  const doSave = () => {
    if (!saveName.trim()) return;
    onSaveView({ name: saveName.trim(), filters, grouping, cols: CL_COLS.map(([k]) => k).filter((k) => cols[k]), sort: underMode ? { k: "recover", dir: -1 } : sort });
    setNaming(false);
  };
  const cell = (k, x) => {
    const d = x.d;
    switch (k) {
      case "id": return <span className="clid">{d.id}{d.flag && <span className="fl-ic" title="Flagged for follow-up" aria-label="Flagged for follow-up"><Flag size={13} aria-hidden="true" /></span>}</span>;
      case "status": return <StatusPill st={x.st} />;
      case "tis": return x.tis + "d";
      case "stage": return <span className="pill"><Ring n={x.stage.n} />{x.stage.label}</span>;
      case "patient": return <button className="plink" onClick={(e) => { e.stopPropagation(); setOpenClaim(d.id); }}>{d.name}</button>;
      case "provider": return d.provider;
      case "dos": return mdy(d.dos);
      case "ins": return <span className="pill">{d.status === "no_contract" ? <AlertTriangle size={14} className="warnc" aria-label="No contract on file" /> : <span className="insdot" />}{x.ins}</span>;
      case "expected": return d.expected == null ? <span className="muted">n/a</span> : fmt(d.expected);
      case "paid": return <span title="Payer allowed plus deductible, coinsurance, copay and non-covered amounts">{fmt(d.paid + (d.over || 0))}</span>;
      case "variance": return d.over > 0 ? <span className="over-amt" title="The payer paid more than expected">-{fmt(d.over)} overpaid</span> : d.status === "underpaid" && d.variance ? <span className="neg b">{fmt(d.variance)}</span> : fmt(0);
      case "recover": return d.status === "underpaid" ? <span><Chip tone={levelTone[d.level]}>{d.level}</Chip><span className="sub">{d.level === "Closed" ? "Window closed" : "Expect " + fmt(d.recover)}</span></span> : "";
      case "by": return d.status === "underpaid" ? <span className={d.daysLeft < 0 ? "neg" : d.daysLeft <= 30 ? "warn" : ""}>{d.daysLeft < 0 ? "Closed" : d.daysLeft + " days"}</span> : "";
      default: return (
        <span onClick={(e) => e.stopPropagation()}>
          {d.assignee ? <button className="asg on" style={personOf(d.assignee) && personOf(d.assignee).color ? { background: personOf(d.assignee).color, color: "#1f1f1f" } : undefined} aria-label={"Assigned to " + (personOf(d.assignee) ? personOf(d.assignee).name : d.assignee) + ", select to unassign"} title={personOf(d.assignee) ? personOf(d.assignee).name : d.assignee} onClick={() => onAssign([d.id], null)}>{d.assignee}</button> : <button className="asg" aria-label={"Assign " + d.id + " to me"} onClick={() => onAssign([d.id], "LR")}><UserPlus size={16} /></button>}
        </span>
      );
    }
  };
  const tabs = [["all", "All Claims"], ["workable", "Workable Claims"], ["mine", "My Claims"]];

  return (
    <div className="clpage">
      <div className="cl-top">
        <div className="cl-tabs" role="tablist">
          {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={kind === k} className={"cl-tab" + (kind === k ? " on" : "")} onClick={() => setView(k)}>{l}{kind === k ? ` (${items.length.toLocaleString()})` : ""}</button>)}
          {customViews.length > 0 && <span className="cl-div" />}
          {customViews.map((v) => (
            <span key={v.id} className={"cl-tab cv" + (kind === v.id ? " on" : "")}>
              <button role="tab" aria-selected={kind === v.id} className="cv-b" onClick={() => setView(v.id)}>{v.name}{kind === v.id ? ` (${items.length.toLocaleString()})` : ""}</button>
              {kind === v.id && <button className="cv-x" aria-label={"Delete view " + v.name} onClick={() => onDeleteView(v.id)}><X size={13} /></button>}
            </span>
          ))}
        </div>
        <div className="cl-act">
          <button className="tgl" aria-label="History" disabled title="History"><History size={18} /></button>
          <button className="tgl" aria-label="Export claims" onClick={exportCsv}><Download size={18} /></button>
          <button className="tgl" aria-label="Analytics" onClick={onAnalytics}><BarChart3 size={18} /></button>
          <button className="tgl" aria-label="Help" onClick={() => toast("Not part of this demo")}><CircleHelp size={18} /></button>
          <button className="btn primary" onClick={() => toast("Not part of this demo")}><Plus size={16} />Create Claim</button>
        </div>
      </div>
      {naming && (
        <div className="cl-name">
          <input className="cl-nameinput" autoFocus aria-label="View name" placeholder="Name your view..." value={saveName} onChange={(e) => setSaveName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") doSave(); if (e.key === "Escape") setNaming(false); }} />
          <div className="row gap"><button className="pillbtn accent" onClick={() => setNaming(false)}>Cancel</button><button className="pillbtn primary" disabled={!saveName.trim()} onClick={doSave}>Save View</button></div>
        </div>
      )}
      <div className="cl-filter">
        <div className="popwrap" ref={fRef}>
          <button className="pillbtn" aria-haspopup="menu" aria-expanded={fOpen} onClick={() => setFOpen(!fOpen)}><ListFilter size={16} />Filter</button>
          {fOpen && (
            <div className="menu fmenu" role="menu">
              {fopts.filter(([k]) => !filters.some((f) => f.k === k)).map(([k]) => <button key={k} role="menuitem" className="menu-i" onClick={() => addField(k)}>{FLABEL[k]}</button>)}
              {fopts.every(([k]) => filters.some((f) => f.k === k)) && <div className="menu-h">All fields are in use</div>}
            </div>
          )}
        </div>
        <div className="row gap wrap" ref={cRef}>
          {filters.map((f) => {
            const vals = (fopts.find((o) => o[0] === f.k) || [0, []])[1];
            const isOp = openChip && openChip.k === f.k && openChip.kind === "op", isVal = openChip && openChip.k === f.k && openChip.kind === "val";
            return (
              <span key={f.k} className="fchip2">
                <span className="fc-f"><ListChecks size={14} />{FLABEL[f.k]}</span>
                <span className="popwrap">
                  <button className="fc-op" aria-haspopup="menu" aria-expanded={isOp} onClick={() => setOpenChip(isOp ? null : { k: f.k, kind: "op" })}>{f.op === "out" ? "excludes" : "includes any of"}<ChevronDown size={14} /></button>
                  {isOp && <div className="menu fopm" role="menu">{[["in", "includes any of"], ["out", "excludes"]].map(([v, l]) => <button key={v} role="menuitem" className="menu-i" onClick={() => { setChip(f.k, { op: v }); setOpenChip(null); }}>{l}</button>)}</div>}
                </span>
                <span className="popwrap">
                  <button className="fc-v" aria-haspopup="listbox" aria-expanded={isVal} title={f.vals.join(", ")} onClick={() => setOpenChip(isVal ? null : { k: f.k, kind: "val" })}>{f.vals.length} selected<ChevronDown size={14} /></button>
                  {isVal && <div className="menu fvmenu" role="listbox" aria-label={FLABEL[f.k] + " values"}>{vals.map((v) => <label key={v} className="menu-i chk"><input type="checkbox" checked={f.vals.includes(v)} onChange={(e) => setChip(f.k, { vals: e.target.checked ? [...f.vals, v] : f.vals.filter((y) => y !== v) })} />{v}</label>)}</div>}
                </span>
                <button className="fc-x" aria-label={"Remove filter " + FLABEL[f.k]} onClick={() => { setFilters(filters.filter((y) => y !== f)); setOpenChip(null); }}><X size={14} /></button>
              </span>
            );
          })}
        </div>
        <span className="grow" />
        {underMode && (
          <>
            <button className="pillbtn" disabled={!high.length} onClick={() => setSel([...new Set([...sel, ...high.map((x) => x.d.id)])])}>Select high recoverability ({high.length})</button>
          </>
        )}
        {modified && !naming && <><button className="rstbtn" onClick={resetAll}>Reset</button><button className="pillbtn accent" onClick={startSave}>Save</button><span className="vsep" /></>}
        <div className="popwrap" ref={dRef}>
          <button className="pillbtn" aria-haspopup="dialog" aria-expanded={dOpen} onClick={() => setDOpen(!dOpen)}><SlidersHorizontal size={16} />Display{(changed || (activeF.length > 0 && !custom)) && !naming && <span className="reddot" aria-label="Display changed" />}</button>
          {dOpen && (
            <div className="pop dsp" role="dialog" aria-label="Display options">
              <div className="cfg-s"><div className="dprow"><span>Grouping</span><select className="fsel" aria-label="Grouping" value={grouping} onChange={(e) => { setGrouping(e.target.value); setCollapsed({}); }}><option value="status">Status and payer</option><option value="payer">Payer</option><option value="none">None</option></select></div></div>
              <div className="cfg-b"><div className="k">Columns</div>{CL_COLS.map(([k, l]) => <label key={k} className="crowc"><input type="checkbox" checked={!!cols[k]} disabled={cols[k] && vcols.length === 1} onChange={(e) => setCols({ ...cols, [k]: e.target.checked })} />{l}</label>)}</div>
              <div className="pfoot"><button className="link" onClick={() => { const c = cfgOf(kind); setGrouping(c.grouping); setCols(colsToMap(c.cols)); }}>Reset</button></div>
            </div>
          )}
        </div>
      </div>
      {underMode && !loaded && noContract.length > 0 && (
        <div className="banner amber clb"><AlertTriangle size={16} /><span><b>{noContract.length} claims</b> have no contract on file, so their underpayments cannot be detected.</span><button className="btn" onClick={goLoad}>Load the contract</button></div>
      )}
      <div className={"clwrap" + (sel.length ? " hasbar" : "")}> {/* room under the last row so the bulk bar never covers it */}
        <table className="cltbl">
          <thead><tr>
            <th className="sel"><input type="checkbox" aria-label="Select all claims" ref={(el) => { if (el) el.indeterminate = nSel > 0 && !allOn; }} checked={allOn} disabled={!items.length} onChange={toggleAll} /></th>
            {vcols.map(([k, l, w]) => (
              <th key={k} className={(k === "asg" ? "asg-h " : "") + (CL_SORT[k] ? "sortable" : "")} style={{ minWidth: w }} onClick={() => sortBy(k)} aria-sort={sort.k === k ? (sort.dir < 0 ? "descending" : "ascending") : undefined}>
                {l}{k === "variance" && <span className="plan-tag" title="Planned column, not in the product yet">Planned</span>}{sort.k === k && <span className="sarrow">{sort.dir < 0 ? "\u2193" : "\u2191"}</span>}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {groups.map((g) => {
              const open = g.head === null || collapsed[g.key] === false || (collapsed[g.key] === undefined && (underMode || g === groups[0]));
              const h = g.head;
              return (
                <React.Fragment key={g.key}>
                  {h && (
                    <tr className="clgrp">
                      <td className="sel">{(() => { const ids = g.items.map((x) => x.d.id), n = ids.filter((id) => sel.includes(id)).length, label = grouping === "payer" ? h.d.master : h.st.label + ", " + h.ins + ", " + h.next; return (
                        <input type="checkbox" aria-label={`Select all ${ids.length} claims in group ${label}`} checked={n === ids.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < ids.length; }} onChange={() => setSel(n === ids.length ? sel.filter((id) => !ids.includes(id)) : [...new Set([...sel, ...ids])])} />
                      ); })()}</td>
                      <td colSpan={vcols.length}>
                      <div className="clgin">
                        <button className="gcol" aria-label={open ? "Collapse group" : "Expand group"} aria-expanded={open} onClick={() => setCollapsed({ ...collapsed, [g.key]: !open ? false : true })}>{open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>
                        {grouping === "payer" ? <span className="gchip">{h.d.master}</span> : <><StatusPill st={h.st} />{h.ins && <span className="gchip">{h.ins}</span>}{h.cat && <span className="gchip">{h.cat}</span>}{h.next && <span className="gchip">{h.next}</span>}{h.carcs && <span className="gchip-grp">{h.carcs.map((c) => <span key={c} className="gchip">{c}</span>)}</span>}{h.method && <span className="gchip">{h.method}</span>}</>}
                        <span className="gchip amt"><b>{fmt(g.amount)}</b><span className="gsep">|</span>{g.items.length}</span>
                      </div>
                    </td></tr>
                  )}
                  {open && g.items.slice(0, limits[g.key] || 150).map((x) => (
                    <tr key={x.d.id} className={"clrow" + (sel.includes(x.d.id) ? " picked" : "") + (touched[x.d.id] ? " row-upd" : "")} onClick={() => setOpenClaim(x.d.id)}>
                      <td className="sel" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label={"Select " + x.d.id} checked={sel.includes(x.d.id)} onChange={() => toggle(x.d.id)} /></td>
                      {vcols.map(([k]) => <td key={k} className={k === "asg" ? "asg-c" : ""}>{cell(k, x)}</td>)}
                    </tr>
                  ))}
                  {open && g.items.length > (limits[g.key] || 150) && <tr className="clmore"><td colSpan={vcols.length + 1}><button className="link" onClick={() => setLimits({ ...limits, [g.key]: (limits[g.key] || 150) + 300 })}>Show {Math.min(300, g.items.length - (limits[g.key] || 150))} more of {g.items.length - (limits[g.key] || 150)} remaining</button></td></tr>}
                </React.Fragment>
              );
            })}
            {!items.length && <tr><td colSpan={vcols.length + 1} className="empty">{kind === "mine" ? "No claims are assigned to you." : "No claims match."}</td></tr>}
          </tbody>
        </table>
      </div>
      {job && <JobCard key={job.id} job={job} raised={sel.length > 0} onUndo={endJob} onClose={endJob} onSkip={skipRule} onShow={showInTable} />}
      {sel.length > 0 && (
        <div className={"bulkbar" + (job ? " withjob" : "")} role="region" aria-label="Bulk actions">
          <div className="bb-sel">
            <span className="bb-count" aria-hidden="true">{sel.length}</span>
            {after && <span className="bb-still">still selected</span>}
            <span className="sr-only">{sel.length + (after ? " still selected" : " selected")}</span>
            <button className="bb-deselect" onClick={() => setSel([])}>Deselect</button>
          </div>
          <span className="bb-div" aria-hidden="true" />
          {after ? (
            <>
              <span className="bb-done" role="status"><CheckCircle2 size={16} aria-hidden="true" />{after.text}</span>
              <span className="bb-div" aria-hidden="true" />
              <button className="bb-btn" onClick={() => setDone(null)}>Keep going</button>
            </>
          ) : (
            <>
              <div className="bb-data">
                <div className="popwrap" ref={asgRef}>
                  <button className="bb-btn" aria-haspopup="true" aria-expanded={asgOpen} title="Assign (A)" onClick={() => setAsgOpen(!asgOpen)}><UserPlus size={16} aria-hidden="true" />Assign<span className="bb-chev"><ChevronDown size={14} aria-hidden="true" /></span></button>
                  {asgOpen && (
                    <div className="bb-menu ap-pop">
                      <AssigneePicker compact autoFocus rows={selRows()} onPick={(id, st) => { setAsgOpen(false); if (st === "all") { onAssign(sel, null); finish(`Unassigned ${plural(sel.length)}`); } else { onAssign(sel, id); finish(`Assigned ${plural(sel.length)} to ${personOf(id).you ? "you" : personOf(id).name}`); } }} />
                    </div>
                  )}
                </div>
                <button className="bb-btn" onClick={askAI}><Sparkles size={16} aria-hidden="true" />Ask Athelas AI</button>
                <button className="bb-btn" ref={moreBtn} aria-haspopup="dialog" title="More actions (⌘K)" onClick={() => setCmdOpen(true)}><Command size={16} aria-hidden="true" />More Actions</button>
              </div>
              <span className="bb-div" aria-hidden="true" />
              <div className="bb-icons">
                <button className="bb-ic" aria-label="Download selected claims" title="Download selected claims" onClick={exportSelected}><DsDownload /></button>
              </div>
            </>
          )}
        </div>
      )}
      {cmdOpen && sel.length > 0 && <MoreActionsPalette notify={toast} groups={actionGroups} chosenRows={selRows()} count={sel.length} onClose={closeCmd} initial={typeof cmdOpen === "string" ? cmdOpen : null} />}
    </div>
  );
}

function ClaimFlyout({ d, onClose, startAppeal, openDoc, saved, onResume }) {
  const term = d.contract ? (d.pattern === "escalator" ? d.contract.terms.find((t) => t.ruleKey === "escalator") : d.pattern === "pta" ? d.contract.terms.find((t) => t.ruleKey === "pta") : d.contract.terms.find((t) => t.category === "Appeals")) : null;
  return (
    <div className="drawer wide" role="dialog" aria-label="Claim detail">
      <div className="drawer-head"><div><div className="crumb">Claim</div><div className="h2">{d.id}</div><div className="muted">Patient {d.pid} ({d.patient}). {d.apptType}, {d.facility} {d.state}. Service date {fmtDate(d.dos)}.</div></div><button className="icon" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
      <div className="drawer-body">
        <div className="row gap wrap">{statusChip(d)}<span className="muted">{d.master}, {d.plan}</span>{d.status === "underpaid" && <Chip tone={levelTone[d.level]}>{d.level} recoverability</Chip>}{d.flag && <span className="fl-on"><Flag size={14} aria-hidden="true" />Flagged for follow-up</span>}</div>
        {false && saved && (
          <div className="rs-card" role="region" aria-label="Saved appeal packet">
            <Gavel size={18} aria-hidden="true" className="rs-ic" />
            <div className="rs-t"><b>Saved appeal packet</b><span>{saved.title}, {saved.ids.length} {saved.ids.length === 1 ? "claim" : "claims"}. Your edits, documents, order and send method are kept.</span></div>
            <DsBtn kind="primary" onClick={() => onResume(saved)} suffix={<ArrowRight size={16} aria-hidden="true" />}>Resume saved packet</DsBtn>
          </div>
        )}
        <div className="facts">
          <div><div className="k">Billed</div><div className="v">{fmt(d.billed)}</div></div>
          <div><div className="k">Expected allowed</div><div className="v">{d.expected == null ? "n/a" : fmt(d.expected)}</div>{d.expected != null && <div className="fx-src">From {rateSrc(d.master).label}, {rateSrc(d.master).conf.toLowerCase()} confidence</div>}</div>
          <div><div className="k">Actual payment</div><div className="v">{fmt(d.paid + (d.over || 0))}</div></div>
          <div><div className="k">Underpaid amount <span className="plan-tag">Planned</span></div><div className={"v" + (d.status === "underpaid" && d.variance ? " neg" : "")}>{d.over > 0 ? `-${fmt(d.over)} overpaid` : d.status === "underpaid" ? fmt(d.variance) : fmt(0)}</div></div>
        </div>
        {(() => { const pp = payParts({ paid: d.paid + (d.over || 0) }); return <div className="pay-parts">Actual payment is the payer's allowed amount plus the patient's share: payer {fmt(pp.payer)}, deductible {fmt(pp.deductible)}, coinsurance {fmt(pp.coins)}, copay {fmt(pp.copay)}, non-covered {fmt(pp.noncovered)}. <span className="ad-ill">Illustrative split.</span></div>; })()}
        <table className="tbl compact"><thead><tr><th>CPT</th><th>Service</th><th className="r">Units</th><th className="r">Expected</th><th className="r">Paid</th><th className="r">Variance</th></tr></thead>
          <tbody>{d.lines.map((l, i) => { const e = d.lineExp[i]; const v = e == null ? null : r2(e - l.paid); return (
            <tr key={i}><td className="b">{l.cpt}{l.cq ? <Chip tone="grey">CQ</Chip> : null}</td><td>{CPT[l.cpt]}</td><td className="r">{l.units}</td><td className="r">{e == null ? "n/a" : fmt(e)}</td><td className="r">{fmt(l.paid)}</td><td className={"r" + (v > 0.005 ? " neg b" : "")}>{v == null ? "" : v > 0.005 ? "-" + fmt(v) : fmt(0)}</td></tr>); })}</tbody></table>
        {d.status === "underpaid" && (
          <div className="why"><div className="b">Why this was flagged</div><div>{d.reason}</div><div className="muted">835 adjustment {PATTERN[d.pattern] ? PATTERN[d.pattern].carc : "CO-45"} on remittance {d.remitId}, posted {fmtDate(d.remitDate)}.</div></div>
        )}
        {d.contract && (
          <div className="ccard">
            <div className="row between"><div className="b">Contract on file</div>{d.contract.id === "cascadia" && <button className="link" onClick={() => openDoc(d.contract.id, term ? term.source : null)}>View contract</button>}</div>
            <div>{d.contract.masterPayer}, {d.plan}</div><div className="muted">Effective {fmtDate(d.contract.effectiveStart)} to {fmtDate(d.contract.effectiveEnd)}</div>
            {term && <div className="quote"><span className="b">Section {term.section}.</span> {term.summary}</div>}
          </div>
        )}
        {d.status === "underpaid" && <div className="muted">Appeal window closes {fmtDate(d.deadline)} ({d.daysLeft < 0 ? "closed" : d.daysLeft + " days left"}).</div>}
        <div className="row gap">
          {d.status === "underpaid" && !d.appeal && d.daysLeft >= 0 && <button className="btn primary" onClick={() => startAppeal([d.id])}><Send size={14} />Appeal underpayment</button>}
          {d.appeal && <Chip tone="navy">Appeal {d.appeal.id}, {d.appeal.status.toLowerCase()}</Chip>}
        </div>
      </div>
    </div>
  );
}

/* ---------- appeal letters ---------- */
function letterTemplate(d) {
  const lines = d.lines.map((l, i) => { const e = d.lineExp[i]; return `  CPT ${l.cpt}, ${l.units} unit${l.units > 1 ? "s" : ""}: contracted ${fmt(e)}, paid ${fmt(l.paid)}`; }).join("\n");
  const basis = d.pattern === "escalator" ? `Section ${(d.contract.terms.find((t) => t.ruleKey === "escalator") || {}).section || "4.3"} of our agreement increases contracted rates by ${d.contract.escalatorPct}% effective ${fmtDate(d.contract.escalatorStart)}. The remittance reflects the prior year rate.`
    : d.pattern === "pta" ? "Our agreement pays services delivered by a physical therapist assistant at 100% of the contracted rate. The remittance reduced CQ lines to 85%."
    : "We request a policy review of the edit applied to CPT 97530, which our fee schedule lists as separately payable.";
  return `Re: Underpayment dispute, claim ${d.id}\nPatient ID ${d.pid}, service date ${fmtDate(d.dos)}, remittance ${d.remitId} dated ${fmtDate(d.remitDate)}\n\nTo the Provider Disputes Department, ${d.master}:\n\n${basis}\n\nThe claim was paid ${fmt(d.paid)} against a contracted amount of ${fmt(d.expected)}, a shortfall of ${fmt(d.variance)}.\n\nLine detail:\n${lines}\n\nPlease reprocess the claim at the contracted rate and remit the difference. Supporting documents are attached.\n\nRidgeline Physical Therapy Group, Revenue Cycle`;
}

const AP_STEPS = ["Setup", "Cover Letter", "Payer Form", "Review and submit"];
const mdy = (s) => (s ? s.slice(5, 7) + "/" + s.slice(8, 10) + "/" + s.slice(0, 4) : "");
const kindOf = (n) => (/\.pdf$/i.test(n) ? ["PDF", "rust"] : /\.xlsx?$/i.test(n) ? ["XLS", "moss"] : /\.docx?$/i.test(n) ? ["DOC", "navy"] : ["IMG", "navy"]);
const sizeOf = (s) => 48 + (String(s).split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 140);

function groupTemplate(g) {
  if (g.claims.length === 1) return letterTemplate(g.claims[0]);
  const c0 = g.claims[0];
  const basis = g.pattern === "escalator" ? `Our agreement increases contracted rates ${c0.contract.escalatorPct}% effective ${fmtDate(c0.contract.escalatorStart)}. The attached remittances reflect the prior year rate.`
    : g.pattern === "pta" ? "Our agreement pays services by a physical therapist assistant at 100% of the contracted rate. The attached remittances reduced CQ lines to 85%."
    : "We request a policy review of the edits listed in the attached worksheet.";
  return `Re: Underpayment dispute, ${g.claims.length} claims\n\nTo the Provider Disputes Department, ${g.master}:\n\n${basis}\n\nAn itemized worksheet lists each claim, remittance, contracted amount, paid amount, and shortfall. Total shortfall: ${fmt(r2(g.claims.reduce((s, c) => s + c.variance, 0)))}.\n\nPlease reprocess these claims at the contracted rate and remit the difference within 30 days. Supporting documents are attached.\n\nRidgeline Physical Therapy Group, Revenue Cycle`;
}

function AiBanner({ title, children }) {
  const [v, setV] = useState(null);
  return (
    <div className="aibanner">
      <Sparkles size={16} />
      <div className="grow"><div className="b">{title}</div>{children && <div className="muted small">{children}</div>}</div>
      <button className={"icon" + (v === "up" ? " sel" : "")} aria-label="Helpful" onClick={() => setV("up")}><ThumbsUp size={16} /></button>
      <button className={"icon" + (v === "down" ? " sel" : "")} aria-label="Not helpful" onClick={() => setV("down")}><ThumbsDown size={16} /></button>
    </div>
  );
}
function ACard({ title, right, children, startOpen = true }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <section className="acard">
      <div className="acard-h">
        <button className="acard-t" aria-expanded={open} onClick={() => setOpen(!open)}>{title}<ChevronDown size={16} className={open ? "" : "flipc"} /></button>
        {right}
      </div>
      {open && <div className="acard-b">{children}</div>}
    </section>
  );
}
function Fld({ label, value, onChange, readOnly, wide, area }) {
  return (
    <label className={"fld" + (wide ? " wide" : "") + (readOnly ? " ro" : "")}>
      <span>{label}</span>
      {area ? <textarea value={value} readOnly={readOnly} onChange={(e) => onChange && onChange(e.target.value)} rows={3} /> : <input value={value} readOnly={readOnly} onChange={(e) => onChange && onChange(e.target.value)} />}
    </label>
  );
}

function AppealPackageFlow({ ids, claims, onCancel, onSubmit, setAiHook, onViewAppeals }) {
  const all = ids.map((id) => claims.find((c) => c.id === id)).filter(Boolean);
  const bulk = all.length > 1;
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(null);
  const [menu, setMenu] = useState(false);
  const [skipped, setSkipped] = useState({});
  const [visited, setVisited] = useState({ 1: true });
  const [type, setType] = useState("full");
  const [off, setOff] = useState({});
  const [openRow, setOpenRow] = useState({});
  const [docOff, setDocOff] = useState({});
  const [extra, setExtra] = useState([]);
  const [docTab, setDocTab] = useState("All");
  const [gk, setGk] = useState(null);
  const [letters, setLetters] = useState({});
  const [forms, setForms] = useState({});
  const [zoom, setZoom] = useState(100);
  const [pv, setPv] = useState("Package");
  const [formType, setFormType] = useState("Provider payment dispute form");
  const menuRef = useRef(null);
  const fileRef = useRef(null);

  const items = all.filter((c) => !off[c.id]);
  const groups = useMemo(() => {
    const g = {};
    items.forEach((c) => { const k = c.master + "|" + c.pattern; (g[k] = g[k] || { key: k, master: c.master, pattern: c.pattern, claims: [] }).claims.push(c); });
    return Object.values(g);
  }, [items.map((c) => c.id).join()]);
  const active = groups.find((g) => g.key === gk) || groups[0];
  const sig = active ? active.claims.map((c) => c.id).join() : "";
  const disputed = r2(items.reduce((s, c) => s + c.variance, 0));
  const recover = r2(items.reduce((s, c) => s + c.recover, 0));
  const soonest = items.length ? [...items].sort((a, b) => a.daysLeft - b.daysLeft)[0] : null;

  const docs = useMemo(() => {
    const d = []; const seen = {};
    items.forEach((c) => {
      if (c.contract && !seen[c.contract.id]) { seen[c.contract.id] = 1; d.push({ id: "ct-" + c.contract.id, name: c.contract.file.replace(/\.pdf$/i, "") + "_excerpt.pdf", cat: "Contract", up: "11/16/2026", by: "Air", size: sizeOf(c.contract.id) + " KB", cid: c.contract.id }); }
    });
    items.forEach((c) => d.push({ id: "rm-" + c.id, name: c.remitId + "_" + c.id + ".pdf", cat: "Remittance", up: mdy(c.remitDate), by: "Remittance bot", size: sizeOf(c.id) + " KB", claim: c.id }));
    groups.forEach((g) => d.push({ id: "ws-" + g.key, name: "Variance_worksheet_" + g.master.split(" ")[0] + (g.pattern ? "_" + g.pattern : "") + ".xlsx", cat: "Worksheet", up: "11/16/2026", by: "Air", size: "18 KB" }));
    return [...d, ...extra];
  }, [items.map((c) => c.id).join(), extra.length]);
  const incl = (d) => !docOff[d.id];
  const chosen = docs.filter(incl);
  const checklist = [
    ["Claims selected", items.length > 0],
    ["Contract excerpt attached", items.length > 0 && items.every((c) => !c.contract || chosen.some((d) => d.cid === c.contract.id))],
    ["Remittance attached for every claim", items.length > 0 && items.every((c) => chosen.some((d) => d.claim === c.id))],
    ["Appeal window open", items.length > 0 && items.every((c) => c.daysLeft >= 0)],
  ];
  const doneCount = checklist.filter((x) => x[1]).length;

  const form = active ? (forms[active.key] && forms[active.key].sig === sig ? forms[active.key].v : null) : null;
  const termFor = (g) => { const c = g.claims[0]; return c.contract.terms.find((t) => t.ruleKey === (g.pattern === "escalator" ? "escalator" : g.pattern === "pta" ? "pta" : "__")) || c.contract.terms.find((t) => t.category === "Appeals"); };
  const defaults = (g) => {
    const cl = g.claims; const dos = cl.map((c) => c.dos).sort(); const rm = cl.map((c) => c.remitDate).sort(); const term = termFor(g);
    return {
      date: "11/16/2026", level: "First-level appeal", payer: g.master, plan: [...new Set(cl.map((c) => c.plan))].join(", "),
      provider: "Ridgeline Physical Therapy Group", tin: "12-3456789 / 1234567890", contact: "Appeals Team", phone: "(860) 555-0187", address: "100 Main Street, Suite 200, Hartford, CT 06103",
      claimIds: cl.length > 3 ? cl.slice(0, 3).map((c) => c.id).join(", ") + ` and ${cl.length - 3} more` : cl.map((c) => c.id).join(", "),
      claims: String(cl.length), service: mdy(dos[0]) + (dos.length > 1 ? " to " + mdy(dos[dos.length - 1]) : ""), remit: mdy(rm[0]) + (rm.length > 1 ? " to " + mdy(rm[rm.length - 1]) : ""),
      cpt: [...new Set(cl.flatMap((c) => c.lines.map((l) => l.cpt)))].join(", "), disputed: fmt(r2(cl.reduce((s, c) => s + c.variance, 0))),
      contractRef: (cl[0].contract.file) + (term ? ", Section " + term.section : ""), deadline: mdy(cl.map((c) => c.deadline).sort()[0]),
      why: PATTERN[g.pattern] ? PATTERN[g.pattern].short : "Underpaid", explain: cl[0].reason,
    };
  };
  const f = form || (active ? defaults(active) : {});
  const setF = (k, v) => active && setForms((p) => ({ ...p, [active.key]: { sig, v: { ...f, [k]: v } } }));

  const L = active ? letters[active.key] : null;
  const letterOk = L && L.sig === sig;
  async function draft(g, s) {
    setLetters((p) => ({ ...p, [g.key]: { sig: s, text: "", busy: true, live: null } }));
    const base = groupTemplate(g);
    let text = base, live = false;
    try {
      const out = await callAI("You write concise, professional payer appeal letters for physical therapy underpayments. Plain text, under 190 words, no markdown, no bullet symbols. Keep the Re: line and the sign-off. Do not invent facts.", "Rewrite this appeal letter so it is polished and firm while keeping every number and fact exactly as given:\n\n" + base);
      if (out && out.length > 150) { text = out.trim(); live = true; }
    } catch (e) { /* keep template */ }
    setLetters((p) => (p[g.key] && p[g.key].sig === s ? { ...p, [g.key]: { sig: s, text, busy: false, live } } : p));
  }
  useEffect(() => { if (step === 2 && active && !letterOk) draft(active, sig); }, [step, sig, active && active.key]);

  useEffect(() => {
    if (!menu) return;
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    const k = (e) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [menu]);

  useEffect(() => {
    setAiHook({
      context: `The user is building an appeal package for ${items.length} underpaid claim${items.length > 1 ? "s" : ""} (step ${step} of 4: ${AP_STEPS[step - 1]}). Total disputed ${fmt(disputed)}, expected recovery ${fmt(recover)}. Earliest deadline ${soonest ? mdy(soonest.deadline) + " (" + soonest.daysLeft + " days left)" : "n/a"}. Groups: ${groups.map((g) => `${g.master}, ${PATTERN[g.pattern] ? PATTERN[g.pattern].short : "Underpaid"}, ${g.claims.length} claims, ${fmt(r2(g.claims.reduce((s, c) => s + c.variance, 0)))}`).join(" | ")}. Reasons: ${[...new Set(items.map((c) => c.reason))].join(" ")} Documents included: ${chosen.map((d) => d.name).join(", ")}. Checklist: ${checklist.map((x) => x[0] + (x[1] ? " done" : " open")).join("; ")}. The packet has a cover letter, a payer dispute form, the contract excerpt, the 835 remittances and an itemized worksheet. After submission the payer has 30 days to respond.`,
      prompts: [{ q: "Which documents should I send?" }, { q: "Why this submission?" }, { q: "What happens after I submit?" }],
    });
  }, [items.length, step, chosen.length, disputed]);

  const next = () => { const n = Math.min(4, step + 1); setStep(n); setVisited({ ...visited, [n]: true }); };
  const status = (i) => (skipped[i] ? "Skipped" : i < step ? "Complete" : i === step ? "In progress" : visited[i] ? "In progress" : "Pending");
  const canNext = step === 1 ? items.length > 0 && doneCount >= 1 : step === 2 ? letterOk && !L.busy : true;
  const submit = () => {
    const batch = "APL-" + (4100 + claims.filter((c) => c.appeal).length + 1); /* fixed sequence, no random */
    onSubmit(items.map((c) => c.id), batch, bulk);
    setDone({ batch, n: items.length, amt: disputed });
  };
  const addFiles = (list) => {
    const arr = [...list].map((f, i) => ({ id: "x-" + Date.now() + "-" + i, name: f.name, cat: "Other", up: "11/16/2026", by: "You", size: Math.max(1, Math.round(f.size / 1024)) + " KB" }));
    if (arr.length) setExtra((p) => [...p, ...arr]);
  };

  const topCrumb = bulk ? "Claims" : all[0] ? all[0].id : "Claims";
  const cats = ["All", "Contract", "Remittance", "Worksheet", "Other"];
  const shownDocs = docs.filter((d) => docTab === "All" || d.cat === docTab);
  const allShownOn = shownDocs.length > 0 && shownDocs.every(incl);
  const packetList = (
    <aside className="clist apclist" aria-label={bulk ? "Packets" : "Patient"}>
      <div className="clist-h">{bulk ? "Packets" : "Patient"} <span className="cnt">{groups.length}</span></div>
      {groups.map((g) => {
        const on = !!active && g.key === active.key, lt = letters[g.key];
        const reason = PATTERN[g.pattern] ? PATTERN[g.pattern].short : "Underpaid";
        const title = bulk ? g.master : g.claims[0].name;
        const sub = bulk ? g.claims.length + (g.claims.length === 1 ? " claim" : " claims") + " | " + reason : g.claims[0].id + " | " + g.master;
        return (
          <div key={g.key} className={"citem" + (on ? " on" : "")}>
            <button className="citem-b" title={title + ", " + sub} aria-current={on ? "true" : undefined} onClick={() => setGk(g.key)}>
              {lt ? <CheckCircle2 size={20} className="okc" /> : <Circle size={20} />}
              <span className="ct"><span className="c1 ellip">{title}</span><span className="c2">{sub}</span></span>
            </button>
          </div>
        );
      })}
    </aside>
  );

  if (done) return (
    <div className="flowwrap">
      <div className="fhead"><div className="fbc"><span className="bc-link">{topCrumb}</span><span className="bc-sep">/</span><span className="bc-cur">Create Appeal Package</span></div></div>
      <div className="emptyfull">
        <div className="emptyicon ok"><CheckCircle2 size={30} /></div>
        <div className="h2">{done.n > 1 ? `${done.n} appeals submitted` : "Appeal submitted"}</div>
        <p className="muted emptycopy">Batch {done.batch}. {fmt(done.amt)} in dispute. The payer has 30 days to respond, and each claim keeps its own deadline and status.</p>
        <div className="row gap"><button className="btn" onClick={onCancel}>Back to claims</button><button className="btn primary" onClick={onViewAppeals}>View in Claims</button></div>
      </div>
    </div>
  );

  return (
    <div className="flowwrap">
      <div className="fhead">
        <div className="fbc"><span className="bc-link">{topCrumb}</span><span className="bc-sep">/</span><span className="bc-cur">Create Appeal Package</span></div>
        <div className="fhead-r">
          <div className="stepwrap" ref={menuRef}>
            <button className="stepbtn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{step} of 4: {AP_STEPS[step - 1]}<ChevronDown size={14} /></button>
            {menu && (
              <div className="menu stepmenu" role="menu">
                {AP_STEPS.map((n, i) => (
                  <button key={n} role="menuitem" className={"step-i" + (step === i + 1 ? " on" : "")} disabled={i + 1 > step && !visited[i + 1]} onClick={() => { setStep(i + 1); setMenu(false); }}>
                    <span className="stepnum">{i + 1}</span><span><span className="b">{n}</span><span className="sub">{status(i + 1)}</span></span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="vdiv" />
          <button className="cancel" onClick={onCancel}>Cancel</button>
          {(step === 2 || step === 3) && <button className="btn outline" onClick={() => { setSkipped({ ...skipped, [step]: true }); next(); }}>Skip<SkipForward size={14} /></button>}
          {step < 4 ? <button className="btn primary" disabled={!canNext} onClick={next}>Continue<ArrowRight size={14} /></button>
            : <button className="btn primary" disabled={!items.length || doneCount < 4} onClick={submit}><Send size={14} />Submit {items.length > 1 ? items.length + " appeals" : "appeal"}</button>}
        </div>
      </div>

      {step <= 3 && (
        <div className="aprow">
          {packetList}
          <div className="apmain">
      {step === 1 && (
        <div className="flowbody"><div className="apcol">
          <AiBanner title="Pick the documents to send">
            Appealing <b>{items.length} of {all.length}</b> {all.length > 1 ? "claims" : "claim"} | Disputed <b>{fmt(disputed)}</b> | Documents <b>{chosen.length} selected</b> | Checklist <b>{doneCount} of 4</b> | Deadline <b>{soonest ? mdy(soonest.deadline) + " (" + soonest.daysLeft + " days)" : "n/a"}</b>
          </AiBanner>

          <ACard title="Type of appeal">
            <div className="radios">
              <label><input type="radio" name="aptype" checked={type === "full"} onChange={() => setType("full")} /><span>Full appeal packet <span className="muted">(Letter, form, documents)</span></span></label>
              <label><input type="radio" name="aptype" checked={type === "docs"} onChange={() => setType("docs")} /><span>Documents only <span className="muted">(No letter, no form)</span></span></label>
            </div>
          </ACard>

          {active && (
            <ACard title={bulk ? "Remittances you are appealing" : "Remittance you are appealing"}>
              <div className="kv2">
                {[["Status", "Underpaid"], ["Index", "Primary"], ["Payer", active.master], ["Plan", f.plan], ["Reason", f.why], ["Claims", f.claims], ["Remit date", f.remit], ["Service date", f.service], ["Disputed", f.disputed], ["Appeal deadline", `${f.deadline} (${Math.min(...active.claims.map((c) => c.daysLeft))} days left)`], ["Contract", f.contractRef], ["Method", "Payer portal (simulated)"]].map(([k, v]) => <React.Fragment key={k}><span className="k2">{k}</span><span className="v2">{v}</span></React.Fragment>)}
                <span className="k2 span">Reason detail</span><span className="v2 span">{active.claims[0].reason}</span>
              </div>
            </ACard>
          )}

          <ACard title={bulk ? "Claims on this appeal" : "Procedures on this claim"} startOpen={!bulk} right={<span className="pillnote">{bulk ? "One packet per payer and reason (recommended)" : "One packet for this claim"}</span>}>
            <div className="plist">
              {all.map((c) => (
                <div key={c.id}>
                  <div className="prow">
                    <button className="icon" aria-label={openRow[c.id] ? "Collapse" : "Expand"} onClick={() => setOpenRow({ ...openRow, [c.id]: !openRow[c.id] })}>{openRow[c.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
                    <input type="checkbox" aria-label={"Include " + c.id} checked={!off[c.id]} onChange={(e) => setOff({ ...off, [c.id]: !e.target.checked })} />
                    <span className="pname">{c.id} <span className="muted">{c.plan}, {c.facility}</span></span>
                    <span className="grow" />
                    <Chip tone="grey">{PATTERN[c.pattern] ? PATTERN[c.pattern].short : "Underpaid"}</Chip>
                    {[...new Set(c.lines.map((l) => l.cpt))].slice(0, 3).map((x) => <span key={x} className="cpt">{x}</span>)}
                    <span className="cpt wide">{fmt(c.variance)} at stake</span>
                  </div>
                  {openRow[c.id] && (
                    <div className="pexp"><table className="tbl compact"><thead><tr><th>CPT</th><th className="r">Units</th><th className="r">Contracted</th><th className="r">Paid</th><th className="r">Shortfall</th></tr></thead>
                      <tbody>{c.lines.map((l, i) => { const e = c.lineExp[i]; const v = e == null ? 0 : r2(e - l.paid); return <tr key={i}><td className="b">{l.cpt}</td><td className="r">{l.units}</td><td className="r">{fmt(e || 0)}</td><td className="r">{fmt(l.paid)}</td><td className={"r" + (v > 0.005 ? " neg" : "")}>{v > 0.005 ? fmt(v) : fmt(0)}</td></tr>; })}</tbody></table></div>
                  )}
                </div>
              ))}
            </div>
          </ACard>

          <ACard title="Documentation">
            <div className="dz" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
              <span className="dzi"><Upload size={16} /></span>drop files here or <button className="link" onClick={() => fileRef.current.click()}>Browse Files</button>
              <input ref={fileRef} type="file" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </div>
            <div className="tabs doctabs">{cats.map((c) => <button key={c} className={docTab === c ? "on" : ""} onClick={() => setDocTab(c)}>{c}</button>)}</div>
            <div className="tblwrap"><table className="tbl">
              <thead><tr><th style={{ width: 36 }}><input type="checkbox" aria-label="Select all documents" checked={allShownOn} onChange={() => { const n = { ...docOff }; shownDocs.forEach((d) => { if (allShownOn) n[d.id] = true; else delete n[d.id]; }); setDocOff(n); }} /></th><th>File</th><th>Category</th><th className="r">Uploaded</th><th>Uploaded by</th><th className="r">Size</th></tr></thead>
              <tbody>{shownDocs.map((d) => { const [k, tone] = kindOf(d.name); return (
                <tr key={d.id}><td><input type="checkbox" aria-label={"Include " + d.name} checked={incl(d)} onChange={(e) => setDocOff({ ...docOff, [d.id]: !e.target.checked })} /></td>
                  <td><Chip tone={tone}>{k}</Chip> <span className="doclink">{d.name}</span></td><td>{d.cat}</td><td className="r">{d.up}</td><td>{d.by}</td><td className="r">{d.size}</td></tr>); })}
                {!shownDocs.length && <tr><td colSpan={6} className="empty">No documents in this category.</td></tr>}</tbody></table></div>
          </ACard>
        </div></div>
      )}

      {(step === 2 || step === 3) && active && (
        <div className="fsplit even">
          <div className="apleft">
            {step === 2 ? (
              <>
                <ACard title="Claim and appeal values">
                  <div className="fgrid">
                    <Fld label="Payer" value={f.payer} onChange={(v) => setF("payer", v)} />
                    <Fld label="Appeal level" value={f.level} onChange={(v) => setF("level", v)} />
                    <Fld label="Claims in this packet" value={f.claims} readOnly />
                    <Fld label="Amount disputed" value={f.disputed} readOnly />
                    <Fld label="Service date(s)" value={f.service} onChange={(v) => setF("service", v)} />
                    <Fld label="Remit date(s)" value={f.remit} onChange={(v) => setF("remit", v)} />
                    <Fld label="Contract reference" value={f.contractRef} onChange={(v) => setF("contractRef", v)} wide />
                    <Fld label="Date" value={f.date} onChange={(v) => setF("date", v)} />
                    <Fld label="Appeal deadline" value={f.deadline} readOnly />
                  </div>
                </ACard>
                <ACard title="Document text">
                  <AiBanner title="Athelas AI suggested a cover letter based on the contract and the remittance variance" />
                  <label className="fld wide area"><span>Edit document content here</span>
                    <textarea value={letterOk ? L.text : ""} disabled={!letterOk || L.busy} placeholder={letterOk && L.busy ? "Athelas AI is drafting the letter" : ""} onChange={(e) => setLetters((p) => ({ ...p, [active.key]: { ...p[active.key], text: e.target.value } }))} rows={14} /></label>
                  {letterOk && !L.busy && <div className="muted small">{L.live ? "Drafted by Athelas AI from the claim and contract data." : "Drafted from a template because the live draft was unavailable."}</div>}
                </ACard>
              </>
            ) : (
              <ACard title="Payer form fields" right={<select className="pillsel" aria-label="Change payer form" value={formType} onChange={(e) => setFormType(e.target.value)}><option>Provider payment dispute form</option><option>Reconsideration request form</option></select>}>
                <AiBanner title="Athelas AI mapped these values. Click any box to edit it." />
                <div className="fgrid">
                  <Fld label="Today's date" value={f.date} onChange={(v) => setF("date", v)} />
                  <Fld label="Payer" value={f.payer} onChange={(v) => setF("payer", v)} />
                  <Fld label="Plan" value={f.plan} onChange={(v) => setF("plan", v)} />
                  <Fld label="Provider name" value={f.provider} onChange={(v) => setF("provider", v)} />
                  <Fld label="TIN / NPI" value={f.tin} onChange={(v) => setF("tin", v)} />
                  <Fld label="Contact name and title" value={f.contact} onChange={(v) => setF("contact", v)} />
                  <Fld label="Contact phone" value={f.phone} onChange={(v) => setF("phone", v)} />
                  <Fld label="Contact address" value={f.address} onChange={(v) => setF("address", v)} wide />
                  <Fld label="Claim ID(s)" value={f.claimIds} onChange={(v) => setF("claimIds", v)} wide />
                  <Fld label="Service date(s)" value={f.service} onChange={(v) => setF("service", v)} />
                  <Fld label="Remittance date(s)" value={f.remit} onChange={(v) => setF("remit", v)} />
                  <Fld label="CPT codes disputed" value={f.cpt} onChange={(v) => setF("cpt", v)} />
                  <Fld label="Amount in dispute" value={f.disputed} onChange={(v) => setF("disputed", v)} />
                  <Fld label="Contract reference" value={f.contractRef} onChange={(v) => setF("contractRef", v)} wide />
                  <Fld label="Explanation of your request" value={f.explain} onChange={(v) => setF("explain", v)} wide area />
                </div>
              </ACard>
            )}
          </div>
          <div className="apright">
            <div className="pvhead">
              <div className="tabs">{["Package", "Claim Details", "Documentation"].map((t) => <button key={t} className={pv === t ? "on" : ""} onClick={() => setPv(t)}>{t}</button>)}</div>
            </div>
            {pv === "Package" && (
              <div className="pvbar">
                <button className="icon" aria-label="Zoom out" onClick={() => setZoom(Math.max(70, zoom - 10))}><ZoomOut size={16} /></button><span className="zoomv">{zoom}%</span><button className="icon" aria-label="Zoom in" onClick={() => setZoom(Math.min(160, zoom + 10))}><ZoomIn size={16} /></button>
                <span className="grow" /><span className="muted">1 of 1</span>
              </div>
            )}
            <div className="pvscroll">
              {pv === "Package" && step === 2 && (
                <div className="apaper" style={{ fontSize: 12 * zoom / 100 }}>
                  <div className="lh"><b>{f.provider}</b><div>{f.address}</div><div>{f.phone}</div></div>
                  <div className="ltxt">{`Date: ${f.date}\nTo: ${f.payer}, Appeals / Provider Disputes\n\n`}{letterOk ? L.text : "Drafting the letter..."}</div>
                </div>
              )}
              {pv === "Package" && step === 3 && (
                <div className="apaper form" style={{ fontSize: 12 * zoom / 100 }}>
                  <div className="ftitle"><b>{f.payer}</b><div>{formType}</div><div className="muted">Completion of this form is mandatory. Attach the documents that support your request.</div></div>
                  <div className="pgrid">
                    {[["Today's date", f.date], ["Plan", f.plan], ["Provider name", f.provider], ["TIN / NPI", f.tin], ["Contact name and title", f.contact], ["Contact phone", f.phone], ["Contact address", f.address, 1], ["Claim ID(s)", f.claimIds, 1], ["Service date(s)", f.service], ["Remittance date(s)", f.remit], ["CPT codes disputed", f.cpt], ["Amount in dispute", f.disputed], ["Contract reference", f.contractRef, 1]].map(([k, v, w]) => <div key={k} className={"pc" + (w ? " w" : "")}><span>{k}</span>{v}</div>)}
                  </div>
                  <div className="pc w tall"><span>Explanation of your request</span>{f.explain}</div>
                  <div className="muted">Submit through the {f.payer} provider portal. Keep a copy for your records.</div>
                </div>
              )}
              {pv === "Claim Details" && (
                <div className="tblwrap"><table className="tbl compact"><thead><tr><th>Claim</th><th>Service date</th><th className="r">Contracted</th><th className="r">Paid</th><th className="r">Shortfall</th></tr></thead>
                  <tbody>{active.claims.map((c) => <tr key={c.id}><td className="b">{c.id}</td><td>{mdy(c.dos)}</td><td className="r">{fmt(c.expected)}</td><td className="r">{fmt(c.paid)}</td><td className="r neg">{fmt(c.variance)}</td></tr>)}</tbody></table></div>
              )}
              {pv === "Documentation" && (
                <div className="tblwrap"><table className="tbl compact"><thead><tr><th>File</th><th>Category</th></tr></thead>
                  <tbody>{chosen.map((d) => <tr key={d.id}><td><Chip tone={kindOf(d.name)[1]}>{kindOf(d.name)[0]}</Chip> {d.name}</td><td>{d.cat}</td></tr>)}</tbody></table></div>
              )}
            </div>
          </div>
        </div>
      )}

          </div>
        </div>
      )}

      {step === 4 && (
        <div className="flowbody"><div className="apcol">
          <AiBanner title={doneCount === 4 ? "Everything is ready to submit" : "Finish the checklist before you submit"}>
            {items.length} {items.length > 1 ? "appeals" : "appeal"} | Disputed <b>{fmt(disputed)}</b> | Expected recovery <b>{fmt(recover)}</b> | Checklist <b>{doneCount} of 4</b>
          </AiBanner>
          <ACard title="Checklist">
            <div className="check">{checklist.map(([k, ok]) => <div key={k} className="crow2">{ok ? <CheckCircle2 size={16} className="okc" /> : <AlertTriangle size={16} className="warnc" />}<span>{k}</span></div>)}</div>
          </ACard>
          <ACard title="Package contents">
            <div className="tblwrap"><table className="tbl compact"><thead><tr><th>Packet</th><th className="r">Claims</th><th className="r">Disputed</th><th>Letter</th><th>Payer form</th><th className="r">Documents</th></tr></thead>
              <tbody>{groups.map((g) => { const lt = letters[g.key]; return (
                <tr key={g.key}><td className="b">{g.master}, {PATTERN[g.pattern] ? PATTERN[g.pattern].short : "Underpaid"}</td><td className="r">{g.claims.length}</td><td className="r">{fmt(r2(g.claims.reduce((s, c) => s + c.variance, 0)))}</td>
                  <td>{type === "docs" ? <Chip tone="grey">Not included</Chip> : skipped[2] ? <Chip tone="amber">Skipped</Chip> : lt ? <Chip tone="moss">Ready</Chip> : <Chip tone="grey">Template</Chip>}</td>
                  <td>{type === "docs" ? <Chip tone="grey">Not included</Chip> : skipped[3] ? <Chip tone="amber">Skipped</Chip> : <Chip tone="moss">Ready</Chip>}</td>
                  <td className="r">{chosen.filter((d) => !d.claim || g.claims.some((c) => c.id === d.claim)).length}</td></tr>); })}</tbody></table></div>
          </ACard>
          <ACard title="Submission">
            <div className="kv2">{[["Method", "Payer portal (simulated)"], ["Response due", "Within 30 days"], ["Earliest deadline", soonest ? mdy(soonest.deadline) + " (" + soonest.daysLeft + " days)" : "n/a"], ["Tracking", "Appeals page, per claim"]].map(([k, v]) => <React.Fragment key={k}><span className="k2">{k}</span><span className="v2">{v}</span></React.Fragment>)}</div>
          </ACard>
        </div></div>
      )}
    </div>
  );
}

/* ============================================================
   Appeals tracking
   ============================================================ */
/* ============================================================
   Analytics
   ============================================================ */
const D_TEAL = "#9AE0D2", D_GREY = "#D6D6D6";
/* Click into the underpaid tiles: the claims behind the number, and what the contracts say */
/* ============================================================
   Connections and the Axiom answer
   ============================================================ */
/* ============================================================
   Shell
   ============================================================ */
/* ============================================================
   Shell: Claims only. Every other nav item is inert in this prototype.
   ============================================================ */
const NAV = [
  { id: "ehr", g: "EHR", icon: ShieldPlus, items: ["Calendar", "Patients", "Inbox", "Preferences", "Interventions", "Pharmacy Requests", "Orders"].map((l) => ({ l })) },
  { id: "insights", g: "Insights", icon: Lightbulb, items: [{ l: "Overview" }, { l: "Dashboards", dot: "peach" }, { l: "Performance Analysis" }, { l: "Revenue Analysis" }, { l: "Denials Analysis" }, { l: "A/R Report", dot: "blue" }, { l: "EHR Reports" }, { l: "My Reports" }, { l: "AI Report Builder", dot: "peach" }] },
  { id: "daily", g: "Daily Operations", icon: Calendar, items: [{ l: "Onboarding" }, { l: "Appointments (New)", dot: "peach" }, { l: "Prior Authorizations" }, { l: "Call Center" }, { l: "Agents Center" }, { l: "Claims", k: "claims", keys: ["claims"], dot: "peach" }, { l: "Claim Details" }, { l: "Encounter Details" }, { l: "Remittances", dot: "peach" }, { l: "Patient Responsibility" }] },
  { id: "utilities", g: "Utilities", icon: Wrench, items: ["Posting Tool", "EOB Creation", "Remittances (Old)"].map((l) => ({ l })) },
  { id: "admin", g: "Admin Panel", icon: BookOpen, items: [{ l: "Practice Data" }] },
];
/* Collapsed sidebar icons, one per place (same set as the Claims shell prototype) */
const RAIL_ICONS = {
  Calendar: CalendarDays, Patients: Users, Inbox: Inbox, Preferences: SlidersHorizontal, Interventions: Activity, "Pharmacy Requests": Pill, Orders: ClipboardList,
  Overview: Home, Dashboards: LayoutDashboard, "Performance Analysis": TrendingUp, "Revenue Analysis": Landmark, "Denials Analysis": BarChart3,
  "A/R Report": FileBarChart, "EHR Reports": FileSpreadsheet, "My Reports": FileText, "AI Report Builder": Sparkles,
  Onboarding: CalendarCheck, "Appointments (New)": CalendarPlus, "Prior Authorizations": ShieldCheck, "Call Center": Headphones,
  "Agents Center": Bot, Claims: Receipt, "Claim Details": FileSearch, "Encounter Details": Stethoscope, Remittances: Banknote, "Patient Responsibility": UserRound,
  "Posting Tool": ScrollText, "EOB Creation": FileText, "Remittances (Old)": History, "Practice Data": Database,
};
/* The Air mark alone, from the Design System 3.0 logo vector */
function AirLogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 5 30 30" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M16.8243 14.7113C16.8243 16.2469 18.0572 17.4918 19.5781 17.4918H24.1036C25.4444 17.4918 26.5314 18.5894 26.5314 19.9433C26.5314 21.2972 25.4444 22.3947 24.1036 22.3947H22.8431C16.0856 22.3947 10.6077 16.8634 10.6077 10.0401C10.6077 8.3611 11.9556 7 13.6184 7L13.716 7C15.4327 7 16.8243 8.40521 16.8243 10.1386V14.7113Z" />
      <path fillRule="evenodd" clipRule="evenodd" d="M11.1671 25.2887C11.1671 23.7531 9.93423 22.5082 8.41337 22.5082H3.8878C2.54696 22.5082 1.46 21.4106 1.46 20.0567C1.46 18.7028 2.54696 17.6053 3.8878 17.6053H5.14836C11.9058 17.6053 17.3837 23.1366 17.3837 29.9599C17.3837 31.6389 16.0358 33 14.373 33H14.2754C12.5587 33 11.1671 31.5948 11.1671 29.8614V25.2887Z" />
    </svg>
  );
}
/* The collapsed sidebar: an icon rail, one icon per place, grouped by section */
function IconRail({ onGo, notify, onExpand }) {
  const [tip, setTip] = useState(null);
  const show = (e) => { const el = e.currentTarget, r = el.getBoundingClientRect(); setTip({ text: el.getAttribute("data-tip"), top: r.top + r.height / 2 }); };
  const hide = () => setTip(null);
  const tipProps = { onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide };
  return (
    <nav className="rail" aria-label="Main">
      <button className="rail-logo" aria-label="Show the full navigation" data-tip="Show navigation" {...tipProps} onClick={() => { hide(); onExpand(); }}><AirLogoMark /></button>
      <div className="rail-scroll">
        {NAV.map((g) => { const G = g.icon; return (
          <div key={g.id} className="rail-g" role="group" aria-label={g.g}>
            <span className="rail-div" aria-hidden="true" />
            <span className="rail-gh" data-tip={g.g} onMouseEnter={show} onMouseLeave={hide} aria-hidden="true"><G size={18} /></span>
            <ul>{g.items.map((it) => { const I = RAIL_ICONS[it.l] || FileText, on = !!it.k; return (
              <li key={it.l}><button className={"rail-i" + (on ? " on" : "")} aria-current={on ? "page" : undefined} aria-label={it.l} data-tip={it.l} {...tipProps} onClick={() => { hide(); if (it.k) onGo(); else notify(); }}>
                <I size={18} aria-hidden="true" />{it.dot && <i className={"rail-dot " + it.dot} aria-hidden="true" />}
              </button></li>
            ); })}</ul>
          </div>
        ); })}
      </div>
      <div className="rail-foot"><span className="avatar">LR</span></div>
      {tip && <span className="rail-tip" role="tooltip" style={{ top: tip.top }}>{tip.text}</span>}
    </nav>
  );
}
const NAV_OPEN = { ehr: false, insights: true, daily: true, utilities: true, admin: true };

/* Starting data: Summit, Keystone and the sample Cascadia contract are on file, with Cascadia's rules approved.
   This is the same state the original demo reached after its Load step. Illustrative data only. */
const START_CONTRACTS = [SUMMIT, KEYSTONE, CASCADIA_CANON];
const START_RULES = (() => {
  const n = { "summit:pta": true, "keystone:pta": true };
  CASCADIA_CANON.terms.forEach((x) => { if (x.ruleKey) n["cascadia:" + x.ruleKey] = "draft"; });
  return n;
})();
const NOT_IN_DEMO = "Not part of this demo";

function AssistantPanel({ context, prompts = [], onClose }) {
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { if (end.current && end.current.scrollIntoView) end.current.scrollIntoView({ block: "end" }); }, [msgs, busy]);
  const hello = "Good Morning"; /* fixed so the demo looks the same every time */
  async function ask(text, act) {
    const question = (text || "").trim();
    if (!question || busy) return;
    if (act) act();
    setMsgs((m) => [...m, { r: "u", t: question }]); setQ(""); setBusy(true);
    let answer;
    try {
      answer = await callAI("You are Athelas AI, the assistant inside Air, a healthcare revenue cycle platform. Answer in under 80 words, plain text, no markdown. Use only the context provided. If the answer is not in the context, say so.", `Context:\n${context}\n\nQuestion: ${question}`);
    } catch (e) { answer = "I could not reach the assistant just now. Try again in a moment."; }
    setMsgs((m) => [...m, { r: "a", t: answer.trim() }]); setBusy(false);
  }
  return (
    <aside className="aipanel" aria-label="Athelas AI">
      <div className="aiscroll">
        {msgs.length === 0 ? (
          <div className="aihello">
            <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><g fill="#1132ee" fillOpacity=".5"><ellipse cx="48" cy="26" rx="14" ry="22" /><ellipse cx="48" cy="70" rx="14" ry="22" /><ellipse cx="26" cy="48" rx="22" ry="14" /><ellipse cx="70" cy="48" rx="22" ry="14" /></g><circle cx="48" cy="48" r="6" fill="#1132ee" /></svg>
            <div className="aigreet">{hello}</div>
            <div>How can I help you today?</div>
            <div className="aiprompts">{prompts.map((p) => <button key={p.q} className="link" onClick={() => ask(p.q, p.act)}>{p.q}</button>)}</div>
          </div>
        ) : (
          <div className="aichat">
            {msgs.map((m, i) => <div key={i} className={"aimsg " + m.r}>{m.r === "a" && <Sparkles size={14} />}<span>{m.t}</span></div>)}
            {busy && <div className="aimsg a"><Loader2 size={14} className="spin" /><span className="muted">Thinking</span></div>}
            <div ref={end} />
          </div>
        )}
      </div>
      {msgs.length === 0 && <button className="link aiteach" onClick={() => ask("Teach me about this page")}>Teach me about this page</button>}
      {msgs.length > 0 && <div className="aichips">{prompts.slice(0, 3).map((p) => <button key={p.q} className="aichip" onClick={() => ask(p.q, p.act)}>{p.q}</button>)}</div>}
      <div className="aibox">
        <input placeholder="Ask anything..." value={q} aria-label="Ask Athelas AI" onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask(q)} />
        <div className="row between">
          <button className="icon" aria-label="Attach a file"><Upload size={16} /></button>
          <div className="row gap"><button className="icon" aria-label="Dictate"><Mic size={16} /></button><button className="send" aria-label="Send" disabled={!q.trim() || busy} onClick={() => ask(q)}><ArrowUp size={16} /></button></div>
        </div>
      </div>
    </aside>
  );
}

export default function App() {
  const contracts = START_CONTRACTS;
  const ruleOn = START_RULES;
  const [appeals, setAppeals] = useState(SEED_APPEALS);
  const [doc, setDoc] = useState(null);
  const [view, setView] = useState("workable");
  const [assign, setAssign] = useState({});
  const [tagMap, setTagMap] = useState({}); /* claim id -> tags, after edits */
  const [customViews, setCustomViews] = useState(DEFAULT_VIEWS);
  const [openClaim, setOpenClaim] = useState(null);
  const [appealIds, setAppealIds] = useState(null);
  const [errIds, setErrIds] = useState(null); /* claims open in the submission errors screen */
  const [queuedJob, setQueuedJob] = useState(null); /* a commit from a full view, confirmed once the Claims page is back */
  const [pending, setPending] = useState({}); /* claim id -> saved packet key, for unfinished appeal packages */
  const [savedPk, setSavedPk] = useState({}); /* saved packet key -> what is needed to resume it */
  const [flags, setFlags] = useState({}); /* claims flagged for follow-up */
  const flagCtx = useMemo(() => ({ setFlag: (id, on) => setFlags((f) => ({ ...f, [id]: on })) }), []);
  const [sel, setSel] = useState([]);
  const [msg, setMsg] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [recent, setRecent] = useState([]);
  const viewClaim = (id) => { setOpenClaim(id); if (id) setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 10)); };
  const [navOff, setNavOff] = useState(true); /* collapsed by default */
  const [navOpen, setNavOpen] = useState(NAV_OPEN);
  const [aiHook, setAiHook] = useState(null);

  useEffect(() => { if (!appealIds) setAiHook(null); }, [appealIds]);
  const claims = useMemo(() => CLAIMS.map((c) => { const d = derive(c, contracts, ruleOn, appeals); if (assign[c.id] !== undefined) d.assignee = assign[c.id]; d.tags = tagMap[c.id] || seedTags(c.id); d.flag = !!flags[c.id]; d.over = overOf(d); return d; }), [appeals, assign, tagMap, flags, pending]);
  const hero = claims.find((c) => c.id === HERO_ID);
  const toast = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3800); };

  const [appealOpt, setAppealOpt] = useState(null); /* { mode, ask } for the package builder */
  const startAppeal = (ids, opt) => { setOpenClaim(null); setAppealOpt(opt || null); setAppealIds(ids); };
  /* drafts still waiting: at least one of their claims is saved and not yet appealed */
  const draftsCtx = { drafts: Object.values(savedPk).filter((x) => x.ids.some((id) => pending[id] === x.key && !appeals[id])), resume: (x) => { setSel([]); startAppeal(x.ids, { mode: x.mode, ask: x.ask, offL: x.offL, restore: x.S, groupBy: x.groupBy, sub: x.sub }); } };
  const submitAppeals = (ids, batch, bulk) => {
    setAppeals((p) => { const n = { ...p }; ids.forEach((id, i) => { n[id] = { id: bulk ? batch + "-" + (i + 1) : batch, status: "Submitted", on: TODAY }; }); return n; });
    setSel([]);
  };
  const openDoc = (id, hl, page) => setDoc({ id, hl, page });
  const detail = openClaim ? claims.find((c) => c.id === openClaim) : null;
  const crumb = errIds ? ["Claims", "Submission errors"] : appealIds ? ["Claims", appealIds.length === 1 ? appealIds[0] : "Appeal package"] : ["Claims"];
  const underAll = claims.filter((c) => c.status === "underpaid");
  const baseContext = `Page: Claims. Contracts on file: ${contracts.map((c) => `${c.masterPayer} (${c.plans.map((p) => p.plan + ", " + METHOD[p.method] + (p.discountPct ? " " + p.discountPct + "%" : "") + (p.flatRate ? " $" + p.flatRate : "")).join("; ")}; appeals due within ${c.disputeDays} days of remittance)`).join(" | ")}. Sample claims: ${claims.length}; underpaid: ${underAll.length} totalling ${fmt(underAll.reduce((s, c) => s + c.variance, 0))}; high recoverability and open: ${underAll.filter((c) => c.level === "High" && !c.appeal).length}; appeals filed: ${claims.filter((c) => c.appeal).length}. Featured claim ${HERO_ID}: ${hero ? hero.reason : ""} Expected allowed is calculated per claim line from the contract (fee schedule x rate, then escalator and PTA rules) and compared with the 835 at posting.`;
  const basePrompts = [{ q: "Which underpaid claims should I appeal first?" }, { q: `Why was ${HERO_ID} flagged?` }];

  return (
    <FlagCtx.Provider value={flagCtx}><DraftsCtx.Provider value={draftsCtx}><div className="app">
      <style>{CSS}</style>
      <div className={"shell" + (appealIds || errIds ? " flowing" : "") + (navOff || appealIds || errIds ? " navoff" : "")}> {/* the icon rail stays visible in every flow */}
        {(navOff || appealIds || errIds) && <IconRail onGo={() => { setAppealIds(null); setErrIds(null); setOpenClaim(null); }} notify={() => toast(NOT_IN_DEMO)} onExpand={() => { setNavOff(false); }} />}
        <nav className="sidecol" aria-label="Main">
          <div className="logo">Air</div>
          <div className="sidescroll">
            {NAV.map((g) => {
              const Ic = g.icon, isOpen = navOpen[g.id];
              return (
                <div key={g.id} className="sgroup">
                  <button className="shead" aria-expanded={isOpen} onClick={() => setNavOpen({ ...navOpen, [g.id]: !isOpen })}><Ic size={16} /><span>{g.g}</span><ChevronDown size={16} className={isOpen ? "flip" : ""} /></button>
                  {isOpen && (
                    <div className="sbody"><span className="sline" />
                      <div className="slist">
                        {g.items.map((it) => (
                          <button key={it.l} className={"ni" + (it.k ? " on" : " off")} onClick={() => { if (it.k) { setAppealIds(null); setOpenClaim(null); } else toast(NOT_IN_DEMO); }}>
                            <span>{it.l}</span>{it.dot && <i className={"ndot " + it.dot} aria-hidden="true" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="sfoot"><span className="avatar">LR</span><Settings size={16} /><span className="grow" /><HelpCircle size={16} /></div>
        </nav>
        <div className="rightcol">
          <header className="hdr">
            <div className="hdr-l"><button className="icon hbtn" aria-label={navOff ? "Show navigation" : "Hide navigation"} aria-pressed={navOff} onClick={() => setNavOff(!navOff)}><PanelLeft size={16} /></button><div className="bc">{crumb.length > 1 && <><span className="bc-link">{crumb[0]}</span><span className="bc-sep">/</span></>}<span className="bc-cur">{crumb[crumb.length - 1]}</span></div></div>
            <div className="hdr-c"><Bell size={16} /><div className="gsearch"><Search size={16} />Global Search<span className="kbd">⌘K</span></div></div>
            <div className="hdr-r"><span className="aitab"><Mic size={16} />Scribe</span><button className={"aitab" + (aiOpen ? " on" : "")} aria-pressed={aiOpen} onClick={() => setAiOpen(!aiOpen)}><Sparkles size={16} />Athelas AI</button></div>
          </header>
          <div className="workrow">
          <main className={"canvas" + (appealIds || errIds ? " flowing" : "")}>
            {errIds ? <SubmitErrorsScreen key={errIds.join()} ids={errIds} claims={claims} onCancel={() => setErrIds(null)} onSubmit={(ids) => { setErrIds(null); setQueuedJob({ kind: "submit", items: ids.map((id) => ({ id })) }); }} /> : appealIds && appealOpt ? <AppealBuilder key={appealIds.join()} ids={appealIds} claims={claims} mode={appealOpt.mode} ask={appealOpt.ask} initOffL={appealOpt.offL} restore={appealOpt.restore} initAutoOff={appealOpt.autoOff} startReview={appealOpt.startReview} initGroupBy={appealOpt.groupBy} initSub={appealOpt.sub} onCancel={() => setAppealIds(null)} onSubmit={submitAppeals} onSave={(snaps, msg) => { setSavedPk((sp) => { const n = { ...sp }; snaps.forEach((x) => { n[x.key] = x; }); return n; }); setPending((pd) => { const n = { ...pd }; snaps.forEach((x) => x.ids.forEach((id) => { n[id] = x.key; })); return n; }); toast(msg); }} onDone={(packets) => { setAppealIds(null); setView("cv-appeals"); setSel([]); if (packets && packets.length) setQueuedJob({ kind: "appeals", items: packets }); }} /> : appealIds ? <AppealPackageFlow key={appealIds.join()} ids={appealIds} claims={claims} setAiHook={setAiHook} onCancel={() => setAppealIds(null)} onSubmit={submitAppeals} onViewAppeals={() => { setAppealIds(null); setView("cv-appeals"); setSel([]); }} /> : (
              <ClaimsPage queuedJob={queuedJob} onJobTaken={() => setQueuedJob(null)} onReviewErrors={(ids) => setErrIds(ids)} onTag={(ids, add, rem) => setTagMap((m) => { const n = { ...m }; ids.forEach((id) => { const cur = m[id] || seedTags(id); n[id] = [...new Set([...cur.filter((t) => !rem.includes(t)), ...add])]; }); return n; })} claims={claims} view={view} setView={setView} sel={sel} setSel={setSel} setOpenClaim={viewClaim} recent={recent} onAskAI={(ds) => { setAiHook({ context: baseContext + ` Selected claims (${ds.length}): ` + ds.slice(0, 40).map((d) => `${d.id} ${d.master} ${d.plan}, ${d.status === "underpaid" ? "underpaid by " + fmt(d.variance) : d.status}${d.appeal ? ", appeal " + d.appeal.status : ""}`).join("; ") + ".", prompts: [{ q: "Summarize the selected claims" }, { q: "Which selected claims should I appeal first?" }] }); setAiOpen(true); }} startAppeal={startAppeal} loaded goLoad={() => toast(NOT_IN_DEMO)} onAssign={(ids, v) => setAssign((p) => { const n = { ...p }; ids.forEach((id) => { n[id] = v; }); return n; })} toast={toast} onAnalytics={() => toast(NOT_IN_DEMO)} preset={null} onPresetUsed={() => {}} customViews={customViews}
                onSaveView={(v) => { const id = "cv-" + slug(v.name) + "-" + customViews.length; setCustomViews((p) => [...p, { ...v, id }]); setView(id); toast(`Saved the view "${v.name}"`); }}
                onUpdateView={(id, patch) => { setCustomViews((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x))); toast("View updated"); }}
                onDeleteView={(id) => { setCustomViews((p) => p.filter((x) => x.id !== id)); setView("workable"); toast("View deleted"); }} />
            )}
          </main>
          {aiOpen && <AssistantPanel context={aiHook ? aiHook.context : baseContext} prompts={aiHook ? aiHook.prompts : basePrompts} onClose={() => setAiOpen(false)} />}
          </div>
        </div>
      </div>
      {detail && !appealIds && !errIds && <ClaimFlyout d={detail} onClose={() => setOpenClaim(null)} startAppeal={startAppeal} openDoc={openDoc} saved={pending[detail.id] && !appeals[detail.id] ? savedPk[pending[detail.id]] : null} onResume={(x) => startAppeal(x.ids, { mode: x.mode, ask: x.ask, offL: x.offL, restore: x.S, groupBy: x.groupBy, sub: x.sub })} />}
      {doc && <DocModal doc={doc} contracts={contracts} onClose={() => setDoc(null)} />}
      {msg && <div className="toast" role="status">{msg}</div>}
    </div></DraftsCtx.Provider></FlagCtx.Provider>
  );
}

/* ============================================================
   Styles
   ============================================================ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Source+Serif+4:wght@400;600&display=swap');
.app{
/* Design System 3.0 tokens (Theme collection) */
--fg1:#1f1f1f;--fg2:#454545;--fg3:#737373;--fg-dis:rgba(0,0,0,.4);--fg-accent:#1132ee;--on-accent:#fff;
--bs:rgba(0,0,0,.1);--bst:rgba(0,0,0,.2);
--base:#fff;--solid2:#f5f5f5;--tonal:#f1f3fe;--d5:rgba(0,0,0,.05);--d10:rgba(0,0,0,.1);
--accent:#1132ee;--accent-h:#0d27c0;--accent-sub:rgba(17,50,238,.1);--accent-sub-h:rgba(17,50,238,.06);
--danger:#b52b2b;--danger-sub:rgba(181,43,43,.1);--info:#416bcf;--info-sub:rgba(65,107,207,.1);
--t-red:rgba(181,43,43,.1);--t-orange:rgba(194,112,35,.1);--t-yellow:rgba(199,162,42,.1);--t-green:rgba(42,153,83,.1);--t-teal:rgba(36,147,136,.1);--t-blue:rgba(65,107,207,.1);--t-purple:rgba(174,66,176,.1);--t-neutral:rgba(89,89,89,.1);
--r-soft:8px;--r-semi:4px;--r-extra:12px;--r-card:16px;--r-full:100px;
font-family:'Geist',system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--fg1);font-size:13px;line-height:1.6;height:100vh;display:flex;flex-direction:column;background:var(--tonal);font-variant-numeric:tabular-nums;position:relative}
.app *{box-sizing:border-box}
.illus{position:fixed;right:12px;bottom:8px;font-size:11px;color:var(--fg3);background:var(--base);border:1px solid var(--bs);border-radius:var(--r-full);padding:2px 10px;z-index:5;pointer-events:none}
.app button{font-family:inherit;font-size:inherit;color:inherit;cursor:pointer}
.app :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.b{font-weight:500}.muted{color:var(--fg3)}.small{font-size:12px;line-height:1.4}.grow{flex:1}.nowrap{white-space:nowrap}.r{text-align:right}.mt{margin-top:18px}.pad{padding:14px}
.neg{color:var(--danger)}.warn{color:var(--fg1);font-weight:600}.moss{color:inherit}
.row{display:flex;align-items:center}.gap{gap:8px}.between{justify-content:space-between}.wrap{flex-wrap:wrap}
.inl{vertical-align:-2px;margin-right:6px}
h1{font-size:18px;font-weight:600;line-height:1.2;margin:0}.h2{font-size:18px;font-weight:600;line-height:1.3}.h3{font-size:14px;font-weight:600;margin-bottom:4px}
.crumb{font-size:12px;color:var(--fg3);line-height:1.4}.pagehead .crumb{display:none}

/* presenter bar (demo chrome, dark tokens so it never reads as product UI) */
.presenter{display:flex;align-items:center;gap:16px;background:#141414;color:#e5e5e5;padding:6px 14px;flex-wrap:wrap}
.p-label{font-weight:600;font-size:12px;color:#8a8a8a}
.trail{display:flex;list-style:none;margin:0;padding:0;gap:0;align-items:center}
.trail li{display:flex;align-items:center}
.trail li+li:before{content:"";width:16px;height:1px;background:rgba(255,255,255,.25);margin:0 2px}
.trail li.past+li:before,.trail li.cur:before{background:#e5e5e5}
.trail button{display:flex;align-items:center;gap:6px;border:0;background:transparent;padding:2px 10px 2px 4px;border-radius:var(--r-full);color:#e5e5e5;height:28px}
.trail button:hover{background:rgba(255,255,255,.1)}
.trail .pn{width:20px;height:20px;border-radius:50%;border:1px solid rgba(255,255,255,.4);display:grid;place-items:center;font-size:11px;font-weight:500}
.trail li.past .pn{background:#e5e5e5;color:#141414;border-color:#e5e5e5}
.trail li.cur button{background:var(--accent);color:#fff}.trail li.cur .pn{border-color:#fff}
.trail .pl{font-weight:500}
.p-line{color:#b5b5b5;flex:1;min-width:200px}
.p-thread{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.08);border-radius:var(--r-soft);padding:2px 10px;height:28px}
.p-thread .muted{color:#9a9a9a}
.p-thread .tag{background:rgba(215,98,104,.2);color:#f0a3a6;border-radius:var(--r-soft);padding:0 8px;font-weight:500;font-size:12px}
.p-thread .tag.moss{background:rgba(95,199,133,.18);color:#8fdcab}
.pbtn{border:1px solid rgba(255,255,255,.2);background:transparent;border-radius:var(--r-full);padding:0 12px;height:28px;color:#e5e5e5}.pbtn:hover{background:rgba(255,255,255,.1)}
.showp{position:absolute;left:8px;bottom:52px;z-index:5;border:1px solid var(--bst);background:var(--base);border-radius:var(--r-full);padding:0 12px;height:28px;font-size:12px}

/* Air app shell */
.shell{flex:1;display:grid;grid-template-columns:232px 1fr;min-height:0;background:var(--tonal)}
.sidecol{display:flex;flex-direction:column;gap:16px;padding:8px;min-height:0}
.logo{font-weight:600;font-size:20px;letter-spacing:-.02em;padding:0 8px;height:32px;display:flex;align-items:center}
.sidescroll{flex:1;overflow:auto;border-bottom:1px solid var(--bs)}
.sgroup{display:flex;flex-direction:column;margin-bottom:4px}
.shead{display:flex;align-items:center;gap:6px;height:30px;width:100%;padding:0;border:0;background:transparent;text-align:left;font-weight:500;font-size:14px;color:var(--fg2);cursor:pointer}
.shead:hover{color:var(--fg1)}
.shead .flip{transform:rotate(180deg);margin-left:2px}
.sbody{display:flex}.sline{width:1px;background:var(--d10);margin:0 12px 12px 8px}
.slist{flex:1;display:flex;flex-direction:column;gap:2px;padding-bottom:12px;min-width:0}
.ni{display:flex;align-items:center;gap:6px;width:100%;text-align:left;background:transparent;border:0;color:var(--fg2);padding:0 8px;height:28px;border-radius:var(--r-soft);overflow:hidden;white-space:nowrap}
.ni span{overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
.ni.off{cursor:default}
.ndot{width:10px;height:10px;border-radius:50%;flex:none}.ndot.peach{background:#EBDDD3}.ndot.blue{background:#B9C1F3}
.ni.on .ndot.peach{background:#DACBC9}
.ni:hover{background:var(--d5)}.ni.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.sfoot{display:flex;align-items:center;height:36px;padding-top:8px}
.avatar{width:28px;height:28px;border-radius:50%;border:1px solid var(--bst);display:grid;place-items:center;font-size:11px;font-weight:500;background:var(--base)}
.rightcol{display:flex;flex-direction:column;min-width:0;min-height:0;padding:0 8px 8px 0}
.hdr{display:flex;align-items:center;justify-content:space-between;padding:4px 0;position:relative;height:36px;flex:none}
.hdr-l,.hdr-r{display:flex;align-items:center;gap:6px}
.hdr-l svg{color:var(--fg2);margin:0 6px}
.bc{display:flex;align-items:center}.bc-link{color:var(--fg3)}.bc-sep{color:var(--bst);padding:0 12px 0 12px}.bc-cur{font-weight:500}
.hdr-c{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:4px;top:4px;color:var(--fg2)}
.gsearch{display:flex;align-items:center;gap:4px;justify-content:center;width:320px;background:var(--d5);border-radius:var(--r-soft);padding:3px 6px;color:var(--fg3);position:relative}
.kbd{position:absolute;right:10px;font-size:12px;color:var(--fg-dis)}
.aitab{display:flex;align-items:center;gap:6px;height:28px;padding:0 8px;color:var(--fg-accent);font-weight:500}
.canvas{flex:1;min-height:0;overflow:auto;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);position:relative}
.page{padding:20px 24px 40px;max-width:1500px}
.pagehead{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:12px}

/* buttons, tags, tabs (DS: Button, Tag, Solid Tab Menu) */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:28px;border:1px solid var(--bs);background:var(--base);border-radius:var(--r-full);padding:0 14px;font-weight:500;white-space:nowrap}
.btn:hover:not(:disabled){background:var(--d5)}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}.btn.primary:hover:not(:disabled){background:var(--accent-h)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.icon{border:0;background:transparent;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:var(--fg2)}.icon:hover{background:var(--d5)}
.link{border:0;background:transparent;color:var(--fg-accent);font-weight:500;padding:0;height:28px}.link:hover{text-decoration:underline;text-underline-offset:2px}
.chip{display:inline-flex;align-items:center;gap:4px;height:24px;border-radius:var(--r-soft);padding:0 8px;font-size:13px;font-weight:500;background:var(--t-neutral);color:var(--fg1);margin-left:4px;white-space:nowrap}
.chip:first-child{margin-left:0}
.chip.teal{background:var(--t-teal)}.chip.navy{background:var(--t-blue)}.chip.plum{background:var(--t-purple)}.chip.amber{background:var(--t-yellow)}.chip.rust{background:var(--t-red)}.chip.moss{background:var(--t-green)}.chip.grey{background:var(--t-neutral)}
.sw{width:34px;height:20px;border-radius:10px;border:0;background:rgba(0,0,0,.25);position:relative;padding:0;flex:none}
.sw span{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}
.sw.on{background:var(--accent)}.sw.on span{left:16px}
.seg{display:inline-flex;gap:8px;align-items:center}
.seg button{height:28px;padding:0 6px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg2)}
.seg button:hover:not(.on){background:var(--d5)}.seg button.on{background:var(--accent-sub);color:var(--fg-accent)}
.tabs{display:flex;gap:8px;align-items:center;margin-bottom:12px}
.tabs button{height:28px;padding:0 6px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg2);display:flex;align-items:center;gap:4px}
.tabs button:hover:not(.on){background:var(--d5)}.tabs button.on{background:var(--accent-sub);color:var(--fg-accent)}
.badge,.cnt{background:var(--d10);border-radius:10px;padding:0 6px;font-size:12px;line-height:18px;color:var(--fg1)}
.badge{background:var(--t-yellow);font-weight:600}
.search{display:flex;align-items:center;gap:6px;border-radius:6px;background:var(--d5);padding:0 8px;height:28px;width:300px;color:var(--fg3)}
.search input{border:0;outline:0;flex:1;font:inherit;background:transparent;color:var(--fg1)}

/* tables (DS: Data Table, Table Row compact, Table Heading Cell) */
.tblwrap{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);overflow:auto;max-width:100%}
.tblwrap.tall{max-height:calc(100vh - 360px)}.tblwrap.short{max-height:240px;margin-top:10px}
.tbl{border-collapse:separate;border-spacing:0;width:100%;font-size:13px}
.tbl th{position:sticky;top:0;background:var(--solid2);text-align:left;font-weight:400;color:var(--fg1);padding:0 8px;height:28px;border-bottom:1px solid var(--bs);white-space:nowrap;z-index:1}
.tbl td{padding:4px 8px;height:36px;border-bottom:1px solid var(--bs);vertical-align:middle;color:var(--fg2)}
.tbl tbody tr:last-child td{border-bottom:0}
.tbl th.r,.tbl td.r{text-align:right}

.tbl .sub{display:inline;margin-left:6px;font-size:12px;line-height:1.4;color:var(--fg3);font-weight:400}
.tbl td.b{color:var(--fg1)}

.clickrow{cursor:pointer}.clickrow:hover td{background:var(--accent-sub-h)}.clickrow.active td{background:var(--accent-sub)}
.empty{text-align:center;color:var(--fg3);padding:28px}
.answer td{vertical-align:middle}

/* score cards */
.kpis,.summary{display:flex;gap:12px;align-items:stretch;margin-bottom:12px;flex-wrap:wrap}
.kpis>div,.summary>div:not(.grow):not(.row){background:var(--base);border:1px solid var(--bs);border-radius:var(--r-extra);padding:10px 16px;min-width:150px}
.summary>.row{align-self:center}
.kv{font-size:22px;font-weight:600;line-height:1.2;letter-spacing:-.01em}.kl{font-size:12px;line-height:1.4;color:var(--fg3);max-width:260px}
.scale{max-width:360px}
.banner{display:flex;align-items:center;gap:12px;border-radius:var(--r-semi);padding:6px 12px;margin-bottom:12px;border-left:4px solid var(--info);background:var(--info-sub)}
.banner.amber{border-left-color:#c7a22a;background:rgba(199,162,42,.12);color:var(--fg1)}.banner span{flex:1}

/* contracts */
.page-tabs{margin-top:4px}
.cols{display:grid;grid-template-columns:230px 1fr;gap:16px;align-items:start}
.tree{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);padding:8px}
.tree-title{font-weight:500;color:var(--fg3);font-size:12px;padding:2px 8px 6px}
.tn{display:block;width:100%;text-align:left;border:0;background:transparent;padding:0 8px;height:28px;border-radius:var(--r-soft);color:var(--fg2)}
.tn:hover{background:var(--d5)}.tn.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.tn-row{display:flex;align-items:center}.tw{border:0;background:transparent;padding:2px;color:var(--fg3);display:grid;place-items:center}
.lvl2{padding-left:20px}.lvl3{padding-left:12px;display:flex;justify-content:space-between;align-items:center}.pt{font-size:11px;color:var(--fg3)}
.toolbar{display:flex;align-items:center;gap:14px;margin-bottom:10px}
.content{min-width:0}
.termgroup{margin-bottom:22px}.term{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);padding:12px 14px;margin-bottom:10px}
.term-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.rulebox{display:grid;grid-template-columns:130px 1fr auto;gap:12px;align-items:center;background:var(--tonal);border:1px solid var(--accent-sub);border-radius:var(--r-soft);padding:10px 12px}
.rule-l{display:flex;gap:6px;align-items:center;color:var(--fg-accent)}
.rule-b .k{display:inline-block;width:44px;color:var(--fg3);font-weight:500}
.termrow{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--bs)}

/* drawer + modal (DS: Drawer, Modal, Overlay) */
.drawer{position:fixed;top:0;right:0;bottom:0;width:480px;background:var(--base);border-left:1px solid var(--bs);box-shadow:0 2px 16px rgba(0,0,0,.12);z-index:20;display:flex;flex-direction:column}
.drawer.wide{width:600px}
.drawer-head{display:flex;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid var(--bs)}
.drawer-body{padding:16px 20px;overflow:auto;display:flex;flex-direction:column;gap:14px}
.whatif{display:flex;gap:24px}.k{font-size:12px;color:var(--fg3);margin-bottom:3px;line-height:1.4}
.chain{display:flex;flex-direction:column;border:1px solid var(--bs);border-radius:var(--r-soft);overflow:hidden}
.node{display:flex;align-items:center;gap:12px;padding:8px 14px;border-bottom:1px solid var(--bs);background:var(--base)}
.node.rule{background:var(--tonal)}.node.rule.off{background:var(--solid2);color:var(--fg3)}.node.rule.off .node-v{text-decoration:line-through}
.node-main{flex:1}.node-v{font-family:'Geist Mono',ui-monospace,monospace;font-weight:500;min-width:70px;text-align:right}
.node.total{background:#141414;color:#e5e5e5;border:0}.node.total .muted{color:#9a9a9a}.node.total .node-v{font-size:18px}
.note{display:flex;gap:8px;color:var(--fg3);font-size:12px;line-height:1.4}
.impact{display:flex;gap:12px;border-top:1px solid var(--bs);padding-top:12px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.facts>div{background:var(--solid2);border-radius:var(--r-soft);padding:8px 10px}.facts .v{font-size:16px;font-weight:600}
.why{background:var(--danger-sub);border-left:4px solid var(--danger);border-radius:var(--r-semi);padding:8px 12px;display:flex;flex-direction:column;gap:3px}
.ccard{border:1px solid var(--bs);border-radius:var(--r-soft);padding:10px 12px;display:flex;flex-direction:column;gap:3px}
.quote{border-left:3px solid var(--accent);padding-left:10px;margin-top:6px;color:var(--fg1)}
.modal{position:fixed;inset:0;background:rgba(20,20,20,.45);z-index:30;display:grid;place-items:center;padding:20px}
.modal-card{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-card);width:min(760px,100%);max-height:94vh;display:flex;flex-direction:column;box-shadow:0 2px 16px rgba(0,0,0,.2);overflow:hidden}
.modal-card.wide{width:min(1240px,100%);height:min(780px,94vh)}.modal-card.doc{width:min(760px,100%);height:min(780px,94vh)}.modal-card.appeal{width:min(820px,100%)}
.modal-head{display:flex;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--bs)}
.steps{display:flex;gap:14px;margin-top:6px;color:var(--fg3);font-size:13px}.step{display:flex;align-items:center;gap:4px}.step.cur{color:var(--fg1);font-weight:500}.step.done{color:var(--fg-accent)}
.choose{padding:28px;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;flex:1}
.drop{border:1px dashed var(--bst);border-radius:var(--r-card);padding:40px 60px;display:flex;flex-direction:column;align-items:center;gap:8px;background:var(--tonal);color:var(--fg-accent)}
.drop .muted{max-width:380px;text-align:center}.drop .b{color:var(--fg1)}
.split{flex:1;display:grid;grid-template-columns:42% 1fr;min-height:0}
.left{background:var(--solid2);overflow:auto;padding:16px;border-right:1px solid var(--bs)}
.right{overflow:auto;padding:16px 18px;min-width:0}
.paper{background:#fff;border:1px solid var(--bs);box-shadow:0 1px 4px rgba(0,0,0,.08);padding:30px 34px;font-family:'Source Serif 4',Georgia,serif;font-size:13px;line-height:1.65;color:var(--fg1)}
.paper-title{font-family:'Geist',sans-serif;font-size:12px;color:var(--fg3);margin-bottom:12px}
.paper-body{white-space:pre-wrap}
.pdfcard{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:50px;font-family:'Geist',sans-serif}
.hl{background:transparent;color:inherit}.hl.off{background:transparent}.hl:not(.off){background:rgba(199,162,42,.25);border-radius:2px}.hl.active{background:rgba(199,162,42,.55);box-shadow:0 0 0 2px rgba(199,162,42,.55)}
.stages{display:flex;flex-direction:column;gap:12px;padding:10px 6px}
.stage{display:flex;align-items:center;gap:10px;color:var(--fg3)}.stage.cur{color:var(--fg1);font-weight:500}.stage.done{color:var(--fg2)}.stage.done svg{color:#2a9953}
.dot{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--bst)}
.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.livebar{display:flex;align-items:center;gap:6px;font-size:12px;padding:3px 10px;border-radius:var(--r-soft);margin-bottom:10px;width:fit-content}
.livebar.live{background:var(--accent-sub);color:var(--fg-accent)}.livebar.cached{background:var(--t-yellow);color:var(--fg1)}
.review{display:flex;flex-direction:column;min-height:100%}
.foot{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:14px;border-top:1px solid var(--bs)}
.qa{display:flex;flex-direction:column;gap:2px}.qarow{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid var(--bs)}.review-item{background:var(--t-yellow);padding:10px;border-radius:var(--r-soft);margin-top:6px;border:0;cursor:pointer}
.okc{color:#2a9953}.warnc{color:#c7a22a}
.docbody{flex:1;overflow:auto;padding:16px;background:var(--solid2)}
.appeal-body{padding:18px 22px;display:flex;flex-direction:column;gap:14px;overflow:auto}
.letter{display:flex;flex-direction:column;gap:10px}.letter textarea{width:100%;min-height:290px;border:1px solid var(--bst);border-radius:var(--r-soft);padding:12px;font:inherit;line-height:1.55;resize:vertical;color:var(--fg1)}
.pre{white-space:pre-wrap;font-family:inherit;background:var(--solid2);border:1px solid var(--bs);border-radius:var(--r-soft);padding:12px;margin:6px 0 12px}
.attach{display:flex;flex-direction:column;gap:5px}.attach label{display:flex;gap:8px;align-items:center}
.group{background:var(--solid2);border-radius:var(--r-soft);padding:8px 12px;margin-top:8px}
.donebox{padding:40px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.app input[type=checkbox]{accent-color:#1132ee;width:16px;height:16px}

/* analytics */
.panel{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-soft);padding:14px 18px;margin-bottom:14px}
.two{display:grid;grid-template-columns:1.2fr 1fr;gap:28px;margin-top:8px}
.reason{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bs)}
.linkrow{display:flex;gap:12px;justify-content:space-between;width:100%;border:0;background:transparent;padding:6px 4px;border-bottom:1px solid var(--bs);text-align:left}.linkrow:hover{background:var(--accent-sub-h)}
.cohort{display:flex;flex-direction:column;gap:14px;margin-top:14px}
.crow{display:grid;grid-template-columns:190px 1fr 190px 130px;gap:14px;align-items:center}
.ctrack{position:relative;height:10px;background:var(--d5);border-radius:5px}
.cband{position:absolute;top:0;bottom:0;background:rgba(17,50,238,.18);border-radius:5px}
.cmed{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--fg3)}
.cyou{position:absolute;top:-4px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--accent);border:3px solid #fff;box-shadow:0 0 0 1px var(--accent)}.cyou.hot{background:var(--danger);box-shadow:0 0 0 1px var(--danger)}

/* connections */
.lead{margin-bottom:14px;max-width:640px}
.hub{display:grid;grid-template-columns:260px 1fr;gap:16px;align-items:stretch}
.hubcore{background:#141414;color:#e5e5e5;border-radius:var(--r-extra);padding:18px;display:flex;flex-direction:column;gap:6px;justify-content:center}.hubcore .muted{color:#9a9a9a}
.uses{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.use{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-extra);padding:12px 14px;display:flex;flex-direction:column;gap:6px}.stat{margin-top:auto;font-weight:500;color:var(--fg1)}
.flow{display:flex;align-items:center;gap:0;margin-top:16px;flex-wrap:wrap}
.fnode{border:1px solid var(--bs);background:var(--tonal);border-radius:var(--r-soft);padding:12px 16px;min-width:200px}
.fedge{display:flex;flex-direction:column;align-items:center;min-width:150px;font-size:12px;color:var(--fg3);padding:0 8px}.fedge i{display:block;width:100%;height:2px;background:var(--accent);position:relative;margin-top:4px}.fedge i:after{content:"";position:absolute;right:-1px;top:-4px;border-left:8px solid var(--accent);border-top:5px solid transparent;border-bottom:5px solid transparent}

/* Practice Data secondary menu */
.pd{display:grid;grid-template-columns:208px 1fr;min-height:100%}
.subnav{padding:16px 12px;border-right:1px solid var(--bs);display:flex;flex-direction:column;gap:2px;align-self:stretch}
.sub-h{font-size:16px;font-weight:500;padding:0 12px 12px}
.sub-i{display:block;width:100%;text-align:left;height:36px;padding:0 12px;border:0;background:transparent;border-radius:var(--r-soft);color:var(--fg1);font-size:13px}
.sub-i:hover{background:var(--d5)}.sub-i.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.pd-main{min-width:0}
.pd .page{padding:16px 24px 40px;max-width:none}
.pd .pagehead{padding-bottom:12px;border-bottom:1px solid var(--bs);margin-bottom:14px;align-items:center}
.sfoot{gap:10px;color:var(--fg2)}
.avatar{background:var(--accent-sub);color:var(--fg-accent);border:0}
@media (max-width:1000px){.pd{grid-template-columns:1fr}.subnav{flex-direction:row;flex-wrap:wrap;border-right:0;border-bottom:1px solid var(--bs)}.sub-h{width:100%}.sub-i{width:auto}}

/* split button + menu (DS: Button group, Menu) */
.tabrow{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.tabact{display:flex;align-items:center;gap:8px;margin-bottom:12px}
.sbtn-wrap{position:relative}
.sbtn{display:inline-flex;border-radius:var(--r-full);overflow:hidden;background:var(--accent)}
.sbtn button{border:0;background:transparent;color:var(--on-accent);height:28px;display:inline-flex;align-items:center;gap:4px;font-weight:500}
.sbtn-main{padding:0 14px}.sbtn-main:hover,.sbtn-caret:hover{background:var(--accent-h)}
.sbtn-caret{width:30px;justify-content:center;background:rgba(0,0,0,.25)!important;border-left:1px solid rgba(255,255,255,.18)!important}
.sbtn-caret:hover{background:rgba(0,0,0,.4)!important}
.menu{position:absolute;right:0;top:34px;z-index:15;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-card);box-shadow:0 2px 16px rgba(0,0,0,.12);padding:6px;min-width:220px}
.menu-i{display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 12px;border:0;background:transparent;border-radius:var(--r-soft);text-align:left;color:var(--fg1)}
.menu-i:hover{background:var(--d5)}

/* Athelas AI panel + full-page add-contract flow */
.shell.flowing{grid-template-columns:1fr}.shell.flowing .sidecol{display:none}
.workrow{flex:1;display:flex;gap:8px;min-height:0}
.workrow .canvas{flex:1;min-width:0}
.canvas.flowing{overflow:hidden}
.aitab{border:0;background:transparent;border-radius:var(--r-soft)}.aitab.on{background:var(--accent-sub)}
.aipanel{width:276px;flex:none;display:flex;flex-direction:column;align-items:center;min-height:0;padding:8px 4px 0 4px}
.aiscroll{flex:1;min-height:0;overflow:auto;width:100%;display:flex;flex-direction:column;justify-content:center}
.aihello{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px}
.aigreet{font-size:18px;font-weight:600;margin-top:12px}
.aiprompts{display:flex;flex-direction:column;gap:10px;margin-top:36px}
.aiprompts .link{height:auto;line-height:1.4;text-align:center}
.aiteach{margin:12px 0}
.aichat{display:flex;flex-direction:column;gap:10px;padding:8px 4px;justify-content:flex-start;align-self:stretch}
.aiscroll:has(.aichat){justify-content:flex-start}
.aimsg{display:flex;gap:6px;font-size:13px;line-height:1.5}.aimsg.a svg{color:var(--fg-accent);flex:none;margin-top:3px}
.aimsg.u{align-self:flex-end;background:var(--accent-sub);border-radius:12px 12px 4px 12px;padding:6px 10px;max-width:92%}
.aichips{display:flex;flex-direction:column;gap:6px;width:100%;margin:8px 0}
.aichip{border:1px solid var(--bs);background:var(--base);border-radius:var(--r-full);padding:2px 12px;text-align:left;font-size:12px;line-height:1.5}.aichip:hover{background:var(--d5)}
.aibox{width:100%;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-extra);padding:10px 12px;display:flex;flex-direction:column;gap:10px;margin-bottom:4px}
.aibox input{border:0;outline:0;font:inherit;background:transparent;color:var(--fg1)}
.send{width:28px;height:28px;border-radius:50%;border:0;background:var(--accent);color:#fff;display:grid;place-items:center}.send:disabled{opacity:.4;cursor:not-allowed}
.icon.sel{background:var(--accent-sub);color:var(--fg-accent)}

.flowwrap{display:flex;flex-direction:column;height:100%;min-height:0}
.fhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 16px 8px 20px;border-bottom:1px solid var(--bs);flex:none}
.fbc{display:flex;align-items:center}
.fhead-r{display:flex;align-items:center;gap:12px}
.vdiv{width:1px;height:20px;background:var(--bs)}
.cancel{border:0;background:transparent;color:var(--danger);font-weight:500;height:28px;padding:0 8px;border-radius:var(--r-full)}.cancel:hover{background:var(--danger-sub)}
.stepwrap{position:relative}
.stepbtn{height:28px;border:1px solid var(--accent);color:var(--fg-accent);background:var(--base);border-radius:var(--r-full);padding:0 12px;display:flex;align-items:center;gap:4px;font-weight:500}
.stepmenu{right:auto;left:0;top:34px;min-width:240px;padding:6px}
.step-i{display:flex;align-items:flex-start;gap:10px;width:100%;border:0;background:transparent;text-align:left;padding:8px 10px;border-radius:var(--r-soft)}
.step-i:hover:not(:disabled){background:var(--d5)}.step-i.on{background:var(--accent-sub)}.step-i:disabled{opacity:.5;cursor:not-allowed}
.stepnum{width:16px;height:16px;border:1px solid var(--fg2);border-radius:var(--r-semi);display:grid;place-items:center;font-size:11px;margin-top:3px;flex:none}
.step-i.on .stepnum{background:var(--accent);border-color:var(--accent);color:#fff}
.step-i .sub{display:block;font-size:12px;color:var(--fg3);line-height:1.4}
.emptyfull{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center}
.emptyicon{width:64px;height:64px;border-radius:50%;background:var(--accent-sub);color:var(--fg-accent);display:grid;place-items:center}
.emptycopy{max-width:480px;margin:0}
.dropbox{margin-top:8px;width:min(560px,100%);border:1px dashed var(--bst);border-radius:var(--r-card);padding:32px 24px;display:flex;flex-direction:column;align-items:center;gap:8px;background:var(--tonal);color:var(--fg-accent)}
.dropbox .b{color:var(--fg1)}.dropbox .muted{color:var(--fg3)}
.fsplit{flex:1;min-height:0;display:grid;grid-template-columns:42% 1fr}
.dcol{display:flex;flex-direction:column;min-height:0;background:var(--solid2);border-right:1px solid var(--bs)}
.dochead{display:flex;align-items:center;gap:8px;padding:6px 12px;border-bottom:1px solid var(--bs);background:var(--base);flex:none;min-width:0}
.ellip{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zoomv{min-width:40px;text-align:center}
.docscroll{flex:1;min-height:0;overflow:auto;padding:16px}
.rcol{min-height:0;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0}
.aibanner{display:flex;align-items:flex-start;gap:10px;background:linear-gradient(90deg,var(--accent-sub),rgba(17,50,238,.03));border-radius:var(--r-extra);padding:12px 14px}
.aibanner>svg{color:var(--fg-accent);flex:none;margin-top:3px}
.sec{border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--base);overflow:hidden}
.sec-h{display:flex;align-items:center;gap:6px;width:100%;border:0;background:transparent;padding:10px 14px;font-weight:600;font-size:14px;text-align:left}
.sec-b{padding:0 14px 14px}.sec-b .tblwrap{border-radius:var(--r-soft)}
.clickable{cursor:pointer}
.termrow.clickable,.qarow.clickable{width:100%;border:0;background:transparent;text-align:left;border-bottom:1px solid var(--bs);border-radius:0}
.termrow.clickable:hover,.qarow.clickable:hover{background:var(--accent-sub-h)}
.termrow.on,.qarow.on{background:var(--accent-sub)!important}
.lt{text-align:left;flex:1;min-width:0}.plain{border:0;background:transparent;padding:0;cursor:pointer}
.review-item.on{outline:1px solid var(--accent)}
.terms{display:flex;flex-direction:column}
.docbody{display:flex;flex-direction:column;padding:0}
@media (max-width:1000px){.fsplit{grid-template-columns:1fr}.aipanel{display:none}}

/* Create Appeal Package flow (layout follows the appeals prototype) */
.btn.outline{border-color:var(--accent);color:var(--fg-accent);background:var(--base)}.btn.outline:hover:not(:disabled){background:var(--accent-sub-h)}
.flowbody{flex:1;min-height:0;overflow:auto}
.apcol{max-width:880px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px}
.aibanner b{font-weight:600;color:var(--fg1)}
.acard{border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--base)}
.acard-h{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px}
.acard-t{display:flex;align-items:center;gap:6px;border:0;background:transparent;font-weight:600;font-size:15px;padding:0}
.acard-t svg{color:var(--fg2)}.flipc{transform:rotate(-90deg)}
.acard-b{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px}
.radios{display:grid;grid-template-columns:1fr 1fr;gap:12px}.radios label{display:flex;align-items:center;gap:8px}
.app input[type=radio]{accent-color:#1132ee;width:16px;height:16px}
.kv2{display:grid;grid-template-columns:130px 1fr 130px 1fr;gap:8px 12px;background:var(--solid2);border-radius:var(--r-soft);padding:10px 12px}
.k2{color:var(--fg3)}.v2{color:var(--fg1);min-width:0;overflow-wrap:anywhere}.span{grid-column:span 1}
.kv2 .k2.span{grid-column:1}.kv2 .v2.span{grid-column:2 / span 3}
.pillnote{background:var(--d5);border-radius:var(--r-soft);padding:2px 10px;font-size:12px}
.pillsel{height:28px;border:1px solid var(--bs);border-radius:var(--r-full);padding:0 10px;background:var(--base);font:inherit;color:var(--fg1);max-width:360px}
.plist{border:1px solid var(--bs);border-radius:var(--r-soft);overflow:hidden;background:var(--solid2)}
.prow{display:flex;align-items:center;gap:8px;padding:0 10px 0 4px;height:36px;flex-wrap:nowrap;border-bottom:1px solid var(--bs)}
.plist>div:last-child .prow{border-bottom:0}
.pname{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.cpt{background:var(--base);border-radius:var(--r-full);padding:1px 10px;font-size:12px;white-space:nowrap;flex:none}
.pexp{padding:8px 12px 12px 44px;background:var(--base);border-bottom:1px solid var(--bs)}
.dz{display:flex;align-items:center;justify-content:center;gap:8px;border:1px dashed var(--bst);border-radius:var(--r-soft);padding:18px;background:var(--base)}
.dzi{width:32px;height:32px;border-radius:var(--r-soft);background:var(--d5);display:grid;place-items:center}
.doctabs{margin:0}.doctabs button{font-size:13px}
.doclink{color:var(--fg-accent)}
.fsplit.even{grid-template-columns:1fr 1fr}
.apleft{min-height:0;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px;border-right:1px solid var(--bs)}
.packrow{display:flex;align-items:center;gap:8px}
.apright{min-height:0;display:flex;flex-direction:column;background:var(--solid2)}
.pvhead{padding:8px 12px 0;flex:none;background:var(--base);border-bottom:1px solid var(--bs)}.pvhead .tabs{margin-bottom:8px}
.pvbar{display:flex;align-items:center;gap:4px;padding:4px 12px;flex:none;background:var(--base);border-bottom:1px solid var(--bs)}
.pvscroll{flex:1;min-height:0;overflow:auto;padding:16px}
.apaper{background:#fff;border:1px solid var(--bs);box-shadow:0 1px 4px rgba(0,0,0,.08);padding:28px 32px;line-height:1.5;color:var(--fg1)}
.lh{text-align:center;margin-bottom:16px;line-height:1.4}
.ltxt{white-space:pre-wrap}
.ftitle{margin-bottom:12px;line-height:1.4}
.pgrid{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--bst);margin-bottom:-1px}
.pc{border:1px solid var(--bst);margin:0 -1px -1px 0;padding:3px 6px;min-height:34px}.pc.w{grid-column:1 / -1}.pc.tall{min-height:80px;margin-top:8px;border-width:1px}
.pc span{display:block;font-size:.78em;color:var(--fg3);line-height:1.2}
.fgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fld{position:relative;display:block;border:1px solid var(--bst);border-radius:var(--r-soft);padding:17px 10px 5px;background:var(--base)}
.fld.wide{grid-column:1 / -1}
.fld span{position:absolute;top:2px;left:10px;font-size:11px;color:var(--fg3);line-height:1.4}
.fld input:focus-visible,.fld textarea:focus-visible{outline:none}
.fld input,.fld textarea{width:100%;border:0;outline:0;background:transparent;font:inherit;color:var(--fg1);resize:vertical;padding:0}
.fld:focus-within{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.fld.ro{background:var(--solid2)}.fld.ro input{color:var(--fg2)}
.fld.area textarea{margin-top:2px;line-height:1.55}
.check{display:flex;flex-direction:column;gap:8px}.crow2{display:flex;align-items:center;gap:8px}
.emptyicon.ok{background:var(--t-green);color:#2a9953}

/* Contracts: Table Header, Table Group, settings popover (Design System 3.0) */
.thdr{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;flex-wrap:wrap}
.thdr .tabs{margin-bottom:0}
.hact{display:flex;align-items:center;gap:6px}
.tgl{width:28px;height:28px;border:0;border-radius:var(--r-soft);background:transparent;display:grid;place-items:center;color:var(--fg2);padding:0}
.tgl:hover:not(.on){background:var(--d5)}.tgl.on{background:var(--accent-sub);color:var(--fg-accent)}
.sf{display:flex;align-items:center;justify-content:space-between;gap:8px;width:180px;height:28px;padding:0 8px;border-radius:6px;background:var(--d5);color:var(--fg2)}
.sf input{border:0;background:transparent;outline:0;font:inherit;flex:1;min-width:0;color:var(--fg1)}.sf input::placeholder{color:var(--fg3)}
.sf:focus-within{box-shadow:0 0 0 2px var(--accent)}.sf input:focus-visible{outline:none}
.popwrap{position:relative}
.pop{position:absolute;z-index:15;top:36px;right:-8px;width:360px;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-card);box-shadow:0 2px 8px rgba(0,0,0,.06),0 10px 28px rgba(0,0,0,.08)}
.pop:before{content:"";position:absolute;top:-6px;right:16px;width:10px;height:10px;background:var(--base);border-left:1px solid var(--bs);border-top:1px solid var(--bs);transform:rotate(45deg)}
.pop.display{width:280px;right:0}
.prow2{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:10px 16px 4px}
.prow2:first-child{padding-top:14px}
.prow2.dis{opacity:.5}
.sub2{font-size:12px;line-height:1.4;color:var(--fg3)}
.pfoot{display:flex;justify-content:space-between;align-items:center;padding:10px 16px 12px;margin-top:8px;border-top:1px solid var(--bs)}
.hist{margin:8px 16px 0;border-top:1px solid var(--bs);padding-top:8px;max-height:140px;overflow:auto;display:flex;flex-direction:column;gap:6px;font-size:12px;line-height:1.4}
.hist>div{display:flex;gap:10px}.hist .muted{min-width:84px}
.dsec{padding:12px;border-bottom:1px solid var(--bs)}.dsec.cl{border-bottom:0;max-height:300px;overflow:auto}
.dprow{display:flex;align-items:center;justify-content:space-between}
.fsel{width:140px;height:28px;border:0;border-radius:6px;background:var(--d5);padding:0 8px;font:inherit;color:var(--fg1)}
.crowc{display:flex;align-items:center;gap:8px;height:30px;padding:0 4px}
.frow{display:flex;align-items:center;gap:8px;padding:4px 0;margin-bottom:8px}
.fchip{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 6px 0 12px;border-radius:var(--r-full);background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.fchip button{border:0;background:transparent;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;color:inherit;padding:0}.fchip button:hover{background:var(--d10)}
.btn.tert{border:0;background:transparent;color:var(--fg-accent)}.btn.tert:hover:not(:disabled){background:var(--accent-sub-h)}
.fmenu{left:0;right:auto;max-height:340px;overflow:auto}
.menu-h{font-size:12px;color:var(--fg3);padding:6px 12px 2px}
.gtbl{border-collapse:separate;border-spacing:0;width:100%;font-size:13px}
.gtbl th{position:sticky;top:0;z-index:2;background:var(--solid2);text-align:left;font-weight:400;color:var(--fg1);padding:0 8px;height:28px;border-bottom:1px solid var(--bs);white-space:nowrap}
.gtbl th.r,.gtbl td.r{text-align:right}
.gtbl td{padding:4px 8px;height:36px;border-bottom:1px solid var(--bs);vertical-align:middle;color:var(--fg2);background:var(--base)}
.gtbl td.b,.gtbl td .b{color:var(--fg1)}
.gtbl .sub{display:inline;margin-left:6px;font-size:12px;line-height:1.4;color:var(--fg3);font-weight:400}
.gtbl tr.grow2 td{height:28px;padding:0;background:var(--solid2)}
.ginner{position:sticky;left:0;display:flex;align-items:center;gap:12px;height:27px;padding-left:4px;width:max-content;max-width:calc(100vw - 340px)}
.gname{font-weight:500;color:var(--fg1)}.ginfo{color:var(--fg3);font-size:12px;white-space:nowrap}
.gcol{width:28px;height:28px;border:0;border-radius:50%;background:transparent;display:grid;place-items:center;color:var(--fg2);padding:0}.gcol:hover{background:var(--d5)}
.gact{display:flex;gap:4px;align-items:center}
.gbtn{width:20px;height:20px;border:0;border-radius:50%;background:transparent;display:grid;place-items:center;color:var(--fg2);padding:0}.gbtn:hover{background:var(--d10)}
.gtbl tr.drow td:first-child{border-left:6px solid var(--bs)}
.gtbl tr.drow:hover td{background:var(--accent-sub-h)}.gtbl tr.drow.active td{background:var(--accent-sub)}
.mt4{margin-top:4px}

/* rows: one line, 36px, scroll sideways instead of wrapping (DS Table Row, Compact) */
.tbl th,.tbl td,.gtbl th,.gtbl td{white-space:nowrap}
.tbl.answer td{white-space:normal;height:auto;padding:8px}
.tbl,.gtbl{min-width:max-content}
.tbl td,.gtbl td{height:36px;padding-top:0;padding-bottom:0;line-height:20px}
.tbl th,.gtbl th{line-height:20px}
.gtbl tr.grow2 td{height:27px;line-height:20px}
.tbl td .chip,.gtbl td .chip{vertical-align:middle}

/* Contracts toolbar as icon buttons, table fills the container */
.canvas.pdc{display:flex;flex-direction:column}
.pd{flex:1;min-height:0;grid-template-rows:minmax(0,1fr)}
.pd-main{overflow:auto;display:flex;flex-direction:column;min-height:0}
.pd-main>.page{flex:none}
.pd-main>.fillpage{flex:1;min-height:0;display:flex;flex-direction:column;padding-bottom:16px}
.tblwrap.fill{flex:1;min-height:120px;max-height:none}
.pop.searchpop{width:260px;right:-4px;padding:8px}
.sf.wide{width:100%}

/* merged Table Configuration popover (DS: 280px, grouping slot, drill-in menu items) */
.pop.settings{width:280px;right:-8px}
.cfg-s{padding:12px;border-bottom:1px solid var(--bs)}
.cfg-m{padding:12px 2px}
.mi{display:flex;align-items:flex-start;gap:8px;width:100%;min-height:36px;padding:6px 8px 6px 10px;border:0;background:transparent;border-radius:var(--r-soft);text-align:left;line-height:1.6}
.mi:hover{background:var(--d5)}
.mi-t{flex:1;display:flex;flex-direction:column;padding-top:1.5px;min-width:0}.mi-s{color:var(--fg3)}
.mi svg{color:var(--fg2);flex:none;margin-top:2px}
.cfg-h{display:flex;align-items:center;gap:4px;padding:8px 12px 8px 8px;border-bottom:1px solid var(--bs)}
.cfg-b{padding:8px 12px;max-height:300px;overflow:auto}
.cfg-b.rules{padding:0 0 4px}
.pop.settings .prow2{padding:10px 14px 4px;gap:12px}

/* real PDF viewer */
.pdfscroll{flex:1;min-height:0;overflow:auto;padding:12px;background:var(--solid2);position:relative}
.pdfpages{display:flex;flex-direction:column;align-items:center;gap:12px}
.pdfpage{position:relative;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.14);flex:none}
.pdfpage canvas{display:block}
.pdfhl{position:absolute;background:rgba(199,162,42,.3);border-radius:2px;mix-blend-mode:multiply;pointer-events:none}
.pdfhl.strong{background:rgba(255,196,0,.6);outline:2px solid rgba(255,170,0,.95)}
.cut{display:inline-block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}
.errbox{display:flex;align-items:flex-start;gap:12px;padding-top:14px}
.morerow{display:flex;justify-content:center;padding-top:10px}
.banner.nogap{margin-bottom:0}
.qarow[role=button]{cursor:pointer}
.rcol>*{flex:none}

/* multi-contract upload (layout from the ATI Demo design) */
.cbody{flex:1;min-height:0;display:flex}
.clist{width:240px;flex:none;border-right:1px solid var(--bs);padding:0;display:flex;flex-direction:column;gap:0;overflow:auto;background:var(--base)}
.clist-h{display:flex;align-items:center;gap:8px;height:42px;padding:0 16px;font-size:15px;font-weight:600;color:var(--fg1);border-bottom:1px solid var(--bs);flex:none}
.clist-h .cnt{background:none;color:var(--fg3);font-weight:400;font-size:15px;padding:0;min-width:0;height:auto}
.clist-h+.citem{margin-top:8px}
.citem{position:relative;display:flex;align-items:center;margin:2px 8px;border-radius:var(--r-card);flex:none}
.citem.on{background:var(--accent-sub)}
.citem:hover:not(.on){background:var(--d5)}
.citem-b{flex:1;min-width:0;display:flex;align-items:flex-start;gap:10px;min-height:58px;padding:10px 4px 10px 12px;border:0;background:transparent;border-radius:var(--r-card);color:var(--fg1);text-align:left}
.citem-b>svg{flex:none;width:20px;height:20px;margin-top:2px}
.citem .ct{display:flex;flex-direction:column;min-width:0;gap:1px}
.citem .c1{font-size:15px;line-height:1.4;font-weight:400}
.citem .c2{font-size:13px;line-height:1.4;color:var(--fg2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.citem-x{display:none;width:28px;height:28px;margin-right:8px;border:0;border-radius:50%;background:transparent;place-items:center;color:var(--fg1);padding:0;flex:none}
.citem:hover .citem-x,.citem.on .citem-x,.citem:focus-within .citem-x{display:grid}.citem-x:hover{background:var(--d10)}
.clist-foot{margin-top:auto;border-top:1px solid var(--bs);padding:12px;position:sticky;bottom:0;background:var(--base);flex:none}
.clist-add{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:34px;border:2px solid var(--accent);border-radius:var(--r-full);background:var(--base);color:var(--fg-accent);font-weight:500}.clist-add:hover{background:var(--accent-sub-h)}
.cmid{flex:1;min-width:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:12px}
.cmid>*{flex:none}
.cdoc{flex:1;min-width:0;border-left:1px solid var(--bs);display:flex;flex-direction:column;min-height:0;background:#fafafa}
.chead{font-size:18px;font-weight:600;color:var(--fg2);line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.csub{margin-top:-8px}
.card{background:var(--base);border:1px solid var(--bs);border-radius:var(--r-extra);padding:12px 14px}
.aisum{background:var(--tonal);border:1px solid #e6e6e6;border-radius:var(--r-card)}
.aisum-t{padding:10px 16px 8px;display:flex;flex-direction:column;gap:8px;font-size:15px;line-height:1.6}
.aisum-b{border-top:1px solid #e6e6e6;padding:16px;display:flex;flex-direction:column;gap:12px}
.b15{font-weight:500;font-size:15px;line-height:1.6}.b13{font-weight:500;font-size:13px}
.sublabel{font-size:14px;font-weight:500;color:#666;line-height:22px}
.qalist{display:flex;flex-direction:column;gap:6px}
.qacard{display:flex;gap:8px;align-items:center;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-extra);padding:8px 12px;cursor:pointer;font-size:13px}
.qacard:hover{background:var(--accent-sub-h)}.qacard.on{background:var(--accent-sub)}
.actcard{background:var(--base);border-radius:var(--r-extra);padding:12px;box-shadow:0 4px 5px rgba(0,0,0,.06);display:flex;flex-direction:column;gap:8px}
.actcard.on{box-shadow:0 0 0 2px var(--accent)}.actcard.done{opacity:.8}
.actrow{display:flex;align-items:center;justify-content:space-between;gap:8px}
.plainb{border:0;background:transparent;padding:0;text-align:left;cursor:pointer}
.tagc.ok{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:var(--r-soft);background:var(--t-green);font-weight:500;white-space:nowrap}
.disc{border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--base);padding:8px 12px}
.disc-h{display:flex;align-items:center;gap:8px}
.disc-t{flex:1;text-align:left;border:0;background:transparent;font-weight:500;font-size:15px;padding:0}
.tagc{display:inline-flex;align-items:center;height:28px;padding:0 8px;border-radius:var(--r-soft);background:rgba(50,171,188,.1);font-weight:500;white-space:nowrap}
.disc-b{padding-top:8px}
.reader{flex:1;min-height:0;display:flex;flex-direction:column;background:#fafafa}
.reader:fullscreen{background:#fafafa}
.rdbar{display:flex;align-items:center;gap:12px;padding:8px 12px;border-bottom:1px solid var(--bs);flex:none;flex-wrap:wrap;background:var(--base)}
.vsep{width:1px;height:18px;background:var(--d10);flex:none}
.rdpage{display:flex;align-items:center;gap:8px}
.rdpage input{width:47px;height:28px;border:1px solid var(--bs);border-radius:6px;padding:0 8px;font:inherit;background:var(--base);color:var(--fg1)}
.zsel{width:77px;height:28px;border:1px solid var(--bs);border-radius:6px;padding:0 6px;font:inherit;background:var(--base);color:var(--fg1)}
.rdbody{flex:1;min-height:0;display:flex}
.rdbody .pdfscroll{background:#fafafa}
.thumbs{width:64px;flex:none;border-right:1px solid var(--bs);overflow:auto;padding:8px;display:flex;flex-direction:column;gap:6px;background:var(--base)}
.thumb{height:56px;flex:none;border:1px solid var(--bs);border-radius:6px;background:var(--solid2);font-size:12px;color:var(--fg2)}
.thumb.on{border-color:var(--accent);color:var(--fg-accent);background:var(--accent-sub)}
.errbox.card{align-items:flex-start}
.apcol.wide{max-width:1180px}

/* Figma Table Header + secondary navigation (Contract Management) */
.th{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin-bottom:8px}
.th-title{flex:1;min-width:240px;display:flex;flex-direction:column;gap:4px}
.th-h{font-size:18px;font-weight:600;line-height:normal;padding-bottom:4px;color:var(--fg1)}
.th-views{display:flex;gap:12px;align-items:center}
.th-views .tabs{margin-bottom:0}
.selbar{display:inline-flex;align-items:center;gap:12px;font-size:13px}.selbar b{font-weight:500}
.sf{width:240px}
.page.tp,.pd .page.tp{padding:12px;max-width:none}
.pd-main>.fillpage.tp{padding-bottom:12px}
.gtbl th.sel,.gtbl td.sel{width:36px;min-width:36px;padding:0 8px}
.gtbl td.sel{height:36px}
.subnav2{padding:12px;border-right:1px solid var(--bs);display:flex;flex-direction:column;gap:4px;align-self:stretch;width:208px;overflow:auto}
.sn-h{height:28px;display:flex;align-items:center;font-size:15px;font-weight:500;color:var(--fg2)}
.sn-group{display:flex;flex-direction:column}
.sn-gh{display:flex;align-items:center;gap:6px;height:28px;border:0;background:transparent;padding:0;font-weight:500;color:var(--fg2);width:100%;text-align:left}
.sn-gh span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.sn-gh svg{flex:none}.sn-gh svg:last-child{margin-left:2px}.flipc2{transform:rotate(180deg)}
.sn-body{display:flex}
.sn-list{flex:1;display:flex;flex-direction:column;gap:2px;padding-bottom:12px;min-width:0}
.sn-item{display:flex;align-items:center;gap:6px;width:100%;height:28px;padding:0 8px;border:0;background:transparent;border-radius:var(--r-soft);color:var(--fg2);text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sn-item:hover{background:var(--d5)}.sn-item.on{background:var(--accent-sub);color:#0d28bf}
.sn-item.top{padding:0}.sn-item svg{flex:none}
.cfg-h .muted{margin-left:auto;font-size:12px}

/* hover card on Expected allowed */
.hovr{display:inline-block;cursor:help;outline:none}
.hovr>.b{border-bottom:1px dotted var(--fg3)}
.hovr:focus-visible>.b{outline:2px solid var(--accent);outline-offset:2px;border-radius:2px}
.calc-pop{position:fixed;z-index:60;width:330px;display:flex;flex-direction:column;gap:6px;padding:12px;background:var(--base);border:1px solid var(--bs);border-radius:var(--r-extra);box-shadow:0 2px 8px rgba(0,0,0,.06),0 10px 28px rgba(0,0,0,.12);white-space:normal;text-align:left;font-weight:400;cursor:default;line-height:1.5;color:var(--fg1)}
.cp-h{font-weight:600;font-size:13px}
.cp-f{background:var(--solid2);border-radius:var(--r-soft);padding:6px 8px;font-family:'Geist Mono',ui-monospace,monospace;font-size:12px;overflow-wrap:anywhere}
.cp-row{display:flex;align-items:flex-start;gap:8px;padding:2px 0;border-bottom:1px solid var(--bs)}
.cp-row.off{color:var(--fg3)}.cp-row.off .cp-v{text-decoration:line-through}
.cp-l{flex:1;display:flex;flex-direction:column;min-width:0}.cp-l .muted{font-size:12px;line-height:1.4}
.cp-v{font-family:'Geist Mono',ui-monospace,monospace;font-weight:500;min-width:62px;text-align:right}
.cp-t{display:flex;justify-content:space-between;align-items:center;background:#141414;color:#e5e5e5;border-radius:var(--r-soft);padding:6px 10px;font-weight:600}
.cp-n{font-size:12px;color:var(--fg3);line-height:1.4}

/* fee schedule loader */
.cmid.wide2{flex:0 0 46%;min-width:420px}
.fee-prev{flex:1;background:var(--base)}
.fp-h{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid var(--bs);flex:none}
.fp-b{flex:1;min-height:0;overflow:auto}
.fp-b .tbl{border-collapse:separate;border-spacing:0;min-width:max-content}
.fp-b tr.active td{background:var(--accent-sub)}
.fp-b tr.rm td{color:var(--fg3);text-decoration:line-through;background:var(--solid2)}
.fp-b tr.rm td:last-child{text-decoration:none}
.pad0{padding:2px 0 6px}
.emptyicon.bad{background:var(--t-red);color:var(--danger)}

/* Claims page: structure of the current Claims page */
.canvas:has(> .clpage){display:flex;flex-direction:column}
.clpage{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.cl-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;flex:none}
.cl-tabs{display:flex;align-items:center;gap:6px}
.cl-tab{height:30px;padding:0 12px;border:0;border-radius:var(--r-soft);background:transparent;color:var(--fg1);white-space:nowrap}
.cl-tab:hover:not(.on){background:var(--d5)}.cl-tab.on{background:var(--accent-sub);color:var(--fg-accent)}
.cl-div{width:1px;height:24px;background:var(--bs);margin:0 6px}
.cl-act{display:flex;align-items:center;gap:6px}
.cl-act .tgl{width:34px;height:34px;border-radius:50%}.cl-act .tgl:disabled{opacity:.35;cursor:not-allowed}
.cl-filter{display:flex;align-items:center;gap:10px;padding:8px 12px;border-top:1px solid var(--bs);border-bottom:1px solid var(--bs);flex:none;flex-wrap:wrap}
.pillbtn{position:relative;display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 14px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);font-weight:500;white-space:nowrap}
.pillbtn:hover:not(:disabled){background:var(--d5)}.pillbtn:disabled{opacity:.4;cursor:not-allowed}
.reddot{position:absolute;top:-2px;right:-2px;width:8px;height:8px;border-radius:50%;background:#e5214b}
.clsum{color:var(--fg2);font-size:12px;margin-left:auto}.clsum b{color:var(--fg1);font-weight:600}
.pop.dsp{width:280px;right:0;max-height:70vh;overflow:auto}
.clb{margin:8px 12px 0;flex:none}
.clwrap{flex:1;min-height:0;overflow:auto;position:relative}
.cltbl{border-collapse:separate;border-spacing:0;width:100%;min-width:max-content;font-size:13px}
.cltbl th{position:sticky;top:0;z-index:3;height:36px;padding:0 10px;background:var(--solid2);text-align:left;font-weight:400;color:var(--fg1);white-space:nowrap;border-bottom:1px solid var(--bs)}
.cltbl th.sortable{cursor:pointer}.cltbl th.sortable:hover{background:var(--d5)}
.sarrow{margin-left:8px;font-size:15px;line-height:1}
.cltbl td{height:42px;padding:0 10px;border-bottom:1px solid var(--bs);background:var(--base);color:var(--fg1);white-space:nowrap}
.cltbl th.sel,.cltbl td.sel{width:48px;min-width:48px;padding:0 0 0 12px}
.clrow{cursor:pointer}.clrow:hover td{background:var(--accent-sub-h)}.clrow.picked td{background:var(--accent-sub)}
.cltbl .asg-h,.cltbl .asg-c{position:sticky;right:0;z-index:2;box-shadow:-6px 0 8px -6px rgba(0,0,0,.12);text-align:center}
.cltbl th.asg-h{z-index:4}
.cltbl td.asg-c{background:var(--base)}.clrow:hover td.asg-c{background:#f1f5fd}.clrow.picked td.asg-c{background:#e8ecfd}
.clgrp td{height:41px;padding:0;background:var(--solid2);border-bottom:1px solid var(--bs)}
.clgin{position:sticky;left:0;display:flex;align-items:center;gap:8px;height:41px;padding-left:10px;width:max-content;max-width:calc(100vw - 280px)}
.gchip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border:1px solid var(--bs);border-radius:var(--r-soft);background:var(--base);white-space:nowrap}
.gchip.amt{border-radius:var(--r-full);background:var(--base)}.gchip.amt b{font-weight:500}.gsep{color:var(--fg3)}
.pill{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);font-weight:500;white-space:nowrap}
.pill.st-underpaid svg{color:var(--fg3)}
.pill.st-denied svg{color:#c43c3c}
.pill.st-partial svg{color:#c27023}
.pill.st-packet svg{color:var(--fg-accent)}.pill.st-denied svg{color:var(--danger)}.pill.st-appealed svg{color:#2b5fd9}.pill.st-recovered svg{color:#2a9953}.pill.st-paid svg{color:var(--fg3)}
.insdot{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--fg3);display:inline-block}
.clid{font-weight:400}
.plink{border:0;background:transparent;padding:0;color:var(--fg-accent);font-size:13px;cursor:pointer}.plink:hover{text-decoration:underline}
.asg{width:30px;height:30px;border-radius:50%;border:1px solid var(--bst);background:var(--base);display:inline-grid;place-items:center;color:var(--fg2);padding:0;font-size:11px;font-weight:600}
.asg:hover{background:var(--d5)}.asg.on{background:var(--accent-sub);border-color:transparent;color:var(--fg-accent)}
/* Bulk Actions Bar (Design System 3.0, node 5881:47006) */
.clwrap.hasbar{padding-bottom:76px}
.bulkbar{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:12;display:flex;align-items:center;gap:8px;padding:4px 8px 4px 4px;background:var(--base);border:1px solid rgba(65,107,207,.2);border-radius:12px;box-shadow:0 6px 16px rgba(0,0,0,.08);color:var(--fg1);font-size:13px;line-height:1.6;font-weight:500}
.bb-sel{display:flex;align-items:center;gap:2px;padding:2px}
.bb-count{min-width:28px;height:28px;padding:0 6px;border-radius:6px;background:#141414;color:#e5e5e5;display:grid;place-items:center;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums}
.app .bb-deselect{height:28px;padding:0 12px;border:0;border-radius:100px;background:transparent;color:var(--danger);font-weight:500;white-space:nowrap}
.bb-deselect:hover{background:var(--danger-sub)}
.bb-still{padding:0 4px 0 6px;color:var(--fg2);white-space:nowrap}
.bb-done{display:inline-flex;align-items:center;gap:6px;padding:0 4px;white-space:nowrap;color:var(--fg1)}
.bb-done svg{color:#2a9953;flex:none}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.bb-div{align-self:stretch;width:1px;background:rgba(0,0,0,.1)}
.bb-data{display:flex;align-items:flex-start;gap:4px}
.app .bb-btn{height:28px;padding:0 14px;border:1px solid rgba(0,0,0,.1);border-radius:100px;background:var(--base);color:var(--fg1);font-weight:500;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.bb-btn:hover:not(:disabled){background:var(--solid2)}
.app .bb-btn:disabled{color:var(--fg-dis);cursor:not-allowed}
.bb-icons{display:flex;align-items:center;gap:2px}
.app .bb-ic{width:28px;height:28px;border:0;border-radius:100px;background:transparent;color:var(--fg2);display:grid;place-items:center;padding:0}
.bb-ic:hover{background:var(--d5)}
.shell.navoff{grid-template-columns:60px minmax(0,1fr)}
.shell.flowing.navoff{grid-template-columns:60px minmax(0,1fr)}.shell.navoff .sidecol{display:none}
.hdr-l .hbtn{width:28px;height:28px;margin:0 0 0 2px}.hdr-l .hbtn svg{margin:0}

/* custom views and Save as view */
.cl-tab.cv{display:inline-flex;align-items:center;padding:0;gap:0}
.cl-tab.cv .cv-b{height:30px;padding:0 12px;border:0;background:transparent;color:inherit;border-radius:var(--r-soft);white-space:nowrap}
.cl-tab.cv.on .cv-b{padding-right:4px}
.cv-x{width:22px;height:22px;margin-right:4px;border:0;border-radius:50%;background:transparent;color:inherit;display:grid;place-items:center;padding:0}.cv-x:hover{background:var(--d10)}
.pillbtn.accent{border-color:var(--accent);color:var(--fg-accent)}.pillbtn.accent:hover:not(:disabled){background:var(--accent-sub-h)}
.fchip .fk{opacity:.7;font-weight:400;margin-right:2px}
.pop.savev{width:340px;left:0;right:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.pop.savev:before{left:20px;right:auto}
.sv-h{font-weight:600;font-size:14px}
.sv-f{display:flex;flex-wrap:wrap;gap:6px}.sv-chip{background:var(--accent-sub);color:var(--fg-accent);border-radius:var(--r-full);padding:2px 10px;font-weight:500}
.sv-c{display:flex;gap:8px;align-items:flex-start;line-height:1.4}
.sv-b{display:flex;justify-content:flex-end;gap:8px}

/* Dashboards (layout follows the Financial Health dashboard) */
.dpage{padding:0 16px 40px;max-width:1500px}
.dhead{display:flex;align-items:center;justify-content:space-between;padding:12px 4px 10px}
.dbc{display:flex;align-items:center;gap:8px;font-size:18px}.dbc-l{border:0;background:transparent;color:var(--fg2);font-size:18px;padding:0}.dbc-l:hover{text-decoration:underline}
.dbc .bc-sep{padding:0 4px}
.dbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 4px;border-top:1px solid var(--bs);border-bottom:1px solid var(--bs);margin-bottom:16px}
.fpill{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 6px 0 12px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);white-space:nowrap}
.fpill .fis{background:var(--d5);border-radius:var(--r-full);padding:0 8px;color:var(--fg2)}
.dpill{position:relative;display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px 0 10px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);font-weight:500}
.dpill select{appearance:none;-webkit-appearance:none;border:0;background:transparent;font:inherit;color:var(--fg1);padding:0 2px;outline:none;cursor:pointer}
.dpill:focus-within{box-shadow:0 0 0 2px var(--accent)}
.dpill svg{color:var(--fg2);pointer-events:none}
.fpill .dpill{border:0;height:26px;padding:0 6px 0 0;font-weight:500}
.drefresh{display:inline-flex;align-items:center;gap:6px;color:var(--fg2)}
.dsec{font-size:18px;font-weight:500;margin:22px 4px 10px}
.dgrid{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:stretch}.dgrid.one{grid-template-columns:1fr}
.dcard{border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--base);min-width:0}
.dc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:14px 16px 10px;border-bottom:1px solid var(--bs)}
.dc-t{font-size:15px;font-weight:500;display:flex;align-items:center;gap:6px}.dc-s{color:var(--fg2);margin-top:2px}
.dc-b{padding:14px 16px 16px}
.dc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px}
.dc-big{font-size:28px;font-weight:400;line-height:1.2;letter-spacing:-.01em}
.dc-chg{display:flex;align-items:center;gap:4px;color:var(--fg2);font-size:13px}
.dc-goal{color:var(--fg2);font-size:12px;margin-top:2px}
.dc-pills{display:flex;gap:8px}
.dc-ct{font-size:15px;font-weight:500;margin:10px 0 4px}
.dlegend{display:flex;flex-wrap:wrap;gap:14px;color:var(--fg2);margin-bottom:6px}.dlegend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px}
.dchart{width:100%}
.dc-note{margin-top:12px;border:1px solid #E8C98A;background:#FDF3E1;border-radius:var(--r-soft);padding:6px 10px;color:var(--fg1)}
.dc-note.amber2{background:#FDF3E1}
.infotip{position:relative;display:inline-grid;place-items:center;color:var(--fg2);cursor:help;outline:none}
.infotip:hover::after,.infotip:focus::after{content:attr(data-tip);position:absolute;left:0;top:22px;z-index:30;width:260px;padding:8px 10px;background:#141414;color:#e5e5e5;border-radius:var(--r-soft);font-size:12px;font-weight:400;line-height:1.45;white-space:normal;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.infotip:focus-visible{outline:2px solid var(--accent);border-radius:50%}
.ctip{background:#fff;border:1px solid var(--bs);border-radius:var(--r-soft);padding:8px 10px;box-shadow:0 4px 16px rgba(0,0,0,.12);font-size:12px}
.crow3{display:flex;align-items:center;gap:6px;margin-top:2px}.crow3 i{width:8px;height:8px;border-radius:2px}.crow3 b{margin-left:auto;padding-left:14px;font-weight:600}
.pop.goalp{width:240px;right:0;padding:12px;display:flex;flex-direction:column;gap:10px;top:28px}
.pipe{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.prow4{display:grid;grid-template-columns:150px 1fr 76px 84px;gap:10px;align-items:center}
.pbar{height:14px;background:var(--d5);border-radius:3px;overflow:hidden;display:block}.pbar i{display:block;height:100%;border-radius:3px}
.pv{text-align:right;font-weight:500}.pn{font-size:12px;white-space:nowrap}
.dstats{display:flex;gap:18px}.dstats div{display:flex;flex-direction:column;align-items:flex-end}.dstats b{font-weight:500;font-size:15px}.dstats span{font-size:12px;color:var(--fg2)}.dstats .neg b,.dstats .neg span{color:var(--danger)}
.cohort{display:flex;flex-direction:column;gap:16px;margin-top:6px}
.crow2{display:grid;grid-template-columns:180px 1fr 120px 120px;gap:12px;align-items:center}
.dlist{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:16px 4px}
.dli{text-align:left;border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--base);padding:16px;display:flex;flex-direction:column;gap:6px}.dli:hover{background:var(--accent-sub-h)}
@media (max-width:1100px){.dgrid{grid-template-columns:1fr}.dlist{grid-template-columns:1fr}.crow2{grid-template-columns:1fr}}
.clmore td{height:40px;text-align:center;background:var(--solid2);border-bottom:1px solid var(--bs)}

/* rules: each one is approved by the user */
.rules-card{border:1px solid var(--bs);border-radius:var(--r-extra);background:var(--solid2);padding:12px;display:flex;flex-direction:column;gap:10px}
.rc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.gwait{height:26px;padding:0 10px;border:1px solid #E8C98A;border-radius:var(--r-full);background:#FDF3E1;color:#7a5a12;font-weight:500;white-space:nowrap}.gwait:hover{background:#FBE9C4}
.tagc.draft{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:var(--r-soft);background:var(--d5);color:var(--fg1);font-weight:500;white-space:nowrap}

/* a rule, laid out as If and Then */
.rule-row{display:flex;flex-direction:column;gap:6px;padding:12px 14px 12px;border:1px solid var(--bs);border-radius:var(--r-card);background:var(--base)}
.rule-row.focus{box-shadow:0 0 0 2px var(--accent)}
.rr-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.rr-t{font-size:15px;line-height:1.45;padding-top:3px}.rr-t b{font-weight:600}
.rr-s{display:flex;align-items:center;gap:10px;flex:none}
.rr-k{font-size:13px;font-weight:500;color:var(--fg3);margin-top:6px}
.rr-c{display:flex;gap:10px}
.rr-line{width:2px;border-radius:2px;background:var(--bst);flex:none;margin-left:15px}
.rr-item{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.rr-ic{width:32px;height:32px;border-radius:var(--r-soft);display:grid;place-items:center;flex:none}
.rr-ic.cond{background:#E6E0F3;color:#4B3A85}.rr-ic.act{background:#DDEBDC;color:#2F5F33}
.rr-tx{flex:1;min-width:0;font-size:14px;line-height:1.4}
.srcchip{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:0;border-radius:var(--r-soft);background:var(--d5);color:var(--fg1);white-space:nowrap;flex:none}
.srcchip:hover{background:var(--d10)}
.rr-eff{display:flex;gap:6px;align-items:flex-start;margin-top:8px;padding-top:8px;border-top:1px solid var(--bs);line-height:1.45}
.rr-eff svg{flex:none;margin-top:2px}

/* view creation as in the Claims page */
.fchip2{display:inline-flex;align-items:center;gap:2px;height:30px;padding:0 4px 0 12px;border:1px solid var(--bs);border-radius:var(--r-full);background:var(--base);white-space:nowrap}
.fchip2 .fc-f{display:inline-flex;align-items:center;gap:6px;font-weight:500;margin-right:6px}
.fchip2 .fc-op,.fchip2 .fc-v{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 6px 0 10px;border:0;border-radius:var(--r-full);background:transparent;color:var(--fg1)}
.fchip2 .fc-op{background:var(--d5)}.fchip2 .fc-op:hover,.fchip2 .fc-v:hover{background:var(--d10)}
.fchip2 .fc-x{width:24px;height:24px;margin-left:2px;border:0;border-radius:50%;background:transparent;display:grid;place-items:center;padding:0;color:var(--fg1)}.fchip2 .fc-x:hover{background:var(--d10)}
.fchip2 .popwrap .menu{left:0;right:auto;top:30px;min-width:190px}
.fvmenu{max-height:300px;overflow:auto}
.menu-i.chk{display:flex;align-items:center;gap:8px;cursor:pointer;width:100%}.menu-i.chk input{margin:0}
.rstbtn{border:0;background:transparent;color:var(--fg2);padding:0 6px;height:30px}.rstbtn:hover{color:var(--fg1)}
.pillbtn.primary{background:var(--accent);border-color:var(--accent);color:#fff}.pillbtn.primary:hover:not(:disabled){background:var(--accent-h)}
.pillbtn.primary:disabled{background:var(--d10);border-color:transparent;color:var(--fg3);opacity:1}
.cl-name{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-top:1px solid var(--bs);flex:none}
.cl-nameinput{width:min(580px,60%);height:40px;padding:0 12px;border:2px solid var(--accent);border-radius:var(--r-soft);font:inherit;font-size:15px;outline:none;background:var(--base);color:var(--fg1)}
.cl-nameinput::placeholder{color:var(--fg3)}
.pbtn:disabled{opacity:.4;cursor:not-allowed}

/* drill-in from the underpaid tiles, and the win rate tile */
.dc-click{border:0;background:transparent;padding:0;text-align:left;display:inline-flex;align-items:center;gap:4px;cursor:pointer;color:var(--fg1);font-family:inherit}
.dc-big.dc-click{font-size:28px;font-weight:400;line-height:1.2;letter-spacing:-.01em}
.dc-click svg{color:var(--fg3);margin-top:3px}.dc-click:hover{color:var(--fg-accent)}.dc-click:hover svg{color:var(--fg-accent)}
.dgrid.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.dstats.wr{justify-content:space-between;gap:12px;margin:2px 0 8px}.dstats.wr div{align-items:flex-start}
.dstats.big{gap:28px}.dstats.big div{align-items:flex-start}.dstats.big b{font-size:24px;font-weight:400;letter-spacing:-.01em}.dstats.big span{font-size:13px}
.drill{display:flex;flex-direction:column;gap:12px;padding-top:12px}
.dr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.dr-tabs{margin:4px 0 0}
.dr-grp{display:flex;align-items:center;gap:10px}
.dr-wrap{border:1px solid var(--bs);border-radius:var(--r-extra);overflow:auto;background:var(--base)}
.dr-wrap .cltbl{min-width:900px}
@media (max-width:1300px){.dgrid.three{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:1100px){.dgrid.three{grid-template-columns:1fr}}
.dgrid+.dgrid{margin-top:16px}

/* tapping a card divides the screen: the card and its breakdown on the left, the claims on the right */
.dcard.opens{cursor:pointer;transition:box-shadow .12s,border-color .12s}.dcard.opens:hover{border-color:var(--bst);box-shadow:0 2px 10px rgba(0,0,0,.06)}
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start;padding-top:4px}
.sp-l{display:flex;flex-direction:column;gap:16px;min-width:0}
.sp-r{position:sticky;top:8px;min-width:0}
.sp-claims{display:flex;flex-direction:column;max-height:calc(100vh - 150px)}
.sp-ch{align-items:center}
.sp-scroll{overflow:auto;flex:1;min-height:0}.sp-scroll .cltbl{min-width:880px}
.sp-bar{display:flex;align-items:center;gap:10px;padding:8px 14px;border-bottom:1px solid var(--bs);flex:none}
.sp-search{height:34px;width:100%;border:1px solid var(--bst);border-radius:var(--r-soft);padding:0 10px;font:inherit;outline:none;background:var(--base);color:var(--fg1)}
.sp-search:focus{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.sp-tbl{width:100%;border-collapse:separate;border-spacing:0;margin-top:10px}
.sp-tbl th{background:var(--solid2);font-weight:400;height:36px;padding:0 12px;text-align:left;border-bottom:1px solid var(--bs)}.sp-tbl th.r,.sp-tbl td.r{text-align:right}
.sp-tbl td{height:42px;padding:0 12px;border-bottom:1px solid var(--bs)}
.sp-tbl .pickrow{cursor:pointer}.sp-tbl .pickrow:hover td{background:var(--accent-sub-h)}.sp-tbl .pickrow.picked td{background:var(--accent-sub)}
.defh{display:flex;width:100%;justify-content:space-between;align-items:center;border:0;background:transparent;text-align:left;padding:16px;cursor:pointer;border-bottom:0}
.defb{padding-top:0}.defk{font-size:12px;font-weight:500;color:var(--fg3);text-transform:uppercase;letter-spacing:.04em;margin:8px 0 2px}.defb p{margin:0 0 8px;line-height:1.55}
@media (max-width:1150px){.split{grid-template-columns:1fr}.sp-r{position:static}.sp-claims{max-height:none}}
.dgrid>.dcard.wide{grid-column:1/-1}

/* appeal flow: the packets list at the far left, like the contracts list */
.aprow{flex:1;min-height:0;display:flex}
.apmain{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
.apclist{border-top:1px solid var(--bs)}
.apclist .okc{color:#2a9953}
.toast{position:fixed;bottom:76px;left:50%;transform:translateX(-50%);z-index:70;background:#141414;color:#e5e5e5;padding:8px 16px;border-radius:var(--r-soft);box-shadow:0 6px 8px rgba(0,0,0,.25);max-width:80vw}
/* the collapsed sidebar: an icon rail (same as the Claims shell prototype) */
.rail{display:flex;flex-direction:column;align-items:center;min-height:0;padding:10px 0 10px}
.rail-logo{flex:none;width:40px;height:40px;display:grid;place-items:center;border:0;background:transparent;border-radius:10px;color:var(--fg1);cursor:pointer;margin-bottom:6px}
.rail-logo:hover{background:var(--d5)}
.rail-scroll{flex:1;min-height:0;width:100%;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;align-items:center;scrollbar-width:none}
.rail-scroll::-webkit-scrollbar{display:none}
.rail ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:2px}
.rail-g{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%}
.rail-div{width:28px;height:1px;background:var(--bst);margin:12px 0 8px}
.rail-gh{width:40px;height:30px;display:grid;place-items:center;color:var(--fg3);opacity:.7}
.rail-i{position:relative;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:10px;background:transparent;color:var(--fg2);cursor:pointer;transition:background-color .12s,color .12s}
.rail-i:hover{background:var(--d5);color:var(--fg1)}
.rail-i.on{background:var(--accent-sub);color:var(--fg-accent)}
.rail-i:focus-visible,.rail-logo:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.rail-dot{position:absolute;top:6px;right:5px;width:9px;height:9px;border-radius:50%;box-shadow:0 0 0 2px var(--tonal)}
.rail-dot.peach{background:#ebddd3}.rail-dot.blue{background:#b9c1f3}
.rail-foot{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:8px}
.rail-tip{position:fixed;left:62px;transform:translateY(-50%);white-space:nowrap;padding:4px 8px;border-radius:6px;background:#141414;color:#e5e5e5;font-size:12px;font-weight:500;pointer-events:none;z-index:60;box-shadow:0 4px 12px rgba(0,0,0,.18)}
/* Modal (Design System 3.0, Modal 102:9520, Content Padding=No) with Overlay (24:6379) */
.dsm-ov{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.2);display:grid;place-items:center;padding:16px}
.dsm{width:480px;max-width:100%;max-height:min(640px,calc(100vh - 32px));display:flex;flex-direction:column;background:var(--base);border-radius:16px;box-shadow:0 6px 16px rgba(0,0,0,.08);overflow:hidden}
.dsm-h{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-height:48px;padding:12px 16px 12px 20px}
.dsm-ht{display:flex;flex-direction:column;justify-content:center;min-width:0}
.app .dsm-title{margin:0;font-size:18px;font-weight:600;line-height:normal;color:var(--fg1)}
.app .dsm-sub{margin:0;font-size:13px;line-height:1.6;color:var(--fg2)}
.app .dsm-x{flex:none;width:28px;height:28px;border:0;border-radius:100px;background:transparent;color:var(--fg2);display:grid;place-items:center;padding:0}
.app .dsm-x:hover{background:rgba(89,89,89,.05)}
.dsm-slot{flex:1;min-height:0;display:flex;flex-direction:column;border-bottom:1px solid rgba(0,0,0,.1)}
.dsm-search{flex:none;padding:0 20px 8px}
.dsm-f{flex:none;display:flex;align-items:center;gap:24px;padding:16px}
.dsm-misc{flex:1;display:flex;align-items:center;gap:16px}
.dsm-acts{flex:1;display:flex;align-items:center;justify-content:flex-end;gap:6px}
/* Button (Design System 3.0), size M */
.app .dsb{height:36px;padding:0 16px;border-radius:100px;border:1px solid transparent;font-size:13px;font-weight:500;line-height:1.6;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.app .dsb.tertiary{padding:0 14px;background:transparent;color:var(--fg-accent)}
.app .dsb.tertiary:hover{background:var(--accent-sub-h)}
.app .dsb.secondary{background:transparent;border-color:var(--accent);color:var(--fg-accent)}
.app .dsb.primary{background:var(--accent);color:#fff}
/* Simple Text Field, Filled, size M */
.tf-f{display:flex;align-items:center;gap:6px;height:36px;padding:8px 10px;border-radius:6px;background:rgba(0,0,0,.05);color:var(--fg3);cursor:text}
.tf-f:hover{background:rgba(0,0,0,.05) linear-gradient(rgba(89,89,89,.05),rgba(89,89,89,.05))}
.tf-f:focus-within{box-shadow:0 0 0 3px rgba(17,50,238,.2)}
.tf-ic{flex:none;width:20px;height:20px;display:grid;place-items:center}
.tf-ic svg{width:20px;height:20px}
.tf-f input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:13px;line-height:1.6;color:var(--fg1)}
.tf-f input::placeholder{color:var(--fg-dis)}
.app .tf-f input:focus-visible{outline:0}
.cmd-body{flex:1;min-height:0;overflow-y:auto;padding:4px 12px 12px;display:flex;flex-direction:column;gap:8px}
.cmd-sec{display:flex;flex-direction:column;gap:2px}
.cmd-gh{padding:4px 0 2px 4px;font-size:13px;font-weight:500;line-height:1.6;color:var(--fg3)}
.app .cmd-i{display:flex;align-items:flex-start;gap:8px;width:100%;min-height:36px;padding:6px 8px;border:0;border-radius:8px;background:transparent;text-align:left;color:var(--fg1);font-size:13px;line-height:1.6}
.app .cmd-i.on{background:rgba(89,89,89,.05)}
.app .cmd-i.on:active{background:rgba(89,89,89,.1)}
.app .cmd-i.dis{cursor:default}
.cmd-ic{flex:none;width:18px;height:24px;display:grid;place-items:center;color:var(--fg2)}
.cmd-tx{flex:1;min-width:0;display:flex;flex-direction:column;padding-top:1px}
.cmd-l{font-weight:400}
.cmd-why{font-size:12px;line-height:1.4;color:var(--fg3)}
.cmd-i.dis .cmd-l,.cmd-i.dis .cmd-ic{color:rgba(0,0,0,.4)}
.cmd-sc{flex:none;display:flex;gap:2px;align-items:center;height:24px}
.kbd-k{min-width:20px;height:20px;padding:0 4px;border-radius:5px;background:rgba(0,0,0,.05);color:var(--fg2);font-size:12px;line-height:1.4;display:inline-grid;place-items:center}
.cmd-empty{padding:16px 4px;color:var(--fg3)}
.cmd-sh{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:1.4;color:var(--fg2)}
.cmd-sh .kbd-k+.kbd-k{margin-left:-4px}
.bb-chev{display:inline-grid;place-items:center;width:12px;height:16px}
.bb-menu{top:auto;bottom:36px;left:0;min-width:180px}
/* More actions: Modal header and Action Footer from the system, two panes in the slot */
.dsm.split{gap:0;padding-top:0;align-items:stretch;width:960px;height:min(680px,calc(100vh - 32px));max-height:none}
.ma-body{flex-direction:row}
.ma-l{width:300px;flex:none;display:flex;flex-direction:column;border-right:1px solid rgba(0,0,0,.1);min-height:0}
.dsm.split .dsm-h{border-bottom:1px solid rgba(0,0,0,.1)}
.ma-search{flex:none;padding:12px 12px 8px}
.ma-l .cmd-body{padding:0 8px 12px}
.ma-r{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0}
.ma-d{flex:1;min-height:0;overflow-y:auto;padding:16px 24px 20px;display:flex;flex-direction:column;gap:16px}
.ma-d>*{flex:none}
.ad-hd{display:flex;align-items:center;gap:12px}
.ad-hdt{min-width:0;display:flex;flex-direction:column}
.ad-tile{width:44px;height:44px;border-radius:12px;border:1px solid rgba(0,0,0,.1);display:grid;place-items:center;color:var(--fg1);background:var(--base)}
.app .ad-title{margin:0;font-size:20px;font-weight:600;line-height:1.3;color:var(--fg1)}
.ad-cat{font-size:13px;color:var(--fg3)}
.app .ad-desc{margin:0;color:var(--fg2);font-size:13px;line-height:1.6;max-width:62ch}
.ad-sec{display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.ad-k{font-size:13px;color:var(--fg3)}
.ad-v{font-size:13px;color:var(--fg1)}
.ad-chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.ad-chip{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 10px;border-radius:100px;background:rgba(0,0,0,.05);font-size:13px;color:var(--fg1);font-variant-numeric:tabular-nums}
.ad-chip svg{color:var(--fg2)}
.ad-why{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:8px;background:rgba(194,112,35,.1);color:var(--fg1);font-size:13px}
.ad-why svg{flex:none;margin-top:2px;color:#c27023}
.app .ad-note{margin:0;padding-top:12px;border-top:1px solid rgba(0,0,0,.1);font-size:13px;color:var(--fg3)}
.app .dsb:disabled{background:rgba(0,0,0,.05);color:var(--fg-dis);border-color:transparent;cursor:not-allowed}
.app .dsb.sm{height:28px;padding:0 12px}
.app .dsb.secondary-n{background:var(--base);border-color:rgba(0,0,0,.1);color:var(--fg1)}
.app .dsb.secondary-n:hover{background:var(--solid2)}
.app .dsb.primary:hover:not(:disabled){background:var(--accent-h)}
.app .cmd-i.on.dis{background:rgba(89,89,89,.05)}
@media (max-width:760px){.dsm.split{height:calc(100vh - 32px)}.ma-body{flex-direction:column}.ma-l{width:auto;max-height:40%;border-right:0;border-bottom:1px solid rgba(0,0,0,.1)}}
.ad-ill{color:var(--fg3);font-style:italic}
.ad-new{flex:none;height:20px;padding:0 6px;border-radius:5px;background:var(--accent-sub);color:var(--fg-accent);font-size:11px;font-weight:500;display:grid;place-items:center;margin-top:2px}
.ad-chip-w{color:var(--fg3);margin-left:4px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ad-warn{color:#c27023 !important}
.ad-fp{display:flex;flex-direction:column;gap:6px;width:100%}
.ad-fld.wide{max-width:none}
.ad-chk{display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-size:13px}
.ad-chk input{margin-top:3px}
.ad-chk b{font-weight:500;display:block}
.ad-sub{display:block;color:var(--fg3)}
.ad-fld{display:flex;flex-direction:column;gap:4px;width:100%;max-width:420px}
.ad-fld .tf-f input,.ad-fld .tf-f select,.ad-fld .tf-f textarea{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:13px;color:var(--fg1)}
.ad-area{height:auto;align-items:flex-start}.ad-area textarea{resize:vertical}
.ad-money span{color:var(--fg2)}
.ad-seg{display:inline-flex;gap:2px;padding:2px;border-radius:100px;background:rgba(0,0,0,.05)}
.app .ad-segb{height:28px;padding:0 12px;border:0;border-radius:100px;background:transparent;color:var(--fg2);font-weight:500;white-space:nowrap}
.app .ad-segb.on{background:var(--base);color:var(--fg1);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.ad-total{display:flex;justify-content:space-between;gap:12px;width:100%;max-width:420px;padding:8px 12px;border-radius:8px;background:rgba(0,0,0,.05);font-size:13px}
.ad-drop{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:64px;border:1px dashed rgba(0,0,0,.2);border-radius:8px;color:var(--fg2);cursor:pointer;font-size:13px}
.ad-drop:hover{background:rgba(89,89,89,.05)}
.ad-drop input{position:absolute;inset:0;opacity:0;cursor:pointer}
.ad-drop:focus-within{box-shadow:0 0 0 3px rgba(17,50,238,.2)}
.ad-files{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;width:100%}
.ad-files li{display:flex;align-items:center;gap:8px;height:32px;padding:0 4px 0 10px;border-radius:8px;background:rgba(0,0,0,.05);font-size:13px}
.ad-files li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsm-ht.row-t{flex-direction:row;align-items:center;gap:8px}
.dsm-badge{height:24px;padding:0 8px;border-radius:100px;background:rgba(0,0,0,.05);color:var(--fg1);font-size:13px;font-weight:500;display:inline-grid;place-items:center;white-space:nowrap;font-variant-numeric:tabular-nums}
.ad-sh{font-size:14px;font-weight:600;color:var(--fg1);display:flex;align-items:baseline;gap:8px}
.ad-sh .ad-ill{font-size:12px;font-weight:400}
.xc{width:100%;border:1px solid rgba(65,107,207,.35);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;gap:10px;background:var(--base)}
.app .xc-t{margin:0;font-size:13px;line-height:1.6;color:var(--fg1)}
.xc-t b{font-weight:600}
.xc-f{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.xc-k{font-weight:500;font-size:13px}
.xc-pill{height:28px;padding:0 10px;border-radius:8px;background:rgba(0,0,0,.05);font-size:13px;display:inline-grid;place-items:center;white-space:nowrap;font-variant-numeric:tabular-nums}
.app .xc-more{height:28px;padding:0 8px 0 10px;border:1px solid rgba(0,0,0,.15);border-radius:8px;background:var(--base);font-size:13px;display:inline-flex;align-items:center;gap:2px}
.app .xc-more:hover{background:var(--solid2)}
.xc-menu{list-style:none;margin:0;top:34px;max-height:220px;overflow:auto;min-width:160px}
.xc-mi{height:28px;padding:0 10px;display:flex;align-items:center;font-size:13px;font-variant-numeric:tabular-nums}
.xc-done{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:500;color:#228048}
.xc-done .link{margin-left:4px}
/* Assignee list */
.ap{display:flex;flex-direction:column;gap:8px;width:100%;min-height:0}
.ap-list{display:flex;flex-direction:column;gap:2px}
.app .ap-i{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:6px 10px;border:0;border-radius:8px;background:transparent;text-align:left;color:var(--fg1);font-size:13px}
.app .ap-i:hover{background:rgba(89,89,89,.05)}
.ap-tx{flex:1;min-width:0;display:flex;flex-direction:column}
.ap-n{overflow-wrap:anywhere}
.ap-s{font-size:12px;color:var(--fg3)}
.ap-cb{flex:none;width:18px;height:18px;border-radius:4px;border:1.5px solid #737373;display:grid;place-items:center;color:#fff}
.ap-cb.all,.ap-cb.some{background:var(--accent);border-color:var(--accent)}
.ap-div{height:1px;background:rgba(0,0,0,.1);margin:4px 0}
.ap-foot{padding:0 2px}
.av{flex:none;border-radius:50%;display:grid;place-items:center;font-weight:600;color:#1f1f1f}
.av.team{background:transparent;color:var(--fg2)}
.av.ring{background:#f1f1f1}
.av-ring{width:50%;height:50%;border-radius:50%;border:2.5px solid #d8507a}
.ap-pop{position:absolute;left:0;bottom:36px;z-index:20;width:320px;max-height:min(460px,70vh);display:flex;flex-direction:column;background:var(--base);border:1px solid rgba(0,0,0,.1);border-radius:12px;box-shadow:0 6px 16px rgba(0,0,0,.12);overflow:hidden}
.ap.compact{gap:0;min-height:0;flex:1}
.ap-search{flex:none;display:flex;padding:12px 14px;background:rgba(0,0,0,.03);border-bottom:1px solid rgba(0,0,0,.06)}
.ap-search input{flex:1;border:0;outline:0;background:transparent;font:inherit;font-size:13px;color:var(--fg1)}
.ap-search input::placeholder{color:var(--fg-dis)}
.app .ap-search input:focus-visible{outline:0}
.ap.compact .ap-list{flex:1;min-height:0;overflow-y:auto;padding:4px}
.app .ap.compact .ap-i{min-height:40px;padding:4px 10px;border-radius:6px}
.app .tg-i{min-height:40px}
.app .tg-i.chg{background:rgba(17,50,238,.04)}
.tg-chg{color:var(--fg-accent)}
.app .tg-new{color:var(--fg-accent);min-height:40px}
.adj-list{display:flex;flex-direction:column;width:100%}
.app .adj-r{display:flex;align-items:center;gap:12px;width:100%;min-height:40px;padding:4px 8px;border:0;border-radius:8px;background:transparent;text-align:left;color:var(--fg1);font-size:13px}
.app .adj-r:hover{background:rgba(89,89,89,.05)}
.adj-l{flex:1;min-width:0;display:flex;align-items:baseline;gap:8px}
.adj-d{color:var(--fg3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adj-pill{flex:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border:1px solid rgba(0,0,0,.1);border-radius:100px;font-size:13px;color:var(--fg2);font-variant-numeric:tabular-nums}
.adj-pill b{font-weight:500;color:var(--fg1)}.adj-pill i{font-style:normal;color:rgba(0,0,0,.25)}
.ad-muted{color:var(--fg3)}
.adj-type{display:flex;align-items:center;gap:12px;width:100%}
.adj-tk{flex:none;width:56px;font-weight:500;font-size:13px}
.adj-type .tf-f{flex:1}
.adj-type select{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:13px;color:var(--fg1)}
.adj-sug{flex:none;height:20px;padding:0 6px;border-radius:5px;background:rgba(42,153,83,.1);color:#228048;font-size:11px;font-weight:500;display:grid;place-items:center}
.adj-sum{width:100%;border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;gap:6px;font-size:13px}
.adj-sum>div{display:flex;justify-content:space-between;gap:16px}
.adj-sum>div>span:first-child{color:var(--fg3);flex:none}
.adj-sum>div>span:last-child{text-align:right}
.adj-sum .tot{padding-top:6px;margin-top:2px;border-top:1px solid rgba(0,0,0,.1);font-size:15px;font-weight:600}
.adj-sum .tot span:first-child{color:var(--fg1)}
.app .pr-r{align-items:flex-start;padding:8px}
.app .pr-r.on{background:rgba(17,50,238,.04)}
.app .pr-r.dis{cursor:default}
.app .pr-r.dis .adj-l>span:first-child{color:rgba(0,0,0,.4)}
.adj-l.col{flex-direction:column;align-items:flex-start;gap:0}
.adj-l.col .adj-d{white-space:normal}
.pr-rd{flex:none;width:18px;height:18px;margin-top:2px;border-radius:50%;border:1.5px solid #737373;background:var(--base)}
.pr-rd.on{border:5px solid var(--accent)}
.pr-r.dis .pr-rd{border-color:rgba(0,0,0,.2)}
.adj-sug.warn{background:rgba(194,112,35,.1);color:#9a5a1c}
.xc-wrap{position:relative;width:100%}
.xc-wrap.off .xc{background:rgba(0,0,0,.02);border-color:rgba(0,0,0,.1)}
.xc-wrap.off .xc-t,.xc-wrap.off .xc-pill{color:var(--fg3)}
.xc-done.muted{color:var(--fg3)}
.xc-flag{position:absolute;top:10px;right:12px;height:20px;padding:0 6px;border-radius:5px;background:rgba(194,112,35,.12);color:#9a5a1c;font-size:11px;font-weight:500;display:grid;place-items:center}
.xc-wrap .xc-t{padding-right:72px}
/* Appeals page */
.ap-tabs{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:rgba(0,0,0,.05);align-self:flex-start}
.app .ap-tab{height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--fg2);font-size:13px;font-weight:500;white-space:nowrap}
.app .ap-tab.on{background:var(--base);color:var(--fg-accent);box-shadow:0 1px 2px rgba(0,0,0,.12)}
.ap-sumrow{display:flex;align-items:baseline;justify-content:space-between;gap:12px;width:100%}
.app .link:disabled{color:var(--fg-dis);cursor:default;text-decoration:none}
.apk{width:100%;border:1px solid rgba(0,0,0,.12);border-radius:12px;background:var(--base);overflow:hidden}
.apk.off{background:rgba(0,0,0,.02)}
.apk.off .apk-t b{color:var(--fg3)}
.apk-h{display:flex;align-items:flex-start;gap:12px;padding:12px 16px}
.apk-t{flex:1;min-width:0;display:flex;flex-direction:column;font-size:13px;line-height:1.5}
.apk-t b{font-weight:600;font-size:14px}
.apk-t span{color:var(--fg2)}
.xc-flag.static{position:static;flex:none}
.app .apk-dis{display:flex;align-items:center;gap:6px;width:100%;height:40px;padding:0 16px;border:0;border-top:1px solid rgba(0,0,0,.08);background:transparent;font-size:13px;font-weight:500;color:var(--fg1);text-align:left}
.app .apk-dis:hover{background:rgba(89,89,89,.04)}
.rot{transform:rotate(90deg)}
.app .ap-cb.btn{padding:0;cursor:pointer;margin-top:1px;color:#fff}
.app .ap-cb.btn:disabled{opacity:.4;cursor:default}
.apt{margin:0 12px 12px;border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow:hidden}
.apt-h,.apt-r{display:flex;align-items:center;gap:10px;min-height:40px;padding:0 12px;font-size:13px}
.apt-h{background:rgba(0,0,0,.03);font-weight:500;color:var(--fg2)}
.apt-r{border-top:1px solid rgba(0,0,0,.08)}
.apt-r.off .apt-c,.apt-r.off .apt-v{color:var(--fg3)}
.app .apt-x{flex:none;width:24px;height:24px;border:0;background:transparent;padding:0;display:grid;place-items:center;color:var(--fg2);border-radius:6px}
.app .apt-x:hover{background:rgba(89,89,89,.06)}
.apt-c{flex:1;min-width:0;display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums}
.apt-s{color:var(--fg3)}
.apt-v{flex:none;width:130px;text-align:right;font-variant-numeric:tabular-nums}
.apt-lv{height:20px;padding:0 6px;border-radius:5px;background:var(--accent-sub);color:var(--fg-accent);font-size:11px;font-weight:500;display:inline-grid;place-items:center}
.apl{margin:0 12px 10px 36px;overflow-x:auto;border:1px solid rgba(0,0,0,.08);border-radius:8px;overflow:hidden}
.apl-h,.apl-r{display:grid;grid-template-columns:24px minmax(60px,1.4fr) minmax(76px,1fr) 58px 58px 56px;align-items:center;gap:6px;min-height:36px;padding:0 10px;font-size:12px}
.apl-h{background:rgba(0,0,0,.03);color:var(--fg2);font-weight:500}
.apl-r{border-top:1px solid rgba(0,0,0,.06)}
.apl-r.na{color:var(--fg3)}
.apl-h .n,.apl-r .n{text-align:right;font-variant-numeric:tabular-nums}
.apl-r>span:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apl-st{display:flex;align-items:center;gap:6px}
.apl-st i{width:7px;height:7px;border-radius:50%}
.apl-st i.und{background:#c27023}.apl-st i.den{background:#c43c3c}.apl-st i.pd{background:#2a9953}
.apl-chip{height:22px;padding:0 6px;border-radius:5px;background:rgba(0,0,0,.05);display:inline-grid;place-items:center;font-size:12px}
/* Create Appeal Package */
.canvas:has(> .bd){display:flex;flex-direction:column}
.bd{flex:1;display:flex;flex-direction:column;min-height:0;background:var(--base);overflow:hidden}
.bd-top{flex:none;display:flex;align-items:center;gap:8px;height:56px;padding:0 16px 0 20px;border-bottom:1px solid rgba(0,0,0,.1)}
.app .bd-title{margin:0;font-size:16px;font-weight:500}
.app .dsb.danger{color:#b52b2b}
.bd-body{flex:1;min-height:0;display:grid;grid-template-columns:280px minmax(0,1fr)}
.bd-body.withpanel{grid-template-columns:280px minmax(0,1fr) minmax(0,1fr)}
.bd-body.single{grid-template-columns:minmax(0,1fr)}
.bd-body.single.withpanel{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.bd-nav{min-height:0;overflow:auto;padding:16px 12px;border-right:1px solid rgba(0,0,0,.1);display:flex;flex-direction:column;gap:2px}
.bd-nh{padding:4px 8px 8px;font-weight:600;font-size:13px}
.bd-nh2{padding:10px 10px 4px;font-size:12px;font-weight:500;color:var(--fg3)}
.app .bd-ni{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;padding:8px 10px;border:0;border-radius:8px;background:transparent;text-align:left;font-size:13px}
.bd-ni b{font-weight:500}.bd-ni span{color:var(--fg3);font-size:12px}
.app .bd-ni:hover{background:rgba(89,89,89,.05)}
.app .bd-ni.on{background:var(--accent-sub)}
.bd-ni.off b{color:var(--fg3)}
.bd-main{min-height:0;overflow:auto;padding:20px max(20px,calc((100% - 760px)/2));display:flex;flex-direction:column;gap:12px;background:var(--solid2)}
.bd-sum{margin-bottom:2px}
.bd-card{flex:none;cursor:default}
.bd-card.act{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.app .bd-open{flex:none;margin-top:0;height:21px;line-height:21px;padding:0 2px;display:inline-flex;align-items:center;gap:4px} /* same line as the title and Due soon */
.app .bd-open,.app .bd-f .link{color:var(--fg-accent)}
.app .bd-open:disabled{color:var(--fg-dis)}
.bd-ph .bd-tl{flex-wrap:nowrap}
.bd-pt{font-size:14px;font-weight:600;padding-left:4px}
.bd-pt-s{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.bd-secs{border-top:1px solid rgba(0,0,0,.08)}
.bd-sr{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 8px;border-bottom:1px solid rgba(0,0,0,.06)}
.bd-sr:last-child{border-bottom:0}
.app .bd-sh{flex:1;display:flex;align-items:center;gap:8px;height:44px;padding:0 8px;border:0;background:transparent;font-size:14px;font-weight:500;color:var(--fg1);text-align:left}
.bd-aig{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:400;color:var(--fg3)}
.bd-aig svg{color:#6a5ae0}
.bd-in{padding:0 16px 16px;border-bottom:1px solid rgba(0,0,0,.06)}
.bd-sr:has(> .bd-sh[aria-expanded="true"]){border-bottom:0} /* no divider between an open section and its content */
.bd-in .apt{margin:0}
.bd-ok{color:#2a9953;flex:none;margin-top:1px}
.bd-docs{display:flex;flex-direction:column;gap:10px}
.bd-tabs{display:flex;align-items:center;gap:8px}
.bd-tl{flex:1;display:flex;gap:2px;flex-wrap:wrap}
.app .bd-t{height:28px;padding:0 10px;border:0;border-radius:6px;background:transparent;color:var(--fg2);font-size:13px}
.app .bd-t.on{background:var(--accent-sub);color:var(--fg-accent);font-weight:500}
.bd-q{height:30px;width:180px}
.bd-q input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:13px}
.bd-tbl{border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow:hidden}
.bd-r{display:grid;grid-template-columns:28px minmax(0,1fr) 100px 90px;align-items:center;gap:8px;min-height:40px;padding:0 10px;font-size:13px;border-top:1px solid rgba(0,0,0,.06)}
.bd-r.h{border-top:0;background:rgba(0,0,0,.03);color:var(--fg2);font-weight:500}
.bd-r.off .bd-f .link,.bd-r.off>span{color:var(--fg3)}
.bd-f{display:flex;align-items:center;gap:8px;min-width:0}
.bd-f .link{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
.bd-pdf{flex:none;height:20px;padding:0 6px;border-radius:5px;background:rgba(196,60,60,.1);color:#a33;font-size:11px;font-weight:600;display:grid;place-items:center}
.bd-ai{flex:none;display:inline-flex;align-items:center;gap:2px;font-size:11px;color:#6a5ae0}
.bd-panel{min-height:0;display:flex;flex-direction:column;border-left:1px solid rgba(0,0,0,.1);background:var(--base)}
.bd-ph{flex:none;display:flex;align-items:center;gap:8px;height:48px;padding:0 12px;border-bottom:1px solid rgba(0,0,0,.08)}
.bd-pb{flex:1;min-height:0;display:flex;flex-direction:column}
.bd-pad{flex:1;min-height:0;overflow:auto;padding:16px}
.bd-pb>.bd-back{margin:12px 16px 0}
.app .bd-back{display:flex;align-items:center;gap:6px;border:0;background:transparent;padding:0;font-weight:600;font-size:13px;color:var(--fg1);text-align:left}
@media (max-width:1100px){.bd-body,.bd-body.withpanel{grid-template-columns:minmax(0,1fr)}.bd-nav{display:none}.bd-panel{position:fixed;right:0;top:0;bottom:0;width:min(480px,100vw);z-index:30;box-shadow:-6px 0 16px rgba(0,0,0,.12)}}
/* AI suggestion card (Claims file, node 10922:215162) */
.bd-sg{flex:none;width:100%;background:var(--base);border:1px solid rgba(17,50,238,.35);box-shadow:0 2px 4px rgba(17,50,238,.14);border-radius:8px;padding:8px 12px 12px;display:flex;flex-direction:column}
.app .bd-sg-t{margin:0;font-size:13px;line-height:21px;color:#1a1a1a}
.bd-sg-t b{font-weight:500;color:var(--fg1)}
.bd-sg-f{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;min-height:40px;padding-top:8px}
.bd-sg-l{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding-bottom:4px;min-width:0}
.bd-sg-k{font-size:12px;line-height:19.2px;font-weight:500;color:#1a1a1a;white-space:nowrap}
.bd-sg-p{display:inline-flex;align-items:center;min-height:22px;padding:0 8px;border-radius:8px;background:rgba(89,89,89,.1);font-size:12px;line-height:20px;color:var(--fg1);white-space:nowrap}
.app .bd-sg-m{display:inline-flex;align-items:center;gap:2px;min-height:22px;padding:0 6px 0 8px;border:0;border-radius:8px;background:transparent;font-size:12px;line-height:20px;color:var(--fg1)}
.app .bd-sg-m:hover{background:rgba(89,89,89,.06)}
.bd-fb{flex:none;display:inline-flex;gap:0}
.app .bd-fbb{width:28px;height:28px;border:0;border-radius:8px;background:transparent;display:grid;place-items:center;padding:0;color:var(--fg1);opacity:.5}
.app .bd-fbb:hover{opacity:.8;background:rgba(89,89,89,.06)}
.app .bd-fbb.on{opacity:1;color:var(--fg-accent)}
/* Claim submission document */
.cd{font-size:13px;color:var(--fg1)}
.app .cd-date{margin:0 0 10px;font-size:20px;font-weight:600}
.cd-meta{display:flex;flex-wrap:wrap;gap:16px 24px;padding-bottom:14px;border-bottom:1px solid rgba(0,0,0,.1)}
.cd-meta>div{display:flex;flex-direction:column;gap:4px}
.cd-meta>div>span:first-child{color:var(--fg3);font-size:12px}
.cd-meta b{font-weight:400}
.cd-st{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;border:1px solid rgba(0,0,0,.12);border-radius:100px}
.cd-st svg{color:#2a9953}.cd-st.den svg{color:#c43c3c}
.cd-ix{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:100px;background:var(--accent-sub)}
.app .cd-h{margin:18px 0 6px;font-size:15px;font-weight:600}
.cd-sec{margin:4px 0 8px}
.app .cd-sh{display:flex;align-items:center;gap:8px;height:32px;padding:0 4px;border:0;background:transparent;font-size:14px;color:var(--fg1)}
.rot-n{transform:rotate(-90deg)}
.cd-grid{display:grid;grid-template-columns:1fr;gap:6px 24px;margin:4px 0 4px 22px;padding:12px 16px;border-radius:10px;background:var(--solid2)}
.cd-grid.one{grid-template-columns:1fr}
.cd-kv{display:grid;grid-template-columns:150px minmax(0,1fr);gap:12px}
.cd-kv span:first-child{color:var(--fg3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cd-kv span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cd-sub{margin:8px 0 0 22px;padding:12px 16px 4px;border-radius:10px;background:var(--solid2)}
.cd-sub .cd-grid{margin:6px 0 0;padding:0;background:transparent}
.cd-tbl{margin:4px 0 4px 22px;border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow-x:auto}
.cd-tbl>*{min-width:520px}
.app .apt-c .link{color:var(--fg-accent);font-variant-numeric:tabular-nums}
.cd-tr{display:grid;grid-template-columns:64px 70px 70px 1fr 44px 1fr 1fr;font-size:12px;gap:8px;align-items:center;min-height:34px;padding:0 12px;border-top:1px solid rgba(0,0,0,.06);font-variant-numeric:tabular-nums}
.cd-tr.two{grid-template-columns:90px 1fr}
.cd-tr.th{border-top:0;background:rgba(0,0,0,.03);color:var(--fg2);font-weight:500}
.cd-tr .n{text-align:right}
.cd-tot{padding:8px 12px;border-top:1px solid rgba(0,0,0,.06);text-align:right;color:var(--fg3)}
.cd-tot b{color:var(--fg1);font-weight:600}
/* Cover letter and payer form, expanded */
.sbcs{display:flex;flex-direction:column;gap:12px}
.sbc{border:1px solid rgba(0,0,0,.1);border-radius:12px;background:var(--base)}
.sbc-h{display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 12px 6px 8px}
.app .sbc-t{flex:1;display:flex;align-items:center;gap:8px;height:36px;padding:0 8px;border:0;border-radius:8px;background:transparent;font-size:14px;font-weight:600;color:var(--fg1);text-align:left}
.app .sbc-t:hover{background:rgba(89,89,89,.05)}
.sbc-b{padding:4px 16px 16px;display:flex;flex-direction:column;gap:12px}
.fxg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ain{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(17,50,238,.08),rgba(17,50,238,.04));font-size:13px;font-weight:500;color:var(--fg1)}
.ain>svg{color:var(--fg-accent);flex:none}
.fx-sel{height:32px;border-radius:100px;background:var(--base);border:1px solid rgba(0,0,0,.15)}
.fx-sel select{border:0;outline:0;background:transparent;font:inherit;font-size:13px;color:var(--fg1)}
/* PDF viewer */
.pdf{flex:1;min-height:0;display:flex;flex-direction:column}
.pdf-bar{flex:none;display:flex;align-items:center;gap:2px;height:44px;padding:0 10px;border-bottom:1px solid rgba(0,0,0,.08);font-size:13px;color:var(--fg2)}
.app .pdf-bar .dsm-x:disabled{opacity:.35;cursor:default}
.pdf-z{min-width:44px;text-align:center;font-variant-numeric:tabular-nums}
.pdf-fit{margin-left:4px}
.pdf-sep{width:1px;height:20px;background:rgba(0,0,0,.12);margin:0 8px}
.pdf-pg{min-width:90px;text-align:center;font-variant-numeric:tabular-nums}
.pdf-name{max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--fg3);margin-right:4px}
.pdf-scroll{flex:1;min-height:0;overflow:auto;padding:16px;background:var(--base);display:flex;flex-direction:column;gap:16px;align-items:center}
.pdf-page{position:relative;width:100%;max-width:640px;min-height:520px;background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.06);padding:28px 32px 36px;flex:none}
.pdf-num{position:absolute;right:16px;bottom:10px;font-size:11px;color:var(--fg3)}
.pdf-page .cd{font-size:12px}
.pg{font-size:12px;line-height:1.6;color:var(--fg1)}
.pg-h{display:flex;justify-content:space-between;gap:12px;padding-bottom:8px;margin-bottom:12px;border-bottom:1px solid rgba(0,0,0,.1)}
.pg-h span{color:var(--fg3)}
.app .pg p{margin:0 0 10px}
.pg-pre{white-space:pre-wrap;font:inherit;margin:0}
.pg-form>div{display:grid;grid-template-columns:140px 1fr;gap:12px;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.06)}
.pg-form>div>span:first-child{color:var(--fg3)}
.pg-t{border:1px solid rgba(0,0,0,.1);border-radius:4px}
.pg-r{display:grid;grid-template-columns:70px 50px 1fr 1fr 70px;gap:8px;padding:5px 10px;border-top:1px solid rgba(0,0,0,.06);font-variant-numeric:tabular-nums}
.pg-r.th{border-top:0;background:rgba(0,0,0,.03);font-weight:500}
.pg-r .n{text-align:right}
.pg-lines{display:flex;flex-direction:column;gap:8px;margin-top:14px}
.pg-lines i{display:block;height:8px;border-radius:4px;background:rgba(0,0,0,.07)}
.bd-ed{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:5px;background:rgba(0,0,0,.06);font-size:12px;font-weight:400;color:var(--fg2)}
.app .bd-rg svg{color:#6a5ae0}
/* Outlined Text Field (Design System 3.0) */
.dsf{display:flex;flex-direction:column;gap:2px;min-width:0}
.dsf.wide{grid-column:1 / -1}
.dsf-l{font-size:13px;font-weight:500;line-height:1.6;color:#454545}
.dsf-box{display:flex;align-items:center;gap:8px;min-height:36px;padding:0 10px;background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:6px;transition:border-color .12s}
.dsf-box:hover{border-color:rgba(0,0,0,.25)}
.dsf-box:focus-within{border-color:#1132ee}
.dsf.err .dsf-box{border-color:#b52b2b}
.dsf.dis .dsf-box{background:rgba(89,89,89,.1);border-color:rgba(0,0,0,.1)}
.dsf-box input,.dsf-box select,.dsf-box textarea{flex:1;min-width:0;width:100%;border:0;outline:0;background:transparent;padding:0;font:inherit;font-size:13px;line-height:1.6;color:#1f1f1f;appearance:none;-webkit-appearance:none}
.app .dsf-box input:focus-visible,.app .dsf-box select:focus-visible,.app .dsf-box textarea:focus-visible{outline:0}
.dsf.dis .dsf-box input,.dsf.dis .dsf-box select{color:rgba(0,0,0,.4)}
.dsf-box.area{align-items:stretch;padding:6px 8px}
.dsf-box.area textarea{resize:vertical;min-height:44px}
.dsf-box.phone{padding:0 10px 0 0}
.dsf-region{flex:none;display:flex;align-items:center;gap:2px;height:36px;padding:0 6px 0 10px;border-right:1px solid rgba(0,0,0,.1);font-size:15px;color:#454545}
.dsf-pre{flex:none;font-size:13px;font-weight:500;color:#737373}
.dsf-ic{flex:none;color:#454545;pointer-events:none}
.dsf-box select{cursor:pointer;padding-right:4px}
.dsf-box:has(select) .dsf-ic{margin-left:-26px}
.dsf-h{font-size:12px;line-height:1.4;color:#737373}
.dsf.err .dsf-h{color:#b52b2b}
.fxg{row-gap:12px}
/* one-click actions, confirmation, submission errors */
.cmd-ok{flex:none;color:#2a9953;margin-top:3px}
.ad-one{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;height:24px;padding:0 8px;border-radius:6px;background:rgba(17,50,238,.06);color:var(--fg-accent);font-size:12px;font-weight:500}
.xc-held{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:rgba(194,112,35,.12);color:#9a5a1c;font-size:12px;font-weight:500}
.app .ad-review{align-self:flex-start;display:inline-flex;align-items:center;gap:6px}
.er-sum{flex:none;background:var(--base);border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
.er-bar{height:6px;border-radius:3px;background:rgba(0,0,0,.08);overflow:hidden}
.er-bar i{display:block;height:100%;background:#2a9953;transition:width .25s}
.er-card.res{background:rgba(42,153,83,.03)}
.er-ov{color:#737373;flex:none;margin-top:1px}
.er-fix{padding:0 16px 14px 46px;display:flex;flex-direction:column;gap:10px}
.er-acts{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap}
.er-hard{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:8px;background:rgba(181,43,43,.08);color:#b52b2b;font-size:12px;font-weight:500}
.er-acts .dsf{min-width:260px;flex:1}
.er-o{flex:2;min-width:0;display:flex;gap:4px;flex-wrap:wrap}
.er-chip{height:20px;padding:0 6px;border-radius:5px;background:rgba(194,112,35,.12);color:#9a5a1c;font-size:11px;display:inline-grid;place-items:center;white-space:nowrap}
.er-chip.ok{background:rgba(42,153,83,.1);color:#228048;text-decoration:line-through}
/* Review and send */
.rv{border-top:1px solid rgba(0,0,0,.08)}
.rv-sec{border-bottom:1px solid rgba(0,0,0,.06)}
.rv-sec:last-child{border-bottom:0}
.app .rv-h{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:0 16px;border:0;background:transparent;text-align:left;font-size:14px;color:var(--fg1)}
.rv-h b{font-weight:600}
.rv-h svg{margin-left:auto;flex:none}
.rv-sub{color:var(--fg3);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.rv-b{padding:0 16px 14px}
.rv-opt{display:flex;flex-direction:column}
.rv-in{padding:4px 8px 10px 38px}
.rv-tbl{border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow:hidden}
.rv-r{display:grid;grid-template-columns:28px 24px minmax(0,1fr) 56px 70px;align-items:center;gap:8px;min-height:40px;padding:0 10px 0 4px;border-top:1px solid rgba(0,0,0,.06);font-size:13px;background:var(--base)}
.rv-r.th{border-top:0;background:rgba(0,0,0,.03);color:var(--fg2);font-weight:500}
.rv-r.drag{opacity:.5}
.rv-r .n{text-align:right;font-variant-numeric:tabular-nums}
.app .rv-grip{width:28px;height:28px;border:0;background:transparent;border-radius:6px;display:grid;place-items:center;color:var(--fg3);cursor:grab;padding:0}
.app .rv-grip:hover{background:rgba(89,89,89,.06)}
.rv-n{color:var(--fg3);font-variant-numeric:tabular-nums}
.rv-fn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rv-log{list-style:none;margin:0;padding:0 16px 14px;display:flex;flex-direction:column}
.rv-log li{position:relative;display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:10px;padding:6px 0;font-size:13px}
.rv-log li:not(:last-child)::after{content:"";position:absolute;left:9.5px;top:26px;bottom:-6px;width:1px;background:rgba(0,0,0,.12)}
.rv-dot{width:20px;height:20px;border-radius:50%;background:rgba(0,0,0,.06);display:grid;place-items:center}
.rv-dot span{width:6px;height:6px;border-radius:50%;background:#737373}
.rv-dot.ai{background:rgba(106,90,224,.12);color:#6a5ae0}
.rv-lt b{font-weight:500}
.rv-time{color:var(--fg3);font-size:12px;white-space:nowrap}
.rv-all{max-width:320px}
.bd-nav,.bd-panel{position:relative}
.colrs{position:absolute;top:0;bottom:0;width:8px;z-index:5;cursor:col-resize}
.colrs-right{right:0}.colrs-left{left:0}
.colrs::after{content:"";position:absolute;top:0;bottom:0;width:2px;background:transparent;transition:background .12s}
.colrs-right::after{right:0}.colrs-left::after{left:0}
.colrs:hover::after,.colrs:focus-visible::after{background:var(--accent)}
.colrs:focus-visible{outline:0}
.bd-ni{min-width:0}
.bd-ni b{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ni-zap{color:var(--fg-accent);margin-right:4px;vertical-align:-2px;flex:none}
.app .bd-ni .ni-due{font-size:12px;color:#8a6d0b}
.app .bd-ni .ni-due.red{color:#b52b2b}
/* Button (Design System 3.0) */
.app .dsbtn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid transparent;border-radius:100px;font:inherit;font-size:13px;font-weight:500;line-height:1.6;white-space:nowrap;cursor:pointer;transition:background-color .12s,border-color .12s}
.app .dsbtn.s{height:28px;padding:0 14px}
.app .dsbtn.m{height:36px;padding:0 16px}
.app .dsbtn.s.tertiary,.app .dsbtn.s.destructive-tertiary{padding:0 12px}
.app .dsbtn svg{flex:none}
.app .dsbtn.primary{background:#1132ee;color:#fff}
.app .dsbtn.primary:hover:not(:disabled){background:#0d28bf}
.app .dsbtn.secondary{background:transparent;border-color:#1132ee;color:#1132ee}
.app .dsbtn.secondary:hover:not(:disabled){background:rgba(17,50,238,.05)}
.app .dsbtn.tertiary{background:transparent;color:#1132ee}
.app .dsbtn.tertiary:hover:not(:disabled){background:rgba(17,50,238,.05)}
.app .dsbtn.tertiary:active:not(:disabled){background:rgba(17,50,238,.1)}
.app .dsbtn.destructive-tertiary{background:transparent;color:#b52b2b}
.app .dsbtn.destructive-tertiary:hover:not(:disabled){background:rgba(181,43,43,.05)}
.app .dsbtn.neutral{background:#fff;border-color:rgba(0,0,0,.1);color:#1f1f1f}
.app .dsbtn.neutral:hover:not(:disabled){background:#fafafa}
.app .dsbtn.neutral:active:not(:disabled){background:#f5f5f5}
.app .dsbtn:disabled{background:rgba(89,89,89,.1);border-color:transparent;color:rgba(0,0,0,.4);cursor:not-allowed}
.app .dsbtn:focus-visible{outline:2px solid #1132ee;outline-offset:2px}
/* Page navigation header (Claims file, node 10947:241279) */
.bd-top.pn{height:auto;min-height:53px;gap:20px;padding:12px 16px;border-bottom:1px solid #e6e6e6}
.app .pn-t{flex:1;min-width:0;font-size:14px;font-weight:500;line-height:24px;color:#1a1a1a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pn-ctl{flex:none;display:flex;align-items:center;gap:8px}
.pn-div{width:1px;height:20px;background:#e6e6e6}
.pn-l{flex:1;min-width:0;display:flex;align-items:center;gap:16px}
.pn-l .pn-t{flex:0 1 auto}
/* Step control */
.app .dsbtn.sj{padding-right:10px}
.sj-caret{width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-top:5px solid currentColor;margin-left:2px}
.sj-menu{top:34px;right:0;left:auto;min-width:280px;padding:6px 0;border-radius:8px;z-index:30}
.app .sj-i{display:flex;align-items:flex-start;gap:14px;width:100%;padding:10px 18px;border:0;background:transparent;text-align:left;cursor:pointer}
.app .sj-i:hover:not(:disabled){background:rgba(89,89,89,.05)}
.app .sj-i.on{background:rgba(17,50,238,.1)}
.app .sj-i:disabled{cursor:default;opacity:.5}
.sj-n{flex:none;width:18px;height:18px;margin-top:3px;border:1.5px solid #1a1a1a;border-radius:3px;display:grid;place-items:center;font-size:11px;font-weight:700;color:#1a1a1a;font-variant-numeric:tabular-nums}
.sj-n.on{background:#1132ee;border-color:#1132ee;color:#fff}
.sj-tx{display:flex;flex-direction:column;gap:2px;font-size:14px;color:#1a1a1a}
.sj-st{font-size:13px;color:#737373}
/* submission level, flags, costs, notes */
.aps-sub{margin:0 12px 10px 36px;border:1px solid rgba(0,0,0,.08);border-radius:8px;overflow:hidden}
.app .aps-r{display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border:0;border-bottom:1px solid rgba(0,0,0,.06);background:transparent;text-align:left;font-size:12px;color:var(--fg1);cursor:pointer}
.app .aps-r.sel{background:rgba(17,50,238,.03);cursor:default}
.app .aps-r:not(.sel):hover{background:rgba(89,89,89,.04)}
.aps-r.off{background:transparent}
.aps-r .pr-rd{margin-top:0}
.aps-t{flex:1;min-width:0;display:flex;flex-direction:column}
.aps-t b{font-weight:500;font-size:13px}
.aps-tag{flex:none;height:20px;padding:0 6px;border-radius:5px;background:var(--accent-sub);color:var(--fg-accent);font-size:11px;font-weight:500;display:grid;place-items:center}
.aps-sub .apl{margin:0;border:0;border-radius:0}
.app .fl-btn{height:24px;padding:0 8px;font-size:12px}
.fl-on{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:500;color:#9a5a1c}
.fl-on .dsbtn{height:24px;padding:0 8px;font-size:12px}
.fl-ic{display:inline-flex;align-items:center;margin-left:6px;color:#c27023;vertical-align:-1px}
.rv-ill{font-size:11px;flex:none}
.apk-t .rv-cost{display:block;margin-top:2px;color:var(--fg2);font-size:12px}
.rv-cost b{font-weight:600;color:var(--fg1)}
.ad-info{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:8px;background:rgba(17,50,238,.06);color:var(--fg1);font-size:13px}
.ad-info svg{flex:none;margin-top:2px;color:var(--fg-accent)}
.rs-card{display:flex;align-items:center;gap:12px;margin:12px 0;padding:12px 14px;border:1px solid rgba(17,50,238,.25);border-radius:10px;background:rgba(17,50,238,.04)}
.rs-ic{flex:none;color:var(--fg-accent)}
.rs-t{flex:1;min-width:0;display:flex;flex-direction:column;font-size:13px}
.rs-t b{font-weight:600}
.rs-t span{color:var(--fg2)}
.und-tag{display:inline-flex;align-items:center;height:20px;margin-left:8px;padding:0 6px;border-radius:5px;background:rgba(194,112,35,.12);color:#9a5a1c;font-size:11px;font-weight:500;vertical-align:2px}
.apk-why{color:var(--fg2)}
.und-note{margin:0 16px 12px}
.uc{display:flex;flex-direction:column;gap:10px}
.uc-in{margin-top:10px;width:100%}
.uc-in.uc-wide{margin:0;width:auto;padding:0 16px 14px 46px;box-sizing:border-box}
.uc{position:relative}
.uc .uc-ai{position:absolute;right:0;top:0;height:22px;padding:0 6px;font-size:12px}
.bd-grp{display:flex;flex-direction:column;gap:12px}
.ap-tabs.bd-mtabs{flex:none}
.app .bd-grp-h{margin:4px 0 0;font-size:15px}
.uc-file{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid rgba(0,0,0,.1);border-radius:8px;font-size:13px}
.uc-n{font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.uc-file .apt-s{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.app .uc-rep{position:relative;overflow:hidden}
.uc-rep input{position:absolute;inset:0;opacity:0;cursor:pointer}
.uc-req{border-color:rgba(181,43,43,.4)}
.conf-tag{display:inline-flex;align-items:center;height:20px;margin-left:6px;padding:0 6px;border-radius:5px;font-size:11px;font-weight:500;vertical-align:2px}
.conf-tag.high{background:rgba(42,153,83,.12);color:#228048}
.conf-tag.medium{background:rgba(17,50,238,.08);color:var(--fg-accent)}
.conf-tag.low{background:rgba(0,0,0,.06);color:#454545}
.apk-low{color:#9a5a1c}
.uc-why{margin:-4px 0 0;font-size:12px;color:var(--fg3)}
.app .uc-add{align-self:flex-start;gap:6px}
.plan-tag{display:inline-flex;align-items:center;height:18px;margin-left:6px;padding:0 5px;border-radius:4px;background:rgba(17,50,238,.08);color:var(--fg-accent);font-size:10px;font-weight:600;letter-spacing:.02em;vertical-align:1px}
.over-amt{color:#2b5fd9;font-weight:500}
.fx-src{font-size:11px;color:var(--fg3);margin-top:2px}
.pay-parts{margin:8px 0 12px;font-size:12px;color:var(--fg2)}
/* auto-appeal */
.app .dsbtn.auto-btn{flex:none;height:26px;padding:0 10px;font-size:12px;margin-top:-2px}
.auto-note{display:flex;align-items:center;gap:6px;margin:-4px 16px 10px 46px;font-size:12px;color:var(--fg-accent)}
.auto-cf{margin:0 16px 12px 46px;padding:12px 14px;border:1px solid rgba(17,50,238,.3);border-radius:10px;background:rgba(17,50,238,.04);font-size:13px}
.app .auto-cf p{margin:0 0 10px;line-height:1.5}
.auto-cf-a{display:flex;justify-content:flex-end;gap:6px}
.auto-done{display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border:1px solid rgba(42,153,83,.3);border-radius:10px;background:rgba(42,153,83,.05);font-size:13px}
.auto-done svg{flex:none;color:#2a9953;margin-top:1px}
.auto-done b{font-weight:600}
/* compact packet rows in the modal + auto-appeal */
.apr-list{display:flex;flex-direction:column;width:100%;border:1px solid rgba(0,0,0,.1);border-radius:10px;overflow:hidden}
.apr{display:flex;align-items:center;gap:12px;padding:10px 12px;border-top:1px solid rgba(0,0,0,.06);background:var(--base)}
.apr:first-child{border-top:0}
.apr.off{background:rgba(0,0,0,.02)}
.apr.off .apr-t b{color:var(--fg3)}
.apr .ap-cb{margin-top:0}
.apr-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.apr-t b{font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apr-tags{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.asw-l{white-space:nowrap}
.ap-sumrow .link{white-space:nowrap}
.ap-sumrow{align-items:center}
.ad-seg.ap-grp{flex:none}
.app .ap-hb{display:inline-flex;align-items:center;gap:6px;padding:2px 6px 2px 2px;margin-left:-2px;border:0;border-radius:6px;background:transparent;font:inherit;color:inherit;cursor:pointer}
.app .ap-hb:hover{background:rgba(89,89,89,.06)}
.ap-pk-list{display:flex;flex-direction:column;gap:8px;width:100%}
.apr-n{font-size:12px;color:var(--fg2);font-variant-numeric:tabular-nums}
.apr-tags .und-tag,.apr-tags .conf-tag{margin-left:0;vertical-align:0}
.auto-tag{display:inline-flex;align-items:center;gap:3px;height:20px;padding:0 6px;border-radius:5px;background:rgba(17,50,238,.08);color:var(--fg-accent);font-size:11px;font-weight:500;margin-left:6px;vertical-align:2px}
.apr-tags .auto-tag{margin-left:0;vertical-align:0}
.app .asw{flex:none;display:inline-flex;align-items:center;gap:8px;height:28px;padding:0 4px;border:0;background:transparent;font-size:12px;font-weight:500;color:var(--fg1);cursor:pointer}
.asw-k{position:relative;width:30px;height:18px;border-radius:9px;background:rgba(0,0,0,.2);transition:background .15s}
.asw-k::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .15s}
.asw.on .asw-k{background:#1132ee}
.asw.on .asw-k::after{transform:translateX(12px)}
.auto-sum{flex:none;border:1px solid rgba(17,50,238,.25);border-radius:12px;background:var(--base)}
.app .auto-sum-h{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:8px 14px;border:0;background:transparent;text-align:left;font-size:13px;color:var(--fg1)}
.auto-sum-h>svg:first-child{color:var(--fg-accent);flex:none}
.auto-sum-h b{font-weight:600}
.auto-sum-h .apt-s{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.auto-sum-l{border-top:1px solid rgba(0,0,0,.06)}
.auto-sum-r{display:flex;align-items:center;gap:8px;padding:8px 14px;border-top:1px solid rgba(0,0,0,.04)}
.auto-sum-r:first-child{border-top:0}
.auto-sum-t{flex:1;min-width:0;display:flex;flex-direction:column;font-size:13px}
.auto-sum-t b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.auto-rv{display:flex;align-items:center;gap:10px;margin:0 16px 14px;padding:10px 12px;border-radius:8px;background:rgba(17,50,238,.05);font-size:13px}
.auto-rv>svg{flex:none;color:var(--fg-accent)}
.auto-rv span{flex:1}
/* DS Tag and modal packet cards */
.dstag{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:8px;font-size:13px;font-weight:500;line-height:1;color:#1f1f1f;white-space:nowrap;flex:none}
.dstag svg{flex:none}
.xc-top{display:flex;align-items:flex-start;gap:12px}
.xc-top .xc-t{flex:1;min-width:0}
.xc-badges{flex:none;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:45%}
.xc-f .asw{margin-left:auto}
.xc.has-lead .xc-f{padding-left:30px}
.xc.off{background:rgba(0,0,0,.02);border-color:rgba(0,0,0,.1)}
.xc.off .xc-t,.xc.off .xc-amt{color:var(--fg3)}
.xc-top .ap-cb{margin-top:2px;flex:none}
.due-txt{color:#8a6d0b;font-weight:500}
.due-txt.red{color:#b52b2b}
.xc-amt{font-size:13px;color:var(--fg2);font-variant-numeric:tabular-nums;white-space:nowrap}
.app .ap-h{margin:0;font-size:16px;font-weight:600;color:var(--fg1)}
.ap-stats{display:flex;flex-wrap:wrap;gap:8px;margin:0;width:100%}
.ap-stats>div{flex:1;min-width:96px;padding:8px 12px;border-radius:10px;background:rgba(0,0,0,.04)}
.ap-stats dt{font-size:12px;color:var(--fg3)}
.ap-stats dd{margin:0;font-size:15px;font-weight:600;color:var(--fg1);font-variant-numeric:tabular-nums}
.bd-tags{flex:none;display:flex;gap:6px;align-items:center;margin-top:-4px}
.bd-tags.under{margin-top:6px;flex-wrap:wrap;align-items:center}
.app .bd-xt{margin:0;font-size:13px;line-height:1.5;color:var(--fg2)}
.app .bd-xt b{font-weight:600;color:var(--fg1)}
.bd-tags.under:empty{display:none}
.xc-bar{flex-wrap:nowrap;gap:6px}
.app .xc-cnt{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px 0 10px;border:1px solid rgba(0,0,0,.12);border-radius:8px;background:var(--base);font-size:13px;font-weight:500;color:#1f1f1f;white-space:nowrap;font-variant-numeric:tabular-nums}
.app .xc-cnt:hover{background:#fafafa}
.xc-cnt.one{padding:0 10px;font-variant-numeric:tabular-nums}
.xc-cnt.one:hover{background:var(--base)}
.xc-bar .asw{margin-left:0}
/* Your drafts */
.ydr{width:100%;border-radius:14px;background:rgba(0,0,0,.035)}
.ydr-row{display:flex;align-items:center;gap:12px;padding:12px 14px}
.ydr-ic{flex:none;display:flex}
.ydr-tile{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:#fff;box-shadow:0 0 0 2px #f6f6f6;position:relative}
.ydr-ic .ydr-tile+.ydr-tile{margin-left:-10px}
.ydr-tile.sm{width:24px;height:24px;border-radius:6px;box-shadow:none;flex:none}
.ydr-t{flex:1;min-width:0;display:flex;flex-direction:column;font-size:13px}
.ydr-t b{font-weight:500;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ydr-t span{color:var(--fg3)}
.ydr-l{border-top:1px solid rgba(0,0,0,.06);padding:4px 0}
.ydr-r{display:flex;align-items:center;gap:10px;padding:8px 14px}
/* cards inside the modal use a grey border */
.dsm .xc{border-color:rgba(0,0,0,.12)}
.gchip-grp{display:inline-flex}
.gchip-grp .gchip+.gchip{margin-left:-1px;border-top-left-radius:0;border-bottom-left-radius:0}
.gchip-grp .gchip:not(:last-child){border-top-right-radius:0;border-bottom-right-radius:0}
.pill.st-pending svg,.pill.st-inconclusive svg{color:#2b5fd9}
.pill.st-suberr svg{color:#c43c3c}
.pill.st-unresolved svg{color:#c27023}
.pill.st-posting svg,.pill.st-unsubmitted svg{color:var(--fg2)}
/* submission data table */
.sbt{margin:0 12px 12px 36px}
.sbt-h{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px;margin-bottom:6px}
.sbt-h b{font-size:13px;font-weight:600}
.sbt-h{justify-content:flex-start}
.xc-mi .apt-s{display:inline;white-space:nowrap}
.xc-menu:has(.xc-mi .apt-s){min-width:300px;overflow-x:hidden;left:0;right:auto}
.xc-mi{white-space:nowrap}
.sbt-wrap{border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow-x:auto}
.sbt-tbl{min-width:860px}
.sbt-r{display:grid;grid-template-columns:28px 110px 120px 120px 100px 82px minmax(140px,1fr) 100px 84px;align-items:center;gap:8px;min-height:44px;padding:0 12px 0 6px;border-top:1px solid rgba(0,0,0,.06);font-size:13px;white-space:nowrap}
.sbt-tbl:has(.sbt-r:nth-child(1) > span:nth-child(10)) .sbt-r{grid-template-columns:28px 110px 120px 120px 100px 82px minmax(140px,1fr) 100px 84px 64px}
.sbt-r.th{border-top:0;background:rgba(0,0,0,.03);color:var(--fg2);font-weight:500;min-height:38px}
.sbt-r .n{text-align:right;font-variant-numeric:tabular-nums}
.sbt-pay{overflow:hidden;text-overflow:ellipsis}
.sbt-st{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border:1px solid rgba(0,0,0,.12);border-radius:100px;font-size:12px}
.sbt-st.pending svg{color:#2b5fd9}
.sbt-st.paid svg{color:#2a9953}.sbt-st.denied svg,.sbt-st.rejected svg{color:#c43c3c}
.sbt-procs{margin-top:8px}
.sbt-procs .apl{margin:0;min-width:0}
/* procedures inside the submission, like the claim procedures table */
.sbp{padding:4px 12px 12px 34px;border-top:1px solid rgba(0,0,0,.06);background:rgba(0,0,0,.015)}
.sbp-tbl{border:1px solid rgba(0,0,0,.1);border-radius:8px;background:var(--base);overflow:hidden}
.sbp-r{display:grid;grid-template-columns:28px 90px 90px minmax(150px,1fr) 110px 70px 110px;align-items:center;gap:12px;min-height:44px;padding:0 16px 0 10px;border-top:1px solid rgba(0,0,0,.06);font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums}
.sbp-r.th{border-top:0;background:#f3f4f4;color:var(--fg1);font-weight:500;min-height:40px}
.sbp-r.na>span{color:var(--fg3)}
.sbp-tot{padding:10px 16px;border-top:1px solid rgba(0,0,0,.06);text-align:right;color:var(--fg3);font-size:13px}
.sbp-tot b{color:var(--fg1);font-weight:500}
/* Data Table (Design System 3.0, Data Tables page 1158:26297): Static, Contained.
   Container: 1px 10% border, 8px corners. Heading row 28px on #f5f5f5, 13px #1f1f1f.
   Body rows: Compact 36px, 13px #454545, 1px 10% bottom border, hover 5% grey. Cells: 8px padding. */
.app .apt,.app .sbt-wrap,.app .sbp-tbl{border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow:hidden;background:#fff}
.app .sbt-wrap{overflow-x:auto}
.app .apt-h,.app .sbt-r.th,.app .sbp-r.th{min-height:28px;padding-top:0;padding-bottom:0;background:#f5f5f5;color:#1f1f1f;font-size:13px;font-weight:400;border-top:0;border-bottom:1px solid rgba(0,0,0,.1)}
.app .apt-r,.app .sbt-r:not(.th),.app .sbp-r:not(.th){min-height:36px;font-size:13px;color:#454545;border-top:0;border-bottom:1px solid rgba(0,0,0,.1);background:#fff}
.app .apt-g:last-child>.apt-r:last-child,.app .sbp-r:not(.th):last-of-type{border-bottom-color:rgba(0,0,0,.1)}
.app .apt-r:hover,.app .sbt-r:not(.th):hover,.app .sbp-r:not(.th):hover{background:rgba(89,89,89,.05)}
.app .apt-r.off,.app .apt-r.off:hover{background:#fff}
.app .apt-h,.app .apt-r{padding-left:4px;padding-right:8px;gap:8px}
.app .sbt-r,.app .sbp-r{padding-left:4px;padding-right:8px;gap:8px}
.app .apt-c,.app .apt-v{padding:0}
.app .apt-h .apt-x{width:24px;height:24px}
.app .apt-h{height:28px}
.app .apt-r{min-height:36px;height:auto}
.app .sbt-r.cur{background:#fff}
.app .sbp{padding:8px 8px 8px 32px;background:rgba(89,89,89,.03);border-bottom:1px solid rgba(0,0,0,.1)}
.app .sbp-tot{padding:8px;color:#737373}
.app .sbp-tot b{color:#1f1f1f}
.app .apt-x{width:28px;height:28px}
.auto-card{display:flex;align-items:center;gap:10px;padding:10px 16px 12px 46px;border-top:1px solid rgba(0,0,0,.06);font-size:13px}
.auto-card .apt-s{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.app .dsbtn.bd-open-n{flex:none;margin-top:-4px}
.auto-txt{min-width:0;display:inline-flex;align-items:flex-start;gap:6px;font-size:13px;line-height:1.5;color:var(--fg2)}
.auto-txt svg{flex:none;color:#6a5ae0;margin-top:3px}
.auto-aig svg{flex:none}
.app .bd-ni b .ni-zap{vertical-align:-2px}
/* documentation table inside a card scrolls on its own, with the header kept in view */
.bd-in .bd-tbl{max-height:344px;overflow-y:auto;overscroll-behavior:contain}
.bd-in .bd-tbl .bd-r.h{position:sticky;top:0;z-index:1;background:#f5f5f5}
/* errors list in the Appeals modal */
.errl{width:100%;border:1px solid rgba(0,0,0,.1);border-radius:10px;background:#fff}
.errl-r{display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px;border-top:1px solid rgba(0,0,0,.06)}
.errl-r:first-child{border-top:0}
.errl-ic{flex:none;color:#b52b2b;margin-top:1px}
.errc{width:100%}
.errl-t{flex:1;min-width:0;display:flex;flex-direction:column;font-size:13px;line-height:1.4}
.errl-t b{font-weight:500;color:#1f1f1f}
.errl-t span{color:#737373;font-size:12px}
.errl-r .popwrap{flex:none}
.errl-r .xc-menu{left:auto !important;right:0 !important;min-width:200px}
.sba-tbl{min-width:1180px}
.sba-r{grid-template-columns:28px 24px 120px 110px 120px 120px 104px 82px minmax(150px,1fr) 100px 84px 96px !important}
.sba-id{font-variant-numeric:tabular-nums}
.app .sba-id .link{color:var(--fg-accent)}
.sba .sbp{padding-left:58px}
/* full view hierarchy: column title 18/600 with a muted meta line; accordion headers 16/600 like the modal sections, count muted; cards 13/600 */
.bd-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:4px}
.app .bd-h2{margin:0;font-size:18px;font-weight:600;line-height:1.4;color:#1f1f1f}
.bd-meta{font-size:13px;color:#737373;font-variant-numeric:tabular-nums}
.bd-grp{gap:10px}
.bd-grp+.bd-grp{margin-top:-4px}
.app .bd-acc{margin:0}
.app .bd-acc-b{display:flex;align-items:center;gap:6px;width:100%;height:32px;padding:0 8px 0 4px;margin-left:-4px;border:0;border-radius:8px;background:transparent;font:inherit;font-size:14px;font-weight:600;color:#1f1f1f;text-align:left;cursor:pointer}
.app .bd-acc-b:hover{background:rgba(89,89,89,.05)}
.bd-acc-b svg{flex:none;color:#454545}
.bd-warn{flex:none;color:#c27023;margin-top:1px}
.bd-acc-n{font-weight:400;color:#737373;font-variant-numeric:tabular-nums}
/* each accordion is a container card holding its packet cards */
.app .bd-grp{background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:6px 12px 12px;gap:10px}
.app .bd-grp+.bd-grp{margin-top:0}
.app .bd-grp:has(.bd-acc-b[aria-expanded="false"]){padding-bottom:6px}
.app .bd-grp .bd-card{box-shadow:none}
.dss{flex:none;display:flex;align-items:center;gap:8px;height:28px;min-height:28px;box-sizing:border-box;padding:0 8px;background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:6px;transition:border-color .12s}
.dss:hover{border-color:rgba(0,0,0,.25)}
.dss:focus-within{border-color:#1132ee}
.dss input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:0;font:inherit;font-size:13px;line-height:1.6;color:#1f1f1f}
.dss input::placeholder{color:#737373}
.app .dss input:focus-visible{outline:0}
.dss-ic{flex:none;color:#454545}
.app .dss-x{flex:none;display:grid;place-items:center;width:16px;height:16px;padding:0;border:0;background:transparent;color:#454545;cursor:pointer}
.app .dss.bd-nq{margin:0 4px 6px;box-shadow:none}
/* procedures sit inside the submissions table, aligned with its columns */
.app .sba .sbp{padding:0;margin:0;background:rgba(89,89,89,.03);border-bottom:1px solid rgba(0,0,0,.1)}
.app .sba .sbp-tbl{border:0;border-radius:0;background:transparent;overflow:visible}
.app .sba .sbp-r{grid-template-columns:28px 24px 120px 110px minmax(160px,1fr) 110px 70px 110px;padding-left:4px;padding-right:8px;gap:8px;background:transparent}
.app .sba .sbp-r.th{background:rgba(89,89,89,.05);border-bottom:1px solid rgba(0,0,0,.06)}
.app .sba .sbp-r:not(.th){border-bottom:1px solid rgba(0,0,0,.06)}
.app .sba .sbp-r:not(.th):last-child{border-bottom:0}
.rv-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px}
.rv-grid .rv-opt .adj-r{height:100%}
.rv-b>.rv-in{padding:10px 4px 2px}
.app .rv-h svg{margin-left:0;flex:none;color:#454545}
.ds-alert{display:flex;align-items:flex-start;gap:8px;margin-top:10px;padding:10px 12px;border-radius:8px;font-size:13px;line-height:1.5;color:#1f1f1f}
.ds-alert.info{background:rgba(65,107,207,.08);border:1px solid rgba(65,107,207,.25)}
.ds-alert.info svg{flex:none;margin-top:2px;color:#2b5fd9}
.ds-alert b{font-weight:600}
/* More actions modal, Claims file 10979:12332 */
.app .dsm-title{font-size:22px}
.app .ma-l{width:300px;flex:none}
.dsm-tag{height:28px}
.app .dsf-filled{display:flex;align-items:center;gap:8px;height:28px;padding:0 8px;border-radius:6px;background:rgba(0,0,0,.05);color:#454545}
.app .dsf-filled input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:0;font:inherit;font-size:13px;color:#1f1f1f}
.app .dsf-filled input::placeholder{color:#737373}
.app .dsf-filled:focus-within{box-shadow:0 0 0 2px rgba(17,50,238,.35)}
.app .cmd-i{padding:6px 8px 6px 10px;align-items:center}
.app .cmd-i.on{background:rgba(17,50,238,.1)}
.cmd-chev{flex:none;color:#454545;margin-left:auto}
.cmd-i.dis .cmd-chev{opacity:.4}
.app .ma-d .ad-title{font-size:18px;font-weight:600;line-height:normal;margin:0}
.ap-top{display:flex;align-items:center;gap:12px}
.ap-top .ad-title{flex:1;min-width:0}
.app .ma-d .ad-desc{max-width:none;width:100%}
.app .ap-div{width:100%;height:1px;border:0;margin:0;background:rgba(0,0,0,.1)}
.app .ma-d .ap-h{font-size:15px;font-weight:500}
.app .ma-d .ap-hb svg{width:20px;flex:none;color:#454545}
.app .ma-d .xc{border-color:rgba(0,0,0,.12);border-radius:12px;padding:12px 16px}
.app .ma-d #ap-pk-review .xc{background:rgba(0,0,0,.02)}
.app .ma-d .errc .xc{background:#fff}
.app .ma-d .errc .xc-top{align-items:center}
.app .ma-d .errc .xc-badges{max-width:none}
.app .xc-cnt{background:rgba(0,0,0,.05);border:0;padding:0 6px 0 8px}
.app .xc-cnt:hover{background:rgba(0,0,0,.08)}
.xc-cnt.one{background:rgba(0,0,0,.05)}
.xc-cnt svg{color:#454545}
/* packet list, Claims file 10985:45395 (Dropdown Menu) */
.app .bd-nav2{padding:0 6px 6px;gap:0;background:#fff;border-right:1px solid rgba(0,0,0,.1)}
.bd-nsearch{position:sticky;top:0;z-index:2;background:#fff;padding:8px 2px;margin:0 -6px 0;padding-left:8px;padding-right:8px}
.app .bd-ng{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;padding:6px 8px 6px 10px;border:0;border-radius:8px;background:transparent;text-align:left;font:inherit;font-size:13px;color:rgba(0,0,0,.4);cursor:pointer}
.app .bd-ng:hover{background:rgba(89,89,89,.05)}
.bd-ng svg{flex:none;color:rgba(0,0,0,.4)}
.app .bd-ni2{display:flex;align-items:flex-start;gap:4px;width:100%;min-height:56px;padding:6px 8px 6px 10px;border:0;border-radius:8px;background:transparent;text-align:left;font:inherit;cursor:pointer}
.app .bd-ni2:hover{background:rgba(89,89,89,.05)}
.app .bd-ni2.on{background:rgba(17,50,238,.1)}
.bd-ni2-t{flex:1;min-width:0;display:flex;flex-direction:column;padding-top:1.5px}
.bd-ni2-t b{font-weight:400;font-size:13px;line-height:1.6;color:#1f1f1f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd-ni2-t span{font-size:13px;line-height:1.6;color:#737373;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd-ni2-ck{flex:none;margin-top:3px;color:#1132ee}
.bd-nsearch{display:flex;align-items:center;gap:6px}
.bd-nsearch .dsf-filled{flex:1;min-width:0}
.bd-rail{min-height:0;display:flex;flex-direction:column;align-items:center;padding:8px 0;border-right:1px solid rgba(0,0,0,.1);background:#fff}
.app .bd-rail-b{flex:none;display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:#454545;cursor:pointer}
.app .bd-rail-b:hover{background:rgba(89,89,89,.08)}
/* Claims file 10985:39911: accordion headers, AI chip, selected card, PDF viewer */
.app .bd-acc{display:flex;align-items:center;gap:8px}
.app .bd-acc-b{flex:1;font-size:15px;font-weight:500;gap:4px;height:32px;padding:0 4px 0 0}
.app .bd-sh{white-space:nowrap;flex:1 1 auto;min-width:max-content}
.app .bd-sr{flex-wrap:wrap;row-gap:4px;justify-content:flex-end}
.app .bd-sh>svg{flex:none}
.app .ai-chip svg,.app .bd-acc-b .ai-chip svg{color:#1132ee}
.bd-sr .ai-chip,.bd-acc-b .ai-chip{flex:none;margin:0 2px 0 0;height:24px;padding:0 6px}
.bd-sr{gap:8px}
.bd-acc-ic{display:grid;place-items:center;width:28px;height:28px;border-radius:100px;color:#454545}
.ai-chip{flex:none;display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 8px;border-radius:8px;background:rgba(17,50,238,.05);color:#1132ee;font-size:13px;font-weight:500}
.app .bd-grp .bd-card{border-radius:8px}
.app .bd-grp .bd-card.act{border-color:#1132ee;box-shadow:none}
.app .bd-main{padding-top:20px;background:#fff}
.pdf-bar2{height:52px;justify-content:space-between;gap:16px;padding:12px 16px 12px 12px;border-bottom:1px solid #e6e6e6}
.pdf-grp{display:flex;align-items:center;gap:12px}
.pdf-grp+.pdf-grp{gap:4px}
.app .pdf-ib{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:50px;background:transparent;color:#454545;cursor:pointer}
.app .pdf-ib:hover:not(:disabled){background:rgba(89,89,89,.08)}
.app .pdf-ib:disabled{opacity:.4;cursor:default}
.app .pdf-ib.ring{border:1px solid #e6e6e6}
.pdf-bar2 .pdf-pg{font-size:14px;color:#1a1a1a;white-space:nowrap}
.app .pdf-zs{height:22px;border:0;background:transparent;font:inherit;font-size:13px;color:#1f1f1f;cursor:pointer}
.app .pdf-scroll{background:#f7f7f7;padding:16px}
.app .pdf-page{border-radius:8px;border:0;box-shadow:none;padding:20px}
/* submissions table (Claims file 11033:75660), Data Table Contained */
.app .sb3{border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow-x:auto;background:#fff}
.sb3-tbl{min-width:1300px}
.sb3-r{display:grid;grid-template-columns:36px 32px 102px 99px 120px 147px 106px 89px minmax(200px,1fr) 106px 100px 85px 150px;align-items:center;min-height:36px;border-bottom:1px solid rgba(0,0,0,.1);font-size:13px;color:#454545;white-space:nowrap;font-variant-numeric:tabular-nums}
.sb3-r>span{padding:0 8px;min-width:0;overflow:hidden;text-overflow:ellipsis}
.sb3-r>span.sb3-act{padding:0;display:grid;place-items:center}
.sb3-r.th{display:grid;gap:0;margin:0;align-items:center;flex-wrap:nowrap;min-height:28px;background:#f5f5f5;color:#1f1f1f}
.sb3-r .n,.sb3-pr .n{text-align:right}
.sb3-r.off>span:not(.sb3-act){color:#737373}
.app .sb3-id .link{color:var(--fg-accent)}
.sb3-exp{padding:12px 16px 12px 29px;border-bottom:1px solid rgba(0,0,0,.1);background:#fff}
.sb3-in{border:1px solid rgba(0,0,0,.1);border-radius:8px;overflow:hidden;max-width:760px}
.sb3-pr{display:grid;grid-template-columns:32px 82px 136px minmax(120px,1fr) 103px 85px 104px;align-items:center;min-height:36px;border-bottom:1px solid rgba(0,0,0,.1);font-size:13px;color:#454545;white-space:nowrap;font-variant-numeric:tabular-nums}
.sb3-pr:last-child{border-bottom:0}
.sb3-pr>span{padding:0 8px;min-width:0;overflow:hidden;text-overflow:ellipsis}
.sb3-pr>span.sb3-act{padding:0;display:grid;place-items:center}
.sb3-pr.th{display:grid;gap:0;margin:0;align-items:center;flex-wrap:nowrap;min-height:28px;background:#f5f5f5;color:#1f1f1f}
.sb3-pr.na>span{color:#737373}
.sb3-dx{color:#228048;font-weight:500}
.sb3-more{color:#416bcf;font-weight:500}
/* Segmented Control (library component): 32px track at 5% black, 8px corners, 2px padding;
   28px buttons with 6px corners, 13px medium; selected is white with a soft shadow and blue text */
.ds-seg,.ad-seg{display:inline-flex;align-items:center;gap:2px;height:32px;padding:2px;border-radius:8px;background:rgba(0,0,0,.05);flex:none}
.app .ds-segb,.app .ad-segb{height:28px;padding:1px 10px;border:0;border-radius:6px;background:transparent;font:inherit;font-size:13px;font-weight:500;color:#454545;white-space:nowrap;cursor:pointer}
.app .ds-segb.on,.app .ad-segb.on{background:#fff;color:#1132ee;box-shadow:0 1px 1px rgba(0,0,0,.08),0 0 4px rgba(0,0,0,.06)}
/* Appeals sections in the modal */
.ap-secs{display:flex;flex-direction:column;width:100%;border-top:1px solid rgba(0,0,0,.06)}
.ap-s{display:flex;flex-direction:column;gap:8px;padding:6px 0}
.app .ap-sh{margin:0}
.app .ap-shb{display:flex;align-items:center;gap:4px;height:28px;padding:0 6px 0 0;border:0;border-radius:6px;background:transparent;font:inherit;font-size:13px;font-weight:500;color:#1f1f1f;cursor:pointer}
.app .ap-shb:hover{background:rgba(89,89,89,.05)}
.ap-shi{display:grid;place-items:center;width:28px;height:28px;border-radius:100px;color:#454545}
.ap-s .ap-pk-list{gap:8px}
/* accordion groups have no container: the cards float on the column */
.app .bd-grp{background:transparent;border:0;border-radius:0;padding:0;gap:10px}
.app .bd-grp:has(.bd-acc-b[aria-expanded="false"]){padding-bottom:0}
.app .bd-grp+.bd-grp{margin-top:6px}
/* bulk action confirmation */
.bulkbar.jobbar{z-index:65;min-width:340px;padding:6px 8px 6px 14px;gap:10px;overflow:hidden;min-height:44px}
.jobbar.warn{border-color:rgba(194,112,35,.5);background:#fffaf3}
.jobbar.fade{animation:jbFade .5s ease 3.5s forwards}
@keyframes jbFade{to{opacity:0;transform:translateX(-50%) translateY(8px)}}
.jb-t{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:#1f1f1f;white-space:nowrap}
.jb-ok{color:#2a9953;flex:none}
.jb-warn{color:#c27023;flex:none}
.jp-err{color:#b52b2b;flex:none}
.jb-live{font-size:12px;color:#737373;white-space:nowrap;font-variant-numeric:tabular-nums}
.jb-line{position:absolute;left:0;bottom:0;height:3px;background:#1132ee}
.jb-line.drain{width:100%;animation:jbDrain 4s linear forwards}
@keyframes jbDrain{from{width:100%}to{width:0}}
.jb-line.prog{transition:width .15s linear}
.jb-spin{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid rgba(17,50,238,.2);border-top-color:#1132ee;animation:jbSpin .8s linear infinite}
@keyframes jbSpin{to{transform:rotate(360deg)}}
.app .jb-x{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:#454545;cursor:pointer}
.app .jb-x:hover{background:rgba(89,89,89,.08)}
.clrow.row-upd td{animation:rowUpd 1.2s ease}
@keyframes rowUpd{0%{background:rgba(17,50,238,.12)}100%{background:transparent}}
.jp{position:absolute;top:0;right:0;bottom:0;width:380px;z-index:45;display:flex;flex-direction:column;background:#fff;border-left:1px solid rgba(0,0,0,.1);box-shadow:-8px 0 24px rgba(0,0,0,.08);animation:jpIn .22s ease}
@keyframes jpIn{from{transform:translateX(100%)}to{transform:none}}
.jp-h{display:flex;align-items:flex-start;gap:8px;padding:14px 16px 10px}
.jp-ht{flex:1;display:flex;flex-direction:column;gap:2px}
.jp-ht b{font-size:16px;font-weight:600}
.jp-ht span{font-size:13px;color:#737373}
.jp-bar{height:4px;margin:0 16px 12px;border-radius:2px;background:rgba(0,0,0,.08);overflow:hidden}
.jp-bar i{display:block;height:100%;background:#1132ee;transition:width .2s}
.jp-bar i.warn{background:#c27023}
.jp-b{flex:1;min-height:0;overflow:auto;padding:0 16px 16px;display:flex;flex-direction:column;gap:8px}
.jp-round{display:flex;flex-direction:column;gap:8px}
.app .jp-rt{margin:8px 0 0;font-size:13px;font-weight:600;color:#1f1f1f;border-top:1px solid rgba(0,0,0,.08);padding-top:12px}
.jp-g{border:1px solid rgba(0,0,0,.12);border-radius:10px;padding:6px 10px 8px}
.jp-g.soft{background:#fffaf3;border-color:rgba(194,112,35,.3)}
.jp-g.hard{background:#fff7f7;border-color:rgba(181,43,43,.25)}
.app .jp-gh{display:flex;align-items:center;gap:6px;width:100%;min-height:32px;padding:0;border:0;background:transparent;text-align:left;font:inherit;font-size:13px;font-weight:500;color:#1f1f1f;cursor:pointer}
.jp-gl{flex:1;min-width:0}
.jp-gn{flex:none;font-variant-numeric:tabular-nums;color:#737373}
.app .jp-fix{margin:2px 0 6px 38px;font-size:12px;color:#454545}
.jp-ga{display:flex;gap:6px;margin-left:38px;flex-wrap:wrap}
.jp-list{list-style:none;margin:6px 0 0 22px;padding:0;display:flex;flex-direction:column}
.jp-list li{display:grid;grid-template-columns:16px minmax(110px,1.3fr) minmax(0,1fr);align-items:center;gap:8px;min-height:28px;font-size:12px;border-top:1px solid rgba(0,0,0,.05)}
.jp-id{font-variant-numeric:tabular-nums;color:#1f1f1f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jp-more{margin:4px 0 0}
.demo-sim{position:absolute;left:16px;bottom:16px;z-index:12;display:flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;border-radius:100px;background:rgba(255,255,255,.92);border:1px solid rgba(0,0,0,.1);font-size:12px;color:#454545}
/* the confirmation is its own element, bottom right, next to the Bulk Actions bar */
.jobbar{position:absolute;right:16px;bottom:16px;z-index:65;display:flex;align-items:center;gap:10px;min-width:300px;max-width:520px;min-height:44px;padding:6px 8px 6px 14px;background:var(--base);border:1px solid rgba(65,107,207,.2);border-radius:12px;box-shadow:0 6px 16px rgba(0,0,0,.08);overflow:hidden}
.jobbar.beside{right:396px}
.jobbar.raised{bottom:72px}
.jobbar.warn{border-color:rgba(194,112,35,.5);background:#fffaf3}
.jobbar.fade{animation:jbFade2 .5s ease 3.5s forwards}
@keyframes jbFade2{to{opacity:0;transform:translateY(8px)}}
/* progress card */
.jc{position:absolute;right:16px;bottom:16px;z-index:65;width:360px;display:flex;flex-direction:column;background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.12);overflow:hidden}
.jc.raised{bottom:16px} /* same level as the Bulk Actions bar */
.bulkbar.withjob{left:calc(50% - 196px)}
.jc.fade{animation:jbFade2 .5s ease 3.5s forwards}
.jc-h{display:flex;align-items:center;gap:8px;min-height:52px;padding:8px 8px 8px 16px}
.jc-t{flex:1;min-width:0;font-size:14px;font-weight:500;color:#1f1f1f;line-height:1.4}
.jc-s{position:relative;display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 8px 4px 16px;background:#eef2fb;font-size:13px;color:#454545}
.jc-s>span:first-child{flex:1;min-width:0}
.jc-l{list-style:none;margin:0;padding:4px 0;max-height:288px;overflow:auto;border-top:1px solid rgba(0,0,0,.06)}
.jc-l.all{max-height:60vh}
.jc-i{display:flex;align-items:center;gap:12px;min-height:36px;padding:0 16px;font-size:13px;color:#1f1f1f}
.jc-il{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.jc-r{flex:none;font-size:11px;color:#737373}
.cmd-sub{display:block;font-size:12px;line-height:1.3;color:#737373;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmd-tx{min-width:0}
.cmd-i.dis .cmd-sub{color:#8a6d0b}
.jc-ring{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid rgba(0,0,0,.15);box-sizing:border-box}
.jc-ring.spin{border-color:rgba(17,50,238,.2);border-top-color:#1132ee;animation:jbSpin .8s linear infinite}
.jc-g{margin:4px 8px;padding:8px 10px;border-radius:8px}
.jc-g.soft{background:#fffaf3;border:1px solid rgba(194,112,35,.3)}
.jc-g.skip{background:rgba(0,0,0,.03);border:1px solid rgba(0,0,0,.1)}
.jc-g.hard{background:#fff7f7;border:1px solid rgba(181,43,43,.25)}
.jc-gt{display:flex;align-items:center;gap:8px;font-size:13px}
.jc-gt b{flex:1;min-width:0;font-weight:500}
.jc-n{flex:none;color:#737373;font-variant-numeric:tabular-nums}
.app .jc-fix{margin:4px 0 0 24px;font-size:12px;color:#454545}
.jc-ga{display:flex;gap:6px;margin:6px 0 0 24px}
.app .jc-more{width:100%;min-height:36px;border:0;border-top:1px solid rgba(0,0,0,.06);background:#fff;font:inherit;font-size:13px;font-weight:500;color:#1132ee;cursor:pointer}
.app .jc-more:hover{background:rgba(17,50,238,.04)}
.cp-ic{flex:none;color:#454545;margin-top:1px}
.errc .xc-badges{display:flex;align-items:center;gap:8px}
.errc .xc-badges .xc-menu{left:auto !important;right:0 !important}
.cp-list{list-style:none;margin:0;padding:4px 0;width:100%;max-height:360px;overflow:auto;border:1px solid rgba(0,0,0,.1);border-radius:8px;columns:3;column-gap:0}
.cp-list li{padding:6px 12px;font-size:13px;font-variant-numeric:tabular-nums;color:#1f1f1f;break-inside:avoid}
@media (prefers-reduced-motion:no-preference){.dsm{animation:dsm-in .14s ease-out}}
@keyframes dsm-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.spin{animation:none}.sw span{transition:none}}
@media (max-width:1000px){.shell{grid-template-columns:1fr}.sidecol{display:none}.cols,.hub,.two{grid-template-columns:1fr}.split{grid-template-columns:1fr}.crow{grid-template-columns:1fr}.hdr-c{display:none}}
`;
