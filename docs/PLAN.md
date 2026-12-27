# ⚔️ WAR PLAN — Cosmicraft Labs AI Agent Hackathon 2026
## NIVAARAN — The AI Agent That Doesn't Just Answer. It Resolves.

> Status: **PLANNING PHASE — awaiting sign-off before build**
> Repo: `Swapneel-Sethi/AI_Agent_Hackathon_0` · Branch: `arena/10a25606-ai-agent-hackathon-0`
> Written: 27 Dec 2026 (Mumbai)

---

## 1. The Hackathon Decoded — Line by Line

Source: https://unstop.com/hackathons/ai-agent-hackathon-2026-cosmicraft-labs-1852831 (read fully, both chunks)

| Line on the page | What it actually means for us |
|---|---|
| *"AI agents now have potential to understand complex problems, make intelligent decisions, interact with tools and execute tasks"* | Judges will penalise a plain chatbot. We must **show** planning → tool calls → execution → reflection, visibly in the UI. |
| *"What about problems existing technologies have overlooked?"* | Open theme, but **overlooked problems** are explicitly invited. A fresh niche problem beats the 1390th study-planner/resume chatbot. |
| *"Build an AI Agent that solves a real-world problem"* | No fixed track/problem statement. We choose the problem; we must prove real-world pain in the first 30 seconds of the demo. |
| *"Projects must demonstrate actual AI Agent functionality"* | Hard gate. Mock/static screens = rejection risk. The agent loop must run live when a judge clicks. |
| Quiz = **10% of final evaluation**, carried forward | Already run (26 Dec). Nothing to build — but check your Unstop dashboard that your quiz marks are recorded. The other **90% is the product + submission**. |
| Development window: 26 Dec → **27 Dec 09:30 EST = 27 Dec 20:00 IST** | ⏰ **Deadline is tonight 8:00 PM IST.** This plan is built for same-day ship. Every scope decision below protects this clock. |
| Team size 1–4 | Solo-buildable is fine. |
| Prizes: Winner ₹25,000 · Runner-up ₹15,000 · **Best UI/UX ₹10,000** · Participation cert for all (1,390 registered) | UI/UX is a *separate prize pool* — design is not decoration, it's ₹10k of the ₹50k. We design dossier-style, not generic SaaS. |
| Labels: Agentic AI Engineer / AI Engineering | Judges likely tech-leaning: code structure, README, and a visible agent trace will score. |

### The only 3 things submitted (everything else is judged from these)
1. **GitHub:** public repo + source code + README
2. **Deployment:** working link (must be publicly accessible — no login wall)
3. **Demo Video:** **max 3 minutes** showcasing solution + agent functionality

> Competitive read: 1,390 teams, most demos will be screen-parse chatbots. Our edge = an agent that *finishes a job* (diagnosis → fix checklist → deadline → ready-to-file letter) with a visible thinking trace, on a problem judges will *feel*.

---

## 2. Idea Selection — Scored Honestly

Scoring 1–5 (5 = best). Weighted for how this hackathon is actually judged.

| Candidate | Overlooked problem | Agent-ness (multi-step/tools) | 3-min demo punch | UI potential | Build risk | Verdict |
|---|---|---|---|---|---|---|
| **A. NIVAARAN — Rejected-claim caseworker agent** | 5 | 5 | 5 | 5 | Low–Med | ✅ **RECOMMENDED** |
| B. Gig-worker (delivery partner) rights/pay agent | 5 | 4 | 4 | 3 | Med–High (rules hard to ground) | Strong backup |
| C. Generic study/research multi-agent | 1 | 4 | 3 | 3 | Low | ❌ Crowded, forgettable |
| D. Resume/job agent | 1 | 3 | 3 | 3 | Low | ❌ Most saturated category in every hackathon |
| E. Govt-scheme *finder* chatbot (info Q&A) | 3 | 2 | 3 | 3 | Low | ⚠️ Info-only = "chatbot wrapper" risk. Nivaaran *contains* this but goes further: it acts on a rejection. |

