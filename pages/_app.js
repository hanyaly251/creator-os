import "../styles/globals.css";
import Head from "next/head";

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
      <Component {...pageProps} />
    </>
  );
}
