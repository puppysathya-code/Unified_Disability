import { DISTRICTS } from '@/data/districts';
import { RPWD_DISABILITIES } from '@/data/i18n';
import { LEGAL_RECORDS } from '@/data/legalLibrary';
import { SNAPSHOT_2026_ORDERS } from '@/data/orders';
import { SCHEMES } from '@/data/schemes';
import rawPolice from '@/data/police_stations.json';
import { STATE_COMMISSIONERATE_CC, isDistrictSpOrCopRank } from '@/lib/complaintRouting';

export interface AssistantCitation {
  label: string;
  href: string;
  external?: boolean;
}

export interface AssistantAnswer {
  answer: string;
  citations: AssistantCitation[];
  suggestions: { en: string; ta: string }[];
  matchedTopic: string;
  mode: 'verified-local-kb';
  externalLlmUsed: false;
}

interface PoliceUnitMini {
  unitName: string;
  officers: { rank: string; officer: string; email: string }[];
  stations: { station: string; email: string }[];
}

const policeUnits: PoliceUnitMini[] = (rawPolice as unknown as { units: PoliceUnitMini[] }).units || [];

function detectTamil(text: string): boolean {
  return /[\u0B80-\u0BFF]/.test(text);
}

const DISTRICT_ALIASES: Record<string, string[]> = {
  tiruchirappalli: ['trichy', 'திருச்சி'],
  kanniyakumari: ['kanyakumari', 'nagercoil', 'கன்னியாகுமரி'],
  kancheepuram: ['kanchipuram', 'காஞ்சிபுரம்'],
  sivaganga: ['sivagangai', 'சிவகங்கை'],
  thoothukudi: ['tuticorin', 'தூத்துக்குடி'],
  tirupathur: ['thirupathur', 'திருப்பத்தூர்'],
  nilgiris: ['ooty', 'udhagamandalam', 'நீலகிரி']
};

function findDistrict(rawQuery: string) {
  const q = rawQuery.toLowerCase();
  return DISTRICTS.find((d) => {
    if (q.includes(d.nameEn.toLowerCase()) || q.includes(d.id.toLowerCase()) || rawQuery.includes(d.nameTa)) {
      return true;
    }
    const aliases = DISTRICT_ALIASES[d.id] || [];
    return aliases.some((a) => q.includes(a.toLowerCase()) || rawQuery.includes(a));
  });
}

function getDistrictSpEmails(districtId: string, nameEn: string): string[] {
  const map: Record<string, string> = {
    chennai: 'CHENNAI CITY',
    kancheepuram: 'Kancheepuram',
    kanniyakumari: 'KANYAKUMARI',
    nilgiris: 'NILGIRIS',
    ramanathapuram: 'Ramanathapuram',
    sivaganga: 'SIVAGANGAI',
    tiruchirappalli: 'TRICHY',
    tirupathur: 'THIRUPATHUR'
  };
  const primary = map[districtId] || nameEn.toUpperCase();
  const names = [primary];
  if (districtId === 'chennai') names.push('AVADI CITY', 'TAMBARAM CITY');
  if (['coimbatore', 'madurai', 'salem', 'tirunelveli', 'tiruppur', 'tiruchirappalli'].includes(districtId)) {
    names.push(`${primary} CITY`);
  }
  const lowerSet = new Set(names.map((n) => n.toLowerCase()));
  const emails: string[] = [];
  for (const u of policeUnits) {
    if (!lowerSet.has(u.unitName.toLowerCase())) continue;
    for (const o of u.officers) {
      if (o.email && isDistrictSpOrCopRank(o.rank)) {
        emails.push(`${u.unitName}: ${o.email}`);
      }
    }
  }
  return Array.from(new Set(emails));
}