### Why A wins
- **Emotional, filmable story:** a widow's pension / a student's scholarship rejected for a document mismatch — everyone in India knows this family. Demo writes itself.
- **Beyond Q&A:** the agent doesn't stop at information. It audits documents, computes legal deadlines, drafts the appeal, then *re-audits its own draft* (reflection loop). That's textbook agentic behaviour judges are told to look for.
- **India moat:** CPGRAMS, NSP, PM-JAY (Ayushman), NFSA ration card, state pensions, PM-Awas — local, verifiable, judges can sanity-check the portals.
- **Zero-config demo:** preset cases + a deterministic local engine mean the live link works for any judge, any network, no API key, no quota burn. Optional LLM layer enhances, never gates.

---

## 3. Product Spec — NIVAARAN

**Tagline:** *Your claim was rejected. Nivaaran finds out why, fixes the file, and drafts your fight back.*

**One-liner for Unstop form:** An autonomous caseworker agent that takes a rejected application (pension, scholarship, ration card, health cover…), diagnoses the exact rejection reasons, audits your documents, calculates your appeal deadline, and produces a ready-to-file resolution packet — with a fully visible agent trace.

### User flow (the demo path)
1. **Intake** — Judge clicks one of 3 preset demo cases *or* pastes any rejection letter / describes the problem in their own words.
2. **Agent run (live, paced ~6–8s, skippable)** — 5 specialist sub-agents execute in sequence, each step streaming into the Trace panel: *what tool ran, what it found, confidence.*
3. **Diagnosis** — Ranked rejection reasons in plain language (English/Hinglish/Hindi), each tied to evidence lines from the letter.
4. **Document audit** — Interactive checklist: tick what you have → progress ring moves → agent re-audits and tells you exactly what's still missing / mismatched (name spelling, expired certificate, date logic).
5. **Deadline card** — Appeal window computed from rejection date, countdown, urgency colour (stamp motif: `APPEAL BY 14 JAN`).
6. **Resolution Packet** — Formal appeal/RTI/grievance letter (generated, personalised, EN ⇄ Hindi toggle), step-by-step "where to file" route (portal/office level), copy + print/download. Human-in-loop: *you approve/edit before filing* — stated in UI, builds trust.
7. **Follow-up chat** — Case-aware assistant ("What if I don't have the income certificate?", "Where do I submit in Pune?") answered from the case file + scheme knowledge base.
8. **Reflection log** — The agent shows its self-check: "Draft v1 missed the name-mismatch ground → revised." Judges see autonomy *and* humility.

### Preset demo cases (judges will click these first — they must be flawless)
1. **Widow pension rejected** — name mismatch between Aadhaar & pension record + missing income certificate. *(Hero demo case.)*
2. **NSP scholarship rejected** — bank account not seeded with Aadhaar / income certificate expired.
3. **Ration card (NFSA) rejected** — duplicate household entry / address proof mismatch.
*(Free-text intake must also work gracefully for arbitrary judge inputs — parser falls back to clarifying diagnosis, never errors.)*

---

## 4. Agent Architecture (the part that wins the 90%)

```
┌─────────────┐   ┌──────────────── AGENT ENGINE (client-side, zero-config) ─────────────────┐   ┌──────────────┐
│  User intake │→ │  PLANNER → decomposes goal into ordered tool-steps (visible DAG/timeline) │→ │ Resolution   │
│  letter/desc │   │  MEMORY  → CaseFile (localStorage): profile, docs, dates, history        │→ │ Packet +     │
│  demo cases  │   │  SPECIALISTS (each logs tool calls to Trace):                              │→ │ printable    │
└─────────────┘   │   1. IntakeParser      2. EvidenceAuditor    3. RightsResearcher            │   letter       │
                  │   4. DeadlineWatcher   5. DraftingAgent      6. Reflector (self-critique)   │                │
                  │  TOOLS (real functions, unit-tested):                                        │                │
                  │   parseRejection() · checkEligibility() · auditDocuments()                   │                │
                  │   computeDeadline()  · draftLetter() · routeFiling() · contradictCheck()     │                │
                  └──────────────────────────────────────────────────────────────────────────────────────────────┘
        Optional LLM layer (server route, only if env key set): polishes letter/chat wording.
        If no key → template engine is primary. Demo NEVER depends on it.
```

