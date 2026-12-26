export type OpportunityHubId = 'education' | 'employment' | 'devices';

export interface OpportunityItem {
  id: string;
  hub: OpportunityHubId;
  badgeEn: string;
  badgeTa: string;
  titleEn: string;
  titleTa: string;
  descriptionEn: string;
  descriptionTa: string;
  reference: string;
  url: string;
  linkLabelEn: string;
  linkLabelTa: string;
}

export const OPPORTUNITY_ITEMS: OpportunityItem[] = [
  // EDUCATION
  {
    id: 'edu-reader-2x',
    hub: 'education',
    badgeEn: 'NEW 2026 G.O.',
    badgeTa: 'புதிய 2026 அரசாணை',
    titleEn: 'Doubled Reader’s Allowance (2×) for Visually Impaired Students',
    titleTa: 'பார்வை மாற்றுத்திறனாளி மாணவர்களுக்கு இரு மடங்கு (2×) வாசிப்பாளர் உதவித்தொகை',
    descriptionEn: 'Effective FY 2026–27, Tamil Nadu doubled the Reader’s Allowance supporting visually impaired students across school, college, and postgraduate studies.',
    descriptionTa: '2026–27 நிதியாண்டு முதல் பள்ளி, கல்லூரி மற்றும் ஆராய்ச்சிப் படிப்பில் பயிலும் பார்வை மாற்றுத்திறனாளி மாணவர்களுக்கான வாசிப்பாளர் உதவித்தொகை இரு மடங்காக உயர்த்தப்பட்டுள்ளது.',
    reference: 'G.O. (Ms) No.25 (27-11-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_25_2026.pdf',
    linkLabelEn: 'View Tamil PDF Order',
    linkLabelTa: 'அரசாணை PDF காண்க'
  },
  {
    id: 'edu-vr-deaf',
    hub: 'education',
    badgeEn: 'NEW 2026 G.O.',
    badgeTa: 'புதிய 2026 அரசாணை',
    titleEn: 'Virtual Reality (VR) Learning for Hearing-Impaired Students',
    titleTa: 'செவித்திறன் மாற்றுத்திறனாளி மாணவர்களுக்கு மெய்நிகர் (VR) கற்றல் திட்டம்',
    descriptionEn: 'Administrative sanction of ₹0.64 Crore to introduce immersive visual VR learning modules designed for deaf and hard-of-hearing learners.',
    descriptionTa: 'செவித்திறன் குறைபாடுடைய மாணவர்களுக்காக ரூ.64 லட்சம் மதிப்பீட்டில் நவீன மெய்நிகர் கற்றல் (VR Learning) திட்டம்.',
    reference: 'G.O. (Ms) No.22 (10-11-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_22_2026.pdf',
    linkLabelEn: 'View Tamil PDF Order',
    linkLabelTa: 'அரசாணை PDF காண்க'
  },
  {
    id: 'edu-reservation-5',
    hub: 'education',
    badgeEn: 'RPwD Sec. 32',
    badgeTa: 'RPwD பிரிவு 32',
    titleEn: '5% Higher Education Reservation & Scribe Guidelines',
    titleTa: 'உயர்கல்வியில் 5% இடஒதுக்கீடு & எழுத்தர் (Scribe) வசதி',
    descriptionEn: 'Statutory 5% reservation in government and aided higher education institutions, plus upper age relaxation of 5 years and reasonable accommodation for exams (incl. Vikash Kumar v. UPSC).',
    descriptionTa: 'அரசு மற்றும் அரசு உதவிபெறும் உயர்கல்வி நிறுவனங்களில் 5% இடஒதுக்கீடு, 5 ஆண்டு வயதுத் தளர்வு மற்றும் தேர்வு எழுத்தர் வசதி.',
    reference: 'RPwD Act 2016 — Section 32',
    url: 'https://www.indiacode.nic.in/handle/123456789/2155',
    linkLabelEn: 'Read RPwD Act',
    linkLabelTa: 'RPwD சட்டம் காண்க'
  },

  // EMPLOYMENT
  {
    id: 'emp-weightage-2026',
    hub: 'employment',
    badgeEn: 'NEW 2026 G.O.',
    badgeTa: 'புதிய 2026 அரசாணை',
    titleEn: 'Competitive Exam Weightage Marks for Contract / Temporary PwD Staff',
    titleTa: '2+ ஆண்டு தற்காலிகப் பணியாளர்களுக்குப் போட்டித் தேர்வில் கூடுதல் மதிப்பெண்',
    descriptionEn: 'Updated amended order granting additional weightage marks in competitive examinations to temporary/contract/daily-wage persons with disabilities serving 2+ years in TN Government departments.',
    descriptionTa: 'அரசுத் துறைகளில் 2 ஆண்டுகளுக்கு மேல் தற்காலிக/ஒப்பந்த/தினக்கூலிப் பணியில் உள்ள மாற்றுத்திறனாளிகளுக்கு போட்டித் தேர்வுகளில் கூடுதல் மதிப்பெண் வழங்குதல்.',
    reference: 'G.O. (Ms) No.24 (18-11-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_24_2026.pdf',
    linkLabelEn: 'View Tamil PDF Order',
    linkLabelTa: 'அரசாணை PDF காண்க'
  },
  {
    id: 'emp-promotion-2026',
    hub: 'employment',
    badgeEn: '2026 G.O. 03 & 12',
    badgeTa: '2026 அரசாணை 03 & 12',
    titleEn: '4% Job Reservation & Promotion Posts Identified',
    titleTa: '4% அரசுப் பணி இடஒதுக்கீடு & பதவி உயர்வுப் பணியிடங்கள்',
    descriptionEn: 'Posts already identified for direct recruitment are deemed suitable for promotion under RPwD Act Section 33/34, plus Secretariat promotional posts notification.',
    descriptionTa: 'நேரடி நியமனத்திற்கு அடையாளம் காணப்பட்ட பணியிடங்கள் பதவி உயர்வுக்கும் பொருந்தும் என 2026 அரசாணைகள் உறுதி செய்கின்றன.',
    reference: 'G.O. (Ms) No.12 (14-03-2026) & No.03',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_12_2026.pdf',
    linkLabelEn: 'View G.O. Ms. No.12 PDF',
    linkLabelTa: 'அரசாணை எண்.12 PDF காண்க'
  },
  {
    id: 'emp-loan-simplegov',
    hub: 'employment',
    badgeEn: 'Self-Employment',
    badgeTa: 'சுயதொழில்',
    titleEn: 'Simplified Self-Employment Bank Loan Subsidy & Sewing Machines',
    titleTa: 'எளிமைப்படுத்தப்பட்ட சுயதொழில் கடன் மானியம் & மோட்டார் தையல் இயந்திரம்',
    descriptionEn: 'Capital subsidy on bank/NHFDC loans under SimpleGov streamlining (G.O. 09) and 100% free motorised sewing machines for home-based livelihoods.',
    descriptionTa: 'SimpleGov வழியாக எளிமைப்படுத்தப்பட்ட சுயதொழில் கடன் மானியம் மற்றும் வீட்டிலிருந்து வருமானம் ஈட்ட இலவச மோட்டார் தையல் இயந்திரம்.',
    reference: 'G.O. (Ms) No.09 (12-03-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_09_2026.pdf',
    linkLabelEn: 'View G.O. Ms. No.09 PDF',
    linkLabelTa: 'அரசாணை எண்.09 PDF காண்க'
  },

  // ASSISTIVE DEVICES
  {
    id: 'dev-ai-subsidy',
    hub: 'devices',
    badgeEn: 'NEW 2026 G.O.',
    badgeTa: 'புதிய 2026 அரசாணை',
    titleEn: 'AI & Advanced Assistive Devices — 50% / Up to ₹30,000 Subsidy',
    titleTa: 'AI & நவீன உதவி உபகரணங்களுக்கு 50% அல்லது ₹30,000 வரை மானியம்',
    descriptionEn: 'Financial assistance for AI-powered reading glasses, smart mobility devices, communication aids, and advanced technology assistive equipment.',
    descriptionTa: 'AI வாசிப்பு கண்ணாடி, ஸ்மார்ட் நடமாட்டக் கருவிகள் மற்றும் நவீன தொழில்நுட்ப உதவி உபகரணங்கள் வாங்க 50% அல்லது அதிகபட்சம் ரூ.30,000 மானியம்.',
    reference: 'G.O. (Ms) No.19 (27-10-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_19_2026.pdf',
    linkLabelEn: 'View Tamil PDF Order',
    linkLabelTa: 'அரசாணை PDF காண்க'
  },
  {
    id: 'dev-dwarfism-scooters',
    hub: 'devices',
    badgeEn: 'NEW 2026 G.O.',
    badgeTa: 'புதிய 2026 அரசாணை',
    titleEn: 'Specially Designed Scooters for Persons with Dwarfism (₹4 Cr)',
    titleTa: '400 உயரம் குறைந்த மாற்றுத்திறனாளிகளுக்குப் பிரத்யேக ஸ்கூட்டர் (₹4 கோடி)',
    descriptionEn: 'State sanction of ₹4.00 Crore to distribute custom-adapted retrofitted scooters / electric vehicles to 400 persons with dwarfism across Tamil Nadu.',
    descriptionTa: 'தமிழ்நாட்டில் உள்ள 400 உயரம் குறைந்த மாற்றுத்திறனாளிகளுக்கு ரூ.4.00 கோடி மதிப்பீட்டில் பிரத்யேக இணைப்புச் சக்கர ஸ்கூட்டர்கள் வழங்க ஆணை.',
    reference: 'G.O. (Ms) No.17 (23-10-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_17_2026.pdf',
    linkLabelEn: 'View Tamil PDF Order',
    linkLabelTa: 'அரசாணை PDF காண்க'
  },
  {
    id: 'dev-free-bus-udid',
    hub: 'devices',
    badgeEn: 'Free Mobility',
    badgeTa: 'இலவசப் பயணம்',
    titleEn: 'Expanded Free Bus Travel via UDID (+ 1 Escort)',
    titleTa: 'UDID அட்டை மூலம் இலவசப் பேருந்துப் பயணம் (+ 1 துணையாளர்)',
    descriptionEn: 'Applies to ALL Benchmark Disabilities across city/town low-floor, Express, LSS, Deluxe, Mofussil & hill ordinary buses (excluding AC).',
    descriptionTa: 'அனைத்துவகை மாற்றுத்திறனாளிகளுக்கும் துணையாளர் ஒருவருக்கும் மாநகர, விரைவு, LSS, டீலக்ஸ், புறநகர் & மலைப்பகுதி சாதாரணப் பேருந்துகளில் (AC நீங்கலாக) இலவசப் பயணம்.',
    reference: 'G.O. (Ms) No.18 (27-10-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_18_2026.pdf',
    linkLabelEn: 'View Tamil PDF Order',
    linkLabelTa: 'அரசாணை PDF காண்க'
  },
  {
    id: 'dev-simplegov-aids',
    hub: 'devices',
    badgeEn: 'SimpleGov 2026',
    badgeTa: 'SimpleGov 2026',
    titleEn: 'Simplified Issuance of Wheelchairs, Hearing Aids & Smart Canes',
    titleTa: 'எளிமைப்படுத்தப்பட்ட சக்கர நாற்காலி, காதொலி கருவி & ஸ்மார்ட் ஊன்றுகோல்',
    descriptionEn: 'Streamlined assessment and distribution workflow via District Differently Abled Welfare Offices (DDAWOs) and ADIP/ALIMCO camps.',
    descriptionTa: 'மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலகங்கள் (DDAWO) மற்றும் ADIP முகாம்கள் மூலம் விரைவான விநியோக நடைமுறை.',
    reference: 'G.O. (Ms) No.05 (12-02-2026)',
    url: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_05_2026.pdf',
    linkLabelEn: 'View G.O. Ms. No.05 PDF',
    linkLabelTa: 'அரசாணை எண்.05 PDF காண்க'
  }
];
