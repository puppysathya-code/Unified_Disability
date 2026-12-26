import { DISTRICTS } from '@/data/districts';
import { RPWD_DISABILITIES } from '@/data/i18n';
import { LEGAL_RECORDS } from '@/data/legalLibrary';
import { SNAPSHOT_2026_ORDERS } from '@/data/orders';
import { SCHEMES } from '@/data/schemes';
import { STATE_COMMISSIONERATE_CC } from '@/lib/complaintRouting';

export interface AssistantCitation {
  label: string;
  href: string;
  external?: boolean;
}

export interface AssistantAnswer {
  answer: string;
  citations: AssistantCitation[];
  matchedTopic: string;
  mode: 'verified-local-kb';
  externalLlmUsed: false;
}

function detectTamil(text: string): boolean {
  return /[\u0B80-\u0BFF]/.test(text);
}

export function answerFromVerifiedKb(rawQuery: string, langHint?: 'en' | 'ta'): AssistantAnswer {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const isTa = langHint === 'ta' || detectTamil(query);

  // 1. Check District Lookup (all 38 districts, English or Tamil)
  const matchedDistrict = DISTRICTS.find(
    (d) => q.includes(d.nameEn.toLowerCase()) || q.includes(d.id.toLowerCase()) || query.includes(d.nameTa)
  );
  if (matchedDistrict && /(email|collector|ddawo|office|contact|phone|address|மின்னஞ்சல்|ஆட்சியர்|அலுவலர்|தொடர்பு|முகவரி|மாவட்டம்)/.test(q + query)) {
    const extras = (matchedDistrict.additionalOffices || [])
      .map((e) => `${isTa ? e.labelTa : e.labelEn}: ${e.email}`)
      .join(' | ');
    return {
      matchedTopic: 'district-contact',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `${matchedDistrict.nameTa} (${matchedDistrict.nameEn}) மாவட்டத்தின் சரிபார்க்கப்பட்ட தொடர்புகள்:\n• மாவட்ட ஆட்சியர் மின்னஞ்சல்: ${matchedDistrict.collectorEmail}\n• DDAWO மின்னஞ்சல்: ${matchedDistrict.email || 'பட்டியலில் இல்லை'}${extras ? `\n• கூடுதல் அலுவலகம்: ${extras}` : ''}\n• தொலைபேசி: ${matchedDistrict.phone || '1800-425-0111 (மாநில உதவி எண்)'}\n• முகவரி: ${matchedDistrict.addressTa}\n• அரசு தளம்: ${matchedDistrict.portal}`
        : `Verified official contacts for ${matchedDistrict.nameEn} (${matchedDistrict.nameTa}) District:\n• District Collector Email: ${matchedDistrict.collectorEmail}\n• DDAWO Email: ${matchedDistrict.email || 'Not listed'}${extras ? `\n• Additional Office: ${extras}` : ''}\n• Phone: ${matchedDistrict.phone || '1800-425-0111 (State Toll-Free)'}\n• Address: ${matchedDistrict.addressEn}\n• Official Portal: ${matchedDistrict.portal}`,
      citations: [
        { label: isTa ? '38 மாவட்ட அடைவு' : '38 Districts Directory', href: '/districts' },
        { label: matchedDistrict.portal, href: matchedDistrict.portal, external: true }
      ]
    };
  }

  // 2. Niramaya Health Insurance
  if (/(niramaya|நிராமயா|insurance|காப்பீடு|national trust|தேசிய அறக்கட்டளை)/.test(q + query)) {
    return {
      matchedTopic: 'niramaya',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `நிராமயா மருத்துவக் காப்பீடு (தேசிய அறக்கட்டளை):\n• தகுதி: ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மாற்றுத்திறன், பல்வகை மாற்றுத்திறன்.\n• கட்டாய முதல் படி: swavlambancard.gov.in தளத்தில் UDID Data Sharing Consent வழங்க வேண்டும்.\n• புதிய பதிவுக் கட்டணம்: Non-BPL ₹500 | BPL ₹250 | சட்டப்பூர்வப் பாதுகாவலர் ₹0.\n• புதுப்பித்தல் கட்டணம்: Non-BPL ₹250 | BPL ₹50 | சட்டப்பூர்வப் பாதுகாவலர் ₹0.`
        : `Niramaya Health Insurance (The National Trust):\n• Eligible groups: Autism, Cerebral Palsy, Intellectual Disability, and Multiple Disabilities.\n• Mandatory first step: Enable UDID Data Sharing Consent on swavlambancard.gov.in.\n• New Enrolment Fee: Non-BPL ₹500 | BPL ₹250 | Legal Guardian ₹0.\n• Renewal Fee: Non-BPL ₹250 | BPL ₹50 | Legal Guardian ₹0.`,
      citations: [
        { label: isTa ? 'நிராமயா வழிகாட்டி & கட்டணக் கணிப்பான்' : 'Niramaya Guide & Fee Calculator', href: '/niramaya' },
        { label: 'thenationaltrust.in', href: 'https://thenationaltrust.in/auth/Niramaya/HTML/new4.php', external: true }
      ]
    };
  }

  // 3. Free Bus Travel (G.O. 18)
  if (/(bus|travel|pass|பேருந்து|பயணம்|go 18|g\.o\. 18|அரசாணை 18)/.test(q + query)) {
    return {
      matchedTopic: 'free-bus',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `அரசாணை (நிலை) எண்.18 (27-10-2026) — கட்டணமில்லாப் பேருந்துப் பயணம்:\nUDID அட்டை மூலம் அனைத்துவகை மாற்றுத்திறனாளிகள் மற்றும் (தனியாகப் பயணிக்க இயலாதோருக்கு) துணையாளர் ஒருவருக்கு அரசு மாநகர, விரைவு, LSS, டீலக்ஸ், புறநகர் & மலைப்பகுதி சாதாரணப் பேருந்துகளில் (AC நீங்கலாக) இலவசப் பயணம் வழங்கப்படுகிறது.`
        : `G.O. (Ms) No.18 (27-10-2026) — Expanded Free Bus Travel:\nEnables free travel using the UDID Card for ALL Benchmark Disabilities (plus 1 escort where unable to travel alone) across low-floor city/town, Express, LSS, Deluxe, Mofussil, and hill ordinary buses (excluding AC).`,
      citations: [
        { label: 'G.O. (Ms) No.18 Tamil PDF', href: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_18_2026.pdf', external: true },
        { label: isTa ? 'அரசாணைகள் பக்கம்' : 'Live G.O.s', href: '/orders' }
      ]
    };
  }

  // 4. Complaint routing (Sec 7/92, Sec 12 vs Welfare 3-authority)
  if (/(complaint|grievance|abuse|harassment|fir|police|section 92|section 12|புகார்|வன்முறை|காவல்|துன்புறுத்தல்|பிரிவு 92|பிரிவு 12|routing)/.test(q + query)) {
    return {
      matchedTopic: 'complaint-routing',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `திறன்துணை தமிழ்நாடு — தானியங்கிப் புகார் மின்னஞ்சல் வழிமுறை:\n1. வன்முறை/துன்புறுத்தல் (RPwD பிரிவு 7 & 92) & காவல் பாதுகாப்பு/FIR (பிரிவு 12): 4 அதிகாரிகளுக்கு நேரடி TO — காவல் நிலையம், மாவட்ட ஆட்சியர், DDAWO, மாவட்ட SP/COP (CC: ${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\n2. பாகுபாடு, அணுகல்தன்மை, நலத்திட்டம், UDID, உதவி உபகரணம்: 3 அதிகாரிகளுக்கு நேரடி TO — DDAWO, மாவட்ட ஆட்சியர், மாநில ஆணையரகம் (${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\nஅவசர உதவிக்கு எப்போதும் 112 அழைக்கவும்.`
        : `Thiranthunai Tamil Nadu — Automatic Complaint Email Routing:\n1. Violence / Harassment / Neglect (RPwD Sec. 7 & 92) & Police Protection / FIR (Sec. 12): direct TO to 4 authorities — Police Station, District Collector, DDAWO, and District SP/COP (CC: ${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\n2. Discrimination, Accessibility, Welfare Scheme, UDID, or Assistive Device: direct TO to 3 authorities — DDAWO, District Collector, and State Commissionerate (${STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}).\nFor emergencies, call 112 immediately.`,
      citations: [
        { label: isTa ? 'புகார் பதிவுப் படிவம்' : 'Open Complaint Form', href: '/grievance' },
        { label: isTa ? 'காவல் நிலைய மின்னஞ்சல் அடைவு' : 'Police Directory', href: '/police' }
      ]
    };
  }

  // 5. RTI guidance
  if (/(rti|information act|தகவல் அறியும்)/.test(q + query)) {
    const rti = LEGAL_RECORDS.find((r) => r.id === 'rti-act-2005-tn')!;
    return {
      matchedTopic: 'rti',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: isTa
        ? `${rti.titleTa}\n• ${rti.keyHighlightsTa.join('\n• ')}\nசட்ட நூலகப் பக்கத்தில் உடனடித் தமிழ்/ஆங்கில RTI விண்ணப்ப மாதிரியை உருவாக்கி நகலெடுக்கலாம்.`
        : `${rti.titleEn}\n• ${rti.keyHighlightsEn.join('\n• ')}\nUse the interactive RTI Template Builder inside the Legal Library to generate a copy-ready application.`,
      citations: [
        { label: isTa ? 'சட்ட நூலகம் & RTI உருவாக்கி' : 'Legal Library & RTI Builder', href: '/legal-library' },
        { label: 'tnsic.gov.in', href: 'https://www.tnsic.gov.in/', external: true }
      ]
    };
  }

  // 6. Reader's Allowance / AI devices / Dwarfism scooter
  if (/(reader|வாசிப்பாளர்|vr|ai device|scooter|ஸ்கூட்டர்|dwarf|உயரம் குறைந்த)/.test(q + query)) {
    const highlights = SNAPSHOT_2026_ORDERS.filter((g) => ['wda_t_25_2026', 'wda_t_22_2026', 'wda_t_19_2026', 'wda_t_17_2026'].includes(g.id));
    return {
      matchedTopic: '2026-flagship-gos',
      mode: 'verified-local-kb',
      externalLlmUsed: false,
      answer: highlights
        .map((h) => `• ${isTa ? h.goNumberTa || h.goNumber : h.goNumber} (${h.date}): ${isTa ? h.descriptionTa || h.descriptionEn : h.descriptionEn}`)
        .join('\n'),
      citations: highlights.map((h) => ({
        label: h.goNumber,
        href: h.pdfUrl,
        external: true
      }))
    };
  }

  // 7. 21 Disabilities list
  if (/(21|disabilities|rpwd|வகைகள்|மாற்றுத்திறன்)/.test(q + query)) {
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
      ]
    };
  }

  // 8. Generic keyword match across SCHEMES + LEGAL_RECORDS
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
      ]
    };
  }

  // Fallback: honest verified-KB guide
  return {
    matchedTopic: 'help',
    mode: 'verified-local-kb',
    externalLlmUsed: false,
    answer: isTa
      ? `என்னிடம் சரிபார்க்கப்பட்ட தமிழ்நாடு மாற்றுத்திறனாளிகள் தரவுத்தளத்திலிருந்து மட்டுமே பதில்கள் உள்ளன. பின்வரும் கேள்விகளை முயற்சிக்கவும்:\n• "மதுரை ஆட்சியர் மற்றும் DDAWO மின்னஞ்சல் என்ன?"\n• "நிராமயா காப்பீட்டுக் கட்டணம் என்ன?"\n• "இலவசப் பேருந்து அரசாணை 18 விவரம்"\n• "21 மாற்றுத்திறன் வகைகள்"\n• "RTI விண்ணப்பிப்பது எப்படி?"\n• "வன்முறைப் புகார் எந்த அதிகாரிகளுக்குச் செல்லும்?"\nநேரடி உதவிக்கு: 1800-425-0111 | அவசர உதவி: 112.`
      : `I answer strictly from Thiranthunai Tamil Nadu’s verified local knowledge base (zero unverified speculation). Try asking:\n• "What are Madurai Collector and DDAWO emails?"\n• "What are the Niramaya insurance fees?"\n• "Free bus travel G.O. 18 details"\n• "List the 21 RPwD disabilities"\n• "How do I file an RTI?"\n• "Who receives a Section 92 abuse complaint?"\nState Toll-Free Helpline: 1800-425-0111 | Emergency: 112.`,
    citations: [
      { label: isTa ? '38 மாவட்டங்கள்' : 'All 38 Districts', href: '/districts' },
      { label: isTa ? 'நலத்திட்டங்கள்' : 'Welfare Schemes', href: '/schemes' },
      { label: isTa ? 'சட்ட நூலகம்' : 'Legal Library', href: '/legal-library' }
    ]
  };
}
