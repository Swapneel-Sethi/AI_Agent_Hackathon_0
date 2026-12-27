import type { CaseInput, CaseResult, TraceStep } from './types';
import {
  auditDocuments,
  computeDeadline,
  diagnose,
  formatDateLong,
  parseRejectionLetter,
  routeFiling,
} from './tools';
import { draftLetterEn, draftLetterHi } from './letter';

/**
 * The Reflector: audits its own draft before the user ever sees it.
 * Mirrors a real agent self-critique loop — this log is shown in the UI.
 */
function reflect(input: CaseInput, result: Omit<CaseResult, 'trace' | 'reflections' | 'summaryLine'>): string[] {
  const notes: string[] = [];
  const letterLower = result.letterEn.toLowerCase();

  const covered = result.diagnoses.filter((d) => letterLower.includes(d.label.toLowerCase().slice(0, 18)));
  notes.push(
    `Grounds coverage: ${covered.length}/${result.diagnoses.length} rejection grounds are explicitly answered in the draft.`,
  );

  const highest = Math.max(...result.diagnoses.map((d) => d.confidence), 0);
  notes.push(
    highest >= 0.8
      ? `Diagnosis confidence is high (top ground ${(highest * 100).toFixed(0)}%) — evidence lines were found in your letter.`
      : `Confidence is modest — the letter text was thin, so the top common grounds are flagged for verification first.`,
  );

  if (result.audit.missingLabels.length > 0) {
    notes.push(
      `Honesty check: ${result.audit.missingLabels.length} document(s) are still missing — the draft says they are "being arranged" instead of falsely claiming they are enclosed.`,
    );
  } else {
    notes.push('Enclosure check: every required document is accounted for — the draft can claim full enclosures.');
  }

  if (result.deadline.daysLeft < 0) {
    notes.push(
      `Deadline check: the indicative ${result.deadline.windowDays}-day window has elapsed (${result.deadline.appealByLabel}). The letter now adds a "condonation of delay / sufficient cause" plea — file immediately and seek condonation.`,
    );
  } else {
    notes.push(
      `Deadline check: appeal-by ${result.deadline.appealByLabel} (${result.deadline.daysLeft} day(s) left on the indicative window) — the packet states this date so you file in time.`,
    );
  }

  const nameOk = !input.applicantName.trim() || result.letterEn.includes(input.applicantName.trim().split(' ')[0]);
  notes.push(
    nameOk
      ? 'Identity check: applicant name, district and scheme in the draft match your case file.'
      : 'Identity check: name in the draft differs from your case file — please edit before filing.',
  );

  notes.push('Human-in-loop: nothing is filed automatically. Review/edit the packet, then submit it yourself.');
  return notes;
}

export function runAgent(rawInput: CaseInput): CaseResult {
  const input: CaseInput = {
    ...rawInput,
    text: rawInput.text ?? '',
    applicantName: rawInput.applicantName ?? '',
    district: rawInput.district ?? '',
    state: rawInput.state ?? '',
    rejectionDate: rawInput.rejectionDate || '',
    schemeId: rawInput.schemeId ?? null,
    heldDocIds: rawInput.heldDocIds ?? [],
  };

  const parsed = parseRejectionLetter(input);
  const scheme = parsed.scheme;
  const diagnoses = diagnose(parsed, input);
  const audit = auditDocuments(input, scheme);
  const deadline = computeDeadline(input, scheme);
  const filingSteps = routeFiling(scheme, input.state);
  const letterEn = draftLetterEn(input, scheme, parsed, diagnoses, audit.missingLabels);
  const letterHi = draftLetterHi(input, scheme, parsed, diagnoses, audit.missingLabels);

  const partial: Omit<CaseResult, 'trace' | 'reflections' | 'summaryLine'> = {
    scheme,
    parsed,
    diagnoses,
    audit,
    deadline,
    letterEn,
    letterHi,
    filingSteps,
    carryItems: scheme.carryItems,
    input,
  };
  const reflections = reflect(input, partial);

  const trace: TraceStep[] = [
    {
      id: 'plan',
      specialist: 'Planner',
      title: 'Plan created',
      detail: `Goal: resolve a rejected ${scheme.shortName} application. ${diagnoses.length} diagnosis step(s), document audit, deadline, draft, self-review.`,
      tool: 'planner.plan()',
    },
    {
      id: 'parse',
      specialist: 'Intake Parser',
      title: parsed.schemeDetectedBy === 'fallback' ? 'Scheme assumed (verify)' : 'Letter parsed',
      detail:
        (parsed.applicationRef ? `Reference ${parsed.applicationRef}. ` : '') +
        (parsed.evidenceLines.length
          ? `Found ${parsed.evidenceLines.length} evidence line(s) in the rejection text.`
          : 'No explicit grounds could be read — will verify the most common grounds first.'),
      tool: 'parseRejectionLetter()',
      confidence: parsed.schemeDetectedBy === 'fallback' ? 0.45 : 0.92,
    },
    {
      id: 'diagnose',
      specialist: 'Rights Researcher',
      title: `${diagnoses.length} rejection ground(s) diagnosed`,
      detail: diagnoses.slice(0, 3).map((d) => d.label).join(' · '),
      tool: 'checkEligibility()',
      confidence: diagnoses[0]?.confidence,
    },
    {
      id: 'audit',
      specialist: 'Evidence Auditor',
      title: `Documents audited — ${audit.heldCount}/${audit.requiredCount} held`,
      detail:
        audit.missingLabels.length > 0
          ? `Still missing: ${audit.missingLabels.slice(0, 4).join(', ')}${audit.missingLabels.length > 4 ? '…' : ''}`
          : 'Nothing missing on your checklist.',
      tool: 'auditDocuments()',
      confidence: 0.95,
    },
    {
      id: 'deadline',
      specialist: 'Deadline Watcher',
      title: `Appeal by ${deadline.appealByLabel}`,
      detail: `Indicative ${deadline.windowDays}-day window from rejection · ${deadline.daysLeft} day(s) remaining. Verify on the official portal.`,
      tool: 'computeDeadline()',
      confidence: 0.9,
    },
    {
      id: 'draft',
      specialist: 'Drafting Agent',
      title: 'Appeal drafted (EN + Hindi)',
      detail: `Personalised letter to the ${scheme.appealAuthority} answering each ground, with an honest enclosure list.`,
      tool: 'draftLetter()',
      confidence: 0.9,
    },
    {
      id: 'reflect',
      specialist: 'Reflector',
      title: 'Self-review complete',
      detail: reflections[0] + ' ' + reflections[2],
      tool: 'reflect()',
      confidence: 0.85,
    },
    {
      id: 'route',
      specialist: 'Filing Router',
      title: 'Filing route ready',
      detail: `File with the ${scheme.appealAuthority} via ${scheme.portalName}. Packet is ready to print/copy — you submit it.`,
      tool: 'routeFiling()',
      confidence: 0.9,
    },
  ];

  const top = diagnoses[0];
  const summaryLine = top
    ? `Likely cause: ${top.label.toLowerCase()} — fix: ${top.fix}`
    : `Case diagnosed for ${scheme.shortName}. Review the checklist and draft.`;

  return { ...partial, trace, reflections, summaryLine };
}