### Tools in detail (all deterministic, testable, in `/lib/agent/`)
| Tool | Input → Output |
|---|---|
| `parseRejectionLetter(text, date)` | Letter text → scheme, application/authority, rejection date, reason phrases, applicant name — via pattern extraction + keyword scoring |
| `checkEligibility(scheme, profile)` | Profile → eligible / at-risk criteria with reasons (seeded rule base, `/lib/data/schemes.ts`: 8–10 schemes — eligibility, required docs, common rejection grounds, appeal authority, indicative timelines, official portal links) |
| `auditDocuments(required, held, meta)` | → missing / expired / mismatch flags (name-spelling, date-logic checks) + completeness % |
| `computeDeadline(rejectionDate, scheme)` | → appeal-by date, days left, urgency tier |
| `draftLetter(case, locale)` | → personalised appeal/RTI/grievance letter (EN + Hindi), filled grounds, relief sought |
| `routeFiling(scheme, state)` | → exact next steps: portal (CPGRAMS/NSP/PM-JAY) vs office level (Block/District), what to carry |
| `reflect(draft, reasons, docs)` | Self-critique loop (max 2): draft vs grounds coverage, missing placeholders, contradictions → revised draft + log |

**Honesty guardrails:** Every scheme rule is labelled *indicative — verify on the official portal*, each card links the real portal. We never fabricate a law or a filing. We generate the packet; the human files it.

---

## 5. UI/UX Design Direction (built to steal the ₹10k UI/UX prize)

- **Concept: "The Case File."** Not purple-gradient SaaS. A warm paper dossier: file-tab navigation, punched checklist, rubber-stamp motifs (`UNDER REVIEW → RESOLVED`), deadline seal.
- **Palette:** Ink navy `#14213D`-family + marigold/saffron accent + warm paper background + stamp-red for deadlines. High contrast, large type (real users are elderly/low-literacy — accessibility *is* the story).
- **Type:** Serif display (Fraunces-style) for headlines + clean grotesque (Inter/Instrument) for UI. Editorial, official-meets-modern.
- **Signature moments:** agent steps stamp-in sequentially in the Trace; checklist ticks animate a progress ring; the letter "types" onto a printed-page card; deadline lands as a red stamp.
- **Structure:** Landing (story + how-it-works + demo cases) → Workspace (3-pane: Intake/File · Live Agent Trace · Resolution Packet) → Packet/print view.
- **Motion:** purposeful only — step pacing for demo clarity, `prefers-reduced-motion` respected, skippable agent run.

---

## 6. Tech Stack & Repo Structure

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS · Vitest for engine tests · Deploys static-first to Vercel. Node 22 available locally ✅. No DB, no auth (friction kills judging) — cases persist in `localStorage`.

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 + TS | Your previous projects' stack, Vercel-native, fast to scaffold |
| Agent engine | Pure TS in `/lib/agent/` | Runs in browser → zero-config judging; unit-testable |
| Knowledge base | `/lib/data/schemes.ts` (seeded, cited) | Credible rules without a backend |
| LLM (optional) | `/app/api/chat` route, env-key gated | Enhancement only; graceful fallback |
| Tests | Vitest: parser, deadline, audit, reflection | Proof the agent works — judges skim `tests/` |
| Deploy | Vercel (connector already authenticated ✅) | Live link in <10 min |

```
/app              → landing (/), workspace (/agent), packet print styles
/components       → TracePanel, Checklist, DeadlineStamp, LetterCard, ChatDock, Hero…
/lib/agent/       → planner · specialists · tools (parse, eligibility, audit, deadline, draft, route, reflect)
/lib/data/        → schemes.ts (knowledge base) · demoCases.ts
/lib/i18n.ts      → EN/Hindi strings + letter templates
/tests/           → engine tests
/docs/PLAN.md     → this file · DEMO_SCRIPT.md (3-min video script, added in build phase)
README.md         → judge-grade: problem, demo link, run instructions, architecture, screenshots
```

---

## 7. Build Sequence (same-day, in order — checkpointed)

