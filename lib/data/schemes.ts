export interface RequiredDoc {
  id: string;
  label: string;
  hint: string;
}

export interface RejectionReason {
  id: string;
  label: string;
  /** phrases (lowercase) that signal this reason in a rejection letter */
  keywords: string[];
  fix: string;
}

export interface Scheme {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  /** keywords to auto-detect the scheme from free text */
  detectKeywords: string[];
  appealAuthority: string;
  /** Indicative window — always labelled "verify on portal" in the UI. */
  appealWindowDays: number;
  portalName: string;
  portalUrl: string;
  requiredDocs: RequiredDoc[];
  rejectionReasons: RejectionReason[];
  filingSteps: string[];
  carryItems: string[];
}

const D = {
  aadhaar: { id: 'aadhaar', label: 'Aadhaar card', hint: 'Copy of applicant’s Aadhaar (name must match records)' },
  bankSeeded: { id: 'bank-seeded', label: 'Aadhaar-seeded bank account', hint: 'Bank account linked/seeded with Aadhaar for DBT' },
  bankPassbook: { id: 'bank-passbook', label: 'Bank passbook copy', hint: 'First page with account number & IFSC' },
  incomeCert: { id: 'income-cert', label: 'Income certificate', hint: 'Issued by Tehsildar/BDO, within validity period' },
  casteCert: { id: 'caste-cert', label: 'Caste certificate', hint: 'If applying under reserved category' },
  deathCert: { id: 'death-cert', label: 'Death certificate of spouse', hint: 'Registered death certificate' },
  residence: { id: 'residence-proof', label: 'Residence / address proof', hint: 'Utility bill, voter ID, or domicile proof' },
  rationCard: { id: 'ration-card', label: 'Ration card / family ID', hint: 'NFSA ration card or state family ID' },
  marksheet: { id: 'marksheet', label: 'Previous year marksheet', hint: 'Last examination passed' },
  bonafide: { id: 'bonafide', label: 'Bonafide / admission certificate', hint: 'From the institute currently enrolled in' },
  photo: { id: 'photo', label: 'Passport photograph', hint: 'Recent photograph' },
  formSigned: { id: 'signed-form', label: 'Signed application form', hint: 'Filled form with signature/thumb impression' },
  jobCard: { id: 'job-card', label: 'MGNREGA job card', hint: 'Job card of the household' },
  landDoc: { id: 'land-doc', label: 'Land / housing documents', hint: 'Land records or house-site papers, if applicable' },
  ekyc: { id: 'ekyc-done', label: 'e-KYC completed', hint: 'OTP/biometric e-KYC done for Ayushman card' },
} satisfies Record<string, RequiredDoc>;

