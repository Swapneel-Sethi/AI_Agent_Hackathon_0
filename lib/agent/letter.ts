import type { Scheme } from '@/lib/data/schemes';
import type { CaseInput, Diagnosis, ParsedLetter } from './types';
import { formatDateLong, todayISO } from './tools';

function place(input: CaseInput): string {
  return [input.district, input.state].filter(Boolean).join(', ') || '__________';
}

export function draftLetterEn(
  input: CaseInput,
  scheme: Scheme,
  parsed: ParsedLetter,
  diagnoses: Diagnosis[],
  missingLabels: string[],
): string {
  const name = input.applicantName.trim() || parsed.applicantNameFound || '[Applicant name]';
  const ref = parsed.applicationRef ? `\nApplication/Reference No.: ${parsed.applicationRef}` : '';
  const grounds = diagnoses
    .map((d, i) => `${i + 1}. ${d.label} — ${d.fix}`)
    .join('\n');
  const enclosures =
    missingLabels.length > 0
      ? `Documents being arranged / to be submitted: ${missingLabels.join(', ')}.`
      : 'All required documents are enclosed with this appeal.';
  return `To,
The ${scheme.appealAuthority},
District: ${input.district || '__________'}, ${input.state || '__________'}

Date: ${formatDateLong(todayISO())}
Place: ${place(input)}

Subject: Appeal against rejection of ${scheme.name} application${ref}

Respected Sir/Madam,

I, ${name}, had applied for ${scheme.shortName} (${scheme.name}). My application was rejected${parsed.rejectionDateFound ? ` around ${parsed.rejectionDateFound}` : ''}. I respectfully request reconsideration on the following grounds:

${grounds}

I request that my application be reviewed in light of the above, and that the missing documents (as listed below) be accepted with this appeal:

${enclosures}

I further request a speaking order in writing if my appeal is not accepted, so that I may approach the next appellate authority within time.

Thanking you,
Yours faithfully,
${name}
District: ${input.district || '__________'}  |  State: ${input.state || '__________'}`;
}

export function draftLetterHi(
  input: CaseInput,
  scheme: Scheme,
  parsed: ParsedLetter,
  diagnoses: Diagnosis[],
  missingLabels: string[],
): string {
  const name = input.applicantName.trim() || parsed.applicantNameFound || '[आवेदक का नाम]';
  const ref = parsed.applicationRef ? `\nआवेदन / संदर्भ संख्या: ${parsed.applicationRef}` : '';
  const hiFix = (label: string, fix: string) => `${label} — ${fix}`;
  const grounds = diagnoses.map((d, i) => `${i + 1}. ${hiFix(d.label, d.fix)}`).join('\n');
  const enclosures =
    missingLabels.length > 0
      ? `व्यवस्था किए जा रहे / प्रस्तुत किए जाने वाले दस्तावेज़: ${missingLabels.join(', ')}।`
      : 'सभी आवश्यक दस्तावेज़ इस अपील के साथ संलग्न हैं।';
  return `सेवा में,
श्रीमान ${scheme.appealAuthority},
जिला: ${input.district || '__________'}, ${input.state || '__________'}

दिनांक: ${formatDateLong(todayISO())}
स्थान: ${place(input)}

विषय: ${scheme.name} आवेदन के निरस्तीकरण के विरुद्ध अपील${ref}

महोदय,

मैं, ${name}, ने ${scheme.shortName} (${scheme.name}) के लिए आवेदन किया था। मेरा आवेदन निरस्त${parsed.rejectionDateFound ? ` (${parsed.rejectionDateFound} के आसपास)` : ''} कर दिया गया। मैं विनम्रतापूर्वक निम्न आधारों पर पुनर्विचार का अनुरोध करता/करती हूँ:

${grounds}

मेरा अनुरोध है कि उपर्युक्त बिंदुओं के आलोक में मेरे आवेदन की पुनः समीक्षा की जाए तथा नीचे सूचीबद्ध दस्तावेज़ इस अपील के साथ स्वीकार किए जाएँ:

${enclosures}

यदि मेरी अपील स्वीकार नहीं की जाती है, तो कृपया लिखित में कारण सहित आदेश (speaking order) प्रदान करने का कष्ट करें, ताकि मैं समय सीमा के भीतर अगले अपीलीय प्राधिकरण के समक्ष जा सकूँ।

धन्यवाद सहित,
भवदीय,
${name}
जिला: ${input.district || '__________'}  |  राज्य: ${input.state || '__________'}`;
}
