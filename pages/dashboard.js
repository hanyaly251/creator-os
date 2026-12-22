import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

const TABS = ["Overview", "Brand Deals", "Team", "Payroll", "Contracts", "Video Ideas"];
const ROLES = ["Editor", "Thumbnail maker", "Description writer", "Social manager", "Manager"];

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`cos:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try { localStorage.setItem(`cos:${key}`, JSON.stringify(value)); } catch {}
}
const money = (n) => "$" + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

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

  const [member, setMember] = useState({ name: "", email: "", role: "Editor", commissionRate: 15 });
  const [record, setRecord] = useState({ videoTitle: "", totalRevenue: "", commissionRate: 15, memberName: "" });
  const [contract, setContract] = useState({ title: "", partyB: "", terms: "", commissionRate: 15 });
  const [idea, setIdea] = useState({ title: "", niche: "", score: 7 });

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (r) => {
        if (!r.ok) return router.push("/login");
        const d = await r.json();
        setUser(d.user);
      })
      .catch(() => router.push("/login"));

    fetch("/api/youtube-stats").then((r) => r.json()).then(setYt).catch(() => setYt(null));
    fetch("/api/brand-deals").then((r) => r.json()).then((d) => setDeals(d.deals || [])).catch(() => {});

    setTeam(load("team", [
      { id: "t1", name: "Alex Rivera", email: "alex@example.com", role: "Editor", commissionRate: 15 },
      { id: "t2", name: "Maria Chen", email: "maria@example.com", role: "Thumbnail maker", commissionRate: 20 },
    ]));
    setRecords(load("records", []));
    setContracts(load("contracts", []));
    setIdeas(load("ideas", [{ id: "i1", title: "I Tried Editing Like a Pro for 30 Days", niche: "creator tips", score: 8 }]));
  }, [router]);

  useEffect(() => { if (team.length) save("team", team); }, [team]);
  useEffect(() => { save("records", records); }, [records]);
  useEffect(() => { save("contracts", contracts); }, [contracts]);
  useEffect(() => { save("ideas", ideas); }, [ideas]);

  const totals = useMemo(() => {
    const teamPay = records.reduce((s, r) => s + (Number(r.totalRevenue) * Number(r.commissionRate)) / 100, 0);
    const revenue = records.reduce((s, r) => s + Number(r.totalRevenue || 0), 0);
    return { teamPay, revenue, creatorShare: revenue - teamPay };
  }, [records]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  function addMember(e) {
    e.preventDefault();
    if (!member.name.trim()) return;
    setTeam([...team, { ...member, id: Date.now().toString(), commissionRate: Number(member.commissionRate || 0) }]);
    setMember({ name: "", email: "", role: "Editor", commissionRate: 15 });
  }
  function addRecord(e) {
    e.preventDefault();
    if (!record.videoTitle.trim() || !record.totalRevenue) return;
    setRecords([{ ...record, id: Date.now().toString(), status: "pending", totalRevenue: Number(record.totalRevenue), commissionRate: Number(record.commissionRate || 0), createdAt: new Date().toISOString() }, ...records]);
    setRecord({ videoTitle: "", totalRevenue: "", commissionRate: 15, memberName: "" });
  }
  function addContract(e) {
    e.preventDefault();
    if (!contract.title.trim()) return;
    setContracts([{ ...contract, id: Date.now().toString(), signedAt: new Date().toISOString() }, ...contracts]);
    setContract({ title: "", partyB: "", terms: "", commissionRate: 15 });
  }
  function addIdea(e) {
    e.preventDefault();
    if (!idea.title.trim()) return;
    setIdeas([{ ...idea, id: Date.now().toString(), score: Number(idea.score || 5) }, ...ideas]);
    setIdea({ title: "", niche: "", score: 7 });
  }

  if (!user) return <main className="center"><p>Loading Creator OS…</p></main>;

  return (
    <main className="wrap">
      <div className="nav">
        <div className="logo"><img src="/logo.svg" alt="" /> Creator OS</div>
        <div className="row">
          <div className="avatar">{(user.name || "C").split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
          <div><div style={{ fontWeight: 700, fontSize: 14 }}>{user.name}</div><div className="small">{user.email} · {user.provider}</div></div>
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
          <div className="grid">
            <div className="card"><h3>Subscribers</h3><div className="big">{yt ? Number(yt.subscriberCount).toLocaleString() : "—"}</div><p className="small">{yt?.channelTitle || ""}</p></div>
            <div className="card"><h3>Videos</h3><div className="big">{yt ? Number(yt.videoCount).toLocaleString() : "—"}</div><p className="small">Lifetime views: {yt ? Number(yt.viewCount).toLocaleString() : "—"}</p></div>
            <div className="card"><h3>Revenue estimate</h3><div className="big">{yt ? money(yt.revenueEstimate) : "—"}</div><p className="small">{yt?.isMock ? "Demo data" : "Estimate"} — {yt?.note || ""}</p></div>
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
          <p className="small">Demo inbox. Connect Gmail OAuth (gmail.readonly) to sync real offers — deal acceptance logic is ready in /api/brand-deals.</p>
          <table><thead><tr><th>Company</th><th>Offer</th><th>Deadline</th><th>Status</th><th>Requirements</th></tr></thead>
          <tbody>{deals.map((d) => <tr key={d.id}><td>{d.company}</td><td>{money(d.offerAmount)}</td><td>{d.responseDeadline}</td><td><span className={d.status === "pending" ? "pill warn" : "pill ok"}>{d.status}</span></td><td>{d.requirements}</td></tr>)}</tbody></table>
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
            <tbody>{team.map((m) => <tr key={m.id}><td>{m.name}</td><td>{m.email}</td><td>{m.role}</td><td>{m.commissionRate}%</td><td><button className="btn secondary" onClick={() => setTeam(team.filter((x) => x.id !== m.id))}>Remove</button></td></tr>)}</tbody></table>
          </div>
        </>
      )}

      {tab === "Payroll" && (
        <>
          <form className="panel" onSubmit={addRecord}>
            <h2>Calculate commission for a video</h2>
            <label>Video title<input value={record.videoTitle} onChange={(e) => setRecord({ ...record, videoTitle: e.target.value })} required /></label>
            <label>Team member
              <select value={record.memberName} onChange={(e) => setRecord({ ...record, memberName: e.target.value, commissionRate: (team.find((t) => t.name === e.target.value)?.commissionRate ?? record.commissionRate) })}>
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
              <tbody>{records.map((r) => { const pay = (r.totalRevenue * r.commissionRate) / 100; return <tr key={r.id}><td>{r.videoTitle}{r.memberName ? ` — ${r.memberName}` : ""}</td><td>{money(r.totalRevenue)}</td><td>{r.commissionRate}%</td><td>{money(pay)}</td><td>{money(r.totalRevenue - pay)}</td><td><span className="pill warn">{r.status}</span> <button className="btn secondary" onClick={() => setRecords(records.map((x) => x.id === r.id ? { ...x, status: "paid" } : x))}>Mark paid</button></td></tr>; })}</tbody></table>)}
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

      <p className="small">Demo storage is per-browser (localStorage). Add a database (e.g. Supabase) before inviting a real team — see README.</p>
    </main>
  );
}
