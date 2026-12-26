export type SchemeCategoryId = 'all' | 'health' | 'pension' | 'devices' | 'education' | 'livelihood' | 'marriage' | 'identity';

export interface SchemeCategory {
  id: SchemeCategoryId;
  en: string;
  ta: string;
}

export interface Scheme {
  id: string;
  category: Exclude<SchemeCategoryId, 'all'>;
  disabilities: string[];
  ages: string[];
  titleEn: string;
  titleTa: string;
  benefitEn: string;
  benefitTa: string;
  summaryEn: string;
  summaryTa: string;
  eligibilityEn: string[];
  eligibilityTa: string[];
  documentsEn: string[];
  documentsTa: string[];
  applyUrl: string;
  applyLabelEn: string;
  applyLabelTa: string;
}
// Comprehensive bilingual catalog of Tamil Nadu & Central Disability Welfare Schemes
// Structured as accessible HTML-first records (eliminating scanned-PDF-only barriers).

export const SCHEME_CATEGORIES: SchemeCategory[] = [
  { id: 'all', en: 'All Categories', ta: 'அனைத்து வகைகளும்' },
  { id: 'health', en: 'Health Insurance', ta: 'மருத்துவக் காப்பீடு' },
  { id: 'pension', en: 'Monthly Allowances', ta: 'மாதாந்திர உதவித்தொகை' },
  { id: 'devices', en: 'Assistive Devices', ta: 'உதவி உபகரணங்கள்' },
  { id: 'education', en: 'Education & Scholarships', ta: 'கல்வி & உதவித்தொகை' },
  { id: 'livelihood', en: 'Jobs & Self-Employment', ta: 'வேலைவாய்ப்பு & சுயதொழில்' },
  { id: 'marriage', en: 'Marriage Assistance', ta: 'திருமண உதவி' },
  { id: 'identity', en: 'ID Cards & Support Centres', ta: 'அடையாள அட்டை & மையங்கள்' }
];

