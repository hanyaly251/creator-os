// Brand-deal detection engine.
//
// A "deal" is an email whose purpose is to collaborate with the creator:
// a brand or agency asking the creator to make, feature, or talk about
// something in exchange for payment, product, or commission.
//
// One-way marketing — product announcements, retail promos, newsletters,
// webinars, job listings, invoices, prize mail — is rejected even when
// it happens to use words like "campaign", "partner", or "opportunity".
//
// Two independent requirements must both hold before an email qualifies:
//   1. Evidence — deal-intent language (the sender asks for content)
//      and/or creator-directedness (the email is about the creator).
//   2. No hard reject — strong marketing/broadcast patterns with no
//      deal intent behind them.
//
// Pure function — no network, no database — so it's unit-testable.

// Intent: the sender wants the creator to produce or feature content.
const INTENT = [
  [/paid partnership|sponsored (video|post|reel|segment|integration|content|stream)|spons(or|oring|hip|ored) (your|a|the) (video|post|reel|stream|channel|content|audience)/i, 28, "explicit sponsorship / paid partnership"],
  [/\b(brand|marketing|collaboration|commercial) deal\b/i, 26, "brand deal language"],
  [/(sponsorship|partnership|collaboration|brand|marketing|paid) (opportunity|proposal|initiative|partnership) with (you|your|the creator)/i, 20, "collaboration opportunity with creator"],
  [/we('d| would) (love|like|want) to (sponsor|partner|collaborate|work|team ?up) with you|partner(ship|ing) with you|collaborate with you|work (with you|together) on/i, 22, "invitation to collaborate"],
  [/\b(dedicated|solo|featured) (video|post|reel|segment|episode)\b/i, 14, "specific deliverable"],
  [/\b(feature|show|review|try|promote|talk about) (our|the|this|a) (product|brand|service|app|launch|range)\b/i, 12, "product-mention ask"],
  [/\b(rate card|media kit|your rates?|your availability|usage rights|exclusivit)/i, 12, "creator-terms language"],
  [/\b(ambassador|affiliate) (program|partnership)\b/i, 14, "ambassador / affiliate program"],
  [/\b(commission|rev ?share|performance ?bonus|flat fee|per (video|post|reel))\b/i, 10, "compensation model"],
];

// Directedness: the email is about the creator, not a product broadcast.
const CREATOR_DIR = [
  [/your (channel|audience|content|video|videos|reel|reels|subscribers|viewers|followers|community|fans|work|brand|platform|social|socials|social media|shows?|podcast|stream|streams)/i, 16, "addresses the creator directly"],
  [/your (recent|latest) (video|episode|post|content|stream|upload)/i, 14, "references the creator's content"],
  [/(you|your (channel|brand|audience|content|work|show)) (would|will|do(es)?)?(be|is|are|fit(s|ted)?|match(es)?)?(a|an|the)? ?(great|perfect|ideal|excellent|amazing|strong) (fit|match|partner|choice)/i, 14, "pitched as a fit"],
];

// Affiliate/commission pitches are deals, not retail promo.
const AFFILIATE = [
  /\baffiliate (program|partnership|commission|link|code)|referral (code|link|program|commission)|earn (a|our) (commission|percentage)|promo code (for your audience|that your (audience|fans)|to share with)/i,
];

// Rejects: one-way marketing and non-deal mail. Each hit drags the score
// down; strong hits (>=26) kill the deal unless explicit intent is present.
const REJECT = [
  [/\b(use (this|the|our|code)|redeem (the )?(code|coupon)|code (to|for|and) (save|redeem)|\d+\s?% ?off|discount (code|s|offer)|shop (now|the|our|today)|buy (now|one)|free shipping|limited (time|offer|edition)|sale ends|flash sale|clearance|deal of the day|extra (10|15|20|25|30|50) ?%?\s?off)\b/i, 30, "retail promotion / discount"],
  [/\b(unsubscribe|you('re| are) (receiving|getting) this (email|message|newsletter)|because you (subscribed|signed up|visited)|manage your (preferences|subscriptions)|in this (issue|edition)|newsletter|weekly digest|this week('s|'s)|roundup|all rights reserved)\b/i, 30, "mass mailing / newsletter"],
  [/(check out (our|the|this) (new|latest)|just (launched|released)|announcing (our|the|a|now)|now (available|here|live|out)|pre-?order|download (our|the|a) (new )?(app|product|software)|shop the collection|our new (product|collection|feature|drop|update|season) (is )?(here|live|available|out|coming)|introducing (our|the) (new|latest))/i, 26, "product announcement"],
  [/\b(webinar|masterclass|free training|register now|reserve your seat|save your seat|book your (seat|spot)|live (event|session)|workshop)\b/i, 22, "event / webinar invite"],
  [/(we('re| are) (hiring|looking for|searching for)|job (opportunity|opening)|vacanc\w*|open (position|role)|apply (now|for this role|here)|join (our|the) team (as|to)|careers? at|career opportunities)/i, 22, "job listing"],
  [/\b(invoice|payment (is )?(overdue|due|past due)|past due|balance due|your (account|subscription|payment|billing|renewal) (requires|is (due|pending|past|active)|needs)|renewal (due|reminder))\b/i, 24, "billing / account mail"],
  [/\b(you('ve| have) (won|been selected)|congratulations.{0,40}win|prize|lottery|crypto\w*|claim (your|the) (prize|reward)|giveaway (entry|code|follow))\b/i, 30, "prize / crypto pitch"],

  // Platform / SaaS "partner" programs that are not brand deals
  [/\b(partner|affiliate|reseller|integration|marketplace|developer|api) program\b/i, 24, "platform partner program"],
  [/\b(join (our|the) (network|platform|community|ecosystem|program|partner))\b/i, 20, "join our network/platform"],
  [/\b(we('d| would) love (you|for you) to (join|try|test|use|integrate|adopt))\b/i, 20, "try our product/platform"],
  [/\b(early access|beta (test|program|access)|sneak peek|preview (access|program))\b/i, 18, "early access / beta invite"],
  [/\b(list your (product|service|app|tool)|get listed|be featured on (our|the) (platform|marketplace|directory))\b/i, 18, "listing / directory pitch"],
];

const FREE_MAIL = new Set(["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "proton.me", "protonmail.com"]);

// Known marketing/automation platforms that rarely send genuine brand deals
const MARKETING_PLATFORMS = new Set([
  "mailchimp.com", "sendgrid.com", "mailgun.com", "postmarkapp.com", "sparkpost.com",
  "klaviyo.com", "hubspot.com", "activecampaign.com", "convertkit.com", "mautic.com",
  "constantcontact.com", "aweber.com", "getresponse.com", "campaignmonitor.com",
  "sendinblue.com", "mailerlite.com", "moosend.com", "omnisend.com", "drip.com",
  "customer.io", "braze.com", "iterable.com", "airship.com", "onesignal.com",
  "pardot.com", "marketo.com", "eloqua.com", "exacttarget.com", "responsys.com",
]);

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
      (/(per video|per post|for (a|the|one)|integration|commission|affiliate)/.test(windowText) ? 1 : 0);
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

export function scoreDeal({ subject = "", snippet = "", body = "", fromName = "", fromEmail = "", authResults = "" } = {}) {
  const text = `${subject} ${snippet} ${body}`;
  const lower = text.toLowerCase();
  const reasons = [];

  let intent = 0;
  for (const [re, weight, label] of INTENT) {
    if (re.test(text)) { intent += weight; reasons.push(label); }
  }
  if (AFFILIATE.some((re) => re.test(text))) { intent += 12; reasons.push("affiliate / commission partnership"); }

  let directed = 0;
  for (const [re, weight, label] of CREATOR_DIR) {
    if (re.test(text)) { directed += weight; reasons.push(label); }
  }

  let rejectScore = 0;
  const rejects = [];
  for (const [re, weight, label] of REJECT) {
    if (re.test(text)) { rejectScore += weight; rejects.push(label); }
  }
  for (const label of rejects) reasons.push("negative: " + label);

  const amt = extractAmount(text);
  let amountBonus = 0;
  if (amt && amt.amount >= 100) {
    amountBonus = 18 + Math.min(12, amt.contextScore * 4);
    reasons.push(`amount mentioned ($${amt.amount.toLocaleString()})`);
  } else if (amt) {
    amountBonus = 4;
  }

  let senderBonus = 0;
  const domain = (fromEmail.split("@")[1] || "").toLowerCase().trim();
  if (domain && !FREE_MAIL.has(domain)) {
    if (MARKETING_PLATFORMS.has(domain)) {
      senderBonus -= 15;
      reasons.push("marketing platform sender");
    } else {
      senderBonus += 8;
      reasons.push("company email domain");
    }
  }
  if (/\b(brand|studio|studios|agency|marketing|media|partnerships|talent|influencer|creators?)\b/i.test(fromName)) {
    senderBonus += 8;
    reasons.push("brand/agency sender name");
  }

  let authScore = 0;
  if (/spf=pass|dkim=pass/i.test(authResults)) { authScore += 8; reasons.push("authenticated sender (SPF/DKIM pass)"); }
  if (/spf=fail/i.test(authResults) && /dkim=fail/i.test(authResults)) { authScore -= 12; reasons.push("sender authentication failed"); }

  if (/dear (creator|influencer|youtuber)/i.test(text) && !amt) {
    reasons.push("generic mass greeting, no offer");
    senderBonus -= 8;
  }
  if (/\b(reach out|working together|collab)\b/i.test(lower) && !amt && !/deliverable|integration|video|post|reel/i.test(lower)) {
    reasons.push("vague outreach, no deliverable or amount");
    senderBonus -= 6;
  }

  // The evidence question: is this email about collaborating with the
  // creator, or is it marketing mail that merely sounds like it?
  const hardReject = rejectScore >= 22 && intent < 26;
  const evidence = intent + directed;
  const hasEvidence = evidence >= 30 && !hardReject;

  let score = intent + directed + amountBonus + senderBonus + authScore - Math.round(rejectScore * 0.6);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const isDeal = hasEvidence && clamped >= 55;

  const deadline = extractDeadline(text);
  if (deadline) reasons.push("deadline mentioned");

  const company =
    (fromName || "").replace(/<[^>]+>/g, "").trim() ||
    (domain ? domain.split(".")[0].replace(/^\w/, (c) => c.toUpperCase()) : "") ||
    "Unknown brand";

  return {
    score: clamped,
    isDeal,
    label: isDeal ? (clamped >= 80 ? "High match" : "Possible match") : "Not a deal",
    amount: amt ? amt.amount : 0,
    deadline,
    company: company.slice(0, 200),
    reasons,
  };
}
