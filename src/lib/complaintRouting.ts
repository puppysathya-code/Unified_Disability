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
export const WELFARE_THREE_CATEGORIES = [
  'discrimination',
  'accessibility',
  'scheme',
  'udid',
  'device'
] as const;

export type PriorityComplaintCategory = (typeof PRIORITY_COMPLAINT_CATEGORIES)[number];
export type WelfareThreeCategory = (typeof WELFARE_THREE_CATEGORIES)[number];
export type RoutingMode = 'police-4' | 'welfare-3' | 'standard';

export function isPriorityComplaintCategory(complaintType: string): boolean {
  return (PRIORITY_COMPLAINT_CATEGORIES as readonly string[]).includes(complaintType);
}

export function isWelfareThreeCategory(complaintType: string): boolean {
  return (WELFARE_THREE_CATEGORIES as readonly string[]).includes(complaintType);
}

export function getRoutingMode(complaintType: string): RoutingMode {
  if (isPriorityComplaintCategory(complaintType)) return 'police-4';
  if (isWelfareThreeCategory(complaintType)) return 'welfare-3';
  return 'standard';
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
  routingMode: RoutingMode;
  priorityTrigger: boolean;
  welfareThreeTrigger: boolean;
  policeStationEmails: string[];
  collectorEmail: string | null;
  ddawoEmails: string[];
  stateCommissionerateEmails: string[];
  spEmails: string[];
  toRecipients: string[];
  ccRecipients: string[];
  allFourReady: boolean;
  allThreeWelfareReady: boolean;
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

  const routingMode = getRoutingMode(complaintType);
  const priorityTrigger = routingMode === 'police-4';
  const welfareThreeTrigger = routingMode === 'welfare-3';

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

  const stateCommissionerateEmails = STATE_COMMISSIONERATE_CC.map((c) => c.email);

  // For multi-unit districts (e.g., Madurai Rural SP + Madurai City COP),
  // prioritize the SP/COP matching the selected station's unit first, while still mapping all district SP/COP emails.
  const orderedSp = [...spOfficers].sort((a, b) => {
    const aMatch = stationUnitName && a.unitName.toLowerCase() === stationUnitName.toLowerCase() ? 0 : 1;
    const bMatch = stationUnitName && b.unitName.toLowerCase() === stationUnitName.toLowerCase() ? 0 : 1;
    return aMatch - bMatch;
  });
  const spEmails = Array.from(new Set(orderedSp.map((o) => cleanEmail(o.email)).filter(Boolean)));

  const validStateCc = Array.from(new Set(selectedStateCcEmails.map(cleanEmail).filter(Boolean)));
  const validOptionalSpCc = Array.from(new Set(selectedOptionalSpEmails.map(cleanEmail).filter(Boolean)));

  const allFourReady =
    policeStationEmails.length > 0 &&
    !!collectorEmail &&
    ddawoEmails.length > 0 &&
    spEmails.length > 0;

  const allThreeWelfareReady =
    ddawoEmails.length > 0 &&
    !!collectorEmail &&
    stateCommissionerateEmails.length > 0;

  if (routingMode === 'police-4') {
    // RPwD Sec. 7 & 92 OR Sec. 12: ALL 4 authorities routed directly into TO.
    const toRecipients = Array.from(
      new Set([
        ...policeStationEmails,
        ...(collectorEmail ? [collectorEmail] : []),
        ...ddawoEmails,
        ...spEmails
      ])
    );
    const ccRecipients = validStateCc.filter((em) => !toRecipients.includes(em));
    return {
      routingMode,
      priorityTrigger: true,
      welfareThreeTrigger: false,
      policeStationEmails,
      collectorEmail,
      ddawoEmails,
      stateCommissionerateEmails,
      spEmails,
      toRecipients,
      ccRecipients,
      allFourReady,
      allThreeWelfareReady
    };
  }

  if (routingMode === 'welfare-3') {
    // Discrimination (Sec. 3), Accessibility, Welfare Scheme, UDID, Assistive Device:
    // Auto-route directly to ALL 3 welfare authorities in TO:
    // 1. DDAWO, 2. District Collector, 3. State Commissionerate (scd.tn@nic.in, scdatn@gmail.com).
    const toRecipients = Array.from(
      new Set([
        ...ddawoEmails,
        ...(collectorEmail ? [collectorEmail] : []),
        ...stateCommissionerateEmails
      ])
    );
    const ccRecipients = validOptionalSpCc.filter((em) => !toRecipients.includes(em));
    return {
      routingMode,
      priorityTrigger: false,
      welfareThreeTrigger: true,
      policeStationEmails,
      collectorEmail,
      ddawoEmails,
      stateCommissionerateEmails,
      spEmails,
      toRecipients,
      ccRecipients,
      allFourReady,
      allThreeWelfareReady
    };
  }

  // Standard routing: Police Station, Collector, DDAWO in TO; State Commissionerate + selected SP/COP in CC.
  const toRecipients = Array.from(
    new Set([
      ...policeStationEmails,
      ...(collectorEmail ? [collectorEmail] : []),
      ...ddawoEmails
    ])
  );
  const ccRecipients = Array.from(new Set([...validStateCc, ...validOptionalSpCc])).filter(
    (em) => !toRecipients.includes(em)
  );
  return {
    routingMode,
    priorityTrigger: false,
    welfareThreeTrigger: false,
    policeStationEmails,
    collectorEmail,
    ddawoEmails,
    stateCommissionerateEmails,
    spEmails,
    toRecipients,
    ccRecipients,
    allFourReady,
    allThreeWelfareReady
  };
}