export const SCHEMES: Scheme[] = [
  {
    id: 'widow-pension',
    name: 'Widow Pension (NSAP / State Widow Pension)',
    shortName: 'Widow Pension',
    summary: 'Monthly pension for widowed women from the social welfare department.',
    detectKeywords: ['widow pension', 'widow', 'pension', 'social welfare', 'family pension'],
    appealAuthority: 'District Social Welfare Officer',
    appealWindowDays: 30,
    portalName: 'State Social Welfare Department / CPGRAMS',
    portalUrl: 'https://pgportal.gov.in/',
    requiredDocs: [D.aadhaar, D.deathCert, D.incomeCert, D.rationCard, D.bankPassbook, D.residence, D.photo, D.formSigned],
    rejectionReasons: [
      {
        id: 'name-mismatch',
        label: 'Name mismatch between Aadhaar and pension record',
        keywords: ['name mismatch', 'name not matching', 'spelling', 'mismatch', 'aadhaar name', 'different name'],
        fix: 'Get the name corrected in one record (Aadhaar or pension record) so both read identically, then re-apply with both copies attached.',
      },
      {
        id: 'income-missing',
        label: 'Income certificate missing or expired',
        keywords: ['income certificate', 'income proof', 'no income', 'expired income'],
        fix: 'Obtain a fresh income certificate from the Tehsildar/BDO (within its validity period) and attach it.',
      },
      {
        id: 'death-cert-missing',
        label: 'Spouse’s death certificate not attached',
        keywords: ['death certificate', 'death proof', 'husband death', 'spouse death'],
        fix: 'Attach a registered copy of the spouse’s death certificate.',
      },
      {
        id: 'duplicate-application',
        label: 'Possible duplicate / already receiving a pension',
        keywords: ['duplicate', 'already receiving', 'already enrolled', 'second pension'],
        fix: 'Confirm with the block office which pension is active and surrender/close the duplicate in writing.',
      },
      {
        id: 'bank-not-seeded',
        label: 'Bank account not seeded with Aadhaar',
        keywords: ['bank account', 'not seeded', 'aadhaar seeded', 'dbc', 'bank details'],
        fix: 'Ask your bank to seed/link the account with Aadhaar (DBT mapping) and attach the passbook copy.',
      },
    ],
    filingSteps: [
      'File free on CPGRAMS (pgportal.gov.in) selecting the State Social Welfare / Pension department, OR submit a written appeal to the District Social Welfare Officer.',
      'Attach the appeal letter generated here plus every document in the carry list below.',
      'Ask for a diary/receipt number and note it — quote it in every follow-up.',
      'If there is no response in 30 days, escalate on CPGRAMS with the receipt number and request a speaking order.',
    ],
    carryItems: ['Aadhaar copy', 'Death certificate of spouse', 'Fresh income certificate', 'Ration card copy', 'Bank passbook (first page)', 'Two photographs', 'Copy of the rejection order'],
  },
  {
    id: 'old-age-pension',
    name: 'Old Age Pension (IGNOAPS / State Pension)',
    shortName: 'Old Age Pension',
    summary: 'Monthly pension for senior citizens below the poverty line.',
    detectKeywords: ['old age pension', 'senior citizen pension', 'ignoaps', 'aged pension', 'vriddha pension'],
    appealAuthority: 'District Social Welfare Officer / Block Development Officer',
    appealWindowDays: 30,
    portalName: 'State Social Welfare Department / CPGRAMS',
    portalUrl: 'https://pgportal.gov.in/',
    requiredDocs: [D.aadhaar, D.incomeCert, D.rationCard, D.bankPassbook, D.residence, D.photo, D.formSigned],
    rejectionReasons: [
      {
        id: 'age-proof',
        label: 'Age proof not accepted / age below eligibility',
        keywords: ['age proof', 'date of birth', 'below 60', 'age not', 'age certificate'],
        fix: 'Attach a reliable age proof (Aadhaar/apex record/date-of-birth certificate) and get the DOB corrected if it differs.',
      },
      {
        id: 'income-missing',
        label: 'Income/BPL proof missing',
        keywords: ['income certificate', 'bpl', 'below poverty', 'income proof'],
        fix: 'Attach a current BPL/ration card and a fresh income certificate.',
      },
      {
        id: 'name-mismatch',
        label: 'Name mismatch across documents',
        keywords: ['name mismatch', 'spelling', 'mismatch', 'different name'],
        fix: 'Harmonise the name spelling across Aadhaar, ration card and bank records.',
      },
      {
        id: 'bank-not-seeded',
        label: 'Bank account not seeded with Aadhaar',
        keywords: ['bank account', 'not seeded', 'aadhaar seeded', 'bank details'],
        fix: 'Seed the bank account with Aadhaar at your branch and attach the passbook.',
      },
    ],
    filingSteps: [
      'Appeal in writing to the District Social Welfare Officer / BDO with the generated letter, or raise a grievance on CPGRAMS.',
      'Carry all items listed below and take a dated receipt.',
      'Quote your application/reference number in every communication.',
    ],
    carryItems: ['Aadhaar copy', 'Age proof', 'Income certificate / BPL ration card', 'Bank passbook copy', 'Rejection order copy'],
  },
  {
    id: 'nsp-scholarship',
    name: 'National Scholarship (NSP) — Central/State Scholarship',
    shortName: 'NSP Scholarship',
    summary: 'Post-matric and merit scholarships for students, applied on the National Scholarship Portal.',
    detectKeywords: ['scholarship', 'nsp', 'national scholarship portal', 'post matric', 'stipend', 'fellowship'],
    appealAuthority: 'Institute Nodal Officer, then District Education Officer',
    appealWindowDays: 30,
    portalName: 'National Scholarship Portal',
    portalUrl: 'https://scholarships.gov.in/',
    requiredDocs: [D.aadhaar, D.bankSeeded, D.incomeCert, D.casteCert, D.marksheet, D.bonafide, D.bankPassbook, D.photo],
    rejectionReasons: [
      {
        id: 'aadhaar-bank',
        label: 'Aadhaar not seeded with bank account (DBT fails)',
        keywords: ['aadhaar seeded', 'not seeded', 'bank seeding', 'dbt', 'aadhaar-bank', 'aadhaar bank'],
        fix: 'Visit your bank with Aadhaar + passbook and request Aadhaar seeding/DBT mapping, then re-submit proof on the portal.',
      },
      {
        id: 'income-expired',
        label: 'Income certificate expired / invalid for the academic year',
        keywords: ['income certificate expired', 'income certificate invalid', 'income certificate'],
        fix: 'Upload a fresh income certificate issued for the current financial/academic year.',
      },
      {
        id: 'marks-mismatch',
        label: 'Marks/percentage mismatch with marksheet',
        keywords: ['marks mismatch', 'percentage mismatch', 'marks', 'marks entered'],
        fix: 'Correct the marks entered on the portal exactly as printed on your marksheet (including rounding).',
      },
      {
        id: 'institute-pending',
        label: 'Institute verification pending / wrong institute',
        keywords: ['institute verification', 'institute not verified', 'verification pending', 'nodal officer'],
        fix: 'Ask your institute’s nodal officer to verify the application on NSP; confirm the institute name matches your admission record.',
      },
      {
        id: 'duplicate-scholarship',
        label: 'Duplicate scholarship application detected',
        keywords: ['duplicate application', 'already applied', 'two applications'],
        fix: 'Withdraw the duplicate application and keep only one live application against your Aadhaar.',
      },
    ],
    filingSteps: [
      'First fix the ground above (bank seeding / certificate / marks) — most NSP rejections are correction-window issues, not final appeals.',
      'Re-submit from your NSP dashboard (correction window) and get the institute to re-verify.',
      'If the correction window has closed, written appeal to the Institute Nodal Officer → District Education Officer, with the generated letter.',
      'Track status on scholarships.gov.in; keep the application ID handy.',
    ],
    carryItems: ['Aadhaar copy', 'Bank passbook + seeding proof', 'Fresh income certificate', 'Marksheet copy', 'Bonafide certificate', 'Application ID printout'],
  },
  {
    id: 'pm-jay',
    name: 'Ayushman Bharat PM-JAY Health Cover',
    shortName: 'PM-JAY (Ayushman)',
    summary: 'Free cashless treatment up to the cover limit at empanelled hospitals for eligible families.',
    detectKeywords: ['ayushman', 'pm-jay', 'pmjay', 'health cover', 'ayushman card', 'insurance cover'],
    appealAuthority: 'Chief Medical Officer / State Health Agency grievance cell',
    appealWindowDays: 30,
    portalName: 'PM-JAY / State Health Agency portal',
    portalUrl: 'https://beneficiary.nha.gov.in/',
    requiredDocs: [D.aadhaar, D.rationCard, D.ekyc, D.residence, D.photo],
    rejectionReasons: [
      {
        id: 'not-in-list',
        label: 'Family not found in the eligible (SECC) list',
        keywords: ['not found', 'not in list', 'not eligible', 'name not found', 'secc', 'not present'],
        fix: 'Ask the block/ULB office to run a beneficiary search with your family ID; if your household genuinely qualifies but is missing, file for inclusion with ration-card proof.',
      },
      {
        id: 'ekyc-pending',
        label: 'e-KYC pending for family members',
        keywords: ['e-kyc', 'ekyc', 'kyc pending', 'otp', 'aadhaar otp'],
        fix: 'Complete e-KYC (Aadhaar OTP or biometric) for every family member at a CSC/empanelled hospital desk.',
      },
      {
        id: 'duplicate-family',
        label: 'Duplicate family ID / card already issued',
        keywords: ['duplicate', 'already issued', 'card already exists'],
        fix: 'Download/reprint the existing card from the beneficiary portal instead of applying again.',
      },
      {
        id: 'member-mismatch',
        label: 'Family member name mismatch with Aadhaar',
        keywords: ['name mismatch', 'mismatch', 'member name', 'spelling'],
        fix: 'Correct the member’s name to match Aadhaar exactly, then redo e-KYC.',
      },
    ],
    filingSteps: [
      'Check eligibility and search your family on the PM-JAY beneficiary portal first.',
      'Complete e-KYC for all members at the nearest CSC or empanelled hospital help desk.',
      'If still rejected, grievance to the State Health Agency / Chief Medical Officer with the generated letter.',
      'For an ongoing emergency admission, the hospital help desk can raise the case — carry the ration card and Aadhaar.',
    ],
    carryItems: ['Aadhaar of all family members', 'Ration card / family ID', 'Existing Ayushman card (if issued)', 'Rejection screenshot/printout'],
  },
  {
    id: 'ration-card',
    name: 'Ration Card (NFSA)',
    shortName: 'Ration Card',
    summary: 'Priority/APL ration card for subsidised foodgrain under NFSA through the Food & Supply department.',
    detectKeywords: ['ration card', 'nfsa', 'foodgrain', 'fps', 'grain card'],
    appealAuthority: 'District Supply Officer / Sub-Divisional Magistrate (Appellate Authority)',
    appealWindowDays: 30,
    portalName: 'State Food & Civil Supplies Department',
    portalUrl: 'https://nfsa.gov.in/',
    requiredDocs: [D.aadhaar, D.rationCard, D.incomeCert, D.residence, D.bankPassbook, D.photo, D.formSigned],
    rejectionReasons: [
      {
        id: 'duplicate-household',
        label: 'Duplicate household — a ration card already exists for the family',
        keywords: ['duplicate', 'already exists', 'already have', 'existing ration', 'another ration card'],
        fix: 'If your name is on an existing household card, apply to ADD your name to that card instead of a fresh card. If the old card belongs to a different household you separated from, file for splitting with household-separation proof.',
      },
      {
        id: 'address-mismatch',
        label: 'Address proof mismatch / not verified',
        keywords: ['address proof', 'address mismatch', 'residence proof', 'address not'],
        fix: 'Attach a current address proof for the present address and request re-verification by the inspector.',
      },
      {
        id: 'member-documents',
        label: 'Aadhaar/documents missing for some family members',
        keywords: ['member aadhaar', 'aadhaar missing', 'member documents', 'incomplete documents', 'documents missing'],
        fix: 'Add Aadhaar (and age proof for minors) for every member and re-submit the member list.',
      },
      {
        id: 'income-above-limit',
        label: 'Income/documents suggest ineligibility for BPL category',
        keywords: ['income above', 'not bpl', 'apl', 'income exceeds', 'ineligible'],
        fix: 'If you disagree, file an appeal with a fresh income certificate and household-size details.',
      },
    ],
    filingSteps: [
      'Appeal to the District Supply Officer / appellate authority (SDM) in writing within the window below, or through the state food-supply portal grievance.',
      'Carry the items below; insist on a dated receipt with diary number.',
      'Ask for the speaking order in writing if the appeal is rejected again.',
    ],
    carryItems: ['Aadhaar of all members', 'Existing ration card (if any)', 'Address proof', 'Income certificate', 'Rejection order copy'],
  },
  {
    id: 'pm-awas',
    name: 'PM Awas Yojana – Gramin (PM-JAY Awaas / PMAY-G)',
    shortName: 'PM Awas Yojana',
    summary: 'Housing assistance for rural households found eligible in the SECC/permanent waitlist.',
    detectKeywords: ['awas', 'pmay', 'housing', 'house sanction', 'pm-jay awas', 'indira awas'],
    appealAuthority: 'District Programme Coordinator (DRDA) / Block Development Officer',
    appealWindowDays: 30,
    portalName: 'PMAY-G portal',
    portalUrl: 'https://pmayg.nic.in/',
    requiredDocs: [D.aadhaar, D.jobCard, D.bankSeeded, D.landDoc, D.rationCard, D.formSigned],
    rejectionReasons: [
      {
        id: 'not-in-waitlist',
        label: 'Household not in the SECC/permanent waitlist',
        keywords: ['waitlist', 'not in list', 'secc', 'not found', 'not eligible', 'survey'],
        fix: 'Get a beneficiary-search done at the block office; if genuinely eligible and missing, apply for inclusion in the next survey with deprivation proof.',
      },
      {
        id: 'owns-pucca-house',
        label: 'Record shows a pucca house / ineligible household',
        keywords: ['pucca house', 'own house', 'two wheeler', 'ineligible', 'motor vehicle'],
        fix: 'Appeal with photographs and a local enquiry report showing actual housing condition.',
      },
      {
        id: 'bank-not-seeded',
        label: 'Bank account not seeded with Aadhaar',
        keywords: ['not seeded', 'bank seeding', 'aadhaar seeded', 'bank account'],
        fix: 'Seed the account with Aadhaar and upload the proof; instalments are DBT-only.',
      },
      {
        id: 'land-missing',
        label: 'Land/house-site documents missing',
        keywords: ['land document', 'house site', 'land records', 'no land'],
        fix: 'Attach land records, or apply under the landless-house-site provision through the gram panchayat.',
      },
    ],
    filingSteps: [
      'Verify your name on the PMAY-G beneficiary search / permanent waitlist at the block office.',
      'Appeal in writing to the District Programme Coordinator with the generated letter and photo evidence.',
      'Take a dated receipt; quote your registration number in follow-ups.',
    ],
    carryItems: ['Aadhaar copy', 'MGNREGA job card', 'Bank passbook with seeding proof', 'Land records (if any)', 'Photographs of present house'],
  },
  {
    id: 'ujjwala',
    name: 'PM Ujjwala Yojana (LPG Connection)',
    shortName: 'Ujjwala LPG',
    summary: 'Deposit-free LPG connection for adult women of eligible households.',
    detectKeywords: ['ujjwala', 'lpg', 'gas connection', 'cooking gas'],
    appealAuthority: 'District Supply Officer / LPG distributor (Oil Marketing Company)',
    appealWindowDays: 30,
    portalName: 'LPG distributor / State Food & Supply Dept.',
    portalUrl: 'https://www.pmujjwala.in/',
    requiredDocs: [D.aadhaar, D.rationCard, D.bankPassbook, D.residence, D.photo],
    rejectionReasons: [
      {
        id: 'duplicate-lpg',
        label: 'Another LPG connection already exists in the household',
        keywords: ['duplicate connection', 'already has lpg', 'existing lpg', 'another connection'],
        fix: 'Only one Ujjwala connection is allowed per household — if the existing connection is in a member who moved out, file for surrender/transfer with proof.',
      },
      {
        id: 'kyc-mismatch',
        label: 'Applicant KYC / Aadhaar mismatch',
        keywords: ['kyc mismatch', 'name mismatch', 'aadhaar mismatch', 'mismatch'],
        fix: 'Correct the name across Aadhaar, ration card and bank records, then redo KYC at the distributor.',
      },
      {
        id: 'category-proof',
        label: 'Category/eligibility proof missing',
        keywords: ['category proof', 'bpl proof', 'eligibility', 'documents missing'],
        fix: 'Attach the correct category proof (ration card/BPL/SECC extract as applicable).',
      },
    ],
    filingSteps: [
      'Visit the LPG distributor with the items below and ask for the rejection reason in writing (distributors must record it).',
      'If unresolved, appeal to the District Supply Officer with the generated letter.',
    ],
    carryItems: ['Aadhaar copy', 'Ration card copy', 'Bank passbook', 'Address proof', 'Existing connection details (if any)'],
  },
  {
    id: 'disability-pension',
    name: 'Disability Pension (State / NSAP)',
    shortName: 'Disability Pension',
    summary: 'Monthly pension for persons with benchmark disability.',
    detectKeywords: ['disability pension', 'divyang', 'disability certificate', 'handicapped pension'],
    appealAuthority: 'District Social Welfare Officer',
    appealWindowDays: 30,
    portalName: 'State Social Welfare Department / CPGRAMS',
    portalUrl: 'https://pgportal.gov.in/',
    requiredDocs: [D.aadhaar, D.incomeCert, D.rationCard, D.bankPassbook, D.residence, D.photo, D.formSigned],
    rejectionReasons: [
      {
        id: 'disability-cert',
        label: 'Disability certificate missing / percentage below benchmark',
        keywords: ['disability certificate', 'percentage', 'benchmark', 'udid', 'medical certificate'],
        fix: 'Get assessed by the District Medical Board and obtain/renew the disability certificate (UDID) showing the percentage.',
      },
      {
        id: 'income-missing',
        label: 'Income certificate missing',
        keywords: ['income certificate', 'income proof', 'documents missing'],
        fix: 'Attach a fresh income certificate from the Tehsildar/BDO.',
      },
      {
        id: 'name-mismatch',
        label: 'Name mismatch across documents',
        keywords: ['name mismatch', 'mismatch', 'spelling'],
        fix: 'Harmonise name spelling across Aadhaar, UDID and bank records.',
      },
    ],
    filingSteps: [
      'Appeal to the District Social Welfare Officer with the generated letter, or on CPGRAMS.',
      'Carry the disability certificate/UDID and all items below; take a dated receipt.',
    ],
    carryItems: ['Aadhaar copy', 'Disability certificate / UDID card', 'Income certificate', 'Bank passbook copy', 'Rejection order copy'],
  },
];

export function getScheme(id: string): Scheme {
  return SCHEMES.find((s) => s.id === id) ?? SCHEMES[0];
}