export function answerFromVerifiedKb(rawQuery: string, langHint?: 'en' | 'ta'): AssistantAnswer {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const isTa = langHint === 'ta' || detectTamil(query);
  const full = `${q} ${query}`;

  // 1. Emergency Helplines
  if (/(helpline|emergency|toll.?free|whatsapp|sign language|112|104|1098|1800|உதவி எண்|அவசர|வாட்ஸ்அப்|சைகை)/.test(full) && !/(form|படிவம்|complaint|புகார்)/.test(full)) {
    return {
      matchedTopic: 'helplines',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `24×7 அவசர & மாநில உதவி எண்கள் (திறன்துணை தமிழ்நாடு):\n• காவல்துறை அவசர உதவி: 112 / 100\n• மருத்துவ உதவி: 104\n• குழந்தைகள் உதவி எண்: 1098\n• மாநில மாற்றுத்திறனாளிகள் இலவச உதவி எண்: 1800-425-0111\n• வீடியோ அழைப்பு / சைகை மொழி உதவி: 97007-99993\n• அதிகாரப்பூர்வ WhatsApp உதவி: 94999-33703\n• மாநில ஆணையரக மின்னஞ்சல்கள்: ${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}`
        : `24×7 Emergency & Official State Helplines:\n• Police Emergency: 112 / 100\n• Medical Helpline: 104\n• Childline: 1098\n• State Disability Toll-Free Helpline: 1800-425-0111\n• WhatsApp Video Call / Sign Language Support: 97007-99993\n• Official WhatsApp Text Support: 94999-33703\n• State Commissionerate Emails: ${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}`,
      citations: [
        { label: isTa ? 'புகார் & உதவிப் பக்கம்' : 'Help & Grievance', href: '/grievance' },
        { label: isTa ? '38 மாவட்ட அடைவு' : 'All 38 Districts', href: '/districts' }
      ],
      suggestions: [
        { en: 'Who receives a Section 92 abuse complaint?', ta: 'பிரிவு 92 வன்முறைப் புகார் யாருக்குச் செல்லும்?' },
        { en: 'Chennai Collector, DDAWO & COP emails', ta: 'சென்னை ஆட்சியர், DDAWO & COP மின்னஞ்சல்?' }
      ]
    };
  }

  // 2. District Lookup (all 38 districts, including SP/COP emails!)
  const matchedDistrict = findDistrict(query);
  if (matchedDistrict && /(email|collector|ddawo|office|contact|phone|address|sp\b|cop\b|police|மின்னஞ்சல்|ஆட்சியர்|அலுவலர்|தொடர்பு|முகவரி|காவல்|மாவட்டம்)/.test(full)) {
    const extras = (matchedDistrict.additionalOffices || [])
      .map((e) => `${isTa ? e.labelTa : e.labelEn}: ${e.email}`)
      .join(' | ');
    const spEmails = getDistrictSpEmails(matchedDistrict.id, matchedDistrict.nameEn);
    return {
      matchedTopic: 'district-contact',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `${matchedDistrict.nameTa} (${matchedDistrict.nameEn}) மாவட்டத்தின் சரிபார்க்கப்பட்ட அதிகாரிகள்:\n• மாவட்ட ஆட்சியர்: ${matchedDistrict.collectorEmail}\n• DDAWO மின்னஞ்சல்: ${matchedDistrict.email || 'பட்டியலில் இல்லை'}${extras ? `\n• கூடுதல் அலுவலகம்: ${extras}` : ''}${spEmails.length ? `\n• மாவட்ட SP / COP: ${spEmails.join(' | ')}` : ''}\n• தொலைபேசி: ${matchedDistrict.phone || '1800-425-0111 (மாநில உதவி எண்)'}\n• முகவரி: ${matchedDistrict.addressTa}\n• அரசு தளம்: ${matchedDistrict.portal}`
        : `Verified official contacts for ${matchedDistrict.nameEn} (${matchedDistrict.nameTa}) District:\n• District Collector: ${matchedDistrict.collectorEmail}\n• DDAWO Email: ${matchedDistrict.email || 'Not listed'}${extras ? `\n• Additional Office: ${extras}` : ''}${spEmails.length ? `\n• SP / COP: ${spEmails.join(' | ')}` : ''}\n• Phone: ${matchedDistrict.phone || '1800-425-0111 (State Toll-Free)'}\n• Address: ${matchedDistrict.addressEn}\n• Official Portal: ${matchedDistrict.portal}`,
      citations: [
        { label: isTa ? '38 மாவட்ட அடைவு' : '38 Districts Directory', href: '/districts' },
        { label: isTa ? 'காவல் நிலைய மின்னஞ்சல்கள்' : 'Police Emails', href: '/police' },
        { label: matchedDistrict.portal, href: matchedDistrict.portal, external: true }
      ],
      suggestions: [
        { en: 'How to file a complaint with all 4 authorities?', ta: '4 அதிகாரிகளுக்கும் புகார் அனுப்புவது எப்படி?' },
        { en: 'Free bus travel G.O. 18 details', ta: 'இலவசப் பேருந்து அரசாணை 18 விவரம்' }
      ]
    };
  }

  // 3. UDID Live Statistics
  if (/(udid|stat|count|pending|card|புள்ளிவிவரம்|எண்ணிக்கை|நிலுவை|அட்டை)/.test(full) && !/(niramaya|நிராமயா|complaint|புகார்|form|படிவம்|mandatory|கட்டாயம்)/.test(full)) {
    return {
      matchedTopic: 'udid-stats',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `தமிழ்நாடு UDID புள்ளிவிவரச் சுருக்கம் (23/12/2026 நிலவரம் — swavlambancard.gov.in):\n• மொத்த UDID அட்டைகள்: 11,26,838 (3,755 பதிவுகள்)\n• ஆண்: 7,15,831 | பெண்: 4,10,864 | பிறர்: 143\n• 38 மாவட்டங்களின் கடந்த 3 மாத அட்டை எண்ணிக்கை & நிலுவை விண்ணப்பங்கள் வரைபடம் மற்றும் வரிசைப்படுத்தக்கூடிய அட்டவணையாக UDID புள்ளிவிவரப் பக்கத்தில் உள்ளன.\n• குறிப்பு: புகார் பதிவுப் படிவத்தில் UDID எண் கட்டாயம்.`
        : `Tamil Nadu UDID Snapshot (as of 23/12/2026 — swavlambancard.gov.in):\n• Total UDID records: 1,126,838 (3,755 aggregated rows)\n• Male: 715,831 | Female: 410,864 | Other: 143\n• Interactive Top 38 Districts bar charts (Generated in last 3 months & Pending Applications) and sortable CSV table are live on /udid-stats.\n• Note: UDID Card Number is mandatory on the complaint registration form.`,
      citations: [
        { label: isTa ? 'UDID புள்ளிவிவரப் பக்கம்' : 'Open UDID Dashboard', href: '/udid-stats' },
        { label: 'swavlambancard.gov.in', href: 'https://swavlambancard.gov.in/dashboardchart', external: true }
      ],
      suggestions: [
        { en: 'What are the Niramaya insurance fees?', ta: 'நிராமயா காப்பீட்டுக் கட்டணம் என்ன?' },
        { en: 'List the 21 RPwD disabilities', ta: '21 RPwD மாற்றுத்திறன் வகைகள்' }
      ]
    };
  }

  // 4. Niramaya Health Insurance
  if (/(niramaya|நிராமயா|insurance|காப்பீடு|national trust|தேசிய அறக்கட்டளை|consent)/.test(full)) {
    return {
      matchedTopic: 'niramaya',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `நிராமயா மருத்துவக் காப்பீடு (தேசிய அறக்கட்டளை):\n• தகுதி: ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மாற்றுத்திறன், பல்வகை மாற்றுத்திறன்.\n• கட்டாய முதல் படி: swavlambancard.gov.in தளத்தில் UDID Data Sharing Consent வழங்க வேண்டும்.\n• புதிய பதிவுக் கட்டணம்: Non-BPL ₹500 | BPL ₹250 | சட்டப்பூர்வப் பாதுகாவலர் ₹0.\n• புதுப்பித்தல் கட்டணம்: Non-BPL ₹250 | BPL ₹50 | சட்டப்பூர்வப் பாதுகாவலர் ₹0.\n• வங்கிக் கணக்கு: பயனாளியின் சொந்தக் கணக்கு அல்லது கூட்டுக் கணக்கு மட்டுமே.`
        : `Niramaya Health Insurance (The National Trust):\n• Eligible disabilities: Autism Spectrum Disorder, Cerebral Palsy, Intellectual Disability, and Multiple Disabilities.\n• Mandatory first step: Enable UDID Data Sharing Consent on swavlambancard.gov.in.\n• New Enrolment Fee: Non-BPL ₹500 | BPL ₹250 | Legal Guardian ₹0.\n• Renewal Fee: Non-BPL ₹250 | BPL ₹50 | Legal Guardian ₹0.\n• Bank requirement: Beneficiary’s own account or Joint Account.`,
      citations: [
        { label: isTa ? 'நிராமயா வழிகாட்டி & கட்டணக் கணிப்பான்' : 'Niramaya Guide & Calculator', href: '/niramaya' },
        { label: 'thenationaltrust.in', href: 'https://thenationaltrust.in/auth/Niramaya/HTML/new4.php', external: true }
      ],
      suggestions: [
        { en: 'Free bus travel G.O. 18 details', ta: 'இலவசப் பேருந்து அரசாணை 18 விவரம்' },
        { en: 'Reader’s allowance 2× and AI devices subsidy', ta: 'வாசிப்பாளர் உதவி 2× & AI உபகரண மானியம்' }
      ]
    };
  }

  // 5. Free Bus Travel (G.O. 18)
  if (/(bus|travel|pass|பேருந்து|பயணம்|go 18|g\.o\. 18|அரசாணை 18|escort|துணையாளர்)/.test(full)) {
    return {
      matchedTopic: 'free-bus',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `அரசாணை (நிலை) எண்.18 (27-10-2026) — கட்டணமில்லாப் பேருந்துப் பயணம்:\nUDID அட்டை மூலம் அனைத்துவகை மாற்றுத்திறனாளிகள் மற்றும் (தனியாகப் பயணிக்க இயலாதோருக்கு) துணையாளர் ஒருவருக்கு அரசு மாநகர, விரைவு, LSS, டீலக்ஸ், புறநகர் & மலைப்பகுதி சாதாரணப் பேருந்துகளில் (AC நீங்கலாக) இலவசப் பயணம் வழங்கப்படுகிறது.`
        : `G.O. (Ms) No.18 (27-10-2026) — Expanded Free Bus Travel:\nEnables free travel using the UDID Card for ALL Benchmark Disabilities (plus 1 escort where unable to travel alone) across low-floor city/town, Express, LSS, Deluxe, Mofussil, and hill ordinary buses (excluding AC).`,
      citations: [
        { label: 'G.O. (Ms) No.18 Tamil PDF', href: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_18_2026.pdf', external: true },
        { label: isTa ? 'நேரலை அரசாணைகள்' : 'Live G.O.s', href: '/orders' }
      ],
      suggestions: [
        { en: 'AI assistive devices ₹30,000 subsidy', ta: 'AI உதவி உபகரண ₹30,000 மானியம்' },
        { en: 'Dwarfism scooter scheme 2026', ta: 'உயரம் குறைந்தோர் ஸ்கூட்டர் திட்டம் 2026' }
      ]
    };
  }

  // 6. Complaint Form & Dynamic Routing (Updated with UDID Mandatory + WhatsApp + 4/3 routing!)
  if (/(complaint|grievance|abuse|harassment|fir|section 92|section 12|புகார்|வன்முறை|துன்புறுத்தல்|பிரிவு 92|பிரிவு 12|routing|mandatory|கட்டாயம்|whatsapp)/.test(full)) {
    return {
      matchedTopic: 'complaint-routing',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `புகார் பதிவுப் படிவம் (/grievance) — புதுப்பிக்கப்பட்ட விதிகள்:\n• கட்டாயப் புலம்: UDID அட்டை எண் கட்டாயம்.\n• WhatsApp எண்: விருப்பத்தேர்வு ("கைபேசி எண்ணே எனது வாட்ஸ்அப் எண்" வசதியுடன்).\n• வன்முறை/துன்புறுத்தல் (RPwD பிரிவு 7 & 92) & காவல் பாதுகாப்பு/FIR (பிரிவு 12): 4 அதிகாரிகளுக்கு நேரடி TO — காவல் நிலையம், மாவட்ட ஆட்சியர், DDAWO, மாவட்ட SP/COP (CC: ${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\n• பாகுபாடு, அணுகல்தன்மை, நலத்திட்டம், UDID, உதவி உபகரணம்: 3 அதிகாரிகளுக்கு நேரடி TO — DDAWO, மாவட்ட ஆட்சியர், மாநில ஆணையரகம் (${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\n• அவசர உதவிக்கு எப்போதும் 112 அழைக்கவும்.`
        : `Updated Complaint Registration Form (/grievance) Rules:\n• Mandatory field: UDID Card Number is required.\n• WhatsApp Number: Optional (with "Same as Mobile Number" one-tap toggle).\n• Violence / Harassment / Neglect (RPwD Sec. 7 & 92) & Police Protection / FIR (Sec. 12): direct TO to 4 authorities — Police Station, District Collector, DDAWO, and SP/COP (CC: ${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\n• Discrimination, Accessibility, Welfare Scheme, UDID, or Assistive Device: direct TO to 3 authorities — DDAWO, District Collector, and State Commissionerate (${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\n• For immediate emergencies, call 112.`,
      citations: [
        { label: isTa ? 'புகார் பதிவுப் படிவம்' : 'Open Complaint Form', href: '/grievance' },
        { label: isTa ? 'காவல் மின்னஞ்சல் அடைவு' : 'Police Directory', href: '/police' }
      ],
      suggestions: [
        { en: 'Chennai Collector, DDAWO & COP emails', ta: 'சென்னை ஆட்சியர், DDAWO & COP மின்னஞ்சல்?' },
        { en: 'How to file an RTI in Tamil Nadu?', ta: 'RTI விண்ணப்பிப்பது எப்படி?' }
      ]
    };
  }

  // 7. Police Directory overview
  if (/(police|station|dsp|sp\b|cop\b|காவல்|நிலையம்)/.test(full)) {
    return {
      matchedTopic: 'police-directory',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `தமிழ்நாடு காவல் மின்னஞ்சல் அடைவு (/police):\n• 48 காவல் அலகுகள் (37 மாவட்டங்கள், 9 மாநகர ஆணையரகங்கள், 2 இரயில்வே).\n• 1,807 காவல் நிலையங்கள் (1,762 மின்னஞ்சல்கள்).\n• 38 மாவட்டங்களின் SP / COP உயர் அதிகாரிகளின் மின்னஞ்சல்கள் (DSP மின்னஞ்சல்கள் நீக்கப்பட்டுள்ளன).\n• குறிப்பிட்ட மாவட்டத்தின் மின்னஞ்சலைப் பெற "மதுரை SP மின்னஞ்சல்" அல்லது "சென்னை COP மின்னஞ்சல்" எனக் கேளுங்கள்.`
        : `Tamil Nadu Police Email Directory (/police):\n• 48 active units (37 Districts, 9 City Commissionerates, 2 Railways).\n• 1,807 police stations (1,762 verified emails).\n• Senior SP / COP officer emails across all 38 districts (DSP emails excluded per policy).\n• Tip: Ask "Madurai SP email" or "Chennai COP email" for direct contacts.`,
      citations: [
        { label: isTa ? 'காவல் நிலைய அடைவு' : 'Open Police Directory', href: '/police' }
      ],
      suggestions: [
        { en: 'Madurai Collector, DDAWO & SP email', ta: 'மதுரை ஆட்சியர், DDAWO & SP மின்னஞ்சல்?' },
        { en: 'Who receives a Section 92 abuse complaint?', ta: 'பிரிவு 92 வன்முறைப் புகார் யாருக்குச் செல்லும்?' }
      ]
    };
  }

  // 8. Legal Library & Judgments
  if (/(rti|information act|judgment|supreme court|court|act|law|தகவல் அறியும்|தீர்ப்பு|நீதிமன்றம்|சட்டம்)/.test(full)) {
    const rti = LEGAL_RECORDS.find((r) => r.id === 'rti-act-2005-tn')!;
    const isJudgment = /(judgment|supreme|court|vikash|rajive|jeeja|nfb|தீர்ப்பு|நீதிமன்றம்)/.test(full);
    if (isJudgment) {
      const judgments = LEGAL_RECORDS.filter((r) => r.category === 'judgment');
      return {
        matchedTopic: 'judgments',
        mode: 'verified-local-kb',
        externalLlmUsed: false,
        answer: judgments
          .map((j) => `• ${isTa ? j.titleTa : j.titleEn} (${j.year}): ${isTa ? j.summaryTa : j.summaryEn}`)
          .join('\n\n'),
        citations: [
          { label: isTa ? 'சட்ட & ஆவண நூலகம்' : 'Open Legal Library', href: '/legal-library' }
        ],
        suggestions: [
          { en: 'How to file an RTI in Tamil Nadu?', ta: 'RTI விண்ணப்பிப்பது எப்படி?' },
          { en: 'List the 21 RPwD disabilities', ta: '21 RPwD மாற்றுத்திறன் வகைகள்' }
        ]
      };
    }
    return {
      matchedTopic: 'rti',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `${rti.titleTa}\n• ${rti.keyHighlightsTa.join('\n• ')}\nசட்ட நூலகப் பக்கத்தில் உடனடித் தமிழ்/ஆங்கில RTI விண்ணப்ப மாதிரியை உருவாக்கி நகலெடுக்கலாம்.`
        : `${rti.titleEn}\n• ${rti.keyHighlightsEn.join('\n• ')}\nUse the interactive RTI Template Builder inside /legal-library to generate a copy-ready application.`,
      citations: [
        { label: isTa ? 'சட்ட நூலகம் & RTI உருவாக்கி' : 'Legal Library & RTI Builder', href: '/legal-library' },
        { label: 'tnsic.gov.in', href: 'https://www.tnsic.gov.in/', external: true }
      ],
      suggestions: [
        { en: 'Landmark Supreme Court disability judgments', ta: 'முக்கிய உச்ச நீதிமன்றத் தீர்ப்புகள்' },
        { en: 'List the 21 RPwD disabilities', ta: '21 RPwD மாற்றுத்திறன் வகைகள்' }
      ]
    };
  }

  // 9. 2026 Flagship G.O.s
  if (/(reader|வாசிப்பாளர்|vr|ai device|scooter|ஸ்கூட்டர்|dwarf|உயரம் குறைந்த|2026|g\.o|go |அரசாணை|weightage|promotion)/.test(full)) {
    const highlights = SNAPSHOT_2026_ORDERS.filter((g) =>
      ['wda_t_25_2026', 'wda_t_24_2026', 'wda_t_22_2026', 'wda_t_19_2026', 'wda_t_17_2026'].includes(g.id)
    );
    return {
      matchedTopic: '2026-flagship-gos',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: highlights
        .map((h) => `• ${isTa ? h.goNumberTa || h.goNumber : h.goNumber} (${h.date}): ${isTa ? h.descriptionTa || h.descriptionEn : h.descriptionEn}`)
        .join('\n\n'),
      citations: [
        { label: isTa ? 'அனைத்து 17 அரசாணைகள்' : 'All 17 Live G.O.s', href: '/orders' },
        { label: isTa ? 'கல்வி & வேலைவாய்ப்பு மையம்' : 'Opportunity Hubs', href: '/opportunities' }
      ],
      suggestions: [
        { en: 'Free bus travel G.O. 18 details', ta: 'இலவசப் பேருந்து அரசாணை 18 விவரம்' },
        { en: 'Niramaya insurance fees', ta: 'நிராமயா காப்பீட்டுக் கட்டணம்?' }
      ]
    };
  }

  // 10. 21 Disabilities
  if (/(21|disabilities|rpwd|வகைகள்|மாற்றுத்திறன்)/.test(full)) {
    const list = RPWD_DISABILITIES.map((d, idx) => `${idx + 1}. ${isTa ? `${d.ta} (${d.en})` : d.en}`).join(', ');
    return {
      matchedTopic: 'rpwd-21',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `RPwD சட்டம் 2016-ன் கீழ் அங்கீகரிக்கப்பட்ட 21 மாற்றுத்திறன் வகைகள்:\n${list}`
        : `All 21 statutory benchmark disabilities recognized under RPwD Act 2016:\n${list}`,
      citations: [
        { label: isTa ? 'திட்டத் தகுதித் தேடுபொறி' : 'Schemes Eligibility Finder', href: '/schemes' },
        { label: isTa ? 'உரிமைகள் & RPwD சட்டம்' : 'UDID & Rights', href: '/rights' }
      ],
      suggestions: [
        { en: 'What are the Niramaya insurance fees?', ta: 'நிராமயா காப்பீட்டுக் கட்டணம் என்ன?' },
        { en: 'UDID statistics for Tamil Nadu', ta: 'தமிழ்நாடு UDID புள்ளிவிவரம்' }
      ]
    };
  }

  // 11. DPO / NGO & Admin
  if (/(dpo|ngo|admin|approval|niepmd|alimco|நிறுவனம்|தொண்டு|நிர்வாகம்)/.test(full)) {
    return {
      matchedTopic: 'dpo-ngo',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `DPO / NGO அடைவு (/dpo-ngo):\n• SCD தமிழ்நாடு, NIEPMD (சென்னை), தேசிய அறக்கட்டளை, ALIMCO, RCI உள்ளிட்ட சரிபார்க்கப்பட்ட நிறுவனங்கள் இடம்பெற்றுள்ளன.\n• பதிவு பெற்ற DPO / NGO அமைப்புகள் தங்கள் விவரங்களைப் பதிவு செய்தால், அவை நிர்வாக ஒப்புதல் வரிசைக்கு (/admin) pending_review நிலையில் அனுப்பப்படும்.`
        : `DPO / NGO Directory (/dpo-ngo):\n• Lists verified statutory & national apex bodies (SCD TN, NIEPMD Chennai, National Trust, ALIMCO, Swavlamban UDID, RCI).\n• Community DPOs and NGOs can submit listings into the Admin Dashboard (/admin) approval queue as pending_review.`,
      citations: [
        { label: isTa ? 'DPO / NGO அடைவு' : 'Open DPO / NGO Directory', href: '/dpo-ngo' },
        { label: isTa ? 'நிர்வாகக் கட்டுப்பாட்டுப் பலகை' : 'Admin Dashboard', href: '/admin' }
      ],
      suggestions: [
        { en: 'All 38 district offices', ta: '38 மாவட்ட அலுவலகங்கள்' },
        { en: 'State helpline numbers', ta: 'மாநில உதவி எண்கள்' }
      ]
    };
  }

  // 12. Scheme keyword match
  const matchedScheme = SCHEMES.find((s) =>
    q.split(/\s+/).filter((w) => w.length > 3).some((w) => `${s.titleEn} ${s.titleTa} ${s.summaryEn} ${s.summaryTa}`.toLowerCase().includes(w))
  );
  if (matchedScheme) {
    return {
      matchedTopic: matchedScheme.id,
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `${matchedScheme.titleTa}\n• பயன்: ${matchedScheme.benefitTa}\n• சுருக்கம்: ${matchedScheme.summaryTa}`
        : `${matchedScheme.titleEn}\n• Benefit: ${matchedScheme.benefitEn}\n• Summary: ${matchedScheme.summaryEn}`,
      citations: [
        { label: isTa ? 'நலத்திட்டங்கள் பக்கம்' : 'Schemes & Finder', href: '/schemes' },
        { label: isTa ? matchedScheme.applyLabelTa : matchedScheme.applyLabelEn, href: matchedScheme.applyUrl, external: true }
      ],
      suggestions: [
        { en: 'Reader’s allowance 2× and AI devices subsidy', ta: 'வாசிப்பாளர் உதவி 2× & AI உபகரண மானியம்' },
        { en: 'How to file a complaint?', ta: 'புகார் பதிவு செய்வது எப்படி?' }
      ]
    };
  }

  // Fallback
  return {
    matchedTopic: 'help',
    mode: 'verified-local-kb',
    externalLlmUsed: false,
    answer: isTa
      ? `என்னிடம் திறன்துணை தமிழ்நாடு தளத்தின் சரிபார்க்கப்பட்ட தரவுத்தளத்திலிருந்து மட்டுமே பதில்கள் உள்ளன. கீழ்க்காணும் தலைப்புகளில் கேள்விகள் கேளுங்கள்:\n• மாவட்ட ஆட்சியர் / DDAWO / SP மின்னஞ்சல்கள் (38 மாவட்டங்கள்)\n• நலத்திட்டங்கள், நிராமயா காப்பீடு & 2026 அரசாணைகள்\n• UDID புள்ளிவிவரம் & 21 RPwD வகைகள்\n• புகார் பதிவு விதிகள் (UDID கட்டாயம், WhatsApp, 4/3 அதிகாரிகள்)\n• சட்ட நூலகம், RTI & உச்ச நீதிமன்றத் தீர்ப்புகள்\nநேரடி உதவி: 1800-425-0111 | அவசர உதவி: 112.`
      : `I answer strictly from Thiranthunai Tamil Nadu’s verified local knowledge base (zero external tracking or guessing). Try asking about:\n• Collector, DDAWO & SP/COP emails for any of the 38 districts\n• Welfare schemes, Niramaya fees & all 17 verified 2026 G.O.s\n• UDID statistics & the 21 RPwD disabilities\n• Updated complaint routing (mandatory UDID, WhatsApp, 4/3 authority routing)\n• Legal Library, RTI guide & Supreme Court judgments\nToll-Free Helpline: 1800-425-0111 | Emergency: 112.`,
    citations: [
      { label: isTa ? '38 மாவட்டங்கள்' : 'All 38 Districts', href: '/districts' },
      { label: isTa ? 'நலத்திட்டங்கள்' : 'Welfare Schemes', href: '/schemes' },
      { label: isTa ? 'சட்ட நூலகம்' : 'Legal Library', href: '/legal-library' }
    ],
    suggestions: [
      { en: 'Madurai Collector, DDAWO & SP email', ta: 'மதுரை ஆட்சியர், DDAWO & SP மின்னஞ்சல்?' },
      { en: 'Updated complaint form & routing rules', ta: 'புதிய புகார் படிவ விதிகள் என்ன?' },
      { en: 'What are the Niramaya insurance fees?', ta: 'நிராமயா காப்பீட்டுக் கட்டணம் என்ன?' }
    ]
  };
}
