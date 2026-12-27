import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nivaaran — The agent that resolves your rejected claim',
  description:
    'An autonomous caseworker agent: paste a rejection letter, get the exact grounds, a document audit, your appeal deadline, and a ready-to-file letter in English or Hindi.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="nav no-print">
          <div className="wrap nav-inner">
            <Link href="/" className="brand" aria-label="Nivaaran home">
              <span className="seal">N</span>
              <span>
                <span className="brand-name">NIVAARAN</span>
                <span className="brand-sub" style={{ display: 'block' }}>Case rejected? Resolved.</span>
              </span>
            </Link>
            <nav className="nav-links">
              <Link className="hide-sm" href="/#how">How it works</Link>
              <Link className="hide-sm" href="/#cases">Demo cases</Link>
              <Link className="hide-sm" href="/#agents">The agents</Link>
              <Link href="/agent" className="btn btn-primary btn-sm">Launch the agent →</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="footer no-print">
          <div className="wrap">
            <p>
              <strong>NIVAARAN</strong> — built for the Cosmicraft Labs AI Agent Hackathon 2026.
              Nivaaran prepares your appeal packet; you review and file it yourself. Scheme rules and appeal windows
              shown are indicative — always verify on the official portal linked in your packet.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
