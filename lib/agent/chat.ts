import type { CaseResult } from './types';

/**
 * Case-aware follow-up answers that work 100% offline.
 * If a Groq key is configured on the server, /api/chat may polish these —
 * the UI always falls back to this local answer.
 */
export function answerLocally(question: string, r: CaseResult): string {
  const q = question.toLowerCase();
  const s = r.scheme;

  if (/deadline|last date|by when|kitne din|appeal by|time.*left|expir/.test(q)) {
    return r.deadline.daysLeft < 0
      ? `The indicative ${r.deadline.windowDays}-day window ended on ${r.deadline.appealByLabel}. Don't give up: file the appeal anyway with a short "sufficient cause for delay" line (your draft already carries the plea) and ask for condonation. Time spent fixing documents is usually accepted — but file now. Verify the exact window on ${s.portalName}.`
      : `Your indicative appeal-by date is ${r.deadline.appealByLabel} — ${r.deadline.daysLeft} day(s) left (window: ${r.deadline.windowDays} days from rejection). Treat ${s.portalName} as the source of truth and file at least a day early.`;
  }
  if (/income certificate|income cert/.test(q)) {
    return `A fresh income certificate is issued by your Tehsildar/BDO office. Carry your Aadhaar and ration card, mention the financial year you need it for, and check the validity date printed on it — judges of the file reject expired certificates even when the application itself is fine. ${r.audit.missingLabels.some((m) => /income/i.test(m)) ? 'It is still on your missing list above.' : 'Yours is covered — tick it in the checklist if you are holding a valid copy.'}`;
  }
  if (/name mismatch|spelling|aadhaar.*name|correction/.test(q)) {
    return `Name mismatches are the #1 silent killer of Indian welfare files. Make the spelling identical everywhere (Aadhaar ↔ application ↔ bank). Easiest order: fix Aadhaar first at a CSC/enrolment centre if Aadhaar is the odd one out, then update the scheme record. Carry both old and corrected copies with your appeal so the officer sees the trail.`;
  }
  if (/where|office|portal|file|submit|kahan|apply/.test(q)) {
    return `File with the ${s.appealAuthority}. Route: ${r.filingSteps[0]} Portal: ${s.portalName} (${s.portalUrl}). Carry: ${r.carryItems.slice(0, 5).join('; ')}. Always take a dated receipt/diary number.`;
  }
  if (/missing|document|doc|kaunsa|which doc/.test(q)) {
    return r.audit.missingLabels.length
      ? `Still missing on your file: ${r.audit.missingLabels.join(', ')}. Full required list: ${s.requiredDocs.map((d) => d.label).join(', ')}. Tick items in the checklist as you arrange them — Nivaaran re-audits instantly.`
      : `Your checklist is complete (${r.audit.heldCount}/${r.audit.requiredCount}). File the packet as-is and keep photocopies of everything you submit.`;
  }
  if (/letter|draft|appeal|application likh/.test(q)) {
    return `Your appeal letter is in the Resolution Packet (right pane) in English and Hindi. It answers each diagnosed ground — ${r.diagnoses.map((d) => d.label).join('; ')} — and honestly lists documents still being arranged. Edit the bracketed blanks, sign, and attach the carry list.`;
  }
  if (/hindi|hindi me|hindi mein/.test(q)) {
    return `Switch the letter toggle to "हिंदी" in the Resolution Packet — the full draft (grounds, enclosures, relief sought) is generated in Hindi, addressed to the ${s.appealAuthority}.`;
  }
  if (/what.*next|status|aage|ab kya/.test(q)) {
    return `Next steps: 1) Arrange the missing documents (${r.audit.missingLabels.join(', ') || 'none missing — well done'}). 2) Print/sign the letter. 3) File with the ${s.appealAuthority} before ${r.deadline.appealByLabel} and get a receipt number. 4) If no response in 30 days, escalate on CPGRAMS quoting that receipt number.`;
  }
  if (/cost|fee|paisa|charge|free/.test(q)) {
    return `Court/pad work is not needed. Appeals to the department and CPGRAMS grievances are free. Your only costs are photocopies/travel/certificates that the department itself charges for (usually nominal). Anyone charging a "fee" to file a pension appeal is overcharging — file in writing yourself.`;
  }

  return `On your case (${s.shortName}): the top diagnosed ground is "${r.diagnoses[0]?.label.toLowerCase() ?? 'under verification'}". Fix: ${r.diagnoses[0]?.fix ?? s.filingSteps[0]} Missing documents: ${r.audit.missingLabels.join(', ') || 'none'}. Appeal-by (indicative): ${r.deadline.appealByLabel}. Ask me about documents, deadlines, where to file, or the letter — or try the Hindi letter toggle.`;
}
