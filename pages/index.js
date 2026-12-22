import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const PREVIEW_TABS = ["Overview", "Brand Deals", "Team", "Payroll", "Contracts", "Video Ideas"];
const BARS = [34, 52, 44, 68, 58, 82, 72, 95, 84, 100];
const money = (n) => "$" + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });

const PRESET_MEMBERS = [
  { name: "Editor", rate: 15 },
  { name: "Thumbnail Artist", rate: 10 },
  { name: "Manager", rate: 5 },
  { name: "Description Writer", rate: 8 },
  { name: "Social Manager", rate: 7 },
];
const SEG_COLORS = [
  "linear-gradient(90deg,#60a5fa,#2563eb)",
  "linear-gradient(90deg,#38bdf8,#0284c7)",
  "linear-gradient(90deg,#7dd3fc,#0369a1)",
  "linear-gradient(90deg,#93c5fd,#1d4ed8)",
  "linear-gradient(90deg,#bae6fd,#075985)",
];

function PreviewContent({ tab }) {
  if (tab === "Brand Deals") {
    return (
      <div>
        <div className="mini-row"><span><b>TechBrand Studios</b> · $5,000</span><span className="pill ok">High match · 92</span></div>
        <div className="mini-row"><span><b>FashionForward</b> · $3,500</span><span className="pill ok">Accepted</span></div>
        <div className="mini-row"><span>Newsletters &amp; sales spam</span><span className="pill bad">Filtered out</span></div>
        <p className="small" style={{ marginTop: 14 }}>Detected from Gmail — amount, deadline, and why it matched, all extracted automatically.</p>
      </div>
    );
  }
  if (tab === "Team") {
    return (
      <div>
        <div className="mini-row"><span><span className="avatar sm" style={{ display: "inline-grid", marginRight: 10 }}>AR</span><b>Alex Rivera</b> · Editor</span><span className="pill">15%</span></div>
        <div className="mini-row"><span><span className="avatar sm" style={{ display: "inline-grid", marginRight: 10 }}>MC</span><b>Maria Chen</b> · Thumbnail Artist</span><span className="pill">10%</span></div>
        <div className="mini-row"><span><span className="avatar sm" style={{ display: "inline-grid", marginRight: 10 }}>JP</span><b>Jordan Park</b> · Manager</span><span className="pill">5%</span></div>
        <p className="small" style={{ marginTop: 14 }}>Roles and commission rates per person — the same rates that drive every payroll split.</p>
      </div>
    );
  }
  if (tab === "Payroll") {
    return (
      <div>
        <div className="split-bar" aria-hidden="true"><div className="seg-team" style={{ width: "25%" }} /><div className="seg-you" style={{ width: "75%" }} /></div>
        <div className="split" style={{ marginTop: 14 }}>
          <div><div className="lbl">Team · 25%</div><div className="amt" style={{ color: "#2563eb" }}>$250</div></div>
          <div><div className="lbl">You · 75%</div><div className="amt grad">$750</div></div>
        </div>
        <p className="small" style={{ marginTop: 12 }}>Example on $1,000 revenue. In the app, splits use each person’s contract rate.</p>
      </div>
    );
  }
  if (tab === "Contracts") {
    return (
      <div>
        <div className="mini-row"><span><span className="pdf-badge">PDF</span> <b>Editor Agreement</b></span><span className="pill ok">Signed</span></div>
        <div className="mini-row"><span><span className="pdf-badge">PDF</span> <b>Thumbnail Artist Terms</b></span><span className="pill ok">Signed</span></div>
        <div className="mini-row"><span><span className="pdf-badge">PDF</span> <b>Brand Deal — TechBrand</b></span><span className="pill warn">Pending</span></div>
        <p className="small" style={{ marginTop: 14 }}>Terms and commission rates stored once — every payout stays consistent with what was signed.</p>
      </div>
    );
  }
  if (tab === "Video Ideas") {
    return (
      <div className="kanban" style={{ marginTop: 4 }}>
        <div className="kanban-col"><h5>Ideas</h5><div className="kanban-card">I edited like a pro for 30 days</div><div className="kanban-card">Budget studio tour</div></div>
        <div className="kanban-col"><h5>In progress</h5><div className="kanban-card">Thumbnail makeover series</div></div>
        <div className="kanban-col"><h5>Ready</h5><div className="kanban-card">Gear I actually use</div></div>
      </div>
    );
  }
  return (
    <>
      <div className="pv-cards">
        <div className="pv-card"><small>Subscribers</small><b>1.2M</b><span className="pv-up">▲ growing</span></div>
        <div className="pv-card"><small>Revenue · 28d</small><b>$48,210</b><span className="pv-up">▲ YouTube Analytics</span></div>
        <div className="pv-card"><small>Pending deals</small><b>3</b><span className="pv-up">Gmail synced</span></div>
      </div>
      <div className="chart">
        {BARS.map((h, i) => (
          <div key={i} className="bar" style={{ height: h + "%", animationDelay: (i * 0.09) + "s" }} />
        ))}
      </div>
    </>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState("Overview");
  const [openFaq, setOpenFaq] = useState(0);

  // Live payroll calculator state
  const [revenue, setRevenue] = useState(1000);
  const [members, setMembers] = useState([
    { id: 1, name: "Editor", rate: 15 },
    { id: 2, name: "Thumbnail Artist", rate: 10 },
  ]);
  const totalRate = useMemo(() => members.reduce((s, m) => s + Number(m.rate || 0), 0), [members]);
  const teamTotal = Math.round((Number(revenue) * Math.min(totalRate, 100)) / 100);
  const yourShare = Math.max(0, Number(revenue) - teamTotal);

  function addMember() {
    const used = new Set(members.map((m) => m.name));
    const next = PRESET_MEMBERS.find((p) => !used.has(p.name)) || { name: `Team Member ${members.length + 1}`, rate: 10 };
    setMembers([...members, { id: Date.now(), ...next }]);
  }
  function updateMember(id, patch) {
    setMembers(members.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }
  function removeMember(id) {
    setMembers(members.filter((m) => m.id !== id));
  }

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach((e) => io.observe(e));
    } else {
      els.forEach((e) => e.classList.add("in"));
    }

    const zone = document.querySelector(".preview-zone");
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let onMove = null;
    let onLeave = null;
    if (zone && fine && !reduced) {
      zone.style.transition = "transform .25s ease-out";
      onMove = (e) => {
        const r = zone.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        zone.style.transform = `rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg)`;
      };
      onLeave = () => { zone.style.transform = ""; };
      zone.addEventListener("mousemove", onMove);
      zone.addEventListener("mouseleave", onLeave);
    }
    return () => {
      if (io) io.disconnect();
      if (zone && onMove) { zone.removeEventListener("mousemove", onMove); zone.removeEventListener("mouseleave", onLeave); }
    };
  }, []);

  const NAV = [
    { href: "#features", label: "Features" },
    { href: "#how", label: "How it works" },
    { href: "#payroll", label: "Payroll" },
    { href: "#security", label: "Security" },
    { href: "#faq", label: "FAQ" },
  ];

  const FAQS = [
    { q: "How do brand deals get into Creator OS?", a: "Press “Sync Gmail deals” after connecting your inbox. We scan for sponsorship signals — offer amounts, deliverables, campaign language, authenticated company senders — and filter out newsletters, retail promos, and spam. Only strong matches become deals, each showing why it matched." },
    { q: "Does Creator OS pay my team for me?", a: "It calculates exactly what each person is owed per video, from the rates in their stored contracts, and tracks pending vs paid. You still send the actual payment yourself — Creator OS keeps the record clean so nothing is missed or double-paid." },
    { q: "Is my YouTube and Gmail data sold or shared?", a: "No. Your data is stored in your own account-scoped database and shown only to you. We never sell personal data or use Google data for advertising. Full details are in our Privacy Policy." },
    { q: "Can I run Creator OS myself?", a: "Yes — it’s open source under the MIT License. The full code is on GitHub; deploy it on any Next.js host with your own free database and Google keys, or just use creatoros.wasmer.app." },
  ];

  return (
    <main className="wrap">
      <header className={menuOpen ? "nav open" : "nav"}>
        <Link className="logo" href="/"><img src="/logo.svg" alt="Creator OS" /> Creator&nbsp;OS</Link>
        <nav className="nav-links">
          {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
          <Link className="btn" href="/login">Connect YouTube&nbsp;→</Link>
        </nav>
        <button className="burger" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "✕" : "☰"}</button>
        <div className="mobile-panel">
          {NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setMenuOpen(false)}>{n.label}</a>)}
          <Link className="btn" href="/login" onClick={() => setMenuOpen(false)}>Connect YouTube&nbsp;→</Link>
        </div>
      </header>

      <section className="hero">
        <span className="eyebrow"><span className="dot" /> For YouTube creators &amp; teams</span>
        <h1>Run your channel<br />like a <span className="grad">business.</span></h1>
        <p className="lede">
          Analytics, brand deals, your team, payroll and contracts — one calm operating
          system instead of five scattered tools and a messy spreadsheet.
        </p>
        <div className="row hero-ctas">
          <Link className="btn" href="/login">Connect YouTube →</Link>
          <a className="btn secondary" href="#how">See how it works</a>
        </div>
        <div className="hero-stats">
          <div className="stat"><b>6-in-1</b><span>tools in one dashboard</span></div>
          <div className="stat"><b>Auto-split</b><span>payroll per video</span></div>
          <div className="stat"><b>Gmail-synced</b><span>brand deal pipeline</span></div>
        </div>

        <div className="preview-zone reveal">
          <div className="preview-glow" />
          <div className="preview">
            <div className="preview-bar">
              <span className="pdot" style={{ background: "#f87171" }} />
              <span className="pdot" style={{ background: "#fbbf24" }} />
              <span className="pdot" style={{ background: "#34d399" }} />
              <span className="small" style={{ marginLeft: 8 }}>creatoros.app/dashboard — click a tab to switch views</span>
            </div>
            <div className="preview-body">
              <aside className="preview-side">
                {PREVIEW_TABS.map((t) => (
                  <button key={t} type="button" className={previewTab === t ? "ps-item active" : "ps-item"} onClick={() => setPreviewTab(t)}>{t}</button>
                ))}
              </aside>
              <div className="preview-main">
                <PreviewContent tab={previewTab} />
              </div>
            </div>
          </div>
        </div>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <span key={dup}>YouTube Analytics ✦ Gmail Brand Deals ✦ Team Management ✦ Payroll &amp; Commissions ✦ Contracts ✦ Video Ideas ✦&nbsp;</span>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="section">
        <div className="section-head reveal">
          <div className="kicker">Everything in one place</div>
          <h2>Six tools merged into <span className="grad">one calm dashboard</span></h2>
          <p className="lede" style={{ fontSize: 16 }}>Connect once with Google, then Creator OS keeps your analytics, deals, people and payouts in sync for you.</p>
        </div>

        <div className="bento">
          <article className="card reveal b-span4">
            <div className="icon-badge"><Icon d="M10 8.5v7l6-3.5-6-3.5Zm9.2 3.5a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h10.4a2 2 0 0 1 2 2v4Z" /></div>
            <h3>YouTube analytics, live</h3>
            <p>Subscribers, views, videos and real estimated revenue from the YouTube Analytics API — pulled from your own channel, automatically.</p>
            <div className="mini-chart" aria-hidden="true">
              {[38, 56, 47, 70, 62, 86, 100].map((h, i) => (
                <div key={i} className="bar" style={{ height: h + "%", animationDelay: (i * 0.1) + "s" }} />
              ))}
            </div>
          </article>

          <article className="card reveal b-span2">
            <div className="icon-badge"><Icon d="M4 6h16v12H4z M4 7l8 6 8-6" /></div>
            <h3>Brand deals from Gmail</h3>
            <p>Sponsor emails become a deal pipeline — amount, deadline, requirements — accept or reject in one click. Accepting sends your reply with your saved terms.</p>
            <div className="mini-row"><span><b>TechBrand</b> · $5,000</span><span className="pill ok">92</span></div>
            <div className="mini-row"><span>Sales spam</span><span className="pill bad">Filtered</span></div>
          </article>

          <article className="card reveal b-span2">
            <div className="icon-badge"><Icon d="M16 19a4 4 0 0 0-8 0 M12 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 1 0 12 11ZM19 19a3 3 0 0 0-2.4-3M17.5 5.2a3.2 3.2 0 0 1 0 5.6" /></div>
            <h3>Your team, with roles</h3>
            <p>Editors, thumbnail makers, managers — everyone with their role and commission rate, in one place.</p>
            <div className="avatars" aria-hidden="true">
              <span className="avatar sm">AR</span><span className="avatar sm">MC</span><span className="avatar sm">JP</span><span className="avatar sm">+</span>
            </div>
          </article>

          <article className="card reveal b-span2">
            <div className="icon-badge"><Icon d="M12 3v18 M16.5 6.5c-.7-1-2.3-1.7-4.5-1.7-2.8 0-4.7 1.3-4.7 3.2 0 4.4 9.6 2.4 9.6 6.1 0 1.9-2.1 3.2-4.9 3.2-2.4 0-4.1-.9-4.9-2.2" /></div>
            <h3>Payroll that calculates itself</h3>
            <p>Enter a video’s revenue and the split does itself — tracked as pending or paid.</p>
            <div className="split-bar" aria-hidden="true"><div className="seg-team" style={{ width: "25%" }} /><div className="seg-you" style={{ width: "75%" }} /></div>
            <div className="row" style={{ marginTop: 9, justifyContent: "space-between" }}><span className="small">Team 25%</span><span className="small">You 75%</span></div>
          </article>

          <article className="card reveal b-span2">
            <div className="icon-badge"><Icon d="M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5" /></div>
            <h3>Contracts, stored once</h3>
            <p>Terms and commission rates per person, so every payout matches what was signed.</p>
            <div style={{ marginTop: 14 }}><span className="pdf-badge">PDF · Signed</span></div>
            <div className="doc-lines" aria-hidden="true"><span style={{ width: "92%" }} /><span style={{ width: "84%" }} /><span style={{ width: "64%" }} /></div>
          </article>

          <article className="card reveal b-span6">
            <div className="icon-badge"><Icon d="M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3Z" /></div>
            <h3>A pipeline for ideas</h3>
            <p>Capture video ideas with niche and potential score — from first spark to ready-to-film, so the next upload is never a blank page.</p>
            <div className="kanban">
              <div className="kanban-col"><h5>Ideas</h5><div className="kanban-card">I edited like a pro for 30 days</div><div className="kanban-card">Budget studio tour</div></div>
              <div className="kanban-col"><h5>In progress</h5><div className="kanban-card">Thumbnail makeover series</div></div>
              <div className="kanban-col"><h5>Ready</h5><div className="kanban-card">Gear I actually use</div></div>
            </div>
          </article>
        </div>
      </section>

      <section id="how" className="section">
        <div className="section-head reveal">
          <div className="kicker">Set up in minutes</div>
          <h2>From sign-up to payday, <span className="grad">in three steps</span></h2>
        </div>
        <div className="steps">
          <div className="card step reveal"><div className="step-num">01</div><h3>Connect your channel</h3><p>Sign in with Google and allow YouTube + Gmail access. Your real analytics and inbox deals start flowing in — nothing fake, nothing manual.</p></div>
          <div className="card step reveal"><div className="step-num">02</div><h3>Add your team &amp; contracts</h3><p>Editors, thumbnail makers, managers — each with a role, terms, and commission rate stored once, exactly as signed.</p></div>
          <div className="card step reveal"><div className="step-num">03</div><h3>See exactly who gets paid</h3><p>Every video’s revenue splits itself by your rates. Creator OS shows who is owed what — pending or paid, always clear.</p></div>
        </div>

        <div className="panel reveal" style={{ marginTop: 22 }}>
          <h3 style={{ textTransform: "none", letterSpacing: 0, color: "var(--text)", fontSize: 18 }}>A brand deal, handled end-to-end</h3>
          <div className="pipeline">
            <div className="pipe"><b>📥 Inbox</b><span>Sponsor emails synced from Gmail</span></div><div className="pipe-arrow">→</div>
            <div className="pipe"><b>🔍 Review</b><span>Offer, deadline &amp; match score</span></div><div className="pipe-arrow">→</div>
            <div className="pipe"><b>✅ Decide</b><span>1-click accept (auto-reply) or reject</span></div><div className="pipe-arrow">→</div>
            <div className="pipe"><b>💸 Track</b><span>Revenue &amp; commission split recorded</span></div>
          </div>
        </div>
      </section>

      <section id="payroll" className="section">
        <div className="section-head reveal">
          <div className="kicker">Payroll &amp; commission — try it live</div>
          <h2>Drag the sliders. <span className="grad">Watch the split.</span></h2>
          <p className="lede" style={{ fontSize: 16 }}>This is the real calculator logic from the app. Set a video’s revenue, add your team, and see exactly who gets what.</p>
        </div>
        <div className="panel reveal">
          <label>Video revenue — <b style={{ color: "#0F172A" }}>{money(revenue)}</b>
            <input type="range" min="100" max="10000" step="50" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} style={{ accentColor: "#2563eb" }} />
          </label>

          {members.map((m) => (
            <div className="calc-member" key={m.id}>
              <input type="text" value={m.name} aria-label="Team member role" onChange={(e) => updateMember(m.id, { name: e.target.value })} />
              <input type="range" min="0" max="60" step="1" value={m.rate} aria-label={`${m.name} commission percent`} onChange={(e) => updateMember(m.id, { rate: Number(e.target.value) })} />
              <span className="pill">{m.rate}% · {money((Number(revenue) * Number(m.rate || 0)) / 100)}</span>
              <button type="button" className="btn secondary ghost-sm" aria-label={`Remove ${m.name}`} onClick={() => removeMember(m.id)}>✕</button>
            </div>
          ))}

          <div className="row" style={{ marginTop: 14 }}>
            <button type="button" className="btn secondary ghost-sm" onClick={addMember}>+ Add team member</button>
            <span className="small">Preset roles cycle: Editor · Thumbnail Artist · Manager · Description Writer · Social Manager</span>
          </div>

          <div className="split-bar" aria-hidden="true" style={{ marginTop: 20 }}>
            {members.map((m, i) => (
              <div key={m.id} style={{ width: `${Math.min(Number(m.rate || 0), 100)}%`, background: SEG_COLORS[i % SEG_COLORS.length] }} />
            ))}
            <div className="seg-you" style={{ width: `${Math.max(0, 100 - totalRate)}%` }} />
          </div>

          <div className="split">
            <div><div className="lbl">Team total · {Math.min(totalRate, 100)}%</div><div className="amt" style={{ color: "#2563eb" }}>{money(teamTotal)}</div></div>
            <div><div className="lbl">Your share</div><div className="amt grad">{money(yourShare)}</div></div>
          </div>
          {totalRate > 100 && <p className="small" style={{ color: "#b91c1c", marginTop: 10 }}>Team rates add up to more than 100% — in Creator OS your contracts keep this honest before it matters.</p>}
          <div style={{ marginTop: 18 }}><Link className="btn" href="/login">Save these splits in Creator OS →</Link></div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="steps">
          <div className="card reveal"><h3 style={{ marginTop: 0 }}>🎬 Solo creator? Start here</h3><p>Connect your channel, sync your inbox, and let Creator OS keep analytics and deals organised while you focus on making videos. Add your first contract and commission split in minutes.</p></div>
          <div className="card reveal"><h3 style={{ marginTop: 0 }}>👥 Growing into a team?</h3><p>Add editors, thumbnail makers, and managers with their roles and rates. Every video’s revenue splits itself correctly — no spreadsheet, no awkward money conversations, just a clear record everyone can trust.</p></div>
        </div>
      </section>

      <section id="security" className="section">
        <div className="section-head reveal">
          <div className="kicker">Security, privacy &amp; open source</div>
          <h2>Your channel data, <span className="grad">yours only</span></h2>
        </div>
        <div className="grid" style={{ marginTop: 0 }}>
          <article className="card reveal">
            <div className="icon-badge"><Icon d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" /></div>
            <h3>Account-scoped by design</h3>
            <p>Every record — analytics, deals, team, payroll — belongs to your signed-in account and is never mixed with anyone else’s. Signed sessions, encrypted transport, secrets stored server-side only.</p>
          </article>
          <article className="card reveal">
            <div className="icon-badge"><Icon d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /></div>
            <h3>Never sold, never ads</h3>
            <p>Your YouTube and Gmail data powers your dashboard — nothing else. No ad tracking, no data sale, no model training. Read the full <Link href="/privacy">Privacy Policy</Link>.</p>
          </article>
          <article className="card reveal">
            <div className="icon-badge"><Icon d="M8 6l-6 6 6 6 M16 6l6 6-6 6" /></div>
            <h3>Open source, MIT licensed</h3>
            <p>Every line is public on <a href="https://github.com/hanyaly251/creator-os" target="_blank" rel="noreferrer">GitHub</a> — audit it, fork it, or self-host it on any Next.js host with your own free database. No lock-in, ever.</p>
          </article>
        </div>
      </section>

      <section id="faq" className="section faq" style={{ paddingTop: 6 }}>
        <div className="section-head reveal">
          <div className="kicker">Questions</div>
          <h2>Before you <span className="grad">ask</span></h2>
        </div>
        {FAQS.map((f, i) => (
          <div className={`faq-item reveal${openFaq === i ? " open" : ""}`} key={f.q}>
            <button type="button" className="faq-q" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
              <span>{f.q}</span><span className="plus">+</span>
            </button>
            <div className="faq-a"><div><p>{f.a}</p></div></div>
          </div>
        ))}
      </section>

      <section className="cta reveal">
        <h2>Your channel, <span className="grad">finally organized.</span></h2>
        <p className="lede" style={{ margin: "0 auto" }}>Connect YouTube and Gmail once — Creator OS handles the business side from there.</p>
        <div className="row hero-ctas" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/login">Get started →</Link>
        </div>
      </section>

      <footer>
        <div className="footer-grid">
          <div>
            <Link className="logo" href="/"><img src="/logo.svg" alt="Creator OS" /> Creator&nbsp;OS</Link>
            <p className="small" style={{ marginTop: 14, maxWidth: 300 }}>The calm operating system for YouTube creators and their teams.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#payroll">Payroll calculator</a>
            <Link href="/login">Sign in</Link>
          </div>
          <div>
            <h4>Resources</h4>
            <a href="https://github.com/hanyaly251/creator-os" target="_blank" rel="noreferrer">GitHub repository</a>
            <a href="#security">Security &amp; privacy</a>
            <a href="#faq">FAQ</a>
          </div>
          <div>
            <h4>Legal</h4>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Service</Link>
          </div>
        </div>
        <div className="footer" style={{ marginTop: 10 }}>
          <span>© 2026 Creator OS — open source under the MIT License.</span>
          <span>Built for creators who work with a team.</span>
        </div>
      </footer>
    </main>
  );
}
