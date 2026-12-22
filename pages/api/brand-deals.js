const DEALS = [
  { id: "deal-1", company: "TechBrand Studios", offerAmount: 5000, status: "pending", responseDeadline: "2026-01-15", commissionRate: 20, requirements: "100k+ views, tech niche, 60s+ integration" },
  { id: "deal-2", company: "FashionForward", offerAmount: 3500, status: "accepted", responseDeadline: "2026-01-10", commissionRate: 15, requirements: "Fashion/lifestyle content" },
  { id: "deal-3", company: "GamingGear Co.", offerAmount: 7500, status: "pending", responseDeadline: "2026-01-20", commissionRate: 25, requirements: "Gaming content, gameplay footage" },
];

export default function handler(req, res) {
  if (req.method === "POST") {
    const { dealId, action } = req.body || {};
    return res.status(200).json({ ok: true, dealId, action, note: "Demo only — connect Gmail OAuth to sync real inbox deals." });
  }
  return res.status(200).json({
    isMock: true,
    source: "demo — connect Gmail to read real brand-deal emails",
    deals: DEALS,
    pendingDeals: DEALS.filter((d) => d.status === "pending").length,
  });
}