| # | Phase | Output | Gate |
|---|---|---|---|
| 0 | **This plan → your sign-off** | `docs/PLAN.md` | ⏸️ You approve idea + LLM choice below |
| 1 | Scaffold Next.js+TS+Tailwind, design tokens, landing page | Running shell | `npm run build` green |
| 2 | Knowledge base (8–10 schemes) + 3 demo cases | `schemes.ts`, `demoCases.ts` | Content eyeballed vs official portals |
| 3 | Agent engine: planner, 7 tools, specialists, reflection loop | `/lib/agent/` + Trace data shape | Vitest green |
| 4 | Workspace UI: intake → live trace → diagnosis → checklist → deadline → packet → letter (EN/HI) → chat | Full product | Click-through on all 3 demo cases |
| 5 | Polish: print/PDF packet, copy/download, localStorage memory, reduced-motion, mobile check | Judge-proof | Incognito + mobile pass |
| 6 | README (killer), screenshots, `DEMO_SCRIPT.md`, `.env.example`, LICENSE note | Submission pack | README checklist (§8) all ticked |
| 7 | **Deploy to Vercel** via connector → verify live URL → put URL in README | Public link | Live link loads incognito, agent runs |
| 8 | Push branch → PR → merge to `main` (public repo) → final Unstop paste-ready text handed to you | Submission-ready | Links checked end-to-end |

**Explicit NOT-building (protects the deadline):** user accounts/auth · DB · real govt filing (no public API exists — we generate the ready-to-file packet instead) · OCR uploads (paste-text intake is demo-safe) · payment anything.

---

## 8. Submission Checklist (mapped 1:1 to the Unstop page)

- [ ] Public GitHub repo with source + README ← this repo, merged to `main`
- [ ] Working deployment link, publicly accessible ← Vercel production URL in README + Unstop form
- [ ] Demo video ≤ 3:00 ← shot from `docs/DEMO_SCRIPT.md` (script in §9)
- [ ] Actual agent functionality demonstrable live ← Trace panel + tools + tests prove it
- [ ] Submitted **before 27 Dec 20:00 IST** ← build sequence above is sized for this
- [ ] (10% quiz) ← verify recorded on your Unstop dashboard; nothing to build

## 9. 3-Minute Demo Script (structure — full script in build phase)
| Time | Shot |
|---|---|
| 0:00–0:25 | The problem: "A pension rejected over a spelling. What does she do Monday morning?" |
| 0:25–0:50 | Load hero demo case (pension) → hit Run. Agent plan appears. |
| 0:50–1:40 | Live trace: parser extracts reasons → auditor flags mismatch + missing certificate → deadline computed. |
| 1:40–2:15 | Tick held documents → re-audit turns green; letter drafts (EN→Hindi flip). Reflection log: "caught a missed ground, revised." |
| 2:15–2:45 | Packet: filing route (portal/office), deadline stamp, print. Ask the chat one follow-up. |
| 2:45–3:00 | Close: "Chatbots answer. Nivaaran resolves." + GitHub/live links on screen. |

## 10. Risks & Mitigations
| Risk | Mitigation |
|---|---|
| No LLM key / quota dies during judging | Deterministic local engine is primary; LLM is optional polish only |
| Judge types random text | Parser fallback → clarifying diagnosis + generic checklist; never a dead screen; 3 preset cases guaranteed |
| Legal accuracy challenged | "Indicative — verify on portal" labels, real official links, no fabricated statutes |
| 8 PM deadline | Static-first build, minimal deps, deploy early (Phase 7 before final polish), cut-list (§7) enforced |
| Vercel build hiccup | Local `npm run build` gate at every phase; deploy connector already authenticated |

---

## ⏸️ DECISIONS NEEDED FROM YOU (then I build end-to-end)
1. **Idea:** Approve **Nivaaran** — or pick a backup (B: gig-worker rights)?
2. **LLM key:** Go fully offline-local (recommended for judge-proof demo), or do you have a free Gemini/Groq key to add as a Vercel env var for polish?
3. **Language:** English + Hindi letter toggle (recommended, small cost) or English-only (faster)?
4. **Green light:** Approve plan → I build Phases 1–8 this session: code → tests → Vercel live link → PR to `main` → demo script. You only record the video + paste into Unstop.
