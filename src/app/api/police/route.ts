import { NextRequest, NextResponse } from 'next/server';
import rawPolice from '@/data/police_stations.json';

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
  sectionCode: string;
  unitName: string;
  unitType: 'district' | 'city' | 'railway';
  officers: PoliceOfficer[];
  stations: PoliceStation[];
}

interface PoliceStore {
  sourceUrl: string;
  fetchedAt: string;
  totals: {
    units: number;
    districts: number;
    cities: number;
    railways: number;
    officers: number;
    officersWithEmail: number;
    stations: number;
    stationsWithEmail: number;
  };
  units: PoliceUnit[];
}

const store = rawPolice as unknown as PoliceStore;

function csvEscape(v: string | number): string {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function cleanText(s: string): string {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const tab = sp.get('tab') === 'officers' ? 'officers' : 'stations';
  const unitFilter = (sp.get('unit') || '').trim();
  const typeFilter = (sp.get('type') || 'all').trim().toLowerCase();
  const query = (sp.get('q') || '').trim().toLowerCase();
  const onlyEmail = sp.get('onlyEmail') === '1';
  const format = (sp.get('format') || 'json').toLowerCase();
  const allowedLimits = new Set([10, 20, 50, 100, 250]);
  const rawLimit = Number(sp.get('limit') || 20);
  const limit = allowedLimits.has(rawLimit) ? rawLimit : 20;
  const requestedPage = Math.max(1, Number(sp.get('page') || 1) || 1);

  const unitOptions = store.units
    .filter((u) => typeFilter === 'all' || u.unitType === typeFilter)
    .map((u) => ({
      id: u.id,
      unitName: u.unitName,
      unitType: u.unitType,
      stationCount: u.stations.length,
      stationEmailCount: u.stations.filter((s) => s.email.includes('@')).length,
      officerCount: u.officers.length
    }));

  const selectedUnits = store.units.filter((u) => {
    if (typeFilter !== 'all' && u.unitType !== typeFilter) return false;
    if (unitFilter && u.unitName.toLowerCase() !== unitFilter.toLowerCase()) return false;
    return true;
  });

  if (tab === 'officers') {
    const flat = selectedUnits.flatMap((u) =>
      u.officers.map((o) => ({
        unitName: u.unitName,
        unitType: u.unitType,
        rank: cleanText(o.rank),
        officer: cleanText(o.officer),
        place: cleanText(o.place),
        contact: cleanText(o.contact),
        email: cleanText(o.email)
      }))
    );

    const filtered = flat.filter((o) => {
      if (onlyEmail && !o.email.includes('@')) return false;
      if (!query) return true;
      return `${o.unitName} ${o.rank} ${o.officer} ${o.place} ${o.contact} ${o.email}`
        .toLowerCase()
        .includes(query);
    });

    if (format === 'csv') {
      const header = 'District/Unit,Rank,Officer Name,Place,Contact Number,Email';
      const lines = filtered.map((o) =>
        [o.unitName, o.rank, o.officer, o.place, o.contact, o.email].map(csvEscape).join(',')
      );
      return new NextResponse(`${header}\r\n${lines.join('\r\n')}`, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="tn-police-officers-emails.csv"',
          'Cache-Control': 'no-store'
        }
      });
    }

    const totalRecords = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / limit));
    const page = Math.min(requestedPage, totalPages);
    const start = (page - 1) * limit;

    return NextResponse.json({
      sourceUrl: store.sourceUrl,
      fetchedAt: store.fetchedAt,
      totals: store.totals,
      tab,
      unitOptions,
      totalRecords,
      withEmailCount: filtered.filter((o) => o.email.includes('@')).length,
      totalPages,
      page,
      limit,
      rows: filtered.slice(start, start + limit)
    });
  }

  // Police Stations tab
  const flat = selectedUnits.flatMap((u) =>
    u.stations.map((s) => ({
      unitName: u.unitName,
      unitType: u.unitType,
      subDivision: cleanText(s.subDivision),
      station: cleanText(s.station),
      officer: cleanText(s.officer),
      landline: cleanText(s.landline),
      mobile: cleanText(s.mobile),
      email: cleanText(s.email)
    }))
  );

  const filtered = flat.filter((s) => {
    if (onlyEmail && !s.email.includes('@')) return false;
    if (!query) return true;
    return `${s.unitName} ${s.subDivision} ${s.station} ${s.officer} ${s.landline} ${s.mobile} ${s.email}`
      .toLowerCase()
      .includes(query);
  });

  if (format === 'csv') {
    const header = 'District/Unit,Sub-Division,Police Station,Officer Name,Landline,Mobile,Email';
    const lines = filtered.map((s) =>
      [s.unitName, s.subDivision, s.station, s.officer, s.landline, s.mobile, s.email]
        .map(csvEscape)
        .join(',')
    );
    const fname = unitFilter
      ? `tn-police-${unitFilter.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-stations.csv`
      : 'tn-police-all-stations-emails.csv';
    return new NextResponse(`${header}\r\n${lines.join('\r\n')}`, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fname}"`,
        'Cache-Control': 'no-store'
      }
    });
  }

  const totalRecords = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / limit));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * limit;

  return NextResponse.json({
    sourceUrl: store.sourceUrl,
    fetchedAt: store.fetchedAt,
    totals: store.totals,
    tab,
    unitOptions,
    totalRecords,
    withEmailCount: filtered.filter((s) => s.email.includes('@')).length,
    totalPages,
    page,
    limit,
    rows: filtered.slice(start, start + limit)
  });
}
