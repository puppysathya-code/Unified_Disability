import { NextRequest, NextResponse } from 'next/server';
import { DISTRICTS } from '@/data/districts';
import rawPolice from '@/data/police_stations.json';
import {
  STATE_COMMISSIONERATE_CC,
  getPoliceUnitsForDistrict,
  isDistrictSpOrCopRank,
  resolveAuthorityEmails,
  type MappedSpOfficer
} from '@/lib/complaintRouting';

export const dynamic = 'force-dynamic';

interface PoliceOfficer {
  rank: string;
  officer: string;
  place: string;
  contact: string;
  email: string;
}

interface PoliceStation {
  subDivision: string;
  station: string;
  officer: string;
  landline: string;
  mobile: string;
  email: string;
}

interface PoliceUnit {
  id: string;
  unitName: string;
  officers: PoliceOfficer[];
  stations: PoliceStation[];
}

interface PoliceStore {
  units: PoliceUnit[];
}

const store = rawPolice as unknown as PoliceStore;

interface DispatchRequestBody {
  districtId?: string;
  stationUnitName?: string;
  stationName?: string;
  complaintType?: string;
  selectedOptionalSpEmails?: string[];
  selectedStateCcEmails?: string[];
}

export async function POST(req: NextRequest) {
  let body: DispatchRequestBody;
  try {
    body = (await req.json()) as DispatchRequestBody;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const districtId = String(body.districtId || '').trim();
  const complaintType = String(body.complaintType || '').trim();
  const stationUnitName = String(body.stationUnitName || '').trim();
  const stationName = String(body.stationName || '').trim();

  const district = DISTRICTS.find((d) => d.id === districtId);
  if (!district) {
    return NextResponse.json({ ok: false, error: 'Invalid or missing districtId' }, { status: 400 });
  }

  const unitNames = getPoliceUnitsForDistrict(district.id, district.nameEn).map((u) => u.toLowerCase());
  const matchedUnits = store.units.filter((u) => unitNames.includes(u.unitName.toLowerCase()));

  let matchedStation: { unitName: string; station: PoliceStation } | null = null;
  if (stationName) {
    for (const u of matchedUnits) {
      if (stationUnitName && u.unitName.toLowerCase() !== stationUnitName.toLowerCase()) continue;
      const found = u.stations.find((s) => s.station.toLowerCase() === stationName.toLowerCase());
      if (found) {
        matchedStation = { unitName: u.unitName, station: found };
        break;
      }
    }
  }

  const seenSp = new Set<string>();
  const spOfficers: MappedSpOfficer[] = [];
  for (const u of matchedUnits) {
    for (const o of u.officers) {
      const em = String(o.email || '').trim().toLowerCase();
      if (!em || !em.includes('@') || seenSp.has(em) || !isDistrictSpOrCopRank(o.rank)) continue;
      seenSp.add(em);
      spOfficers.push({
        unitName: u.unitName,
        rank: o.rank,
        officer: o.officer,
        place: o.place,
        contact: o.contact,
        email: String(o.email).trim()
      });
    }
  }

  const selectedStateCcEmails = Array.isArray(body.selectedStateCcEmails)
    ? body.selectedStateCcEmails
    : STATE_COMMISSIONERATE_CC.map((c) => c.email);

  const selectedOptionalSpEmails = Array.isArray(body.selectedOptionalSpEmails)
    ? body.selectedOptionalSpEmails
    : [];

  const routing = resolveAuthorityEmails({
    district,
    stationEmail: matchedStation?.station.email || null,
    stationUnitName: matchedStation?.unitName || stationUnitName || null,
    spOfficers,
    complaintType,
    selectedOptionalSpEmails,
    selectedStateCcEmails
  });

  const code = district.id.slice(0, 3).toUpperCase();
  const rand = Math.floor(100000 + Math.random() * 900000);
  const referenceId = `TN-PWD-${code}-${rand}`;

  return NextResponse.json({
    ok: true,
    referenceId,
    smtpConfigured: false,
    deliveryMode: 'client-mailto',
    district: {
      id: district.id,
      nameEn: district.nameEn,
      nameTa: district.nameTa
    },
    authorities: {
      policeStation: {
        name: matchedStation?.station.station || null,
        unitName: matchedStation?.unitName || null,
        emails: routing.policeStationEmails
      },
      districtCollector: {
        emails: routing.collectorEmail ? [routing.collectorEmail] : []
      },
      ddawo: {
        emails: routing.ddawoEmails
      },
      stateCommissionerate: {
        emails: routing.stateCommissionerateEmails
      },
      superintendentOfPolice: {
        officers: spOfficers,
        emails: routing.spEmails
      }
    },
    routing
  });
}
