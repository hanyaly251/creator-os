// Brand-deal detection engine.
// Scores an incoming email against multiple independent signals and only
// surfaces it as a deal when the evidence is strong. Marketing spam,
// newsletters, retail promos, and vague cold mail score below threshold.
// Pure function — no network, no database — so it's unit-testable.

const STRONG = [
  [/paid partnership|sponsored (video|post|segment|integration|content)/i, 26, "sponsored/paid partnership"],
  [/brand (deal|collaboration|partnership|ambassador|campaign)/i, 24, "brand deal language"],
  [/sponsorship opportunit|collaboration opportunit/i, 20, "collaboration opportunity"],
  [/we('d| would) love to (work|collaborate|partner)/i, 14, "invitation to work together"],
  [/dedicated (video|post)|integration|feature (our|the) (product|brand)/i, 14, "deliverable mentioned"],
  [/\b(60|90|30)[ -]?(second|sec|min)/i, 10, "specific deliverable length"],
  [/ambassador program|affiliate (program|partnership|commission)/i, 12, "ambassador/affiliate program"],
  [/\b(campaign|deliverables?|brief|usage rights|exclusivity)\b/i, 10, "campaign/deliverable terms"],
  [/rate card|our budget|compensation|we can offer|offer(ing)? you/i, 12, "offer/compensation language"],
];

const NEGATIVE = [
  [/unsubscribe|you are receiving this because|manage your preferences/i, 30, "mass-mail/unsubscribe signals"],
  [/\b(newsletter|weekly digest|roundup)\b/i, 22, "newsletter"],
  [/\b(%\s*off|sale ends|discount code|use code)\b/i, 20, "retail promotion"],
  [/\b(webinar|masterclass|free training|register now)\b/i, 18, "event/webinar invite"],
  [/\b(job|vacancy|hiring|we are looking for a)\b/i, 16, "job listing"],
  [/\b(invoice|payment overdue|past due|action required)\b/i, 16, "billing/invoice mail"],
  [/\b(crypto|giveaway|you('| have) won|prize|lottery)\b/i, 26, "prize/crypto pitch"],
];

const FREE_MAIL = new Set(["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "proton.me", "protonmail.com"]);

function extractAmount(text) {
  const re = /\$\s?(\d[\d,]*\.?\d*)\s?(k)?\b/gi;
  let best = null;
  let m;
  while ((m = re.exec(text)) !== null) {
    let value = Number(m[1].replace(/,/g, ""));
    if (!Number.isFinite(value) || value <= 0) continue;
    if (m[2]) value *= 1000;
    const windowText = text.slice(Math.max(0, m.index - 60), m.index + 80).toLowerCase();
    const contextScore =
      (/(offer|budget|pay|fee|rate|compensation|usd|dollars|paid)/.test(windowText) ? 2 : 0) +
      (/(per video|per post|for (a|the|one)|integration)/.test(windowText) ? 1 : 0);
    if (!best || contextScore > best.contextScore) {
      best = { amount: Math.round(value), contextScore };
    }
  }
  return best;
}

function extractDeadline(text) {
  const month = text.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*\d{4})?/i);
  if (month) return month[0].trim();
  const numeric = text.match(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/);
  return numeric ? numeric[0] : "";
}

export function scoreDeal({ subject = "", snippet = "", fromName = "", fromEmail = "", authResults = "" } = {}) {
  const text = `${subject} ${snippet}`;
  const lower = text.toLowerCase();
  let score = 0;
  const reasons = [];

  for (const [re, weight, label] of STRONG) {
    if (re.test(text)) { score += weight; reasons.push(label); }
  }
  for (const [re, weight, label] of NEGATIVE) {
    if (re.test(text)) { score -= weight; reasons.push("negative: " + label); }
  }

  const amt = extractAmount(text);
  if (amt && amt.amount >= 100) {
    score += 18 + Math.min(12, amt.contextScore * 4);
    reasons.push(`amount mentioned ($${amt.amount.toLocaleString()})`);
  } else if (amt) {
    score += 4;
  }

  const domain = (fromEmail.split("@")[1] || "").toLowerCase().trim();
  if (domain && !FREE_MAIL.has(domain)) { score += 8; reasons.push("company email domain"); }
  if (/\b(brand|studio|studios|agency|marketing|media|partnerships|talent|influencer|creators?)\b/i.test(fromName)) {
    score += 8; reasons.push("brand/agency sender name");
  }
  if (/spf=pass|dkim=pass/i.test(authResults)) { score += 8; reasons.push("authenticated sender (SPF/DKIM pass)"); }
  if (/spf=fail/i.test(authResults) && /dkim=fail/i.test(authResults)) { score -= 12; reasons.push("sender authentication failed"); }

  if (/dear (creator|influencer|youtuber)/i.test(text) && !amt) {
    score -= 8; reasons.push("generic mass greeting, no offer");
  }
  if (/\b(reach out|working together|collab)\b/i.test(lower) && !amt && !/deliverable|integration|video|post|reel/i.test(lower)) {
    score -= 6; reasons.push("vague outreach, no deliverable or amount");
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const deadline = extractDeadline(text);
  if (deadline) reasons.push("deadline mentioned");

  const company =
    (fromName || "").replace(/<[^>]+>/g, "").trim() ||
    (domain ? domain.split(".")[0].replace(/^\w/, (c) => c.toUpperCase()) : "") ||
    "Unknown brand";

  return {
    score: clamped,
    isDeal: clamped >= 55,
    label: clamped >= 80 ? "High match" : clamped >= 55 ? "Possible match" : "Not a deal",
    amount: amt ? amt.amount : 0,
    deadline,
    company: company.slice(0, 200),
    reasons,
  };
}