export const SCHEMES: Scheme[] = [
  {
    id: 'niramaya-health-insurance',
    category: 'health',
    disabilities: [
      'Autism Spectrum Disorder',
      'Cerebral Palsy',
      'Intellectual Disability',
      'Multiple Disabilities (incl. Deaf-Blindness)'
    ],
    ages: ['all', 'child', 'adult', 'senior'],
    titleEn: 'Niramaya Health Insurance Scheme (National Trust)',
    titleTa: 'நிராமயா மருத்துவக் காப்பீட்டுத் திட்டம் (தேசிய அறக்கட்டளை)',
    benefitEn: 'Affordable health insurance for Autism, Cerebral Palsy, Intellectual & Multiple Disabilities (New: ₹500 Non-BPL / ₹250 BPL / ₹0 Legal Guardian)',
    benefitTa: 'ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மற்றும் பல்வகை மாற்றுத்திறனாளிகளுக்கான மருத்துவக் காப்பீடு (புதிய பதிவு: ₹500 / ₹250 / ₹0)',
    summaryEn: 'Official Government of India enrolment via The National Trust. Mandatory step first: log in to the UDID Portal and enable UDID Data Sharing Consent. Supports New Beneficiary & Renewal with WhatsApp e-Card delivery.',
    summaryTa: 'இந்திய அரசு தேசிய அறக்கட்டளையின் அதிகாரப்பூர்வ மருத்துவக் காப்பீடு. முதலில் UDID தளத்தில் Data Sharing Consent வழங்குவது கட்டாயம். புதிய பதிவு மற்றும் புதுப்பித்தல் வசதியுடன் வாட்ஸ்அப் e-Card பெறலாம்.',
    eligibilityEn: [
      'Autism Spectrum Disorder, Cerebral Palsy, Intellectual Disability (Mental Retardation), or Multiple Disabilities.',
      'Valid UDID / Enrolment Number with UDID Data Sharing Consent enabled on swavlambancard.gov.in.',
      'Bank account must be either Beneficiary’s own account or Joint Account (passbook/cheque copy required).',
      'New Fee: Non-BPL ₹500 | BPL ₹250 | Legal Guardian (other than natural parents) ₹0.',
      'Renewal Fee: Non-BPL ₹250 | BPL ₹50 | Legal Guardian ₹0.'
    ],
    eligibilityTa: [
      'ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மாற்றுத்திறன் அல்லது பல்வகை மாற்றுத்திறன் கொண்டவர்கள்.',
      'swavlambancard.gov.in தளத்தில் UDID Data Sharing Consent வழங்கப்பட்ட செல்லுபடியாகும் UDID எண்.',
      'வங்கிக் கணக்கு பயனாளியின் சொந்தக் கணக்கு அல்லது கூட்டுக் கணக்காக மட்டுமே இருக்க வேண்டும் (பாஸ்புக் / காசோலை நகல் கட்டாயம்).',
      'புதிய பதிவுக் கட்டணம்: Non-BPL ₹500 | BPL ₹250 | சட்டப்பூர்வப் பாதுகாவலர் ₹0.',
      'புதுப்பித்தல் கட்டணம்: Non-BPL ₹250 | BPL ₹50 | சட்டப்பூர்வப் பாதுகாவலர் ₹0.'
    ],
    documentsEn: [
      'UDID / Enrolment Number & Date of Birth (with Data Sharing Consent enabled)',
      'Existing Application ID (for Renewal only)',
      'Own or Joint Bank Account Number, IFSC Code & Bank-linked Mobile Number',
      'Passbook / Cancelled Cheque Copy',
      'BPL Certificate (if BPL) or Legal Guardianship Certificate (if Legal Guardian)'
    ],
    documentsTa: [
      'UDID / பதிவு எண் மற்றும் பிறந்த தேதி (Data Sharing Consent உடன்)',
      'ஏற்கனவே உள்ள Application ID (புதுப்பித்தலுக்கு மட்டும்)',
      'சொந்த அல்லது கூட்டு வங்கிக் கணக்கு எண், IFSC குறியீடு & வங்கி இணைத்த அலைபேசி எண்',
      'பாஸ்புக் முதல் பக்கம் / காசோலை நகல்',
      'BPL சான்றிதழ் (BPL எனில்) அல்லது சட்டப்பூர்வப் பாதுகாவலர் சான்றிதழ்'
    ],
    applyUrl: 'https://thenationaltrust.in/auth/Niramaya/HTML/new4.php',
    applyLabelEn: 'Apply on Official Niramaya Portal',
    applyLabelTa: 'அதிகாரப்பூர்வ நிராமயா தளத்தில் விண்ணப்பிக்க'
  },
  {
    id: 'maintenance-allowance',
    category: 'pension',
    disabilities: ['all', 'locomotor', 'intellectual', 'multiple', 'sensory'],
    ages: ['all', 'child', 'adult', 'senior'],
    titleEn: 'Maintenance Allowance for Severely Affected Persons',
    titleTa: 'கடுமையாக பாதிக்கப்பட்ட மாற்றுத்திறனாளிகளுக்கான பராமரிப்பு உதவித்தொகை',
    benefitEn: 'Monthly DBT cash allowance (directly credited to bank account via ECS/DBT)',
    benefitTa: 'மாதாந்திர உதவித்தொகை (நேரடி வங்கிப் பணப் பரிமாற்றம் - DBT)',
    summaryEn: 'Monthly social security financial support for severely affected persons (75%+ disability), intellectually disabled persons, muscular dystrophy, Parkinson’s, multiple sclerosis, spinal cord injury, and leprosy-cured individuals.',
    summaryTa: 'கடுமையாக பாதிக்கப்பட்டோர் (75%+), அறிவுசார் மாற்றுத்திறனாளிகள், தசைச்சிதைவு, பார்கின்சன், மல்டிபிள் ஸ்களீரோசிஸ், முதுகுத்தண்டு பாதிப்பு மற்றும் தொழுநோயால் பாதிக்கப்பட்டு குணமடைந்தோருக்கான மாதாந்திர உதவித்தொகை.',
    eligibilityEn: [
      'Valid National Identity Card / UDID card showing benchmark disability percentage.',
      'Resident of Tamil Nadu with an active bank account linked for DBT.',
      'Severe locomotor/multiple disability, intellectual disability, muscular dystrophy, spinal cord injury, or leprosy-cured status.'
    ],
    eligibilityTa: [
      'மாற்றுத்திறன் சதவீதத்துடன் கூடிய செல்லுபடியாகும் தேசிய அடையாள அட்டை / UDID அட்டை.',
      'தமிழ்நாட்டுக் குடியிருப்பாளராகவும், DBT இணைக்கப்பட்ட வங்கிக் கணக்கு கொண்டவராகவும் இருக்க வேண்டும்.',
      'கடுமையான உடல்/பல்வகை பாதிப்பு, அறிவுசார் மாற்றுத்திறன், தசைச்சிதைவு, முதுகுத்தண்டு பாதிப்பு அல்லது தொழுநோய் குணமடைந்த நிலை.'
    ],
    documentsEn: ['UDID / State Disability Certificate', 'Aadhaar Card', 'Ration / Smart Family Card', 'Bank Passbook (front page)', 'Passport-size photograph'],
    documentsTa: ['UDID / மாநில மாற்றுத்திறனாளி சான்றிதழ்', 'ஆதார் அட்டை', 'குடும்ப அட்டை (ஸ்மார்ட் கார்டு)', 'வங்கிக் கணக்குப் புத்தகம்', 'பாஸ்போர்ட் அளவு புகைப்படம்'],
    applyUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_07_2026.pdf',
    applyLabelEn: '2026 SimpleGov Order (G.O. Ms. No.7 PDF)',
    applyLabelTa: '2026 SimpleGov அரசாணை (G.O. Ms. No.7 PDF)'
  },
  {
    id: 'unemployment-allowance',
    category: 'pension',
    disabilities: ['all', 'visual', 'hearing', 'locomotor', 'intellectual'],
    ages: ['adult'],
    titleEn: 'Unemployment Allowance for Registered Job Seekers',
    titleTa: 'வேலையில்லா மாற்றுத்திறனாளிகளுக்கான உதவித்தொகை',
    benefitEn: 'Monthly stipend based on educational qualification (SSL/HSC/Degree)',
    benefitTa: 'கல்வித் தகுதியின் அடிப்படையில் மாதாந்திர உதவித்தொகை (SSLC/HSC/பட்டம்)',
    summaryEn: 'Ongoing monthly financial support provided to educated differently abled individuals who are registered with the Employment Exchange and awaiting employment.',
    summaryTa: 'வேலைவாய்ப்பு அலுவலகத்தில் பதிவு செய்து வேலைக்காகக் காத்திருக்கும் படித்த மாற்றுத்திறனாளிகளுக்கு வழங்கப்படும் மாதாந்திர நிதியுதவி.',
    eligibilityEn: [
      'Minimum 40% benchmark disability with valid Disability Certificate / UDID.',
      'Registered continuously in Tamil Nadu Employment Exchange.',
      'Not currently employed in government, private, or self-employment sectors.'
    ],
    eligibilityTa: [
      'குறைந்தபட்சம் 40% மாற்றுத்திறன் சான்றிதழ் / UDID.',
      'தமிழ்நாடு வேலைவாய்ப்பு அலுவலகத்தில் தொடர் பதிவு வைத்திருக்க வேண்டும்.',
      'அரசு, தனியார் அல்லது சுயதொழில் வருமானத்தில் ஈடுபடாமல் இருக்க வேண்டும்.'
    ],
    documentsEn: ['Disability Certificate / UDID', 'Employment Exchange Card', 'Educational Mark Sheets', 'Bank Passbook', 'Aadhaar & Family Card'],
    documentsTa: ['மாற்றுத்திறனாளி சான்றிதழ் / UDID', 'வேலைவாய்ப்பு பதிவு அட்டை', 'கல்விச் சான்றிதழ்கள்', 'வங்கிக் கணக்குப் புத்தகம்', 'ஆதார் மற்றும் குடும்ப அட்டை'],
    applyUrl: 'https://www.scd.tn.gov.in/',
    applyLabelEn: 'View Guidelines on scd.tn.gov.in',
    applyLabelTa: 'scd.tn.gov.in வழிகாட்டலைக் காண்க'
  },
  {
    id: 'assistive-devices',
    category: 'devices',
    disabilities: ['all', 'visual', 'hearing', 'locomotor', 'multiple'],
    ages: ['all', 'child', 'adult', 'senior'],
    titleEn: 'Free Assistive, Mobility & Sensory Devices',
    titleTa: 'இலவச உதவி, நடமாட்ட மற்றும் உணர்வுத் திறன் உபகரணங்கள்',
    benefitEn: 'Free smart canes, AI assistive devices (50% / up to ₹30,000 subsidy) & dwarfism scooters (2026 G.O.s)',
    benefitTa: 'இலவச ஸ்மார்ட் ஊன்றுகோல், AI உதவி உபகரண மானியம் (50% / ₹30,000 வரை) & உயரம் குறைந்தோர் ஸ்கூட்டர் (2026 அரசாணைகள்)',
    summaryEn: 'Distribution of modern mobility and sensory aids including battery wheelchairs, solar hearing aids, smart canes, and NEW 2026 schemes: 50% subsidy (up to ₹30,000) for AI/advanced assistive devices (G.O. Ms. No.19) and specially designed scooters for 400 persons with dwarfism at ₹4 Cr (G.O. Ms. No.17).',
    summaryTa: 'பேட்டரி சக்கர நாற்காலி, காதொலி கருவி, ஸ்மார்ட் ஊன்றுகோல் மற்றும் புதிய 2026 திட்டங்கள்: AI/நவீன உதவி உபகரணங்களுக்கு 50% அல்லது ரூ.30,000 வரை மானியம் (அரசாணை எண்.19) மற்றும் 400 உயரம் குறைந்த மாற்றுத்திறனாளிகளுக்கு ரூ.4 கோடியில் பிரத்யேக ஸ்கூட்டர்கள் (அரசாணை எண்.17).',
    eligibilityEn: [
      '40% or more disability certified by a competent medical authority / UDID.',
      'Recommended by DDAWO assessment camp specialist for the specific assistive device.',
      'Did not receive the same device from government within the cooldown period.'
    ],
    eligibilityTa: [
      'அரசு மருத்துவ அதிகாரியால் வழங்கப்பட்ட 40% அல்லது அதற்கு மேற்பட்ட சான்றிதழ் / UDID.',
      'மாவட்ட மதிப்பீட்டு முகாம் நிபுணரின் பரிந்துரை.',
      'குறிப்பிட்ட கால இடைவெளிக்குள் அதே உபகரணத்தை அரசிடமிருந்து பெறாமல் இருக்க வேண்டும்.'
    ],
    documentsEn: ['UDID / National ID Card', 'Aadhaar Card', 'Medical Assessment Recommendation', 'Address Proof / Smart Family Card'],
    documentsTa: ['UDID / தேசிய அடையாள அட்டை', 'ஆதார் அட்டை', 'மருத்துவ மதிப்பீட்டுப் பரிந்துரை', 'முகவரிச் சான்று / குடும்ப அட்டை'],
    applyUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_05_2026.pdf',
    applyLabelEn: '2026 SimpleGov Order (G.O. Ms. No.05 PDF)',
    applyLabelTa: '2026 SimpleGov அரசாணை (G.O. Ms. No.05 PDF)'
  },
  {
    id: 'scholarships-reader',
    category: 'education',
    disabilities: ['all', 'visual', 'hearing', 'locomotor', 'intellectual', 'multiple'],
    ages: ['child', 'adult'],
    titleEn: 'Educational Scholarships & Reader’s Allowance',
    titleTa: 'கல்வி உதவித்தொகை மற்றும் வாசிப்பாளர் உதவித்தொகை',
    benefitEn: '2× DOUBLED Reader’s Allowance (2026–27), VR learning for Deaf students & tuition/book grants',
    benefitTa: 'இரு மடங்கு உயர்த்தப்பட்ட வாசிப்பாளர் உதவித்தொகை (2026–27), VR கற்றல் & கல்வி மானியம்',
    summaryEn: 'Comprehensive educational support from Std I to Ph.D. — updated with Nov 2026 orders DOUBLING Reader’s Allowance for visually impaired students (G.O. Ms. No.25, 27-11-2026) and launching Virtual Reality (VR) Learning for hearing-impaired students at ₹0.64 Cr (G.O. Ms. No.22, 10-11-2026).',
    summaryTa: '1-ம் வகுப்பு முதல் Ph.D. வரையிலான கல்வி உதவி — நவம்பர் 2026 அரசாணைகளின்படி பார்வை மாற்றுத்திறனாளி மாணாக்கர்களுக்கான வாசிப்பாளர் உதவித்தொகை இரு மடங்காக உயர்வு (அரசாணை எண்.25) மற்றும் செவித்திறன் மாணவர்களுக்கு ரூ.64 லட்சத்தில் VR கற்றல் திட்டம் (அரசாணை எண்.22).',
    eligibilityEn: [
      'Student with 40%+ benchmark disability studying in a government or recognized school/college.',
      'Satisfactory attendance and promotion/passing record as per scheme tier.',
      'Central top-class scholarships also available for IIT/IIM/NIT and M.Phil/Ph.D. scholars.'
    ],
    eligibilityTa: [
      'அரசு அல்லது அங்கீகரிக்கப்பட்ட பள்ளி/கல்லூரியில் பயிலும் 40%+ மாற்றுத்திறனாளி மாணவர்.',
      'திட்ட விதிகளின்படி வருகைப் பதிவு மற்றும் தேர்ச்சித் தகுதி.',
      'IIT/IIM/NIT மற்றும் ஆராய்ச்சி மாணவர்களுக்கான மத்திய அரசு உதவித்தொகைகளும் இணைக்கப்பட்டுள்ளன.'
    ],
    documentsEn: ['Student UDID / Disability Certificate', 'Bonafide Certificate from Institution', 'Previous Year Mark Sheet', 'Student Bank Passbook', 'Income Certificate (where required)'],
    documentsTa: ['மாணவர் UDID / மாற்றுத்திறனாளி சான்றிதழ்', 'பள்ளி/கல்லூரி உண்மைச் சான்றிதழ்', 'முந்தைய ஆண்டு மதிப்பெண் பட்டியல்', 'வங்கிக் கணக்குப் புத்தகம்', 'வருமானச் சான்றிதழ் (தேவையான இடங்களில்)'],
    applyUrl: 'https://www.scd.tn.gov.in/',
    applyLabelEn: 'Explore Education Schemes',
    applyLabelTa: 'கல்வித் திட்டங்களைப் பார்க்கவும்'
  },
  {
    id: 'self-employment-loan',
    category: 'livelihood',
    disabilities: ['all', 'visual', 'hearing', 'locomotor', 'intellectual'],
    ages: ['adult'],
    titleEn: 'Self-Employment Loan Subsidies & Skill Training',
    titleTa: 'சுயதொழில் வங்கிக் கடன் மானியம் மற்றும் திறன் பயிற்சி',
    benefitEn: 'Capital subsidy on bank loans, NHFDC tie-ups & vocational computer training',
    benefitTa: 'வங்கிக் கடனுக்கு மூலதன மானியம், NHFDC கடன் இணைப்பு மற்றும் கணினி/தொழில் பயிற்சி',
    summaryEn: 'Financial recommendations and capital subsidies through nationalized banks and corporations (including NHFDC) to start small businesses, plus free computer and vocational training tailored for visually impaired and other differently abled youth.',
    summaryTa: 'சிறு தொழில் தொடங்க வங்கிகள் மற்றும் NHFDC மூலம் கடன் பரிந்துரை & மூலதன மானியம்; மேலும் பார்வை மாற்றுத்திறனாளிகள் உள்ளிட்ட இளைஞர்களுக்கு இலவச கணினி மற்றும் தொழில் பயிற்சி.',
    eligibilityEn: [
      'Valid UDID / National ID Card with 40%+ disability.',
      'Age 18 or above with a viable self-employment business proposal.',
      'Resident of Tamil Nadu applying through local DDAWO.'
    ],
    eligibilityTa: [
      '40%+ மாற்றுத்திறனுக்கான செல்லுபடியாகும் UDID / தேசிய அடையாள அட்டை.',
      '18 வயது நிரம்பியவராகவும், சாத்தியமான சுயதொழில் திட்டம் கொண்டவராகவும் இருக்க வேண்டும்.',
      'உள்ளூர் மாவட்ட நல அலுவலகம் மூலம் விண்ணப்பிக்கும் தமிழ்நாட்டுக் குடியிருப்பாளர்.'
    ],
    documentsEn: ['UDID / Disability Card', 'Project / Quotation Report', 'Aadhaar & Family Card', 'Bank Details', 'Training Certificate (if applicable)'],
    documentsTa: ['UDID / அடையாள அட்டை', 'தொழில் திட்ட அறிக்கை / விலைப்பட்டியல்', 'ஆதார் மற்றும் குடும்ப அட்டை', 'வங்கி விவரங்கள்', 'பயிற்சிச் சான்றிதழ் (இருப்பின்)'],
    applyUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_09_2026.pdf',
    applyLabelEn: '2026 SimpleGov Order (G.O. Ms. No.09 PDF)',
    applyLabelTa: '2026 SimpleGov அரசாணை (G.O. Ms. No.09 PDF)'
  },
  {
    id: 'sewing-machines',
    category: 'livelihood',
    disabilities: [
      'Locomotor Disability',
      'Leprosy Cured Persons',
      'Cerebral Palsy',
      'Dwarfism',
      'Muscular Dystrophy',
      'Deaf',
      'Hard of Hearing',
      'Speech and Language Disability',
      'Intellectual Disability'
    ],
    ages: ['adult'],
    titleEn: 'Free Motorised Sewing Machines',
    titleTa: 'இலவச மோட்டார் பொருத்திய தையல் இயந்திரம்',
    benefitEn: '100% free motorised sewing machine for livelihood support',
    benefitTa: 'வாழ்வாதார ஆதரவுக்காக முழுமையாக இலவச மோட்டார் தையல் இயந்திரம்',
    summaryEn: 'Provided free of cost to hearing-impaired, locomotor-disabled, and mildly intellectually disabled individuals, as well as mothers of severely intellectually disabled children to earn from home.',
    summaryTa: 'செவித்திறன், உடல் இயக்க மற்றும் லேசான அறிவுசார் மாற்றுத்திறனாளிகளுக்கும், கடுமையான அறிவுசார் மாற்றுத்திறனாளி குழந்தைகளின் தாய்மார்களுக்கும் வீட்டிலிருந்து வருமானம் ஈட்ட இலவசமாக வழங்கப்படுகிறது.',
    eligibilityEn: [
      'Eligible disability category certificate / UDID.',
      'Basic tailoring skill or training certificate (for applicant or caregiver as applicable).'
    ],
    eligibilityTa: [
      'தகுதியான மாற்றுத்திறன் சான்றிதழ் / UDID.',
      'அடிப்படைத் தையல் பயிற்சி சான்றிதழ் (திட்ட விதிகளின்படி).'
    ],
    documentsEn: ['UDID / Disability Certificate', 'Tailoring Experience/Training Proof', 'Aadhaar & Family Card', 'Photograph'],
    documentsTa: ['UDID / மாற்றுத்திறனாளி சான்றிதழ்', 'தையல் பயிற்சிச் சான்று', 'ஆதார் மற்றும் குடும்ப அட்டை', 'புகைப்படம்'],
    applyUrl: 'https://www.scd.tn.gov.in/',
    applyLabelEn: 'Check Sewing Machine Scheme',
    applyLabelTa: 'தையல் இயந்திரத் திட்ட விவரம்'
  },
  {
    id: 'marriage-assistance',
    category: 'marriage',
    disabilities: ['all', 'visual', 'hearing', 'locomotor'],
    ages: ['adult'],
    titleEn: 'Marriage Assistance Schemes',
    titleTa: 'திருமண உதவித்தொகைத் திட்டங்கள்',
    benefitEn: 'Cash grant, National Savings Certificate (NSC) & gold coin (as per scheme tier)',
    benefitTa: 'ரொக்க மானியம், தேசிய சேமிப்புப் பத்திரம் (NSC) மற்றும் தங்க நாணயம் (திட்ட விதிகளின்படி)',
    summaryEn: 'Encourages inclusive marriages between a non-disabled person and a visually, hearing, orthopedically, or otherwise differently abled person, with enhanced support for degree/diploma holders.',
    summaryTa: 'மாற்றுத்திறனாளி (பார்வை, செவித்திறன், உடல் இயக்கம் போன்றவை) மற்றும் மாற்றுத்திறன் அல்லாதவர் இடையேயான திருமணங்களை ஊக்குவிக்க ரொக்கம், சேமிப்புப் பத்திரம் மற்றும் தங்க நாணயம் வழங்கப்படுகிறது.',
    eligibilityEn: [
      'Bride age 18+ and groom age 21+ (first marriage).',
      'One spouse holds a valid 40%+ disability certificate / UDID.',
      'Apply within the prescribed window through DDAWO.'
    ],
    eligibilityTa: [
      'மணமகள் 18+ வயது, மணமகன் 21+ வயது (முதல் திருமணம்).',
      'இணையரில் ஒருவருக்கு 40%+ செல்லுபடியாகும் மாற்றுத்திறன் சான்றிதழ் / UDID.',
      'மாவட்ட நல அலுவலகத்தின் மூலம் குறிப்பிட்ட காலத்திற்குள் விண்ணப்பிக்கவும்.'
    ],
    documentsEn: ['Marriage Invitation / Registration Certificate', 'UDID / Disability Certificate', 'Age Proof & Educational Certificate', 'Community & Residence Proof', 'Joint Bank Account'],
    documentsTa: ['திருமண அழைப்பிதழ் / பதிவுச் சான்றிதழ்', 'UDID / மாற்றுத்திறனாளி சான்றிதழ்', 'வயது & கல்விச் சான்று', 'சாதி & இருப்பிடச் சான்று', 'கூட்டு வங்கிக் கணக்கு'],
    applyUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_08_2026.pdf',
    applyLabelEn: '2026 SimpleGov Order (G.O. Ms. No.08 PDF)',
    applyLabelTa: '2026 SimpleGov அரசாணை (G.O. Ms. No.08 PDF)'
  },
  {
    id: 'udid-smart-card',
    category: 'identity',
    disabilities: ['all', 'visual', 'hearing', 'locomotor', 'intellectual', 'multiple'],
    ages: ['all', 'child', 'adult', 'senior'],
    titleEn: 'UDID Card, National ID & TN-RIGHTS One-Stop Centres',
    titleTa: 'UDID அட்டை, தேசிய அடையாள அட்டை & TN-RIGHTS சேவை மையங்கள்',
    benefitEn: 'Single nationwide ID + expanded FREE bus travel (all benchmark disabilities + 1 escort, Oct 2026 G.O.18)',
    benefitTa: 'நாடு முழுவதும் செல்லும் UDID + விரிவாக்கப்பட்ட இலவசப் பேருந்துப் பயணம் (துணையாளர் உட்பட, அரசாணை எண்.18)',
    summaryEn: 'The UDID card streamlines access across all 38 districts and, under G.O. Ms. No.18 (27-10-2026), enables FREE bus travel for ALL Benchmark Disabilities (plus 1 escort where needed) on low-floor city/town, Express, LSS, Deluxe, Mofussil & hill ordinary buses (excluding AC).',
    summaryTa: 'UDID அட்டை 38 மாவட்டங்களிலும் சேவைகளை இணைக்கிறது; அரசாணை எண்.18 (27-10-2026)-ன் கீழ் அனைத்துவகை மாற்றுத்திறனாளிகள் மற்றும் துணையாளர் ஒருவருக்கு மாநகர, விரைவு, LSS, டீலக்ஸ், புறநகர் மற்றும் மலைப்பகுதி சாதாரணப் பேருந்துகளில் (AC நீங்கலாக) இலவசப் பயணம்.',
    eligibilityEn: [
      'Any Indian citizen in Tamil Nadu with any of the 21 benchmark disabilities under RPwD Act 2016.',
      'Online submission via Swavlamban Card portal or assisted filing via e-Sevai / DDAWO.'
    ],
    eligibilityTa: [
      'RPwD சட்டம் 2016-ன் கீழ் உள்ள 21 வகையான மாற்றுத்திறன் கொண்ட எந்தக் குடிமகனும்.',
      'Swavlamban Card இணையதளம் அல்லது இ-சேவை / மாவட்ட நல அலுவலகம் மூலம் விண்ணப்பிக்கலாம்.'
    ],
    documentsEn: ['Aadhaar Card', 'Passport-size Photo', 'Signature / Thumb Impression', 'Existing Disability Certificate (if renewing)'],
    documentsTa: ['ஆதார் அட்டை', 'பாஸ்போர்ட் அளவு புகைப்படம்', 'கையொப்பம் / கைவிரல் ரேகை', 'முந்தைய சான்றிதழ் (புதுப்பிப்பின்)'],
    applyUrl: 'https://www.swavlambancard.gov.in/',
    applyLabelEn: 'Apply on swavlambancard.gov.in',
    applyLabelTa: 'swavlambancard.gov.in-ல் விண்ணப்பிக்கவும்'
  }
];
