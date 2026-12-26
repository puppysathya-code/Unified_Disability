import type { District } from '@/data/districts';

export const STATE_COMMISSIONERATE_CC = [
  {
    email: 'scd.tn@nic.in',
    labelEn: 'State Commissionerate for Welfare of the Differently Abled (NIC)',
    labelTa: 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம் (NIC)'
  },
  {
    email: 'scdatn@gmail.com',
    labelEn: 'State Commissionerate for Welfare of the Differently Abled (Gmail)',
    labelTa: 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம் (Gmail)'
  }
] as const;

export const PRIORITY_COMPLAINT_CATEGORIES = ['protection', 'legal'] as const;

export type PriorityComplaintCategory = (typeof PRIORITY_COMPLAINT_CATEGORIES)[number];

export function isPriorityComplaintCategory(complaintType: string): boolean {
  return (PRIORITY_COMPLAINT_CATEGORIES as readonly string[]).includes(complaintType);
}

export function getPoliceUnitsForDistrict(districtId: string, nameEn: string): string[] {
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
  const units = [primary];
  if (districtId === 'chennai') {
    units.push('AVADI CITY', 'TAMBARAM CITY');
  }
  if (['coimbatore', 'madurai', 'salem', 'tirunelveli', 'tiruppur', 'tiruchirappalli'].includes(districtId)) {
    units.push(`${primary} CITY`);
  }
  return units;
}

export function isDistrictSpOrCopRank(rank: string): boolean {
  const rankStr = String(rank || '');
  return (
    /SUPERINTENDENT OF POLICE\s*[-–\uFFFD]?\s*SP\b|COMMISSIONER OF POLICE\s*[-–]?\s*COP\b/i.test(rankStr) &&
    !/ADDITIONAL|DEPUTY|ASSISTANT/i.test(rankStr)
  );
}

export interface MappedSpOfficer {
  unitName: string;
  rank: string;
  officer: string;
  place: string;
  contact: string;
  email: string;
}

export interface AuthorityRoutingResult {
  priorityTrigger: boolean;
  policeStationEmails: string[];
  collectorEmail: string | null;
  ddawoEmails: string[];
  spEmails: string[];
  toRecipients: string[];
  ccRecipients: string[];
  allFourReady: boolean;
}

export function resolveAuthorityEmails(params: {
  district: District | null;
  stationEmail?: string | null;
  stationUnitName?: string | null;
  spOfficers: MappedSpOfficer[];
  complaintType: string;
  selectedOptionalSpEmails: string[];
  selectedStateCcEmails: string[];
}): AuthorityRoutingResult {
  const {
    district,
    stationEmail,
    stationUnitName,
    spOfficers,
    complaintType,
    selectedOptionalSpEmails,
    selectedStateCcEmails
  } = params;

  const priorityTrigger = isPriorityComplaintCategory(complaintType);
  const cleanEmail = (v?: string | null) => {
    const t = String(v || '').trim();
    return t.includes('@') ? t : '';
  };

  const stEmail = cleanEmail(stationEmail);
  const policeStationEmails = stEmail ? [stEmail] : [];

  const collectorEmail = cleanEmail(district?.collectorEmail) || null;

  const ddawoList: string[] = [];
  const mainDdawo = cleanEmail(district?.email);
  if (mainDdawo) ddawoList.push(mainDdawo);
  for (const extra of district?.additionalOffices || []) {
    const ex = cleanEmail(extra.email);
    if (ex) ddawoList.push(ex);
  }
  const ddawoEmails = Array.from(new Set(ddawoList));

  // For multi-unit districts (e.g., Madurai Rural SP + Madurai City COP),
  // prioritize the SP/COP matching the selected station's unit first, while still mapping all district SP/COP emails.
  const orderedSp = [...spOfficers].sort((a, b) => {
    const aMatch = stationUnitName && a.unitName.toLowerCase() === stationUnitName.toLowerCase() ? 0 : 1;
    const bMatch = stationUnitName && b.unitName.toLowerCase() === stationUnitName.toLowerCase() ? 0 : 1;
    return aMatch - bMatch;
  });
  const spEmails = Array.from(new Set(orderedSp.map((o) => cleanEmail(o.email)).filter(Boolean)));

  const baseTo = [
    ...policeStationEmails,
    ...(collectorEmail ? [collectorEmail] : []),
    ...ddawoEmails
  ];

  const validStateCc = Array.from(new Set(selectedStateCcEmails.map(cleanEmail).filter(Boolean)));
  const validOptionalSpCc = Array.from(new Set(selectedOptionalSpEmails.map(cleanEmail).filter(Boolean)));

  if (priorityTrigger) {
    // Priority trigger (RPwD Sec. 7 & 92 OR Sec. 12): ALL 4 authorities routed directly into TO.
    const toRecipients = Array.from(new Set([...baseTo, ...spEmails]));
    const ccRecipients = validStateCc.filter((em) => !toRecipients.includes(em));
    return {
      priorityTrigger: true,
      policeStationEmails,
      collectorEmail,
      ddawoEmails,
      spEmails,
      toRecipients,
      ccRecipients,
      allFourReady:
        policeStationEmails.length > 0 &&
        !!collectorEmail &&
        ddawoEmails.length > 0 &&
        spEmails.length > 0
    };
  }

  // Standard routing: Police Station, Collector, DDAWO in TO; State Commissionerate + selected SP/COP in CC.
  const toRecipients = Array.from(new Set(baseTo));
  const ccRecipients = Array.from(new Set([...validStateCc, ...validOptionalSpCc])).filter(
    (em) => !toRecipients.includes(em)
  );
  return {
    priorityTrigger: false,
    policeStationEmails,
    collectorEmail,
    ddawoEmails,
    spEmails,
    toRecipients,
    ccRecipients,
    allFourReady:
      policeStationEmails.length > 0 &&
      !!collectorEmail &&
      ddawoEmails.length > 0 &&
      spEmails.length > 0
  };
}
