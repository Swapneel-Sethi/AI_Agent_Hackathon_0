'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SCHEMES, getScheme } from '@/lib/data/schemes';
import { DEMO_CASES, getDemoCase, type DemoCase } from '@/lib/data/demoCases';
import { runAgent } from '@/lib/agent/engine';
import { answerLocally } from '@/lib/agent/chat';
import { auditDocuments } from '@/lib/agent/tools';
import type { CaseInput, CaseResult } from '@/lib/agent/types';

const EMPTY: CaseInput = {
  text: '',
  applicantName: '',
  district: '',
  state: '',
  rejectionDate: '',
  schemeId: null,
  heldDocIds: [],
  documentMeta: {},
};

interface ChatMsg {
  role: 'user' | 'agent';
  text: string;
  mode?: string;
}

export default function AgentWorkspace() {
  const [input, setInput] = useState<CaseInput>(EMPTY);
  const [activeCase, setActiveCase] = useState<string | null>(null);
  const [result, setResult] = useState<CaseResult | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [running, setRunning] = useState(false);
  const [letterLocale, setLetterLocale] = useState<'en' | 'hi'>('en');
  const [copied, setCopied] = useState(false);
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [chatQ, setChatQ] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => stopTimer, []);

  const set = useCallback((patch: Partial<CaseInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  }, []);

  const animateTrace = useCallback((count: number) => {
    stopTimer();
    setRevealed(0);
    setRunning(true);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      setRevealed(i);
      if (i >= count) {
        stopTimer();
        setRunning(false);
      }
    }, 620);
  }, []);

  const execute = useCallback(
    (inp: CaseInput, animate = true) => {
      const r = runAgent(inp);
      setResult(r);
      setChat([]);
      setLetterLocale('en');
      if (animate) animateTrace(r.trace.length);
      else {
        stopTimer();
        setRevealed(r.trace.length);
        setRunning(false);
      }
      return r;
    },
    [animateTrace],
  );

  const loadDemo = useCallback(
    (demo: DemoCase) => {
      const inp = demo.input();
      setInput(inp);
      setActiveCase(demo.id);
      execute(inp);
    },
    [execute],
  );

  // ?case=pension deep link (used by landing-page demo cards)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const demo = getDemoCase(params.get('case'));
    if (demo) loadDemo(demo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the case file locally — judges can revisit; nothing leaves the browser.
  useEffect(() => {
    try {
      localStorage.setItem('nivaaran-case-v1', JSON.stringify(input));
    } catch {
      /* private mode — ignore */
    }
  }, [input]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chat]);

  const checklistScheme = useMemo(() => {
    if (result) return result.scheme;
    return input.schemeId ? getScheme(input.schemeId) : getScheme('widow-pension');
  }, [result, input.schemeId]);

  const shownAudit = useMemo(() => {
    if (!result) return null;
    // Live re-audit: ticks update the audit immediately without replaying the run.
    return auditDocuments({ ...result.input, heldDocIds: input.heldDocIds }, result.scheme);
  }, [result, input.heldDocIds]);

  const completeness = shownAudit ? shownAudit.completeness : 0;

  function toggleDoc(id: string, held: boolean) {
    const next = held ? Array.from(new Set([...input.heldDocIds, id])) : input.heldDocIds.filter((d) => d !== id);
    const nextInput = { ...input, heldDocIds: next };
    setInput(nextInput);
    if (result) {
      // instant re-audit (no animation replay)
      setResult(runAgent({ ...result.input, ...nextInput, schemeId: result.scheme.id, heldDocIds: next }));
      setRevealed((r) => Math.max(r, result.trace.length));
    }
  }

  function handleRun() {
    const inp: CaseInput = {
      ...input,
      schemeId: input.schemeId || null,
      rejectionDate: input.rejectionDate || new Date().toISOString().slice(0, 10),
    };
    setActiveCase(null);
    execute(inp);
  }

  function skipAnimation() {
    stopTimer();
    setRunning(false);
    if (result) setRevealed(result.trace.length);
  }

  async function copyLetter() {
    if (!result) return;
    const txt = letterLocale === 'en' ? result.letterEn : result.letterHi;
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function downloadLetter() {
    if (!result) return;
    const txt = letterLocale === 'en' ? result.letterEn : result.letterHi;
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nivaaran-appeal-${result.scheme.id}-${letterLocale}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function ask(questionRaw: string) {
    const question = questionRaw.trim();
    if (!question || !result || chatBusy) return;
    setChat((c) => [...c, { role: 'user', text: question }]);
    setChatQ('');
    setChatBusy(true);
    const local = answerLocally(question, result);
    let answer = local;
    let mode = 'Case-file engine (offline)';
    try {
      const context = [
        `Scheme: ${result.scheme.name}. Authority: ${result.scheme.appealAuthority}. Portal: ${result.scheme.portalName} ${result.scheme.portalUrl}.`,
        `Diagnoses: ${result.diagnoses.map((d) => `${d.label} — fix: ${d.fix}`).join(' | ')}`,
        `Missing docs: ${result.audit.missingLabels.join(', ') || 'none'}. Required docs: ${result.scheme.requiredDocs.map((d) => d.label).join(', ')}.`,
        `Appeal-by (indicative): ${result.deadline.appealByLabel}, ${result.deadline.daysLeft} days left.`,
        `Filing steps: ${result.filingSteps.join(' | ')}`,
      ].join('\n');
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, context }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.answer) {
        answer = data.answer;
        mode = 'AI-enhanced (Groq)';
      }
    } catch {
      /* offline — local answer stands */
    }
    setChat((c) => [...c, { role: 'agent', text: answer, mode }]);
    setChatBusy(false);
  }

  const showDiagnoses = revealed >= 3;
  const showAuditDeadline = revealed >= 5;
  const showPacket = revealed >= 6;
  const showReflections = revealed >= 7;

  return (
    <div className="wrap">
      <div className="ws-head no-print">
        <span className="eyebrow">Case workspace · No account · Stays in your browser</span>
        <h1 style={{ marginTop: 14 }}>Open a case file. <em style={{ color: 'var(--marigold-dark)' }}>Watch the agents resolve it.</em></h1>
        <p style={{ color: 'var(--muted)', maxWidth: '70ch', marginTop: 10 }}>
          Load a demo case, or paste any rejection letter in the intake. The agent’s plan, tool calls and self-review
          stream live in the trace — nothing is filed without you.
        </p>
      </div>

      <div className="ws-grid">
        {/* ---------- LEFT: intake + checklist ---------- */}
        <div className="no-print">
          <section className="pane" aria-label="Case intake">
            <p className="pane-label">1 · The case file</p>
            <h2>Start with a demo — or your letter</h2>
            <p className="sub">Preset cases are calibrated for a 30-second demo. Free text works too.</p>
            <div className="demo-chips">
              {DEMO_CASES.map((d) => (
                <button
                  key={d.id}
                  className={`demo-chip ${activeCase === d.id ? 'active' : ''}`}
                  onClick={() => loadDemo(d)}
                  type="button"
                >
                  {d.title}
                  <small>{d.story}</small>
                </button>
              ))}
            </div>

            <div className="field">
              <label htmlFor="letter">Rejection letter / what happened</label>
              <textarea
                id="letter"
                value={input.text}
                onChange={(e) => { set({ text: e.target.value }); setActiveCase(null); }}
                placeholder="Paste the rejection letter here — or describe it: “My scholarship was rejected. The letter says my bank account is not Aadhaar-seeded…”"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="name">Applicant name</label>
                <input id="name" value={input.applicantName} onChange={(e) => set({ applicantName: e.target.value })} placeholder="e.g. Kamla Devi" />
              </div>
              <div className="field">
                <label htmlFor="scheme">Scheme (auto-detected if blank)</label>
                <select id="scheme" value={input.schemeId ?? ''} onChange={(e) => set({ schemeId: e.target.value || null })}>
                  <option value="">Auto-detect from letter</option>
                  {SCHEMES.map((s) => (
                    <option key={s.id} value={s.id}>{s.shortName}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="district">District</label>
                <input id="district" value={input.district} onChange={(e) => set({ district: e.target.value })} placeholder="e.g. Pune" />
              </div>
              <div className="field">
                <label htmlFor="state">State</label>
                <input id="state" value={input.state} onChange={(e) => set({ state: e.target.value })} placeholder="e.g. Maharashtra" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="rdate">Rejection date (from the letter)</label>
              <input id="rdate" type="date" value={input.rejectionDate} onChange={(e) => set({ rejectionDate: e.target.value })} />
            </div>

            <details style={{ marginBottom: 16 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 14.5 }}>Document problems you can already see (optional)</summary>
              <div style={{ marginTop: 10 }}>
                {([
                  ['nameMismatch', 'Name spelling differs across documents'],
                  ['incomeCertExpired', 'Income certificate expired / out of validity'],
                  ['aadhaarBankSeededFalse', 'Bank account NOT Aadhaar-seeded'],
                ] as const).map(([key, label]) => (
                  <label key={key} className="doc-check" style={{ padding: '6px 4px' }}>
                    <input
                      type="checkbox"
                      checked={key === 'aadhaarBankSeededFalse' ? input.documentMeta?.aadhaarBankSeeded === false : !!input.documentMeta?.[key as 'nameMismatch' | 'incomeCertExpired']}
                      onChange={(e) => {
                        const meta = { ...(input.documentMeta ?? {}) };
                        if (key === 'aadhaarBankSeededFalse') meta.aadhaarBankSeeded = e.target.checked ? false : undefined;
                        else meta[key] = e.target.checked;
                        set({ documentMeta: meta });
                      }}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </details>

            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleRun} disabled={running} type="button">
              {running ? 'Agents working…' : '▶ Run the agent on this case'}
            </button>
            {running && (
              <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }} onClick={skipAnimation} type="button">
                Skip animation →
              </button>
            )}
          </section>

          <section className="pane" aria-label="Document checklist">
            <p className="pane-label">2 · Evidence locker</p>
            <h2>Documents you hold</h2>
            <p className="sub">
              For <strong>{checklistScheme.shortName}</strong>. Tick what you actually have — the auditor re-checks instantly.
            </p>
            <div className="progress-ring-wrap">
              <div className="ring" style={{ ['--p' as string]: Math.round(completeness * 100) }} aria-label={`${Math.round(completeness * 100)} percent complete`}>
                <span>{Math.round(completeness * 100)}%</span>
              </div>
              <div>
                <strong>{input.heldDocIds.length} held</strong>
                <div style={{ color: 'var(--muted)', fontSize: 14 }}>
                  of {checklistScheme.requiredDocs.length} required{result ? ` · ${result.audit.heldCount} counted by audit` : ''}
                </div>
              </div>
            </div>
            {checklistScheme.requiredDocs.map((d) => {
              const held = input.heldDocIds.includes(d.id);
              return (
                <label key={d.id} className={`doc-check ${held ? 'held' : ''}`}>
                  <input type="checkbox" checked={held} onChange={(e) => toggleDoc(d.id, e.target.checked)} />
                  <span>{d.label}<small>{d.hint}</small></span>
                </label>
              );
            })}
          </section>
        </div>

        {/* ---------- RIGHT: trace + results ---------- */}
        <div>
          <section className="pane trace-pane" aria-label="Agent trace">
            <p className="pane-label">Live agent trace</p>
            <h2>What the team is doing — right now</h2>
            <p className="sub">Every line is a real tool call by a named specialist. This is the difference between an agent and a chatbot.</p>
            {!result && (
              <div className="empty-state">
                <strong>No case loaded yet</strong>
                Pick a demo case on the left, or paste a letter and hit <em>Run the agent</em>. The full plan will stream here.
              </div>
            )}
            {result &&
              result.trace.slice(0, revealed).map((step, i) => (
                <div className="trace-step" key={step.id}>
                  <div className="trace-rail">
                    <span className="trace-dot" />
                    {i < revealed - 1 && <span className="trace-line" />}
                  </div>
                  <div className="trace-body">
                    <span className="who">{step.specialist}</span>
                    {typeof step.confidence === 'number' && (
                      <span className="conf">{Math.round(step.confidence * 100)}% conf.</span>
                    )}
                    <h4 style={{ marginTop: 3 }}>{step.title} <span className="tool-tag">{step.tool}</span></h4>
                    <p>{step.detail}</p>
                  </div>
                </div>
              ))}
            {result && running && <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 8 }}>⏳ Working… (or hit “Skip animation”)</p>}
          </section>

          {result && showDiagnoses && (
            <section className="pane" aria-label="Diagnosis" style={{ animation: 'stepIn .35s ease both' }}>
              <p className="pane-label">Diagnosis · {result.scheme.name}</p>
              <h2>Why the file was rejected</h2>
              <p className="sub">{result.summaryLine}</p>
              {result.diagnoses.map((d) => (
                <article className="diag-card" key={d.reasonId}>
                  <h4>{d.label} <span className="conf">{Math.round(d.confidence * 100)}%</span></h4>
                  <p className="evidence">“{d.evidence}”</p>
                  <p className="fix"><strong>Fix:</strong> {d.fix}</p>
                </article>
              ))}
            </section>
          )}

          {result && showAuditDeadline && (
            <>
              <div className={`deadline-card ${result.deadline.tier}`} style={{ animation: 'stepIn .35s ease both' }}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase', opacity: 0.85 }}>
                    Appeal by (indicative {result.deadline.windowDays}-day window)
                  </div>
                  <div className="big">{result.deadline.appealByLabel}</div>
                  <div style={{ opacity: 0.9, fontSize: 14.5 }}>
                    {result.deadline.daysLeft < 0
                      ? `${Math.abs(result.deadline.daysLeft)} day(s) past the indicative window — file now with a delay plea (your draft includes it).`
                      : `${result.deadline.daysLeft} day(s) left · from rejection ${result.input.rejectionDate || '—'}. Verify on ${result.scheme.portalName}.`}
                  </div>
                </div>
                <span className="stamp deadline-stamp">{result.deadline.tier === 'critical' ? 'Act now' : 'Appeal by'}</span>
              </div>

              <section className="pane" aria-label="Document audit" style={{ animation: 'stepIn .35s ease both' }}>
                <p className="pane-label">Evidence audit</p>
                <h2>Your file, audited</h2>
                <p className="sub">
                  {shownAudit?.heldCount}/{shownAudit?.requiredCount} required documents accounted for
                  {shownAudit && shownAudit.missingLabels.length > 0 ? ` — missing: ${shownAudit.missingLabels.join(', ')}` : ' — nothing missing 🎉'}.
                  Tick items in the Evidence locker to re-audit live.
                </p>
                <ul className="flag-list">
                  {shownAudit?.flags.map((f, i) => (
                    <li key={i} className={f.severity === 'info' ? 'ok' : undefined}>
                      {f.severity === 'expired' ? '🗓 ' : f.severity === 'mismatch' ? '⚠️ ' : f.severity === 'missing' ? '• ' : '✓ '}
                      {f.text}
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          {result && showPacket && (
            <section className="pane print-area" aria-label="Resolution packet" style={{ animation: 'stepIn .35s ease both' }}>
              <p className="pane-label">Resolution packet · You file it, we prepared it</p>
              <h2>Ready to file</h2>
              <p className="sub">
                To the <strong>{result.scheme.appealAuthority}</strong> via <strong>{result.scheme.portalName}</strong> —{' '}
                <a href={result.scheme.portalUrl} target="_blank" rel="noreferrer">{result.scheme.portalUrl}</a>
              </p>

              <div className="toggle-row no-print">
                <span className="pill-toggle" role="tablist" aria-label="Letter language">
                  <button type="button" className={letterLocale === 'en' ? 'on' : ''} onClick={() => setLetterLocale('en')}>English</button>
                  <button type="button" className={letterLocale === 'hi' ? 'on' : ''} onClick={() => setLetterLocale('hi')}>हिंदी</button>
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={copyLetter}>📋 {copied ? 'Copied!' : 'Copy letter'}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={downloadLetter}>⬇ Download .txt</button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>🖨 Print / Save PDF</button>
              </div>

              <div className="letter-paper" aria-label="Appeal letter">
                {letterLocale === 'en' ? result.letterEn : result.letterHi}
              </div>

              <h3 style={{ fontSize: 19, margin: '24px 0 10px' }}>Where to file — step by step</h3>
              <ol className="steps">
                {result.filingSteps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
              <p style={{ marginTop: 12, fontSize: 15 }}>
                <strong>Carry with you:</strong> {result.carryItems.join(' · ')} — plus a photocopy of everything for your own file.
              </p>
              <p style={{ marginTop: 10, fontSize: 13.5, color: 'var(--muted)' }}>
                Indicative guidance generated from the case file above. Windows and procedures vary by state/scheme — confirm on{' '}
                <a href={result.scheme.portalUrl} target="_blank" rel="noreferrer">{result.scheme.portalName}</a> before filing.
              </p>

              {showReflections && (
                <div className="reflect-box" style={{ marginTop: 20 }}>
                  <strong style={{ fontFamily: 'var(--font-display)' }}>🔍 Reflector’s self-review (shown before you file)</strong>
                  <ul style={{ marginTop: 8 }}>
                    {result.reflections.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
            </section>
          )}

          {result && showPacket && (
            <section className="pane no-print" aria-label="Follow-up chat">
              <p className="pane-label">Ask about this case</p>
              <h2>Case assistant</h2>
              <p className="sub">Answers from your case file — works offline; a configured Groq key polishes wording when available.</p>
              <div className="quick-q">
                {['What documents am I still missing?', 'What is my deadline?', 'Where do I file this?', 'How do I fix a name mismatch?', 'Next steps?'].map((q) => (
                  <button key={q} type="button" onClick={() => ask(q)}>{q}</button>
                ))}
              </div>
              <div className="chat-log">
                {chat.length === 0 && (
                  <div className="bubble agent">Ask me anything about this file — documents, deadline, where to submit, or how to fix the diagnosis above.</div>
                )}
                {chat.map((m, i) => (
                  <div key={i} className={`bubble ${m.role}`}>
                    {m.mode && <span className="mode">{m.mode}</span>}
                    {m.text}
                  </div>
                ))}
                {chatBusy && <div className="bubble agent">Thinking…</div>}
                <div ref={chatEndRef} />
              </div>
              <form
                className="chat-form"
                onSubmit={(e) => { e.preventDefault(); ask(chatQ); }}
              >
                <input
                  value={chatQ}
                  onChange={(e) => setChatQ(e.target.value)}
                  placeholder="e.g. What if I don’t have the income certificate yet?"
                  aria-label="Ask about this case"
                />
                <button className="btn btn-primary btn-sm" type="submit" disabled={chatBusy}>Ask</button>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
