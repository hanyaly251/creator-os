import { hasDB, getSql, ensureSchema, requireUser } from "../../lib/db";
import { sendGmailMessage } from "../../lib/gmail";

function toClient(r) {
  return {
    id: r.id,
    company: r.company || "",
    offerAmount: Number(r.offer_amount || 0),
    status: r.status || "pending",
    deadline: r.deadline || "",
    commissionRate: Number(r.commission_rate || 0),
    requirements: r.requirements || "",
    source: r.source || "",
    senderEmail: r.sender_email || "",
    subject: r.subject || "",
    matchScore: Number(r.match_score || 0),
    matchReasons: r.match_reasons || "",
    acceptanceEmailed: Boolean(r.acceptance_emailed),
  };
}

function acceptanceEmail({ deal, terms, creatorName }) {
  const subject = deal.subject ? `Re: ${deal.subject}` : `Re: your brand deal offer`;
  const offerLine = deal.offer_amount && Number(deal.offer_amount) > 0
    ? `Thank you for your offer of $${Number(deal.offer_amount).toLocaleString()}. I'm happy to accept and would love to move forward.`
    : `Thank you for reaching out. I'm happy to accept and would love to move forward.`;
  const termsBlock = terms && terms.trim()
    ? `\nHere are our terms:\n${terms.trim()}\n`
    : `\nPlease let me know the next steps, timeline, and anything you need from me to get started.\n`;
  const body =
    `Hi ${deal.company || "there"} team,\n\n` +
    `${offerLine}\n` +
    termsBlock +
    `\nLooking forward to working with you.\n\nBest regards,\n${creatorName || "Creator OS"}`;
  return { subject: subject.slice(0, 200), body };
}

export default async function handler(req, res) {
  const user = requireUser(req, res);
  if (!user) return;
  const userEmail = user.email || "";

  if (!hasDB()) {
    return res.status(400).json({ error: "Brand deals aren't available right now. Please sign out, sign in with Google® again, then try again." });
  }

  const sql = getSql();
  await ensureSchema(sql);

  if (req.method === "GET") {
    const rows = await sql.query("SELECT * FROM cos_deals WHERE user_email=$1 ORDER BY created_at DESC", [userEmail]);
    const deals = rows.map(toClient);
    return res.status(200).json({
      persistent: true,
      deals,
      pendingDeals: deals.filter((d) => d.status === "pending").length,
    });
  }

  if (req.method === "POST") {
    const { id, action, terms } = req.body || {};
    if (!id || !["accept", "reject", "resend"].includes(action)) {
      return res.status(400).json({ error: "Please choose Accept or Reject for this deal." });
    }
    const rows = await sql.query("SELECT * FROM cos_deals WHERE id=$1 AND user_email=$2", [id, userEmail]);
    const deal = rows[0];
    if (!deal) {
      return res.status(404).json({ error: "That deal could not be found. Sync your inbox again to refresh your deals." });
    }

    if (action === "reject") {
      await sql.query("UPDATE cos_deals SET status='rejected' WHERE id=$1", [id]);
      return res.status(200).json({ persistent: true, ok: true, id, status: "rejected", emailed: false });
    }

    // accept / resend: save status + terms snapshot, then email the brand
    // from the creator's own Gmail account.
    const savedTerms = action === "accept" ? (terms || "").trim() : (deal.accepted_terms || "");
    const { subject, body } = acceptanceEmail({ deal, terms: savedTerms, creatorName: user.name });
    const send = deal.sender_email
      ? await sendGmailMessage(userEmail, { to: deal.sender_email, subject, body })
      : { ok: false, reason: "no-recipient" };

    await sql.query(
      "UPDATE cos_deals SET status='accepted', accepted_terms=$2, acceptance_emailed=$3 WHERE id=$1",
      [id, savedTerms, Boolean(send.ok)]
    );

    let userMessage;
    if (send.ok) {
      userMessage = `Accepted — your reply was sent to ${deal.company} from your Gmail.`;
    } else if (send.reason === "scope" || send.reason === "no-connection") {
      userMessage = "Accepted and saved. We couldn't send the reply yet — sign out, sign in with Google® again and allow sending, then press Resend.";
    } else if (send.reason === "no-recipient") {
      userMessage = "Accepted and saved, but this deal has no sender email on file, so no reply was sent.";
    } else {
      userMessage = "Accepted and saved. The reply email didn't go through — please try Resend in a moment.";
    }
    return res.status(200).json({ persistent: true, ok: true, id, status: "accepted", emailed: Boolean(send.ok), message: userMessage });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
