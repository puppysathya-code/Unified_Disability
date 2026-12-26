export type LegalCategory = 'act' | 'rti' | 'judgment';

export interface LegalRecord {
  id: string;
  category: LegalCategory;
  citation: string;
  year: string;
  titleEn: string;
  titleTa: string;
  summaryEn: string;
  summaryTa: string;
  keyHighlightsEn: string[];
  keyHighlightsTa: string[];
  sourceUrl: string;
  sourceLabelEn: string;
  sourceLabelTa: string;
}

export const LEGAL_RECORDS: LegalRecord[] = [
  {
    id: 'rpwd-act-2016',
    category: 'act',
    citation: 'Central Act No. 49 of 2016',
    year: '2016',
    titleEn: 'Rights of Persons with Disabilities (RPwD) Act, 2016',
    titleTa: 'மாற்றுத்திறனாளிகள் உரிமைகள் சட்டம், 2016 (RPwD Act)',
    summaryEn: 'India’s comprehensive rights-based legislation implementing the UNCRPD, expanding recognized disabilities from 7 to 21 and strengthening reservation, accessibility, and legal protection.',
    summaryTa: 'ஐ.நா. மாற்றுத்திறனாளிகள் உரிமைகள் ஒப்பந்தத்தை (UNCRPD) நடைமுறைப்படுத்தும் முதன்மைச் சட்டம். 21 மாற்றுத்திறன் வகைகள், கல்வி/பணி இடஒதுக்கீடு மற்றும் பாதுகாப்பு உரிமைகளை வழங்குகிறது.',
    keyHighlightsEn: [
      'Section 3: Equality and non-discrimination',
      'Section 4: Rights of women and children with disabilities',
      'Section 7: Protection from abuse, violence, and exploitation',
      'Section 12: Equal access to justice and legal aid',
      'Sections 32 & 34: 5% higher education & 4% government job reservation',
      'Section 92: Penalties for offences including humiliation or assault'
    ],
    keyHighlightsTa: [
      'பிரிவு 3: சமத்துவம் மற்றும் பாகுபாடின்மை',
      'பிரிவு 4: மாற்றுத்திறனாளி பெண்கள் மற்றும் குழந்தைகளின் உரிமைகள்',
      'பிரிவு 7: வன்முறை, துன்புறுத்தல் மற்றும் சுரண்டலிலிருந்து பாதுகாப்பு',
      'பிரிவு 12: நீதி அணுகல் மற்றும் சட்ட உதவி',
      'பிரிவுகள் 32 & 34: உயர்கல்வியில் 5% & அரசுப் பணிகளில் 4% இடஒதுக்கீடு',
      'பிரிவு 92: அவமதிப்பு / தாக்குதல் உள்ளிட்ட குற்றங்களுக்கான தண்டனைகள்'
    ],
    sourceUrl: 'https://www.indiacode.nic.in/handle/123456789/2155',
    sourceLabelEn: 'India Code Official Text',
    sourceLabelTa: 'இந்தியா கோட் அதிகாரப்பூர்வ உரை'
  },
  {
    id: 'national-trust-act-1999',
    category: 'act',
    citation: 'Central Act No. 44 of 1999',
    year: '1999',
    titleEn: 'The National Trust Act, 1999',
    titleTa: 'தேசிய அறக்கட்டளை சட்டம், 1999',
    summaryEn: 'Statutory body supporting persons with Autism, Cerebral Palsy, Intellectual Disability (Mental Retardation), and Multiple Disabilities through legal guardianship and Niramaya Health Insurance.',
    summaryTa: 'ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மற்றும் பல்வகை மாற்றுத்திறனாளிகளுக்காகச் சட்டப்பூர்வப் பாதுகாவலர் மற்றும் நிராமயா மருத்துவக் காப்பீட்டை வழங்கும் சட்டம்.',
    keyHighlightsEn: [
      'Legal guardianship via Local Level Committees (LLC)',
      'Niramaya Health Insurance Scheme (affordable annual coverage)',
      'Independent living & assisted care schemes'
    ],
    keyHighlightsTa: [
      'மாவட்ட அளவிலான குழு (LLC) மூலம் சட்டப்பூர்வப் பாதுகாவலர் நியமனம்',
      'நிராமயா மருத்துவக் காப்பீட்டுத் திட்டம்',
      'தன்னாட்சி வாழ்வு மற்றும் பராமரிப்புத் திட்டங்கள்'
    ],
    sourceUrl: 'https://thenationaltrust.in/',
    sourceLabelEn: 'The National Trust Portal',
    sourceLabelTa: 'தேசிய அறக்கட்டளை தளம்'
  },
  {
    id: 'rpwd-rules-2017',
    category: 'act',
    citation: 'G.S.R. 591(E), 2017',
    year: '2017',
    titleEn: 'Rights of Persons with Disabilities Rules, 2017',
    titleTa: 'மாற்றுத்திறனாளிகள் உரிமைகள் விதிகள், 2017',
    summaryEn: 'Central rules setting mandatory accessibility standards for buildings, transport, and ICT websites/mobile apps, along with UDID certification procedures.',
    summaryTa: 'கட்டிடங்கள், போக்குவரத்து மற்றும் இணையதள/மொபைல் செயலி அணுகல்தன்மைத் தரநிலைகள் மற்றும் UDID சான்றிதழ் நடைமுறைகளை வகுக்கும் விதிகள்.',
    keyHighlightsEn: [
      'Rule 15: Mandatory accessibility standards for physical & digital spaces',
      'Chapter VII: Disability certificate & UDID issuance timelines'
    ],
    keyHighlightsTa: [
      'விதி 15: கட்டிடம் மற்றும் டிஜிட்டல் அணுகல்தன்மைத் தரநிலைகள் கட்டாயம்',
      'அத்தியாயம் VII: மாற்றுத்திறன் சான்றிதழ் & UDID வழங்கும் கால அளவு'
    ],
    sourceUrl: 'https://depwd.gov.in/',
    sourceLabelEn: 'DEPwD Official Portal',
    sourceLabelTa: 'DEPwD அதிகாரப்பூர்வ தளம்'
  },
  {
    id: 'mental-healthcare-act-2017',
    category: 'act',
    citation: 'Central Act No. 10 of 2017',
    year: '2017',
    titleEn: 'Mental Healthcare Act, 2017',
    titleTa: 'மனநலப் பராமரிப்புச் சட்டம், 2017',
    summaryEn: 'Guarantees dignified, affordable mental healthcare, advance directives, and protection against discrimination for persons with mental illness.',
    summaryTa: 'மனநலம் பாதிக்கப்பட்டவர்களுக்கு கண்ணியமான சிகிச்சை, முன்கூட்டிய வழிகாட்டுதல் (Advance Directive) மற்றும் பாகுபாடின்மை உரிமைகளை உறுதி செய்யும் சட்டம்.',
    keyHighlightsEn: [
      'Right to community living and confidential treatment',
      'Protection from cruel, inhuman, or degrading treatment'
    ],
    keyHighlightsTa: [
      'சமூகத்தில் வாழும் உரிமை மற்றும் ரகசிய சிகிச்சை',
      'கொடூரமான அல்லது அவமரியாதையான நடத்தையிலிருந்து பாதுகாப்பு'
    ],
    sourceUrl: 'https://www.indiacode.nic.in/',
    sourceLabelEn: 'India Code',
    sourceLabelTa: 'இந்தியா கோட்'
  },
  {
    id: 'uncrpd-2006',
    category: 'act',
    citation: 'United Nations Treaty (Ratified by India 2007)',
    year: '2006',
    titleEn: 'UN Convention on the Rights of Persons with Disabilities (UNCRPD)',
    titleTa: 'ஐ.நா. மாற்றுத்திறனாளிகள் உரிமைகள் ஒப்பந்தம் (UNCRPD)',
    summaryEn: 'International human rights treaty shifting disability policy from charity to full human rights, inclusion, and barrier-free participation.',
    summaryTa: 'மாற்றுத்திறனாளிகள் கொள்கையை கருணை அடிப்படையிலிருந்து மனித உரிமை, சமவாய்ப்பு மற்றும் தடையற்ற பங்கேற்பு நிலைக்கு உயர்த்திய சர்வதேச ஒப்பந்தம்.',
    keyHighlightsEn: [
      'Article 9: Accessibility (physical, transport, information & digital)',
      'Article 24: Inclusive education at all levels',
      'Article 27: Work and employment rights'
    ],
    keyHighlightsTa: [
      'பிரிவு 9: அணுகல்தன்மை (கட்டிடம், போக்குவரத்து, தகவல் & டிஜிட்டல்)',
      'பிரிவு 24: அனைத்து நிலைகளிலும் உள்ளடக்கிய கல்வி',
      'பிரிவு 27: வேலைவாய்ப்பு மற்றும் பணி உரிமைகள்'
    ],
    sourceUrl: 'https://social.desa.un.org/issues/disability/crpd',
    sourceLabelEn: 'United Nations CRPD',
    sourceLabelTa: 'ஐ.நா. CRPD தளம்'
  },
  {
    id: 'rti-act-2005-tn',
    category: 'rti',
    citation: 'RTI Act 2005 (Act No. 22 of 2005)',
    year: '2005',
    titleEn: 'Right to Information (RTI) Guide — Tamil Nadu Disability Welfare',
    titleTa: 'தகவல் அறியும் உரிமைச் சட்டம் (RTI) வழிகாட்டி — தமிழ்நாடு',
    summaryEn: 'How persons with disabilities and caregivers can request scheme status, UDID delay reasons, roster compliance, and accessibility audit reports under RTI.',
    summaryTa: 'நலத்திட்ட நிலுவை, UDID தாமதக் காரணம், 4% இடஒதுக்கீடு மற்றும் அணுகல்தன்மைத் தணிக்கை அறிக்கைகளை RTI மூலம் கோரும் வழிகாட்டி.',
    keyHighlightsEn: [
      '30-day statutory deadline for PIO response (48 hours if life or liberty is involved)',
      '₹10 application fee in Tamil Nadu (exempt for BPL cardholders)',
      'First Appeal within 30 days; Second Appeal to TN State Information Commission (TNSIC)'
    ],
    keyHighlightsTa: [
      '30 நாட்களுக்குள் பதில் அளிக்க வேண்டும் (உயிர்/சுதந்திரம் தொடர்பானால் 48 மணி நேரம்)',
      'விண்ணப்பக் கட்டணம் ₹10 (வறுமைக் கோட்டிற்குக் கீழ் உள்ளவர்களுக்கு இலவசம்)',
      '30 நாட்களில் முதல் மேல்முறையீடு; தமிழ்நாடு மாநில தகவல் ஆணையத்தில் இரண்டாம் மேல்முறையீடு'
    ],
    sourceUrl: 'https://www.tnsic.gov.in/',
    sourceLabelEn: 'TN State Information Commission (TNSIC)',
    sourceLabelTa: 'தமிழ்நாடு மாநில தகவல் ஆணையம் (TNSIC)'
  },
  {
    id: 'sc-vikash-kumar-2021',
    category: 'judgment',
    citation: 'Supreme Court of India — (2021) 5 SCC 370',
    year: '2021',
    titleEn: 'Vikash Kumar v. Union Public Service Commission',
    titleTa: 'விகாஷ் குமார் vs மத்திய அரசுப் பணியாளர் தேர்வாணையம் (UPSC)',
    summaryEn: 'Landmark ruling affirming that "reasonable accommodation" and scribe facilities are NOT restricted only to benchmark disabilities (40%+) when functional barrier is proven.',
    summaryTa: '40% அளவிற்குக் குறைவாக இருந்தாலும், செயல்பாட்டுத் தடை நிரூபிக்கப்பட்டால் “நியாயமான சலுகை” (Reasonable Accommodation) மற்றும் எழுத்தர் (Scribe) வசதி வழங்க வேண்டும் என உச்ச நீதிமன்றம் தீர்ப்பளித்தது.',
    keyHighlightsEn: [
      'Reasonable accommodation is a fundamental statutory obligation under RPwD Act',
      'Directed government to frame comprehensive scribe guidelines'
    ],
    keyHighlightsTa: [
      'நியாயமான சலுகை என்பது RPwD சட்டத்தின் அடிப்படைக் கடமை',
      'எழுத்தர் (Scribe) வசதிக்கான விரிவான வழிகாட்டுதல்களை வெளியிட உத்தரவு'
    ],
    sourceUrl: 'https://indiankanoon.org/doc/12485478/',
    sourceLabelEn: 'Read Judgment Reference',
    sourceLabelTa: 'தீர்ப்பு ஆவணத்தைக் காண்க'
  },
  {
    id: 'sc-rajive-raturi-2017',
    category: 'judgment',
    citation: 'Supreme Court of India — W.P. (C) No. 243 of 2005',
    year: '2017 / 2024',
    titleEn: 'Rajive Raturi v. Union of India',
    titleTa: 'ராஜீவ் ரத்துரி vs இந்திய அரசு (அணுகல்தன்மைத் தீர்ப்பு)',
    summaryEn: 'Landmark accessibility case directing mandatory compliance across public buildings, railways, airports, and government websites/mobile platforms, reinforcing Rule 15 enforcement in 2024.',
    summaryTa: 'அரசுக் கட்டிடங்கள், இரயில் நிலையங்கள், விமான நிலையங்கள் மற்றும் அரசு இணையதளங்களில் அணுகல்தன்மைத் தரநிலைகளைக் கட்டாயமாகச் செயல்படுத்த உத்தரவிட்ட வரலாற்றுத் தீர்ப்பு.',
    keyHighlightsEn: [
      '2024 order held Rule 15 must be mandatory, not merely recommendatory',
      'Set timelines for universal accessibility audits'
    ],
    keyHighlightsTa: [
      '2024 உத்தரவில் விதி 15 பரிந்துரையாக அல்லாமல் கட்டாயமாக இருக்க வேண்டும் எனத் தீர்ப்பு',
      'அணுகல்தன்மைத் தணிக்கைக்கான காலக்கெடு நிர்ணயம்'
    ],
    sourceUrl: 'https://www.sci.gov.in/',
    sourceLabelEn: 'Supreme Court of India',
    sourceLabelTa: 'இந்திய உச்ச நீதிமன்றம்'
  },
  {
    id: 'sc-jeeja-ghosh-2016',
    category: 'judgment',
    citation: 'Supreme Court of India — (2016) 7 SCC 761',
    year: '2016',
    titleEn: 'Jeeja Ghosh v. Union of India',
    titleTa: 'ஜீஜா கோஷ் vs இந்திய அரசு (கண்ணிய உரிமைத் தீர்ப்பு)',
    summaryEn: 'Affirmed human dignity, non-discrimination, and respectful treatment of passengers with disabilities in public transport and aviation.',
    summaryTa: 'பொதுப் போக்குவரத்து மற்றும் விமானப் பயணத்தில் மாற்றுத்திறனாளிகளுக்குக் கண்ணியமான, பாகுபாடற்ற சேவை வழங்கப்பட வேண்டும் என உறுதிசெய்த தீர்ப்பு.',
    keyHighlightsEn: [
      'Awarded compensation for unlawful deboarding of passenger with cerebral palsy',
      'Mandated sensitization training for staff handling passengers with disabilities'
    ],
    keyHighlightsTa: [
      'மூளை முடக்குவாதம் கொண்ட பயணியை இறக்கிவிட்டதற்கு இழப்பீடு வழங்க உத்தரவு',
      'பணியாளர்களுக்கு விழிப்புணர்வுப் பயிற்சி கட்டாயம்'
    ],
    sourceUrl: 'https://indiankanoon.org/doc/147228546/',
    sourceLabelEn: 'Read Judgment Reference',
    sourceLabelTa: 'தீர்ப்பு ஆவணத்தைக் காண்க'
  },
  {
    id: 'sc-nfb-2013',
    category: 'judgment',
    citation: 'Supreme Court of India — (2013) 10 SCC 772',
    year: '2013',
    titleEn: 'Union of India v. National Federation of the Blind',
    titleTa: 'இந்திய அரசு vs தேசிய பார்வையற்றோர் கூட்டமைப்பு (இடஒதுக்கீடு)',
    summaryEn: 'Held that statutory disability reservation in government jobs must be computed on the TOTAL number of vacancies in cadre strength, not merely on identified posts.',
    summaryTa: 'அரசுப் பணிகளில் மாற்றுத்திறனாளிகள் இடஒதுக்கீடு, அடையாளம் காணப்பட்ட பணியிடங்களில் மட்டுமல்லாமல் மொத்த காலிப் பணியிடங்களின் அடிப்படையில் கணக்கிடப்பட வேண்டும் எனத் தீர்ப்பளித்தது.',
    keyHighlightsEn: [
      'Prevents backlog denial across Group A, B, C, and D government services',
      'Forms the bedrock for current 4% reservation implementation under RPwD Act 2016'
    ],
    keyHighlightsTa: [
      'குரூப் A, B, C, D பணியிடங்களில் பின்னடைவு காலிப்பணியிட மறுப்பைத் தடுக்கிறது',
      'RPwD சட்டம் 2016-ன் கீழ் 4% இடஒதுக்கீட்டுக்கு அடித்தளமான தீர்ப்பு'
    ],
    sourceUrl: 'https://indiankanoon.org/doc/178530295/',
    sourceLabelEn: 'Read Judgment Reference',
    sourceLabelTa: 'தீர்ப்பு ஆவணத்தைக் காண்க'
  }
];
