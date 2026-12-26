import { NextRequest, NextResponse } from 'next/server';
import {
  CONTENT_CATEGORIES,
  CONTENT_FIELD_ORDER,
  CONTENT_REGISTRY,
  CONTENT_STATUSES,
  contentRegistryToCsv,
  filterContentRegistry,
  getEffectiveStatus
} from '@/lib/contentRegistry';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get('category') || 'all';
  const status = sp.get('status') || 'all';
  const q = sp.get('q') || '';
  const id = sp.get('id') || '';
  const format = (sp.get('format') || 'json').toLowerCase();

  const filtered = filterContentRegistry(CONTENT_REGISTRY, { category, status, q, id });

  if (format === 'csv') {
    const csv = contentRegistryToCsv(filtered);
    return new NextResponse('\uFEFF' + csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="tn-pwd-content-registry.csv"',
        'Cache-Control': 'no-store'
      }
    });
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const byStatus = { verified: 0, review_due: 0, draft: 0, archived: 0 };
  const byCategory: Record<string, number> = {};
  for (const item of CONTENT_REGISTRY) {
    const st = getEffectiveStatus(item, todayIso);
    byStatus[st] += 1;
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }

  if (id && filtered.length === 0) {
    return NextResponse.json({ ok: false, error: `Record not found for id: ${id}` }, { status: 404 });
  }

  return NextResponse.json(
    {
      ok: true,
      schemaFields: CONTENT_FIELD_ORDER,
      total: CONTENT_REGISTRY.length,
      filteredCount: filtered.length,
      categories: CONTENT_CATEGORIES,
      statuses: CONTENT_STATUSES,
      summary: {
        asOf: todayIso,
        byStatus,
        byCategory
      },
      records: filtered
    },
    {
      headers: {
        'Cache-Control': 'no-store'
      }
    }
  );
}
