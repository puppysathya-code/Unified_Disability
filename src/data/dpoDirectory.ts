export type OrgType = 'government' | 'national_institute' | 'statutory' | 'dpo' | 'ngo';
export type VerificationStatus = 'verified' | 'pending_review';

export interface DpoNgoListing {
  id: string;
  nameEn: string;
  nameTa: string;
  type: OrgType;
  district: string;
  servicesEn: string;
  servicesTa: string;
  contactPhone: string | null;
  contactEmail: string | null;
  website: string;
  status: VerificationStatus;
  verifiedSource: string;
}

// Verified statutory, national & state apex bodies only (no fabricated private NGO contacts).
// Community DPOs and NGOs can submit verified listings via the registration form for Admin approval.
export const VERIFIED_DPO_NGO_LISTINGS: DpoNgoListing[] = [
  {
    id: 'scd-tn',
    nameEn: 'State Commissionerate for Welfare of the Differently Abled (SCD Tamil Nadu)',
    nameTa: 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம் (தமிழ்நாடு)',
    type: 'government',
    district: 'Statewide (HQ: Chennai)',
    servicesEn: 'State apex office for all 38 DDAWOs, schemes, maintenance grants, UDID coordination, and grievance redressal.',
    servicesTa: '38 மாவட்ட நல அலுவலகங்கள், உதவித்தொகை, UDID ஒருங்கிணைப்பு மற்றும் குறைதீர்ப்புக்கான மாநிலத் தலைமை அலுவலகம்.',
    contactPhone: '1800-425-0111',
    contactEmail: 'scd.tn@nic.in',
    website: 'https://www.scd.tn.gov.in/',
    status: 'verified',
    verifiedSource: 'Official TN State Government Portal'
  },
  {
    id: 'niepmd-chennai',
    nameEn: 'NIEPMD — National Institute for Empowerment of Persons with Multiple Disabilities',
    nameTa: 'NIEPMD — பல்வகை மாற்றுத்திறனாளிகள் தேசிய நிறுவனம் (சென்னை)',
    type: 'national_institute',
    district: 'Chengalpattu / Chennai',
    servicesEn: 'Rehabilitation, early intervention, assistive technology clinics, special education courses (RCI), and outreach camps.',
    servicesTa: 'மறுவாழ்வு, ஆரம்பகாலத் தலையீடு, உதவி உபகரணப் பயிற்சி, சிறப்புக் கல்விப் படிப்புகள் மற்றும் மருத்துவ முகாம்கள்.',
    contactPhone: '044-27472046',
    contactEmail: 'niepmd@gmail.com',
    website: 'https://niepmd.tn.nic.in/',
    status: 'verified',
    verifiedSource: 'DEPwD / Ministry of Social Justice & Empowerment'
  },
  {
    id: 'national-trust',
    nameEn: 'The National Trust (Statutory Body — Autism, CP, ID & Multiple Disabilities)',
    nameTa: 'தேசிய அறக்கட்டளை (ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் & பல்வகை)',
    type: 'statutory',
    district: 'All 38 Districts (via LLC)',
    servicesEn: 'Niramaya Health Insurance enrolment, Legal Guardianship via Local Level Committees (LLC), and assisted living schemes.',
    servicesTa: 'நிராமயா மருத்துவக் காப்பீடு, மாவட்டக் குழு (LLC) மூலம் சட்டப்பூர்வப் பாதுகாவலர் நியமனம் மற்றும் ஆதரவுத் திட்டங்கள்.',
    contactPhone: null,
    contactEmail: null,
    website: 'https://thenationaltrust.in/',
    status: 'verified',
    verifiedSource: 'National Trust Act, 1999'
  },
  {
    id: 'alimco',
    nameEn: 'ALIMCO — Artificial Limbs Manufacturing Corporation of India',
    nameTa: 'ALIMCO — இந்திய செயற்கை அவயவ உற்பத்தி நிறுவனம்',
    type: 'government',
    district: 'All 38 Districts (ADIP Camps)',
    servicesEn: 'Manufacture and ADIP camp distribution of motorized tricycles, wheelchairs, hearing aids, smart canes & prosthetics.',
    servicesTa: 'மோட்டார் மூன்று சக்கர வாகனம், சக்கர நாற்காலி, காதொலி கருவி, ஸ்மார்ட் ஊன்றுகோல் மற்றும் செயற்கை அவயவ விநியோகம்.',
    contactPhone: null,
    contactEmail: null,
    website: 'https://www.alimco.in/',
    status: 'verified',
    verifiedSource: 'Government of India PSU (DEPwD)'
  },
  {
    id: 'swavlamban-udid',
    nameEn: 'DEPwD Swavlamban UDID Portal',
    nameTa: 'மத்திய அரசின் Swavlamban UDID தளம்',
    type: 'government',
    district: 'All 38 Districts',
    servicesEn: 'Online application, renewal, track status, e-Card download & Niramaya Data Sharing Consent management.',
    servicesTa: 'UDID விண்ணப்பம், புதுப்பித்தல், நிலை அறிதல், மின்-அட்டை பதிவிறக்கம் மற்றும் நிராமயா Data Sharing Consent வசதி.',
    contactPhone: null,
    contactEmail: null,
    website: 'https://www.swavlambancard.gov.in/',
    status: 'verified',
    verifiedSource: 'Department of Empowerment of Persons with Disabilities'
  },
  {
    id: 'rci-india',
    nameEn: 'Rehabilitation Council of India (RCI)',
    nameTa: 'இந்திய மறுவாழ்வுக் கவுன்சில் (RCI)',
    type: 'statutory',
    district: 'National / Tamil Nadu Institutes',
    servicesEn: 'Regulates special education teacher training, audiologists, speech therapists & certified rehabilitation professionals.',
    servicesTa: 'சிறப்புக் கல்வி ஆசிரியர் பயிற்சி, ஒலியியல் & பேச்சு சிகிச்சை நிபுணர்கள் அங்கீகாரம் மற்றும் பதிவேடு.',
    contactPhone: null,
    contactEmail: null,
    website: 'https://rehabcouncil.nic.in/',
    status: 'verified',
    verifiedSource: 'RCI Act, 1992'
  }
];
