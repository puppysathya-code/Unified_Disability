import { NextRequest, NextResponse } from 'next/server';
import rawSnapshot from '@/data/udid_tn_aggregated.json';

export const dynamic = 'force-dynamic';

// Compact tuple: [district, disability, ageGroup, male, female, other, total]
export type RawAggRow = [string, string, string, number, number, number, number];

interface CachedStore {
  source: 'live' | 'snapshot';
  fetchedAt: string;
  dataAsOfDate: string;
  rows: RawAggRow[];
}

const snapshot = rawSnapshot as unknown as {
  fetchedAt: string;
  dataAsOfDate: string;
  rows: RawAggRow[];
};

let memoryCache: CachedStore = {
  source: 'snapshot',
  fetchedAt: snapshot.fetchedAt,
  dataAsOfDate: snapshot.dataAsOfDate,
  rows: snapshot.rows
};

const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes
let lastLiveAttemptMs = 0;

async function refreshFromSwavlamban(): Promise<boolean> {
  lastLiveAttemptMs = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    const res = await fetch('https://swavlambancard.gov.in/api/rest/getDashboarddata', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({}),
      cache: 'no-store'
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const json = (await res.json()) as { _result?: Record<string, unknown>[] };
    const all = json._result || [];
    const tnRows: RawAggRow[] = all
      .filter((r) => String(r.state_name || '').trim().toLowerCase() === 'tamil nadu')
      .map((r) => [
        String(r.district_name || '').trim(),
        String(r.disability_type_name || '').trim(),
        String(r.age_group || '').trim(),
        Number(r.total_male_count || 0),
        Number(r.total_female_count || 0),
        Number(r.total_other_count || 0),
        Number(r.total_count || 0)
      ]);
    if (tnRows.length > 1000) {
      memoryCache = {
        source: 'live',
        fetchedAt: new Date().toISOString(),
        dataAsOfDate: memoryCache.dataAsOfDate,
        rows: tnRows
      };
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const AGE_ORDER = ['0-6', '6-15', '15-35', '35-60', '60-80', '80+'];

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const forceRefresh = sp.get('refresh') === '1';

  if (forceRefresh || (Date.now() - lastLiveAttemptMs > CACHE_TTL_MS && memoryCache.source !== 'live')) {
    if (forceRefresh) {
      await refreshFromSwavlamban();
    }
  }

  const districtFilter = (sp.get('district') || '').trim();
  const disabilityFilter = (sp.get('disability') || '').trim();
  const ageFilter = (sp.get('ageGroup') || '').trim();
  const format = (sp.get('format') || 'json').toLowerCase();
  const allowedLimits = new Set([5, 10, 15, 20, 50, 100]);
  const rawLimit = Number(sp.get('limit') || 10);
  const limit = allowedLimits.has(rawLimit) ? rawLimit : 10;
  const requestedPage = Math.max(1, Number(sp.get('page') || 1) || 1);

  // Build option lists from all Tamil Nadu rows
  const allDistricts = Array.from(new Set(memoryCache.rows.map((r) => r[0]))).sort((a, b) => a.localeCompare(b));
  const allDisabilities = Array.from(new Set(memoryCache.rows.map((r) => r[1]))).sort((a, b) => a.localeCompare(b));
  const allAgeGroups = Array.from(new Set(memoryCache.rows.map((r) => r[2]))).sort((a, b) => {
    const ia = AGE_ORDER.indexOf(a);
    const ib = AGE_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  // Filter rows
  const filtered = memoryCache.rows.filter((r) => {
    if (districtFilter && r[0].toLowerCase() !== districtFilter.toLowerCase()) return false;
    if (disabilityFilter && r[1].toLowerCase() !== disabilityFilter.toLowerCase()) return false;
    if (ageFilter && r[2] !== ageFilter) return false;
    return true;
  });

  // Totals for current filter + disability breakdown
  let male = 0;
  let female = 0;
  let other = 0;
  let total = 0;
  const byDisability = new Map<string, number>();

  for (const r of filtered) {
    male += r[3];
    female += r[4];
    other += r[5];
    total += r[6];
    byDisability.set(r[1], (byDisability.get(r[1]) || 0) + r[6]);
  }

  // CSV export mode (matches official Generate CSV button)
  if (format === 'csv') {
    const header = 'State Name,District Name,Disability,Age Group,Male,Female,Other,Total';
    const lines = filtered.map((r) =>
      ['Tamil Nadu', r[0], r[1], r[2], r[3], r[4], r[5], r[6]].map(csvEscape).join(',')
    );
    lines.push(['', '', '', 'Total', male, female, other, total].map(csvEscape).join(','));
    const csv = `${header}\r\n${lines.join('\r\n')}`;
    const fname = districtFilter
      ? `udid-tamil-nadu-${districtFilter.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`
      : 'udid-tamil-nadu-aggregated-data.csv';
    return new NextResponse(csv, {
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
  const pageRows = filtered.slice(start, start + limit).map((r) => ({
    stateName: 'Tamil Nadu',
    districtName: r[0],
    disability: r[1],
    ageGroup: r[2],
    male: r[3],
    female: r[4],
    other: r[5],
    total: r[6]
  }));

  const topDisabilities = Array.from(byDisability.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return NextResponse.json({
    source: memoryCache.source,
    fetchedAt: memoryCache.fetchedAt,
    dataAsOfDate: memoryCache.dataAsOfDate,
    sourceUrl: 'https://swavlambancard.gov.in/dashboardchart',
    totalRecords,
    totalPages,
    page,
    limit,
    totals: { male, female, other, total },
    options: {
      districts: allDistricts,
      disabilities: allDisabilities,
      ageGroups: allAgeGroups
    },
    topDisabilities,
    rows: pageRows
  });
}
