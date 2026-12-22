import Link from "next/link";

export default function Terms() {
  return (
    <main className="wrap legal">
      <header className="nav">
        <Link className="logo" href="/"><img src="/logo.svg" alt="" /> Creator&nbsp;OS</Link>
        <nav className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link className="btn ghost-sm" href="/login">Sign in</Link>
        </nav>
      </header>

      <h1>Terms of Service</h1>
      <p className="legal-meta">Last updated: December 2026 · Creator OS is open-source software (MIT License) hosted at creatoros.wasmer.app</p>

      <h2>1. Acceptance of these terms</h2>
      <p>By accessing or using Creator OS (the “Service”), you agree to these Terms of Service and our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do not use the Service. Creator OS is provided by its open-source contributors (see the <a href="https://github.com/hanyaly251/creator-os" target="_blank" rel="noreferrer">GitHub repository</a>).</p>

      <h2>2. What the Service does</h2>
      <p>Creator OS helps creators view YouTube channel analytics, organise brand deals (including syncing sponsor emails from Gmail with your permission, and — only when you press Accept — sending a reply email from your Gmail with your saved terms), manage team records, store contract terms, and calculate payroll/commission splits from data you enter or connect.</p>

      <h2>3. Accounts and sign-in</h2>
      <ul>
        <li>Sign-in is handled by Google. You are responsible for your Google account and for activity under it.</li>
        <li>You agree to provide accurate information and to keep any team/contract records you enter truthful.</li>
        <li>We may suspend access if use violates these terms or applicable law.</li>
      </ul>

      <h2>4. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the Service in violation of YouTube, Google, or Gmail policies, or any applicable law.</li>
        <li>Impersonate others, misuse another person's account or data, or enter personal data you have no right to store.</li>
        <li>Attempt to disrupt, reverse-engineer (beyond your rights under the MIT License), or overload the Service or its APIs.</li>
        <li>Use the Service to send spam or to process data for people who have not consented where consent is required.</li>
      </ul>

      <h2>5. Your content and data</h2>
      <p>You retain ownership of the records you create (team details, contracts, ideas, deal notes). You grant us the limited permission needed to store and display that data back to you in order to operate the Service. We claim no ownership over your channel, videos, emails, or business records.</p>

      <h2>6. Estimates and calculations — please verify before paying</h2>
      <p>Revenue figures come from Google's APIs where available and may be estimates or delayed. Payroll/commission amounts are arithmetic based on the revenue and rates <em>you</em> enter and the terms <em>you</em> store. Creator OS is a record-keeping tool, not an accountant or lawyer: always verify totals against your signed contracts and YouTube Studio before paying anyone.</p>

      <h2>7. Third-party services</h2>
      <p>The Service depends on Google (sign-in, YouTube, Gmail), Neon (database), and Wasmer (hosting). Their availability, quotas, and terms apply to those parts. We are not responsible for outages or changes by third-party providers.</p>

      <h2>8. No warranty</h2>
      <p>The Service is provided “as is” and “as available”, without warranties of any kind, whether express or implied, including fitness for a particular purpose or non-infringement. This matches the MIT License under which the code is distributed.</p>

      <h2>9. Limitation of liability</h2>
      <p>To the maximum extent permitted by law, the contributors and operators of Creator OS are not liable for indirect, incidental, or consequential damages, or for lost profits or revenue, arising from use of the Service. You are responsible for your own business and payment decisions.</p>

      <h2>10. Termination</h2>
      <p>You may stop using the Service at any time and revoke Google access in your Google Account permissions. We may suspend or terminate access for violations of these terms. Provisions that by their nature should survive (including Sections 5–9) will survive termination.</p>

      <h2>11. Changes</h2>
      <p>We may update these terms as the Service evolves. Material changes will be reflected here with a new “Last updated” date, and the GitHub history shows all changes. Continued use after changes means you accept them.</p>

      <h2>12. Contact</h2>
      <p>Questions about these terms: open an issue on our <a href="https://github.com/hanyaly251/creator-os/issues" target="_blank" rel="noreferrer">GitHub repository</a>.</p>

      <footer className="footer">
        <span>© 2026 Creator OS — MIT License.</span>
        <span><Link href="/privacy">Privacy Policy</Link> · <Link href="/">Home</Link></span>
      </footer>
    </main>
  );
}
