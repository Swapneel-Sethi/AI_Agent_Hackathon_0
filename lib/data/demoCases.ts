import { addDays, todayISO } from '@/lib/agent/tools';
import type { CaseInput } from '@/lib/agent/types';

export interface DemoCase {
  id: string;
  title: string;
  story: string;
  summary: string;
  input: () => CaseInput;
}

export const DEMO_CASES: DemoCase[] = [
  {
    id: 'pension',
    title: 'Widow pension rejected',
    story: 'Smt. Kamla Devi, 62 — name mismatch + expired income certificate',
    summary: 'The classic file that dies twice: spelling differs between Aadhaar and the pension record, and the income certificate lapsed in March.',
    input: () => ({
      text: `OFFICE OF THE DISTRICT SOCIAL WELFARE OFFICER
Sub: Rejection of Widow Pension application

Application Ref: WP-2026-48117
Applicant: Kamla Devi

Your widow pension application has been rejected for the following reasons:
1. Name mismatch — the name on Aadhaar ("Kamla Devi") does not match the name entered in the pension record ("Kamala Devi").
2. Income certificate expired — the income certificate attached is not valid for the current financial year.
3. Bank account details are incomplete.

You may appeal to the District Social Welfare Officer within the prescribed time with corrected documents.`,
      applicantName: 'Kamla Devi',
      district: 'Pune',
      state: 'Maharashtra',
      rejectionDate: addDays(todayISO(), -9),
      schemeId: 'widow-pension',
      heldDocIds: ['aadhaar', 'death-cert', 'ration-card', 'bank-passbook', 'photo'],
      documentMeta: { nameMismatch: true, incomeCertExpired: true },
    }),
  },
  {
    id: 'scholarship',
    title: 'NSP scholarship rejected',
    story: 'Rahul — Aadhaar not seeded with his bank account',
    summary: 'A first-generation student loses a post-matric scholarship because DBT seeding never completed — and the correction window is closing.',
    input: () => ({
      text: `National Scholarship Portal — Application Status: REJECTED

Application ID: MH2026-003-8842
Student: Rahul S. Pawar

Reason for rejection: Aadhaar seeded check failed. The bank account furnished is not Aadhaar seeded, so DBT payment cannot be processed. The income certificate uploaded also appears invalid for this academic year.

Correction: seed the bank account with Aadhaar and re-verify through the Institute Nodal Officer.`,
      applicantName: 'Rahul S. Pawar',
      district: 'Nagpur',
      state: 'Maharashtra',
      rejectionDate: addDays(todayISO(), -12),
      schemeId: 'nsp-scholarship',
      heldDocIds: ['aadhaar', 'bank-passbook', 'marksheet', 'bonafide', 'photo'],
      documentMeta: { aadhaarBankSeeded: false, incomeCertExpired: true },
    }),
  },
  {
    id: 'ration',
    title: 'Ration card rejected',
    story: 'The Pawar family — “duplicate household” on record',
    summary: 'A newly separated household applies for its own ration card and hits a duplicate-household rejection. The fix is a name-addition/split route, not a fresh card.',
    input: () => ({
      text: `OFFICE OF THE DISTRICT SUPPLY OFFICER
Subject: Ration card application rejected

Reference: RC/2026/11903
Applicant: Sunita Pawar

Your application for a new ration card is rejected because a duplicate household record already exists — a ration card is already issued on the family name at the previous address. Some member Aadhaar documents are also missing from the application.

You may appeal to the District Supply Officer / Appellate Authority with complete member documents.`,
      applicantName: 'Sunita Pawar',
      district: 'Nashik',
      state: 'Maharashtra',
      rejectionDate: addDays(todayISO(), -5),
      schemeId: 'ration-card',
      heldDocIds: ['aadhaar', 'bank-passbook', 'photo', 'signed-form'],
      documentMeta: {},
    }),
  },
];

export function getDemoCase(id: string | null): DemoCase | null {
  if (!id) return null;
  return DEMO_CASES.find((c) => c.id === id) ?? null;
}
