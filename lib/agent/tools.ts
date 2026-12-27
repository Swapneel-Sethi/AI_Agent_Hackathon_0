import { SCHEMES, getScheme, type Scheme } from '@/lib/data/schemes';
import type {
  AuditResult,
  CaseInput,
  DeadlineResult,
  Diagnosis,
  ParsedLetter,
} from './types';

/* ---------------- scheme detection ---------------- */

export function detectScheme(text: string): { scheme: Scheme; by: 'keywords' | 'fallback' } {
  const t = text.toLowerCase();
  let best: Scheme | null = null;
  let bestScore = 0;
  for (const s of SCHEMES) {
    let score = 0;
    for (const k of s.detectKeywords) if (t.includes(k)) score += k.includes(' ') ? 3 : 2;
    if (s.name.toLowerCase().split(' ')[0] && t.includes(s.shortName.toLowerCase())) score += 2;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  if (best && bestScore >= 2) return { scheme: best, by: 'keywords' };
  return { scheme: SCHEMES[0], by: 'fallback' };
}

/* ---------------- letter parsing ---------------- */

function findEvidence(text: string, keywords: string[]): string | null {
  const lines = text.split(/[\n.;]+/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const low = line.toLowerCase();
    if (keywords.some((k) => low.includes(k))) return line.slice(0, 180);
  }
  return null;
}

export function parseRejectionLetter(input: CaseInput): ParsedLetter {
  const text = input.text || '';
  let scheme: Scheme;
  let by: ParsedLetter['schemeDetectedBy'];
  if (input.schemeId) {
    scheme = getScheme(input.schemeId);
    by = 'manual';
  } else {
    const d = detectScheme(text);
    scheme = d.scheme;
    by = d.by;
  }

  const refCandidate = text.match(
    /(?:application|app\.?|ref\.?|reference|id)\s*(?:no\.?|number|id)?\s*[:#]\s*([A-Z0-9][A-Z0-9/-]{5,24})/i,
  );
  const refMatch =
    refCandidate && /\d/.test(refCandidate[1]) && !/^(application|applicant)$/i.test(refCandidate[1])
      ? refCandidate
      : null;
  const dateMatch = text.match(/(\d{1,2}[\s/-]\d{1,2}[\s/-]\d{2,4})/);
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const nameLine = lines.find((l) => /^(name|applicant|shri|smt|mr|ms|miss)\b/i.test(l));

  const evidenceLines: string[] = [];
  for (const r of scheme.rejectionReasons) {
    const ev = findEvidence(text, r.keywords);
    if (ev && !evidenceLines.includes(ev)) evidenceLines.push(ev);
  }

  return {
    scheme,
    schemeDetectedBy: by,
    applicantNameFound: nameLine ? nameLine.replace(/^(name|applicant)\s*[:\-]\s*/i, '').trim() : null,
    applicationRef: refMatch ? refMatch[1].trim() : null,
    authorityFound: null,
    rejectionDateFound: dateMatch ? dateMatch[1] : null,
    evidenceLines,
  };
}

/* ---------------- diagnosis ---------------- */

export function diagnose(parsed: ParsedLetter, input: CaseInput): Diagnosis[] {
  const text = (input.text || '').toLowerCase();
  const scheme = parsed.scheme;
  const out: Diagnosis[] = [];

  for (const reason of scheme.rejectionReasons) {
    const hits = reason.keywords.filter((k) => text.includes(k));
    if (hits.length === 0) continue;
    const ev = findEvidence(input.text, reason.keywords);
    out.push({
      reasonId: reason.id,
      label: reason.label,
      evidence: ev ?? `Letter mentions: ${hits.join(', ')}`,
      fix: reason.fix,
      confidence: Math.min(0.6 + hits.length * 0.18, 0.97),
    });
  }

  // Meta-derived diagnoses (from document flags the user confirms in the UI).
  const meta = input.documentMeta ?? {};
  if (meta.nameMismatch && !out.some((d) => d.reasonId === 'name-mismatch')) {
    const r = scheme.rejectionReasons.find((x) => x.id === 'name-mismatch' || x.id === 'member-mismatch' || x.id === 'kyc-mismatch');
    out.unshift({
      reasonId: 'name-mismatch',
      label: r?.label ?? 'Name mismatch across documents',
      evidence: 'Document check: name spelling differs between records you listed.',
      fix: r?.fix ?? 'Harmonise the name spelling across all records.',
      confidence: 0.88,
    });
  }
  if (meta.incomeCertExpired && !out.some((d) => /income/.test(d.reasonId))) {
    const r = scheme.rejectionReasons.find((x) => /income/.test(x.id));
    out.unshift({
      reasonId: 'income-missing',
      label: r?.label ?? 'Income certificate expired',
      evidence: 'Document check: the income certificate you hold is past its validity.',
      fix: r?.fix ?? 'Obtain a fresh income certificate.',
      confidence: 0.9,
    });
  }
  if (meta.aadhaarBankSeeded === false && !out.some((d) => /aadhaar-bank|bank-not-seeded/.test(d.reasonId))) {
    const r = scheme.rejectionReasons.find((x) => /aadhaar-bank|bank-not-seeded/.test(x.id));
    if (r) out.unshift({ reasonId: r.id, label: r.label, evidence: 'Document check: bank account is not Aadhaar-seeded.', fix: r.fix, confidence: 0.9 });
  }

  if (out.length === 0) {
    // Graceful fallback: no keyword hit — surface the scheme's most common grounds as "check these first".
    for (const r of scheme.rejectionReasons.slice(0, 3)) {
      out.push({
        reasonId: r.id,
        label: r.label,
        evidence: 'No explicit ground could be read from the text — verify this common ground first.',
        fix: r.fix,
        confidence: 0.45,
      });
    }
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}

/* ---------------- document audit ---------------- */

export function auditDocuments(input: CaseInput, scheme: Scheme): AuditResult {
  const held = new Set(input.heldDocIds);
  const missing = scheme.requiredDocs.filter((d) => !held.has(d.id));
  const flags: AuditResult['flags'] = [];

  for (const d of missing) {
    flags.push({ text: `Missing: ${d.label} — ${d.hint}`, severity: 'missing' });
  }
  const meta = input.documentMeta ?? {};
  if (meta.incomeCertExpired && held.has('income-cert')) {
    flags.push({ text: 'Income certificate held, but expired — a fresh one is needed.', severity: 'expired' });
  }
  if (meta.nameMismatch) {
    flags.push({ text: 'Name spelling differs across records — this alone can reject the file again.', severity: 'mismatch' });
  }
  if (meta.aadhaarBankSeeded === false && held.has('bank-seeded')) {
    flags.push({ text: 'Bank account listed, but Aadhaar seeding is not done — DBT will fail.', severity: 'mismatch' });
  }
  if (flags.length === 0) {
    flags.push({ text: 'All required documents are present on your list.', severity: 'info' });
  }

  return {
    requiredCount: scheme.requiredDocs.length,
    heldCount: scheme.requiredDocs.length - missing.length,
    completeness: scheme.requiredDocs.length === 0 ? 1 : (scheme.requiredDocs.length - missing.length) / scheme.requiredDocs.length,
    missingLabels: missing.map((d) => d.label),
    flags,
  };
}

/* ---------------- deadline ---------------- */

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function daysBetween(aIso: string, bIso: string): number {
  const a = new Date(aIso + 'T00:00:00').getTime();
  const b = new Date(bIso + 'T00:00:00').getTime();
  return Math.round((b - a) / 86400000);
}

export function formatDateLong(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function computeDeadline(input: CaseInput, scheme: Scheme): DeadlineResult {
  const base = input.rejectionDate || todayISO();
  const appealBy = addDays(base, scheme.appealWindowDays);
  const daysLeft = daysBetween(todayISO(), appealBy);
  const tier: DeadlineResult['tier'] = daysLeft < 0 || daysLeft <= 7 ? 'critical' : daysLeft <= 14 ? 'soon' : 'ok';
  return {
    appealBy,
    appealByLabel: formatDateLong(appealBy),
    windowDays: scheme.appealWindowDays,
    daysLeft,
    tier,
  };
}

/* ---------------- routing ---------------- */

export function routeFiling(scheme: Scheme, state: string): string[] {
  const steps = scheme.filingSteps.map((s) => s.replace('(state)', state ? ` in ${state}` : ''));
  return steps;
}
