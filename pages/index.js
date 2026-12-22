import Link from "next/link";
import { useEffect } from "react";

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const FEATURES = [
  { icon: "M10 8.5v7l6-3.5-6-3.5Zm9.2 3.5a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h10.4a2 2 0 0 1 2 2v4Z", title: "YouTube analytics, live", text: "Subscribers, views, videos and real estimated revenue from the YouTube Analytics API — pulled from your own channel, automatically." },
  { icon: "M4 6h16v12H4z M4 7l8 6 8-6", title: "Brand deals from Gmail", text: "Sponsor emails become a deal pipeline: offer amount, deadline, requirements — accept or reject in one click, synced from your inbox." },
  { icon: "M16 19a4 4 0 0 0-8 0 M12 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 1 0 12 11ZM19 19a3 3 0 0 0-2.4-3M17.5 5.2a3.2 3.2 0 0 1 0 5.6", title: "Your team, with roles", text: "Editors, thumbnail makers, managers — add everyone with their role and commission rate, and keep the whole operation in one place." },
  { icon: "M12 3v18 M16.5 6.5c-.7-1-2.3-1.7-4.5-1.7-2.8 0-4.7 1.3-4.7 3.2 0 4.4 9.6 2.4 9.6 6.1 0 1.9-2.1 3.2-4.9 3.2-2.4 0-4.1-.9-4.9-2.2", title: "Payroll that calculates itself", text: "Enter a video's revenue and the split does itself: team share vs your share, per person, tracked as pending or paid." },
  { icon: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5", title: "Contracts, stored once", text: "Save each person's terms and commission rate so every payout matches what was signed — no spreadsheet archaeology later." },
  { icon: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3Z", title: "A pipeline for ideas", text: "Capture video ideas with niche and potential score, so the next upload is never a blank page." },
];

const BARS = [34, 52, 44, 68, 58, 82, 72, 95, 84, 100];

export default function Home() {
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

    // Gentle 3D tilt on the product preview (skipped for reduced-motion users).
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

  return (
    <main className="wrap">
      <header className="nav">
        <Link className="logo" href="/"><img src="/logo.svg" alt="Creator OS" /> Creator&nbsp;OS</Link>
        <nav className="nav-links">
          <a className="hide-sm" href="#features">Features</a>
          <a className="hide-sm" href="#how">How it works</a>
          <a className="hide-sm" href="#payroll">Payroll</a>
          <Link className="btn" href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <span className="eyebrow"><span className="dot" /> For YouTube creators &amp; teams</span>
        <h1>Run your channel<br />like a <span className="grad">business.</span></h1>
        <p className="lede">
          Analytics, brand deals, your team, payroll and contracts — one beautiful
          operating system instead of five scattered tools and a messy spreadsheet.
        </p>
        <div className="row hero-ctas">
          <Link className="btn" href="/login">Connect YouTube →</Link>
          <a className="btn secondary" href="#features">See how it works</a>
        </div>
        <div className="hero-stats">
          <div className="stat"><b>6-in-1</b><span>tools in one dashboard</span></div>
          <div className="stat"><b>Auto-split</b><span>payroll per video</span></div>
          <div className="stat"><b>Gmail-synced</b><span>brand deal pipeline</span></div>
        </div>

        <div className="preview-zone reveal" aria-hidden="true">
          <div className="preview-glow" />
          <div className="preview">
            <div className="preview-bar">
              <span className="pdot" style={{ background: "#f87171" }} />
              <span className="pdot" style={{ background: "#fbbf24" }} />
              <span className="pdot" style={{ background: "#34d399" }} />
              <span className="small" style={{ marginLeft: 8 }}>creatoros.app/dashboard</span>
            </div>
            <div className="preview-body">
              <aside className="preview-side">
                <div className="ps-item active">Overview</div>
                <div className="ps-item">Brand Deals</div>
                <div className="ps-item">Team</div>
                <div className="ps-item">Payroll</div>
                <div className="ps-item">Contracts</div>
                <div className="ps-item">Video Ideas</div>
              </aside>
              <div className="preview-main">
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
        <div className="grid">
          {FEATURES.map((f) => (
            <article className="card reveal" key={f.title}>
              <div className="icon-badge"><Icon d={f.icon} /></div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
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
          <div className="card step reveal"><div className="step-num">03</div><h3>See exactly who gets paid</h3><p>Every video's revenue splits itself by your rates. Creator OS shows who is owed what — pending or paid, always clear.</p></div>
        </div>

        <div className="panel reveal" style={{ marginTop: 22 }}>
          <h3 style={{ textTransform: "none", letterSpacing: 0, color: "var(--text)", fontSize: 18 }}>A brand deal, handled end-to-end</h3>
          <div className="pipeline">
            <div className="pipe"><b>📥 Inbox</b><span>Sponsor emails synced from Gmail</span></div><div className="pipe-arrow">→</div>
            <div className="pipe"><b>🔍 Review</b><span>Amount, deadline &amp; requirements at a glance</span></div><div className="pipe-arrow">→</div>
            <div className="pipe"><b>✅ Decide</b><span>Accept or reject in one click</span></div><div className="pipe-arrow">→</div>
            <div className="pipe"><b>💸 Track</b><span>Revenue &amp; commission split recorded</span></div>
          </div>
        </div>
      </section>

      <section id="payroll" className="section">
        <div className="section-head reveal">
          <div className="kicker">Payroll &amp; commission</div>
          <h2>No more guessing <span className="grad">who’s owed what</span></h2>
          <p className="lede" style={{ fontSize: 16 }}>Illustrative example: a video earns $1,000 and your editor’s contract says 15%.</p>
        </div>
        <div className="panel reveal">
          <div className="split">
            <div><div className="lbl">Team member · 15%</div><div className="amt" style={{ color: "#2563eb" }}>$150</div></div>
            <div><div className="lbl">You · 85%</div><div className="amt grad">$850</div></div>
          </div>
          <p className="small" style={{ marginTop: 14 }}>Rates come from each person’s stored contract. Every calculation is saved and can be marked paid — a clean paper trail for the whole team.</p>
        </div>
      </section>

      <section className="section">
        <div className="section-head reveal">
          <div className="kicker">Product tour</div>
          <h2>One workspace, <span className="grad">every job</span></h2>
          <p className="lede" style={{ fontSize: 16 }}>Everything a growing channel juggles — pictured as it feels inside Creator OS.</p>
        </div>
        <div className="grid">
          <article className="card reveal">
            <h3 style={{ marginTop: 0 }}>📈 Analytics at a glance</h3>
            <div className="mini-chart" aria-hidden="true">
              {[38, 56, 47, 70, 62, 86, 100].map((h, i) => (
                <div key={i} className="bar" style={{ height: h + "%", animationDelay: (i * 0.1) + "s" }} />
              ))}
            </div>
            <p style={{ marginTop: 14 }}>Subscribers, views, videos and 28-day revenue from your own channel — always current, never typed in by hand.</p>
          </article>
          <article className="card reveal">
            <h3 style={{ marginTop: 0 }}>🤝 Deals, already filtered</h3>
            <div className="mini-row"><span><b>TechBrand Studios</b> · $5,000</span><span className="pill ok">High match · 92</span></div>
            <div className="mini-row"><span><b>FashionForward</b> · $3,500</span><span className="pill ok">High match · 87</span></div>
            <div className="mini-row"><span>Newsletters &amp; sales spam</span><span className="pill bad">Filtered out</span></div>
            <p style={{ marginTop: 14 }}>Our detection engine scores every sponsor email across many signals, so only genuine offers reach your pipeline.</p>
          </article>
          <article className="card reveal">
            <h3 style={{ marginTop: 0 }}>💸 Every payout, split for you</h3>
            <div className="split-bar" aria-hidden="true">
              <div className="seg-team" style={{ width: "15%" }} />
              <div className="seg-you" style={{ width: "85%" }} />
            </div>
            <div className="row" style={{ marginTop: 10, justifyContent: "space-between" }}>
              <span className="small">Team · 15%</span><span className="small">You · 85%</span>
            </div>
            <p style={{ marginTop: 12 }}>Rates come from each person’s stored contract. Creator OS calculates, tracks pending vs paid, and keeps the paper trail.</p>
          </article>
        </div>

        <div className="steps" style={{ marginTop: 22 }}>
          <div className="card reveal"><h3 style={{ marginTop: 0 }}>🎬 Solo creator? Start here</h3><p>Connect your channel, sync your inbox, and let Creator OS keep analytics and deals organised while you focus on making videos. Add your first contract and commission split in minutes.</p></div>
          <div className="card reveal"><h3 style={{ marginTop: 0 }}>👥 Growing into a team?</h3><p>Add editors, thumbnail makers, and managers with their roles and rates. Every video’s revenue splits itself correctly — no spreadsheet, no awkward money conversations, just a clear record everyone can trust.</p></div>
        </div>
      </section>

      <section className="section faq" style={{ paddingTop: 10 }}>
        <div className="section-head reveal">
          <div className="kicker">Questions</div>
          <h2>Before you <span className="grad">ask</span></h2>
        </div>
        <details className="reveal"><summary>How do brand deals get into Creator OS?</summary><p>Press “Sync Gmail deals” after connecting your inbox. We scan for sponsorship signals — offer amounts, deliverables, campaign language, authenticated company senders — and filter out newsletters, retail promos, and spam. Only strong matches become deals, each showing why it matched.</p></details>
        <details className="reveal"><summary>Does Creator OS pay my team for me?</summary><p>It calculates exactly what each person is owed per video, from the rates in their stored contracts, and tracks pending vs paid. You still send the actual payment yourself — Creator OS keeps the record clean so nothing is missed or double-paid.</p></details>
        <details className="reveal"><summary>Is my YouTube and Gmail data sold or shared?</summary><p>No. Your data is stored in your own account-scoped database and shown only to you. We never sell personal data or use Google data for advertising. Details are in our <Link href="/privacy">Privacy Policy</Link>.</p></details>
        <details className="reveal"><summary>Can I run Creator OS myself?</summary><p>Yes — it’s open source under the MIT License. The full code is on <a href="https://github.com/hanyaly251/creator-os" target="_blank" rel="noreferrer">GitHub</a>; deploy it on any Next.js host with your own free database and Google keys, or just use creatoros.wasmer.app.</p></details>
      </section>

      <section className="cta reveal">
        <h2>Your channel, <span className="grad">finally organized.</span></h2>
        <p className="lede" style={{ margin: "0 auto" }}>Connect YouTube and Gmail once — Creator OS handles the business side from there.</p>
        <div className="row hero-ctas" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/login">Get started →</Link>
        </div>
      </section>

      <footer className="footer">
        <span>© 2026 Creator OS — open source under the MIT License.</span>
        <span><Link href="/privacy">Privacy Policy</Link> · <Link href="/terms">Terms of Service</Link> · Built for creators who work with a team.</span>
      </footer>
    </main>
  );
}
