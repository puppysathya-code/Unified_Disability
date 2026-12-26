export type GoCategory =
  | 'all'
  | 'simplegov'
  | 'assistive'
  | 'education'
  | 'travel'
  | 'promotion'
  | 'tnrights'
  | 'institution'
  | 'other';

export interface GovOrder {
  id: string;
  date: string;
  goNumber: string;
  goNumberTa?: string;
  pdfUrl: string;
  portalEdition: 'ta' | 'en' | 'both';
  descriptionEn: string;
  descriptionTa?: string;
  category: Exclude<GoCategory, 'all'>;
}

export interface GoApiResponse {
  source: 'live' | 'snapshot';
  year: string;
  sourceUrlEn: string;
  sourceUrlTa: string;
  sourceUrl: string;
  fetchedAt: string;
  availableYears: string[];
  counts: {
    total: number;
    englishPortal: number;
    tamilPortal: number;
  };
  orders: GovOrder[];
  error?: string;
}

export const TN_GO_DEP_ID_B64 = 'MzU='; // Department ID 35: Welfare of Differently Abled Persons

export function getTnGoUrl(year: string, edition: 'en' | 'ta' = 'en'): string {
  const yearB64 = Buffer.from(year, 'utf8').toString('base64');
  if (edition === 'ta') {
    return `https://www.tn.gov.in/kyg_template_tn/go.php?dep_id=${TN_GO_DEP_ID_B64}&year=${yearB64}`;
  }
  return `https://www.tn.gov.in/go.php?dep_id=${TN_GO_DEP_ID_B64}&year=${yearB64}`;
}

export const GO_CATEGORIES: { id: GoCategory; en: string; ta: string }[] = [
  { id: 'all', en: 'All Orders', ta: 'அனைத்து அரசாணைகள்' },
  { id: 'assistive', en: 'AI Devices & Scooters', ta: 'AI உபகரணங்கள் & ஸ்கூட்டர்' },
  { id: 'education', en: 'Education & VR', ta: 'கல்வி & VR கற்றல்' },
  { id: 'travel', en: 'Free Bus (UDID)', ta: 'இலவசப் பேருந்து' },
  { id: 'simplegov', en: 'SimpleGov 2026', ta: 'எளிய ஆட்சி (SimpleGov)' },
  { id: 'promotion', en: 'Jobs & Promotions', ta: 'பணி & பதவி உயர்வு' },
  { id: 'tnrights', en: 'TN-RIGHTS', ta: 'TN-RIGHTS திட்டம்' },
  { id: 'institution', en: 'Homes & Institutions', ta: 'இல்லங்கள் & நிறுவனங்கள்' },
  { id: 'other', en: 'Other Orders', ta: 'பிற அரசாணைகள்' }
];

export const DEFAULT_YEARS = [
  '2026', '2025', '2024', '2023', '2022', '2021',
  '2020', '2019', '2018', '2017', '2016', '2015', '2014'
];

export function parseDateToMs(d: string): number {
  const m = d.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!m) return 0;
  return new Date(`${m[3]}-${m[2]}-${m[1]}T00:00:00Z`).getTime();
}

export function classifyGoCategory(desc: string): Exclude<GoCategory, 'all'> {
  const lower = desc.toLowerCase();
  if (lower.includes('bus') || lower.includes('பேருந்து') || lower.includes('பயண')) return 'travel';
  if (
    lower.includes('reader') ||
    lower.includes('வாசிப்பாளர்') ||
    lower.includes('virtual reality') ||
    lower.includes('மெய்நிகர்')
  ) {
    return 'education';
  }
  if (
    lower.includes('ai') ||
    lower.includes('செயற்கை நுண்ணறிவு') ||
    lower.includes('dwarf') ||
    lower.includes('உயரம் குறைந்த') ||
    lower.includes('advanced technology assistive') ||
    lower.includes('நவீன தொழில்நுட்ப')
  ) {
    return 'assistive';
  }
  if (lower.includes('simplegov') && (lower.includes('institution') || lower.includes('நிறுவன'))) return 'institution';
  if (lower.includes('simplegov')) return 'simplegov';
  if (lower.includes('tn-rights') || lower.includes('multi sectoral framework')) return 'tnrights';
  if (
    lower.includes('promotion') ||
    lower.includes('section 33') ||
    lower.includes('பதவி உயர்வு') ||
    lower.includes('போட்டி')
  ) {
    return 'promotion';
  }
  if (lower.includes('institution') || lower.includes('இல்லங்கள்') || lower.includes('நிறுவன')) return 'institution';
  return 'other';
}

