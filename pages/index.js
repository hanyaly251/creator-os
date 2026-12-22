import Link from "next/link";

const FEATURES = [
  ["YouTube Studio analytics", "Subscribers, views and videos from the YouTube Data API when configured — demo data until then, clearly labelled."],
  ["Brand deals from Gmail", "Track offers, deadlines and whether to accept. Demo inbox until Gmail OAuth is connected."],
  ["Team management", "Add editors, thumbnail makers and managers with roles and commission rates."],
  ["Payroll & commission", "Automatic per-video split: team share vs creator share, with pending/paid tracking."],
  ["Contracts", "Store agreement terms and commission rates per person so payouts stay consistent."],
  ["Video ideas", "Keep a ranked idea pipeline instead of losing concepts in notes."],
];

export default function Home() {
  return (
    <main className="wrap">
      <div className="nav">
        <div className="logo"><img src="/logo.svg" alt="Creator OS" /> Creator OS</div>
        <Link className="btn" href="/login">Sign in</Link>
      </div>
      <section className="hero">
        <h1>The operating system<br />for <span className="grad">creators.</span></h1>
        <p className="lede">One dashboard for YouTube analytics, brand deals, your team, payroll and contracts — so you run the business side of the channel without five different tools.</p>
        <div className="row" style={{ marginTop: 22 }}>
          <Link className="btn" href="/login">Get started</Link>
          <Link className="btn secondary" href="/login">Try the demo</Link>
        </div>
      </section>
      <section className="grid">
        {FEATURES.map(([t, d]) => (
          <div className="card" key={t}><h3>{t}</h3><p className="small" style={{ fontSize: 15 }}>{d}</p></div>
        ))}
      </section>
      <p className="small">Creator OS — built for creators who work with a team.</p>
    </main>
  );
}
