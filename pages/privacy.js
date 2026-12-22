import Link from "next/link";

export default function Privacy() {
  return (
    <main className="wrap legal">
      <header className="nav">
        <Link className="logo" href="/"><img src="/logo.svg" alt="" /> Creator&nbsp;OS</Link>
        <nav className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link className="btn ghost-sm" href="/login">Sign in</Link>
        </nav>
      </header>

      <h1>Privacy Policy</h1>
      <p className="legal-meta">Last updated: December 2026 · Creator OS is open-source software (MIT License) hosted at creatoros.wasmer.app</p>

      <h2>1. Who we are</h2>
      <p>Creator OS is a creator-management web app for YouTube analytics, brand deals, team management, payroll/commission records, contracts, and video ideas. Questions about this policy or your data can be sent via our <a href="https://github.com/hanyaly251/creator-os/issues" target="_blank" rel="noreferrer">GitHub repository issues</a>.</p>

      <h2>2. Data we collect</h2>
      <ul>
        <li><strong>Google account data (if you sign in with Google):</strong> your name, email address, and profile picture, provided by Google's sign-in.</li>
        <li><strong>YouTube data:</strong> channel statistics (subscribers, views, videos) and, with your permission, estimated revenue from the YouTube Analytics API.</li>
        <li><strong>Gmail data:</strong> only when you press “Sync Gmail deals” — message metadata and snippets of emails matching brand/sponsor keywords, used to create deal records. When you accept a deal, we send one reply email from your account to the brand, using the terms you provide.</li>
        <li><strong>Data you enter:</strong> team members, commission rates, payroll records, contract terms, video ideas, and brand-deal decisions.</li>
        <li><strong>Connection tokens:</strong> a Google refresh token is stored server-side so your YouTube/Gmail connection keeps working between visits. You can revoke it any time in your Google Account permissions.</li>
        <li><strong>Technical data:</strong> our hosting provider (Wasmer) processes requests and may keep standard server logs (such as IP address and timestamps) for security and reliability.</li>
      </ul>

      <h2>3. How we use your data</h2>
      <ul>
        <li>To show your analytics, sync your deals, and calculate payroll splits.</li>
        <li>To sign you in and keep your session secure (a single HttpOnly session cookie — we do not use advertising or tracking cookies).</li>
        <li>To operate, secure, and improve the service.</li>
      </ul>
      <p>We do <strong>not</strong> sell your personal data. We do not use Google user data for advertising, and our use of information received from Google APIs complies with the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Google API Services User Data Policy</a>, including its Limited Use requirements.</p>

      <h2>4. Where data is stored</h2>
      <ul>
        <li>A Postgres database provided by <strong>Neon</strong>, scoped to your account email.</li>
        <li>Hosting by <strong>Wasmer</strong> (application servers).</li>
        <li>Google APIs (YouTube and Gmail) act as data sources, per the permissions you grant.</li>
      </ul>
      <p>Self-hosted deployments follow the same model with whatever database and host the operator configures.</p>

      <h2>5. Sharing</h2>
      <p>Your data is shared only with the processors above (Neon, Wasmer, Google) as needed to run the service, or if required by law. Team records you create are visible within your own account workspace.</p>

      <h2>6. Retention and deletion</h2>
      <p>We keep your records while your account/workspace is active. You can delete individual records (team members, payroll, contracts, ideas) from the dashboard at any time. To delete your Google connection, revoke Creator OS in <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">Google Account permissions</a>. For full deletion of stored records and tokens, contact us via GitHub issues and we will remove them.</p>

      <h2>7. Your choices and rights</h2>
      <p>Depending on where you live, you may have rights to access, correct, export, or delete your personal data, and to withdraw consent. Withdrawing Google consent stops future YouTube/Gmail data flow. Contact us via GitHub issues to exercise these rights.</p>

      <h2>8. Security</h2>
      <p>We use HTTPS via our host, signed HttpOnly session cookies, and server-side environment variables for secrets. No system is perfectly secure, so please also protect your Google account (Creator OS signs in through Google — we never see your Google password).</p>

      <h2>9. Children</h2>
      <p>Creator OS is not directed at children under 13 (or the minimum age in your country, if higher), and should not be used by them.</p>

      <h2>10. Changes to this policy</h2>
      <p>We may update this policy as the service evolves. Material changes will be reflected here with a new “Last updated” date. The open-source code history on GitHub shows exactly what changed and when.</p>

      <footer className="footer">
        <span>© 2026 Creator OS — MIT License.</span>
        <span><Link href="/terms">Terms of Service</Link> · <Link href="/">Home</Link></span>
      </footer>
    </main>
  );
}
