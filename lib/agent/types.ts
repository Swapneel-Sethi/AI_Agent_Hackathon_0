import type { Scheme } from '@/lib/data/schemes';

export interface DocumentMeta {
  /** human-readable flags discovered in text, e.g. "Income certificate expired on 31 Mar 2026" */
  incomeCertExpired?: boolean;
  nameMismatch?: boolean;
  aadhaarBankSeeded?: boolean;
}

export interface CaseInput {
  text: string;
  applicantName: string;
  district: string;
  state: string;
  /** yyyy-mm-dd */
  rejectionDate: string;
  /** manual override; null = auto-detect */
  schemeId: string | null;
  heldDocIds: string[];
  documentMeta?: DocumentMeta;
}

export interface ParsedLetter {
  scheme: Scheme;
  schemeDetectedBy: 'manual' | 'keywords' | 'fallback';
  applicantNameFound: string | null;
  applicationRef: string | null;
  authorityFound: string | null;
  rejectionDateFound: string | null;
  evidenceLines: string[];
}

export interface Diagnosis {
  reasonId: string;
  label: string;
  evidence: string;
  fix: string;
  confidence: number; // 0..1
}

export interface DocFlag {
  text: string;
  severity: 'missing' | 'mismatch' | 'expired' | 'info';
}

export interface AuditResult {
  requiredCount: number;
  heldCount: number;
  completeness: number; // 0..1
  missingLabels: string[];
  flags: DocFlag[];
}

export interface DeadlineResult {
  appealBy: string; // yyyy-mm-dd
  appealByLabel: string;
  windowDays: number;
  daysLeft: number;
  tier: 'critical' | 'soon' | 'ok';
}

export interface TraceStep {
  id: string;
  specialist: string;
  title: string;
  detail: string;
  tool: string;
  confidence?: number;
}

export interface CaseResult {
  scheme: Scheme;
  parsed: ParsedLetter;
  diagnoses: Diagnosis[];
  audit: AuditResult;
  deadline: DeadlineResult;
  letterEn: string;
  letterHi: string;
  filingSteps: string[];
  carryItems: string[];
  trace: TraceStep[];
  reflections: string[];
  summaryLine: string;
  input: CaseInput;
}
