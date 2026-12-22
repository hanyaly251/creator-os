import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

const TABS = ["Overview", "Brand Deals", "Team", "Payroll", "Contracts", "Video Ideas"];
const ROLES = ["Editor", "Thumbnail maker", "Description writer", "Social manager", "Manager"];
const money = (n) => "$" + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(`cos:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveLocal(key, value) {
  try { localStorage.setItem(`cos:${key}`, JSON.stringify(value)); } catch {}
}
async function api(path, options) {
  const r = await fetch(path, { headers: { "Content-Type": "application/json" }, ...options });
  return r.json().catch(() => ({}));
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("Overview");
  const [yt, setYt] = useState(null);
  const [deals, setDeals] = useState([]);
  const [team, setTeam] = useState([]);
  const [records, setRecords] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [dbReady, setDbReady] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  const [member, setMember] = useState({ name: "", email: "", role: "Editor", commissionRate: 15 });
  const [record, setRecord] = useState({ videoTitle: "", totalRevenue: "", commissionRate: 15, memberName: "" });
  const [contract, setContract] = useState({ title: "", partyB: "", terms: "", commissionRate: 15 });
  const [idea, setIdea] = useState({ title: "", niche: "", score: 7 });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const me = await fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (!me) { router.push("/login"); return; }
      if (cancelled) return;
      setUser(me.user);

      const [ytData, dealsData, teamData, payrollData, contractsData, ideasData] = await Promise.all([
        api("/api/youtube-stats"),
        api("/api/brand-deals"),
        api("/api/team"),
        api("/api/payroll"),
        api("/api/contracts"),
        api("/api/ideas"),
      ]);
      if (cancelled) return;
      setYt(ytData && ytData.source ? ytData : null);
      setDeals(dealsData.deals || []);

      const persistent = Boolean(teamData.persistent);
      setDbReady(persistent);
      if (persistent) {
        setTeam(teamData.items || []);
        setRecords(payrollData.items || []);
        setContracts(contractsData.items || []);
        setIdeas(ideasData.items || []);
      } else {
        setTeam(loadLocal("team", []));
        setRecords(loadLocal("records", []));
        setContracts(loadLocal("contracts", []));
        setIdeas(loadLocal("ideas", []));
      }
      setHydrated(true);
    })();
    return () => { cancelled = true; };
  }, [router]);

  // Persist to localStorage ONLY in browser-storage fallback mode and ONLY after hydration.
  // (Fixes a bug where empty initial state overwrote saved data on load.)
  useEffect(() => { if (hydrated && !dbReady) saveLocal("team", team); }, [team, hydrated, dbReady]);
  useEffect(() => { if (hydrated && !dbReady) saveLocal("records", records); }, [records, hydrated, dbReady]);
  useEffect(() => { if (hydrated && !dbReady) saveLocal("contracts", contracts); }, [contracts, hydrated, dbReady]);
  useEffect(() => { if (hydrated && !dbReady) saveLocal("ideas", ideas); }, [ideas, hydrated, dbReady]);

  const totals = useMemo(() => {
    const teamPay = records.reduce((s, r) => s + (Number(r.totalRevenue) * Number(r.commissionRate)) / 100, 0);
    const revenue = records.reduce((s, r) => s + Number(r.totalRevenue || 0), 0);
    return { teamPay, revenue, creatorShare: revenue - teamPay };
  }, [records]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  async function syncGmail() {
    setSyncMsg("Syncing Gmail…");
    const r = await api("/api/gmail-sync", { method: "POST", body: "{}" });
    if (r.ok) {
      setSyncMsg(`Gmail sync done: ${r.inserted} new deal(s) from ${r.synced} email(s).`);
      const d = await api("/api/brand-deals");
      setDeals(d.deals || []);
    } else {
      setSyncMsg(r.error || "Gmail sync failed.");
    }
  }

  async function addMember(e) {
    e.preventDefault();
    if (!member.name.trim()) return;
    const payload = { ...member, commissionRate: Number(member.commissionRate || 0) };
    if (dbReady) {
      const r = await api("/api/team", { method: "POST", body: JSON.stringify(payload) });
      if (r.item) setTeam([r.item, ...team]);
    } else {
      setTeam([...team, { ...payload, id: Date.now().toString() }]);
    }
    setMember({ name: "", email: "", role: "Editor", commissionRate: 15 });
  }
  async function removeMember(id) {
    if (dbReady) await api(`/api/team?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setTeam(team.filter((x) => x.id !== id));
  }
  async function addRecord(e) {
    e.preventDefault();
    if (!record.videoTitle.trim() || !record.totalRevenue) return;
    const payload = { ...record, totalRevenue: Number(record.totalRevenue), commissionRate: Number(record.commissionRate || 0) };
    if (dbReady) {
      const r = await api("/api/payroll", { method: "POST", body: JSON.stringify(payload) });
      if (r.item) setRecords([r.item, ...records]);
    } else {
      setRecords([{ ...payload, id: Date.now().toString(), status: "pending" }, ...records]);
    }
    setRecord({ videoTitle: "", totalRevenue: "", commissionRate: 15, memberName: "" });
  }
  async function markPaid(id) {
    if (dbReady) await api("/api/payroll", { method: "PATCH", body: JSON.stringify({ id, status: "paid" }) });
    setRecords(records.map((x) => (x.id === id ? { ...x, status: "paid" } : x)));
  }
  async function addContract(e) {
    e.preventDefault();
    if (!contract.title.trim()) return;
    const payload = { ...contract, commissionRate: Number(contract.commissionRate || 0) };
    if (dbReady) {
      const r = await api("/api/contracts", { method: "POST", body: JSON.stringify(payload) });
      if (r.item) setContracts([r.item, ...contracts]);
    } else {
      setContracts([{ ...payload, id: Date.now().toString() }, ...contracts]);
    }
    setContract({ title: "", partyB: "", terms: "", commissionRate: 15 });
  }
  async function addIdea(e) {
    e.preventDefault();
    if (!idea.title.trim()) return;
    const payload = { ...idea, score: Number(idea.score || 5) };
    if (dbReady) {
      const r = await api("/api/ideas", { method: "POST", body: JSON.stringify(payload) });
      if (r.item) setIdeas([r.item, ...ideas]);
    } else {
      setIdeas([{ ...payload, id: Date.now().toString() }, ...ideas]);
    }
    setIdea({ title: "", niche: "", score: 7 });
  }
  async function setDealStatus(deal, status) {
    if (dbReady) {
      await api("/api/brand-deals", { method: "POST", body: JSON.stringify({ id: deal.id, status, company: deal.company, offerAmount: deal.offerAmount, deadline: deal.deadline, commissionRate: deal.commissionRate, requirements: deal.requirements }) });
    }
    setDeals(deals.map((d) => (d.id === deal.id ? { ...d, status } : d)));
  }

  if (!user) return <main className="center"><p>Loading Creator OS…</p></main>;

  return (
    <main className="wrap">
      <div className="nav">
        <div className="logo"><img src="/logo.svg" alt="" /> Creator OS</div>
        <div className="row">
          <div className="avatar">{(user.name || "C").split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
          <div><div style={{ fontWeight: 700, fontSize: 14 }}>{user.name}</div><div className="small">{user.email} · {dbReady ? "Database connected" : "Browser storage — add DATABASE_URL to sync"}</div></div>
          <button className="btn secondary" onClick={logout}>Sign out</button>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={tab === t ? "tab active" : "tab"} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === "Overview" && (
        <>
          {yt && yt.connected === false && (
            <div className="connect-banner">
              <div>
                <h2>Connect your YouTube channel</h2>
                <p className="small" style={{ maxWidth: 560 }}>See real subscribers, views and revenue here. Connect once with Google (YouTube + Analytics access) — takes under a minute.</p>
              </div>
              <a className="btn" href="/api/auth/google">Connect YouTube</a>
            </div>
          )}
          <div className="grid">
            <div className="card"><h3>Subscribers</h3><div className="big">{yt?.subscriberCount != null ? Number(yt.subscriberCount).toLocaleString() : "—"}</div><p className="small">{yt?.channelTitle || ""}</p></div>
            <div className="card"><h3>Videos</h3><div className="big">{yt?.videoCount != null ? Number(yt.videoCount).toLocaleString() : "—"}</div><p className="small">Lifetime views: {yt?.viewCount != null ? Number(yt.viewCount).toLocaleString() : "—"}</p></div>
            <div className="card"><h3>Revenue (28d)</h3><div className="big">{(yt?.revenue ?? yt?.revenueEstimate) != null ? money(yt.revenue ?? yt.revenueEstimate) : "—"}</div><p className="small">{yt?.source ? `${yt.source} — ` : ""}{yt?.note || ""}</p></div>
            <div className="card"><h3>Pending brand deals</h3><div className="big">{deals.filter((d) => d.status === "pending").length}</div><p className="small">Team: {team.length} · Commission records: {records.length}</p></div>
          </div>
          <div className="panel">
            <h2>Pending payouts</h2>
            <p className="small">Tracked commission revenue {money(totals.revenue)} · Team share {money(totals.teamPay)} · Creator share {money(totals.creatorShare)}. Add splits in the Payroll tab.</p>
          </div>
        </>
      )}

      {tab === "Brand Deals" && (
        <div className="panel">
          <h2>Brand deals</h2>
          <p className="small">Sync pulls brand/sponsor emails from your Gmail into deals (needs DATABASE_URL + Google sign-in with Gmail access, and the Gmail API enabled).</p>
          <div className="row" style={{ margin: "10px 0" }}>
            <button className="btn" onClick={syncGmail}>Sync Gmail deals</button>
            {syncMsg && <span className="small">{syncMsg}</span>}
          </div>
          {deals.length === 0 && (
            <div className="empty"><b>No brand deals yet</b>Sync your Gmail above — sponsor emails will appear here with amount, deadline and requirements.</div>
          )}
          <table><thead><tr><th>Company</th><th>Offer</th><th>Deadline</th><th>Status</th><th>Requirements</th><th>Decision</th></tr></thead>
          <tbody>{deals.map((d) => (
            <tr key={d.id}><td>{d.company}</td><td>{money(d.offerAmount)}</td><td>{d.deadline || "—"}</td>
            <td><span className={d.status === "pending" ? "pill warn" : "pill ok"}>{d.status}</span></td><td>{d.requirements}</td>
            <td><div className="row">
              <button className="btn secondary" onClick={() => setDealStatus(d, "accepted")}>Accept</button>
              <button className="btn secondary" onClick={() => setDealStatus(d, "rejected")}>Reject</button>
            </div></td></tr>
          ))}</tbody></table>
        </div>
      )}

      {tab === "Team" && (
        <>
          <form className="panel" onSubmit={addMember}>
            <h2>Add team member</h2>
            <label>Name<input value={member.name} onChange={(e) => setMember({ ...member, name: e.target.value })} required /></label>
            <label>Email<input type="email" value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} /></label>
            <label>Role<select value={member.role} onChange={(e) => setMember({ ...member, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
            <label>Commission %<input type="number" min="0" max="100" value={member.commissionRate} onChange={(e) => setMember({ ...member, commissionRate: e.target.value })} /></label>
            <button className="btn" type="submit">Add member</button>
          </form>
          <div className="panel"><h2>Team ({team.length})</h2>
            <table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Commission</th><th></th></tr></thead>
            <tbody>{team.map((m) => <tr key={m.id}><td>{m.name}</td><td>{m.email}</td><td>{m.role}</td><td>{m.commissionRate}%</td><td><button className="btn secondary" onClick={() => removeMember(m.id)}>Remove</button></td></tr>)}</tbody></table>
          </div>
        </>
      )}

      {tab === "Payroll" && (
        <>
          <form className="panel" onSubmit={addRecord}>
            <h2>Calculate commission for a video</h2>
            <label>Video title<input value={record.videoTitle} onChange={(e) => setRecord({ ...record, videoTitle: e.target.value })} required /></label>
            <label>Team member
              <select value={record.memberName} onChange={(e) => { const mt = team.find((t) => t.name === e.target.value); setRecord({ ...record, memberName: e.target.value, commissionRate: mt ? mt.commissionRate : record.commissionRate }); }}>
                <option value="">Select…</option>{team.map((t) => <option key={t.id}>{t.name}</option>)}
              </select></label>
            <label>Total revenue ($)<input type="number" min="0" step="0.01" value={record.totalRevenue} onChange={(e) => setRecord({ ...record, totalRevenue: e.target.value })} required /></label>
            <label>Commission %<input type="number" min="0" max="100" value={record.commissionRate} onChange={(e) => setRecord({ ...record, commissionRate: e.target.value })} /></label>
            <button className="btn" type="submit">Save calculation</button>
            {record.totalRevenue && <p className="small" style={{ marginTop: 10 }}>Team gets {money((Number(record.totalRevenue) * Number(record.commissionRate || 0)) / 100)} · You keep {money(Number(record.totalRevenue) - (Number(record.totalRevenue) * Number(record.commissionRate || 0)) / 100)}</p>}
          </form>
          <div className="panel"><h2>Records</h2>
            {records.length === 0 ? <p className="small">No records yet.</p> : (
              <table><thead><tr><th>Video</th><th>Revenue</th><th>Rate</th><th>Team pay</th><th>Creator</th><th>Status</th></tr></thead>
              <tbody>{records.map((r) => { const pay = (Number(r.totalRevenue) * Number(r.commissionRate)) / 100; return <tr key={r.id}><td>{r.videoTitle}{r.memberName ? ` — ${r.memberName}` : ""}</td><td>{money(r.totalRevenue)}</td><td>{r.commissionRate}%</td><td>{money(pay)}</td><td>{money(Number(r.totalRevenue) - pay)}</td><td><span className="pill warn">{r.status}</span> <button className="btn secondary" onClick={() => markPaid(r.id)}>Mark paid</button></td></tr>; })}</tbody></table>)}
          </div>
        </>
      )}

      {tab === "Contracts" && (
        <>
          <form className="panel" onSubmit={addContract}>
            <h2>Store a contract</h2>
            <p className="small">Record terms here; the commission % feeds payroll so payouts match what was signed. (File upload / PDF parsing is a future upgrade.)</p>
            <label>Title<input value={contract.title} onChange={(e) => setContract({ ...contract, title: e.target.value })} required /></label>
            <label>Other party<input value={contract.partyB} onChange={(e) => setContract({ ...contract, partyB: e.target.value })} /></label>
            <label>Terms<textarea value={contract.terms} onChange={(e) => setContract({ ...contract, terms: e.target.value })} rows={3} style={{ width: "100%", background: "#0d1526", border: "1px solid var(--line)", color: "var(--text)", borderRadius: 10, padding: 11, margin: "6px 0 12px", font: "inherit" }} /></label>
            <label>Commission %<input type="number" min="0" max="100" value={contract.commissionRate} onChange={(e) => setContract({ ...contract, commissionRate: e.target.value })} /></label>
            <button className="btn" type="submit">Save contract</button>
          </form>
          <div className="panel"><h2>Contracts ({contracts.length})</h2>
            {contracts.length === 0 ? <p className="small">No contracts stored yet.</p> : contracts.map((c) => <p key={c.id}><strong>{c.title}</strong> — {c.partyB} · {c.commissionRate}% · <span className="small">{c.terms}</span></p>)}
          </div>
        </>
      )}

      {tab === "Video Ideas" && (
        <>
          <form className="panel" onSubmit={addIdea}>
            <h2>Add video idea</h2>
            <label>Title<input value={idea.title} onChange={(e) => setIdea({ ...idea, title: e.target.value })} required /></label>
            <label>Niche<input value={idea.niche} onChange={(e) => setIdea({ ...idea, niche: e.target.value })} /></label>
            <label>Potential score (1–10)<input type="number" min="1" max="10" value={idea.score} onChange={(e) => setIdea({ ...idea, score: e.target.value })} /></label>
            <button className="btn" type="submit">Save idea</button>
          </form>
          <div className="panel"><h2>Pipeline ({ideas.length})</h2>
            {ideas.map((i) => <p key={i.id}><strong>{i.title}</strong> <span className="small">· {i.niche} · score {i.score}/10</span></p>)}
          </div>
        </>
      )}

      <p className="small">{dbReady ? "Saved to your database, per account." : "Saved only in this browser. Add the free Neon DATABASE_URL to persist per account on the server — see README."}</p>
    </main>
  );
}
