import "../styles/globals.css";
import Head from "next/head";

const CLOUDS = [
  { w: 220, top: "9%", dur: "95s", delay: "-18s", op: 0.95 },
  { w: 150, top: "22%", dur: "75s", delay: "-52s", op: 0.8 },
  { w: 300, top: "4%", dur: "125s", delay: "-70s", op: 0.7 },
  { w: 130, top: "38%", dur: "65s", delay: "-30s", op: 0.75 },
  { w: 260, top: "58%", dur: "110s", delay: "-88s", op: 0.55 },
  { w: 170, top: "74%", dur: "85s", delay: "-12s", op: 0.65 },
  { w: 200, top: "86%", dur: "100s", delay: "-60s", op: 0.5 },
];

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Creator OS — The Creator Operating System</title>
        <meta name="description" content="YouTube analytics, brand deals, team, payroll and contracts in one creator operating system." />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && (
          <meta name="google-site-verification" content={process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION} />
        )}
      </Head>
      <div className="sky" aria-hidden="true">
        <div className="orb" style={{ width: 420, height: 420, left: "-8%", top: "-12%", background: "rgba(96,165,250,.35)" }} />
        <div className="orb" style={{ width: 360, height: 360, right: "-6%", top: "28%", background: "rgba(56,189,248,.3)", animationDelay: "-6s" }} />
        <div className="orb" style={{ width: 300, height: 300, left: "32%", bottom: "-14%", background: "rgba(147,197,253,.32)", animationDelay: "-3s" }} />
        {CLOUDS.map((c, i) => (
          <div
            key={i}
            className="cloud"
            style={{ width: c.w, height: Math.round(c.w * 0.16), top: c.top, opacity: c.op, animationDuration: c.dur, animationDelay: c.delay }}
          />
        ))}
      </div>
      <Component {...pageProps} />
    </>
  );
}