// Accurate bilingual enrichment for all verified 2026 G.O.s across BOTH English & Tamil tn.gov.in portals
export const BILINGUAL_ENRICHMENT_BY_FILE: Record<
  string,
  { goNumberEn?: string; goNumberTa?: string; descriptionEn?: string; descriptionTa?: string }
> = {
  // Official Tamil Portal 2026 Orders (kyg_template_tn/go.php)
  'wda_t_25_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.25 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.25',
    descriptionEn:
      'Reader’s Allowance Scheme for visually impaired students — Allowance DOUBLED starting Financial Year 2026–2027.'
  },
  'wda_t_24_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.24 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.24',
    descriptionEn:
      'Additional weightage marks in competitive/other exams for temporary/contract/daily-wage persons with disabilities serving 2+ years across government departments — updated & amended list.'
  },
  'wda_t_20_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.20 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.20',
    descriptionEn:
      'Announcements 2026–27: Financial sanction of ₹1.77 crore to establish 10 additional NGO-run homes with vocational training for persons with intellectual disabilities.'
  },
  'wda_t_22_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.22 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.22',
    descriptionEn:
      'Announcements 2026–27: Administrative sanction of ₹0.64 crore to launch Virtual Reality (VR) Learning for hearing-impaired students.'
  },
  'wda_t_21_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.21 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.21',
    descriptionEn:
      'Announcements 2026–27: Sanction for 10 additional NGO-run homes for persons with mental illness, empowering the Commissioner to select/remove partner NGOs.'
  },
  'wda_t_18_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.18 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.18',
    descriptionEn:
      'Expansion of Free Bus Travel Scheme using UDID Card for ALL Benchmark Disabilities (plus 1 escort where unable to travel alone) across city/town low-floor, Express, LSS, Deluxe, Mofussil & hill ordinary buses (excluding AC).'
  },
  'wda_t_19_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.19 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.19',
    descriptionEn:
      'AI-based & advanced assistive devices subsidy scheme — financial assistance of 50% of cost or up to ₹30,000 maximum per device.'
  },
  'wda_t_17_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.17 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.17',
    descriptionEn:
      'Specially designed retrofitted petrol scooters or battery-powered vehicles for persons with dwarfism — Phase 1 covers 400 beneficiaries at ₹4.00 crore.'
  },
  'wda_t_02_2026.pdf': {
    goNumberEn: 'G.O. (Ms) No.02 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.02',
    descriptionEn:
      'Approval of selected Advanced Technology Assistive Devices displayed by various manufacturers to promote independent living.'
  },

  // Official English Portal 2026 Orders (tn.gov.in/go.php)
  'wda_e_12_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.12 (ஆங்கில PDF)',
    descriptionTa:
      'நேரடி நியமனத்திற்கு ஏற்கனவே அடையாளம் காணப்பட்ட பணியிடங்கள், வரையறுக்கப்பட்ட மாற்றுத்திறனாளிகளுக்கு பதவி உயர்வு வழங்குவதற்கும் தகுதியான பணியிடங்களாகக் கருதப்படும் என அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_10_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.10 (ஆங்கில PDF)',
    descriptionTa:
      'TN-RIGHTS திட்டம் – மாற்றுத்திறனாளிகள் நல நடவடிக்கைகளுக்கான பல்துறைச் சட்டக (Multi Sectoral Framework - MSF) ஆவணத்திற்கு ஒப்புதல் அளித்து அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_09_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.09 (ஆங்கில PDF)',
    descriptionTa:
      'SimpleGov – மாற்றுத்திறனாளிகள் கடன் உதவித் திட்டத்திற்கான விண்ணப்ப நடைமுறைகள் எளிமைப்படுத்தப்பட்டு அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_08_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.08 (ஆங்கில PDF)',
    descriptionTa:
      'SimpleGov – மாற்றுத்திறனாளிகள் திருமண உதவித்தொகைத் திட்டத்திற்கான நடைமுறைகள் எளிமைப்படுத்தப்பட்டு அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_07_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.7 (ஆங்கில PDF)',
    descriptionTa:
      'SimpleGov – மாற்றுத்திறனாளிகள் சமர்ப்பிக்கும் பராமரிப்பு உதவித்தொகை விண்ணப்பங்களைப் பரிசீலிக்கும் நடைமுறை எளிமைப்படுத்தப்பட்டு அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_05_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.05 (ஆங்கில PDF)',
    descriptionTa:
      'SimpleGov – மாற்றுத்திறனாளிகளுக்கு இலவச உதவி உபகரணங்கள் வழங்கும் நடைமுறை எளிமைப்படுத்தப்பட்டு அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_06_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.6 (ஆங்கில PDF)',
    descriptionTa:
      'SimpleGov – மாற்றுத்திறனாளிகள் நல நிறுவனங்களைப் பதிவு செய்வதற்கான நடைமுறைகள் எளிமைப்படுத்தப்பட்டு அரசாணை வெளியிடப்பட்டது.'
  },
  'wda_e_03_2026.pdf': {
    goNumberTa: 'அரசாணை (நிலை) எண்.03 (ஆங்கில PDF)',
    descriptionTa:
      'RPwD சட்டம் 2016 பிரிவு 33(i)-ன் கீழ் தலைமைச் செயலகப் பணிகளில் மாற்றுத்திறனாளிகளுக்கான பதவி உயர்வுப் பணியிடங்களை அடையாளம் கண்டு அரசாணை வெளியிடப்பட்டது.'
  }
};

