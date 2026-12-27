# ⚖️ NIVAARAN — The Agent That Doesn't Just Answer. It Resolves.

**Your claim was rejected. Nivaaran finds out why, fixes the file, and drafts your fight back.**

An autonomous caseworker agent for India's most overlooked paperwork problem: honest welfare applications — widow pension, scholarships, ration cards, Ayushman cover — rejected over a name spelling, an expired certificate, or an unseeded bank account. The applicant is left with a rejection letter, no clear reason, and a ticking appeal deadline.

Nivaaran takes that letter and works the whole case:

1. **Parses** the rejection (scheme, reference, evidence lines)
2. **Diagnoses** the exact rejection grounds, ranked with confidence
3. **Audits** your documents — missing, expired, mismatched — live as you tick what you hold
4. **Computes** your appeal-by deadline from the rejection date
5. **Drafts** a personalised appeal letter in **English and Hindi**
6. **Self-reviews** the draft (the Reflector agent) before you ever see it
7. **Routes** the filing — right authority, right portal, what to carry

Every step streams into a **live agent trace** — planner → specialists → tool calls → reflection — so judges (and citizens) can see exactly how the resolution was produced. A human always files it; the agent prepares a ready-to-file packet.

> 🔗 **Live demo:** <!-- LIVE_LINK -->`https://nivaaran.vercel.app` — *no sign-up, works offline, English + हिंदी*
> 🎬 **Demo video script:** [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) · 🗺️ **Build plan:** [`docs/PLAN.md`](docs/PLAN.md)

---

## ▶ Try it in 30 seconds (judges, start here)

1. Open the live link → **Launch the agent**
2. Click **“Widow pension rejected”** — the hero case pre-loads
3. Watch the trace: Intake Parser → Rights Researcher → Evidence Auditor → Deadline Watcher → Drafting Agent → Reflector
4. In the **Evidence locker**, tick *Income certificate* once you “arrange” it — the audit and progress ring update instantly
5. Open the **Resolution Packet**, flip the letter to **हिंदी**, then ask the case assistant: *“Where do I file this?”*

No key, account, or network dependency: the full agent runs locally in your browser.

## 🤖 Agent architecture

```
User intake ──► PLANNER ──► SPECIALISTS (each logs tool calls to the visible trace)
letter /            ├─ IntakeParser        parseRejectionLetter()
demo case           ├─ RightsResearcher      checkEligibility()  → diagnoses[]
                    ├─ EvidenceAuditor       auditDocuments()    → missing/expired/mismatch flags
                    ├─ DeadlineWatcher       computeDeadline()   → appeal-by date
                    ├─ DraftingAgent         draftLetter()       → EN + Hindi appeal
                    ├─ Reflector             reflect()           → self-critique log (coverage, honesty, deadline plea)
                    └─ FilingRouter          routeFiling()       → authority, portal, carry-list
        MEMORY: CaseFile in localStorage (profile, docs held, letter, history)
        HUMAN-IN-LOOP: nothing is filed automatically — you review, sign, submit.
```

| Tool (`lib/agent/`) | What it really does |
|---|---|
| `parseRejectionLetter()` | Extracts scheme, application ref, dates & evidence lines from free text |
| `checkEligibility()` / `diagnose()` | Matches letter evidence against the seeded rule base (`lib/data/schemes.ts` — 8 schemes, each with eligibility docs, rejection grounds, appeal authority, official portal) |
| `auditDocuments()` | Required-vs-held diff + expired-certificate / name-mismatch / DBT-seeding flags |
| `computeDeadline()` | Rejection date + indicative appeal window → appeal-by date & urgency |
| `draftLetter()` | Personalised appeal answering every diagnosed ground (EN + Hindi templates) |
| `reflect()` | Audits its own draft: grounds coverage, honest enclosure list, deadline/condonation plea, identity consistency |
| `routeFiling()` | Authority + portal (CPGRAMS, NSP, PM-JAY…) + step-by-step filing route |

**LLM layer (optional):** if `GROQ_API_KEY` is set on the server, `/api/chat` uses Groq to *polish* follow-up answers from the case file. Without a key — or if the network fails — the case-aware local engine answers instead. **The demo never depends on an API.** (Key lives only in a Vercel env var; never in this repo — see `.env.example`.)

## 🗃️ Schemes covered (seeded knowledge base)

Widow Pension · Old Age Pension · Disability Pension · NSP Scholarship · PM-JAY (Ayushman) · Ration Card (NFSA) · PM Awas Yojana–Gramin · Ujjwala LPG — each with required documents, common rejection grounds & fixes, appeal authority, indicative window, and the **official portal link** (always shown; rules are labelled *indicative — verify on portal*).

## 🧪 Tests

```bash
npm test   # 11 tests: scheme detection, deadline math, end-to-end agent runs on all demo cases,
           # Hindi letter generation, graceful handling of empty/garbage input
```

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (verified green)
```

Optional: `GROQ_API_KEY=…` in `.env.local` enables AI-polished chat answers (see `.env.example`).

## 🏗️ Stack

Next.js 15 (App Router) · TypeScript · hand-crafted CSS design system (“case-file dossier” UI) · Vitest · Vercel. No database, no auth — cases persist in `localStorage`; your letter never leaves the browser in local mode.

```
app/            landing + /agent workspace + /api/chat (Groq-polish, fallback-safe)
components…     (in app/agent/AgentWorkspace.tsx)
lib/agent/      planner-engine, 7 tools, specialists, reflector, letter (EN/HI), local chat
lib/data/       schemes.ts (knowledge base) · demoCases.ts (3 preset cases)
tests/          agent engine test-suite
docs/           PLAN.md (hackathon war-plan) · DEMO_SCRIPT.md (3-min video script)
```

## 🎬 Demo video

Shot list, on-screen script and fallback takes: **[`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)** (≤ 3:00).

## ⚠️ Honest limits

Nivaaran *prepares* the packet; it does not file with any government portal (no public filing API exists) and scheme windows are indicative per scheme/state — the packet always links the official portal to verify. That boundary is stated in the product UI.

## 🏆 Built for

Cosmicraft Labs **AI Agent Hackathon 2026** (Unstop) — problem: *agent functionality, real-world impact, and UI/UX*. Plan & judging analysis: [`docs/PLAN.md`](docs/PLAN.md).
