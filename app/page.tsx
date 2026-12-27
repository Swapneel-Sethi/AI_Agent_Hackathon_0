import Link from 'next/link';

const CASES = [
  {
    id: 'pension',
    tag: 'Pension · Social Welfare',
    title: 'Widow pension rejected',
    body: 'Smt. Kamla Devi, 62. Her name reads “Kamla” on Aadhaar and “Kamala” in the pension record — and her income certificate expired in March. The file dies twice. Watch the agent catch both.',
    cta: 'Run this case →',
  },
  {
    id: 'scholarship',
    tag: 'NSP Scholarship · Education',
    title: 'Scholarship rejected',
    body: 'Rahul, a first-generation student, loses his post-matric scholarship because his bank account was never Aadhaar-seeded. DBT fails silently. The agent finds the real ground in seconds.',
    cta: 'Run this case →',
  },
  {
    id: 'ration',
    tag: 'Ration Card · NFSA',
    title: 'Ration card rejected',
    body: 'The Pawar family applied for a fresh card after separating households — and hit “duplicate household”. The right move isn’t a fresh application at all. The agent routes it correctly.',
    cta: 'Run this case →',
  },
];

const AGENTS = [
  { name: 'Planner', tool: 'planner.plan()', what: 'Breaks “get my claim resolved” into an ordered, visible work plan.' },
  { name: 'Intake Parser', tool: 'parseRejectionLetter()', what: 'Reads the rejection letter — scheme, reference number, dates, evidence lines.' },
  { name: 'Rights Researcher', tool: 'checkEligibility()', what: 'Matches your case against scheme rules and ranks the exact rejection grounds.' },
  { name: 'Evidence Auditor', tool: 'auditDocuments()', what: 'Compares required vs. held documents; flags expired certificates and name mismatches.' },
  { name: 'Deadline Watcher', tool: 'computeDeadline()', what: 'Works out your appeal-by date and how much time you actually have left.' },
  { name: 'Drafting Agent', tool: 'draftLetter()', what: 'Writes the personalised appeal in English and Hindi, answering every ground.' },
  { name: 'Reflector', tool: 'reflect()', what: 'Audits its own draft — coverage, honesty about missing enclosures, deadline plea — before you see it.' },
  { name: 'Filing Router', tool: 'routeFiling()', what: 'Tells you exactly where to file, on which portal, and what to carry.' },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <span className="eyebrow">★ Cosmicraft Labs · AI Agent Hackathon 2026</span>
          <div className="hero-grid">
            <div>
              <h1>
                Your claim was rejected.
                <br />
                <em>We’ll fight the file,</em>
                <br />
                step by step.
              </h1>
              <p className="hero-lede">
                Pension. Scholarship. Ration card. Every year, honest applications die over a spelling,
                an expired certificate, an unseeded bank account — and families don’t know why, what to fix,
                or how many days they have left to appeal.
              </p>
              <p className="hero-lede" style={{ marginTop: 12 }}>
                <strong>Nivaaran</strong> is an autonomous caseworker agent: it reads your rejection letter,
                diagnoses the exact grounds, audits your documents, computes your deadline, and drafts a
                ready-to-file appeal — showing every step it takes.
              </p>
              <div className="hero-ctas">
                <Link href="/agent" className="btn btn-primary">Resolve my case →</Link>
                <Link href="/agent?case=pension" className="btn btn-ghost">▶ Run the hero demo case</Link>
              </div>
              <p className="hero-note">No sign-up · Works offline · English + हिंदी · Your letter never leaves your browser</p>
              <div className="stat-strip">
                <span className="stat-chip"><span>8</span> schemes covered</span>
                <span className="stat-chip"><span>7</span> agent tools</span>
                <span className="stat-chip"><span>5</span> specialist agents</span>
                <span className="stat-chip"><span>2</span> languages</span>
                <span className="stat-chip"><span>0</span> API keys needed to judge it</span>
              </div>
            </div>

            <div className="dossier" aria-label="Example agent run">
              <h3>Case file — WP-2026-48117</h3>
              <p style={{ color: 'var(--muted)', fontSize: 14.5, marginTop: 4 }}>Widow pension · Kamla Devi, 62</p>
              <div style={{ marginTop: 12 }}>
                <div className="file-row"><span className="dot" /><span><strong>Intake Parser</strong> — letter read, reference WP-2026-48117 extracted</span></div>
                <div className="file-row"><span className="dot" /><span><strong>Rights Researcher</strong> — ground 1: name mismatch (Kamla ≠ Kamala)</span></div>
                <div className="file-row"><span className="dot" /><span><strong>Evidence Auditor</strong> — income certificate expired; 3 docs still missing</span></div>
                <div className="file-row"><span className="dot" /><span><strong>Deadline Watcher</strong> — appeal-by date computed, 21 days left</span></div>
                <div className="file-row"><span className="dot pending" /><span><strong>Drafting Agent</strong> — appeal letter writing… (EN + हिंदी)</span></div>
              </div>
              <div className="stamp-row">
                <span className="stamp">Under review</span>
                <span className="stamp green">Packet ready</span>
              </div>
              <p style={{ marginTop: 14, fontSize: 13.5, color: 'var(--muted)' }}>
                Every step above is a real tool call — open the workspace and watch it happen live.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="wrap">
          <h2>Not a chatbot. A caseworker.</h2>
          <p className="section-sub">
            Chatbots answer questions and stop. Nivaaran takes a goal — <em>“get this claim resolved”</em> — plans the work,
            uses tools, checks its own output, and hands you a finished packet you can file.
          </p>
          <div className="cards">
            <div className="card"><div className="num">1</div><h3>Paste the rejection</h3><p>Drop in the letter (or your own description). No forms gauntlet, no account. Try a preset case if you have nothing handy.</p></div>
            <div className="card"><div className="num">2</div><h3>Watch the agents work</h3><p>Five specialists execute a visible plan — parsing, diagnosing, auditing documents, watching the deadline. Every tool call is logged with its confidence.</p></div>
            <div className="card"><div className="num">3</div><h3>Fix &amp; file the packet</h3><p>Tick the documents you hold and the audit updates instantly. Then print or copy your appeal letter and filing route — you stay in control of submission.</p></div>
          </div>

          <table className="compare" aria-label="Chatbot versus Nivaaran">
            <thead><tr><th></th><th>A chatbot</th><th>Nivaaran</th></tr></thead>
            <tbody>
              <tr><td>Diagnoses <em>your</em> letter</td><td className="no">Generic advice</td><td className="yes">✓ Grounds extracted from your text, ranked with evidence</td></tr>
              <tr><td>Checks your documents</td><td className="no">—</td><td className="yes">✓ Live audit: missing, expired, mismatched — re-runs as you tick</td></tr>
              <tr><td>Deadline</td><td className="no">“Check the rules”</td><td className="yes">✓ Appeal-by date computed from your rejection date</td></tr>
              <tr><td>Produces the filing</td><td className="no">You write it</td><td className="yes">✓ Ready-to-file letter in English + Hindi, self-checked by the Reflector</td></tr>
              <tr><td>Shows its work</td><td className="no">Black box</td><td className="yes">✓ Full trace: plan → tool calls → reflection log</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" id="cases">
        <div className="wrap">
          <h2>Try a case. No homework required.</h2>
          <p className="section-sub">Three real-shaped rejections, pre-loaded. Or open the workspace and paste any letter of your own — the agent handles free text too.</p>
          <div className="cards">
            {CASES.map((c) => (
              <Link key={c.id} href={`/agent?case=${c.id}`} className="card case-card">
                <span className="tag">{c.tag}</span>
                <h3 style={{ marginTop: 8 }}>{c.title}</h3>
                <p>{c.body}</p>
                <p style={{ marginTop: 14, fontWeight: 800, color: 'var(--marigold-dark)' }}>{c.cta}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="agents" style={{ paddingBottom: 30 }}>
        <div className="wrap">
          <h2>Meet the team on the file</h2>
          <p className="section-sub">Eight named specialists, seven real tools, one Reflector that grades the team’s own homework. The code lives in <span className="mono">lib/agent/</span> — unit-tested, no mocks.</p>
          <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
            {AGENTS.map((a) => (
              <div className="card" key={a.name}>
                <h3>{a.name}</h3>
                <p className="mono" style={{ color: 'var(--marigold-dark)', marginBottom: 8 }}>{a.tool}</p>
                <p>{a.what}</p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 34, textAlign: 'center' }}>
            <Link href="/agent" className="btn btn-primary">Open a case file →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