// Complete verified snapshot of ALL 17 2026 G.O.s across both official Tamil & English portals (retrieved 24 Dec 2026)
export const SNAPSHOT_2026_ORDERS: GovOrder[] = [
  {
    id: 'wda_t_25_2026',
    date: '27-11-2026',
    goNumber: 'G.O. (Ms) No.25 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.25',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_25_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_25_2026.pdf'].descriptionEn!,
    descriptionTa: 'மாற்றுத்திறனாளிகள் நலத் துறை – பார்வை மாற்றுத்திறனாளி மாணாக்கர்களுக்கான வாசிப்பாளர் உதவித்தொகை (Reader’s Allowance) வழங்கும் திட்டம் – வாசிப்பாளர் உதவித்தொகையினை 2026-2027-ஆம் நிதியாண்டு முதல் இரு மடங்காக உயர்த்தி வழங்குதல் – ஆணை – வெளியிடப்படுகிறது.',
    category: 'education'
  },
  {
    id: 'wda_t_24_2026',
    date: '18-11-2026',
    goNumber: 'G.O. (Ms) No.24 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.24',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_24_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_24_2026.pdf'].descriptionEn!,
    descriptionTa: 'மாற்றுத்திறனாளிகள் நலத் துறை - அரசின் பல்வேறு துறைகளில் இரண்டு ஆண்டுகளுக்கு மேல் தொகுப்பூதியம் / தற்காலிகம் / பகுதிநேரம் / திட்டங்கள் / ஒப்பந்தம் / பருவகால / தினக்கூலி அடிப்படையில் பணிபுரியும் மாற்றுத் திறனாளிகளுக்கு போட்டி மற்றும் பிற தேர்வுகளில் கூடுதல் மதிப்பெண் வழங்குதல் – திருத்தப்பட்ட பட்டியல் ஆணை வெளியிடப்படுகிறது.',
    category: 'promotion'
  },
  {
    id: 'wda_t_20_2026',
    date: '10-11-2026',
    goNumber: 'G.O. (Ms) No.20 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.20',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_20_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_20_2026.pdf'].descriptionEn!,
    descriptionTa: 'அறிவிப்புகள் 2026–2027 – தன்னார்வ தொண்டு நிறுவனங்கள் வாயிலாக அறிவுசார் மாற்றுத்திறனாளிகளுக்கென தொழிற்பயிற்சியுடன் கூடிய 10 இல்லங்கள் ரூ.1.77 கோடி செலவில் அமைக்க நிதி ஒப்பளிப்பு மற்றும் நிர்வாக அனுமதி.',
    category: 'institution'
  },
  {
    id: 'wda_t_22_2026',
    date: '10-11-2026',
    goNumber: 'G.O. (Ms) No.22 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.22',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_22_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_22_2026.pdf'].descriptionEn!,
    descriptionTa: 'அறிவிப்புகள் 2026–2027 – செவித்திறன் குறைபாடுடைய மாற்றுத்திறனாளி மாணவர்களுக்கு மெய்நிகர் கற்றல் (Virtual Reality Learning) முறையில் கற்பிக்கும் திட்டம் ரூ.0.64 கோடி மதிப்பில் செயல்படுத்த அனுமதி.',
    category: 'education'
  },
  {
    id: 'wda_t_21_2026',
    date: '10-11-2026',
    goNumber: 'G.O. (Ms) No.21 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.21',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_21_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_21_2026.pdf'].descriptionEn!,
    descriptionTa: 'அறிவிப்புகள் 2026–2027 – மனநலம் பாதிக்கப்பட்டோருக்கான 10 கூடுதல் இல்லங்கள் அமைக்க நிதி ஒப்பளிப்பு மற்றும் நிர்வாக அனுமதி.',
    category: 'institution'
  },
  {
    id: 'wda_t_18_2026',
    date: '27-10-2026',
    goNumber: 'G.O. (Ms) No.18 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.18',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_18_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_18_2026.pdf'].descriptionEn!,
    descriptionTa: 'UDID அட்டை மூலம் அனைத்துவகை மாற்றுத்திறனாளிகள் மற்றும் துணையாளர் ஒருவருக்கு அரசு மாநகர, விரைவு, LSS, டீலக்ஸ், புறநகர் & மலைப்பகுதி பேருந்துகளில் (குளிர்சாதனம் நீங்கலாக) கட்டணமில்லா பயணத் திட்டம் விரிவுபடுத்தல்.',
    category: 'travel'
  },
  {
    id: 'wda_t_19_2026',
    date: '27-10-2026',
    goNumber: 'G.O. (Ms) No.19 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.19',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_19_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_19_2026.pdf'].descriptionEn!,
    descriptionTa: 'செயற்கை நுண்ணறிவு (AI) சார்ந்த நவீன உதவி உபகரணங்கள் வாங்க 50% அல்லது அதிகபட்சம் ரூ.30,000 வரை நிதியுதவி வழங்கும் திட்டம்.',
    category: 'assistive'
  },
  {
    id: 'wda_t_17_2026',
    date: '23-10-2026',
    goNumber: 'G.O. (Ms) No.17 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.17',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_17_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_17_2026.pdf'].descriptionEn!,
    descriptionTa: '400 உயரம் குறைந்த மாற்றுத்திறனாளிகளுக்கு பிரத்யேக இணைப்புச் சக்கர பெட்ரோல் ஸ்கூட்டர் / மின்கல வாகனம் ரூ.4.00 கோடி மதிப்பீட்டில் வழங்குதல்.',
    category: 'assistive'
  },
  {
    id: 'wda_e_12_2026',
    date: '14-03-2026',
    goNumber: 'G.O. (Ms) No.12',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_12_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_12_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'Identification of suitable posts to Persons with Benchmark Disability for Promotion - Posts already identified for Direct Recruitment deemed fit for promotion.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_12_2026.pdf'].descriptionTa,
    category: 'promotion'
  },
  {
    id: 'wda_e_10_2026',
    date: '13-03-2026',
    goNumber: 'G.O. (Ms) No.10',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_10_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_10_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'TN-RIGHTS Project – Approval of Multi Sectoral Framework (MSF) Document for action on disability.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_10_2026.pdf'].descriptionTa,
    category: 'tnrights'
  },
  {
    id: 'wda_e_09_2026',
    date: '12-03-2026',
    goNumber: 'G.O. (Ms) No.09',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_09_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_09_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'Loan Assistance Scheme for Differently Abled Beneficiaries – Simplification of procedure under SimpleGov.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_09_2026.pdf'].descriptionTa,
    category: 'simplegov'
  },
  {
    id: 'wda_e_08_2026',
    date: '09-03-2026',
    goNumber: 'G.O. (Ms) No.08',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_08_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_08_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'Marriage Assistance Scheme for Differently Abled Beneficiaries – Simplification of procedure under SimpleGov.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_08_2026.pdf'].descriptionTa,
    category: 'simplegov'
  },
  {
    id: 'wda_e_07_2026',
    date: '19-02-2026',
    goNumber: 'G.O. (Ms) No.7',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_07_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_07_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'SimpleGov – Simplification of process for considering Maintenance Grant applications submitted by Differently Abled Persons.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_07_2026.pdf'].descriptionTa,
    category: 'simplegov'
  },
  {
    id: 'wda_e_05_2026',
    date: '12-02-2026',
    goNumber: 'G.O. (Ms) No.05',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_05_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_05_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'Aids and Appliances Scheme – Simplification of process in issuance of Assistive Devices under SimpleGov.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_05_2026.pdf'].descriptionTa,
    category: 'simplegov'
  },
  {
    id: 'wda_e_06_2026',
    date: '12-02-2026',
    goNumber: 'G.O. (Ms) No.6',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_06_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_06_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'SimpleGov – Simplification of procedures for Registration of Institution.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_06_2026.pdf'].descriptionTa,
    category: 'institution'
  },
  {
    id: 'wda_e_03_2026',
    date: '28-01-2026',
    goNumber: 'G.O. (Ms) No.03',
    goNumberTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_03_2026.pdf'].goNumberTa,
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_03_2026.pdf',
    portalEdition: 'en',
    descriptionEn: 'Identification of suitable promotional posts in Secretariat Service per Section 33(i) of the RPwD Act, 2016.',
    descriptionTa: BILINGUAL_ENRICHMENT_BY_FILE['wda_e_03_2026.pdf'].descriptionTa,
    category: 'promotion'
  },
  {
    id: 'wda_t_02_2026',
    date: '22-01-2026',
    goNumber: 'G.O. (Ms) No.02 (Tamil PDF)',
    goNumberTa: 'அரசாணை (நிலை) எண்.02',
    pdfUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/Wda_t_02_2026.pdf',
    portalEdition: 'ta',
    descriptionEn: BILINGUAL_ENRICHMENT_BY_FILE['wda_t_02_2026.pdf'].descriptionEn!,
    descriptionTa: 'நவீன தொழில்நுட்ப வசதிகொண்ட உதவி உபகரணங்கள் (Advanced Technology Assistive device) வழங்கும் திட்டம் – தேர்வு செய்யப்பட்ட உபகரணங்களுக்கு ஒப்புதல்.',
    category: 'assistive'
  }
];
