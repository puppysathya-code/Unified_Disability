import { NextRequest, NextResponse } from 'next/server';
import {
  BILINGUAL_ENRICHMENT_BY_FILE,
  classifyGoCategory,
  DEFAULT_YEARS,
  getTnGoUrl,
  GoApiResponse,
  GovOrder,
  parseDateToMs,
  SNAPSHOT_2026_ORDERS
} from '@/data/orders';

export const dynamic = 'force-dynamic';

function decodeHtml(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTnGoHtml(
  html: string,
  edition: 'en' | 'ta'
): { orders: GovOrder[]; availableYears: string[] } {
  const orders: GovOrder[] = [];
  const blocks = html.split(/<div class="Calendar">/i).slice(1);

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const dateMatch = block.match(/<p class="Day">[\s\S]*?(\d{2}-\d{2}-\d{4})/i);
    const titleMatch = block.match(
      /<h4 class="event-name">[\s\S]*?<a[^>]+href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/i
    );
    const detailMatch = block.match(/<p class="event-detail">([\s\S]*?)<\/p>/i);
    if (!titleMatch) continue;

    const rawUrl = titleMatch[1].trim();
    const pdfUrl = rawUrl.startsWith('http')
      ? rawUrl
      : `https://www.tn.gov.in/${rawUrl.replace(/^\/+/, '')}`;
    const filename = (pdfUrl.split('/').pop() || `go_${edition}_${i}`).toLowerCase();
    const rawTitle = decodeHtml(titleMatch[2]);
    const rawDetail = detailMatch ? decodeHtml(detailMatch[1]) : '';
    const enrich = BILINGUAL_ENRICHMENT_BY_FILE[filename];

    orders.push({
      id: filename.replace(/\.pdf$/i, '') || `go_${edition}_${i}`,
      date: dateMatch ? dateMatch[1] : '',
      goNumber: edition === 'en' ? rawTitle : enrich?.goNumberEn || rawTitle,
      goNumberTa: edition === 'ta' ? rawTitle : enrich?.goNumberTa,
      pdfUrl,
      portalEdition: edition,
      descriptionEn: edition === 'en' ? rawDetail : enrich?.descriptionEn || rawDetail,
      descriptionTa: edition === 'ta' ? rawDetail : enrich?.descriptionTa,
      category: classifyGoCategory(`${rawDetail} ${enrich?.descriptionEn || ''}`)
    });
  }

  const yearsSet = new Set<string>();
  const yearRegex = /go\.php\?dep_id=MzU=&year=([A-Za-z0-9=]+)/g;
  let m: RegExpExecArray | null;
  while ((m = yearRegex.exec(html)) !== null) {
    try {
      const decoded = Buffer.from(m[1], 'base64').toString('utf8').trim();
      if (/^\d{4}$/.test(decoded)) yearsSet.add(decoded);
    } catch {
      // ignore invalid base64
    }
  }
  return {
    orders,
    availableYears: Array.from(yearsSet)
  };
}

async function fetchEdition(url: string, forceRefresh: boolean): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'TN-Inclusive-Portal/1.0 (+WCAG-Accessible-Mirror)',
        Accept: 'text/html,application/xhtml+xml'
      },
      ...(forceRefresh ? { cache: 'no-store' as const } : { next: { revalidate: 600 } })
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const yearParam = req.nextUrl.searchParams.get('year') || '2026';
  const year = /^\d{4}$/.test(yearParam) ? yearParam : '2026';
  const forceRefresh = req.nextUrl.searchParams.get('refresh') === '1';

  const sourceUrlEn = getTnGoUrl(year, 'en');
  const sourceUrlTa = getTnGoUrl(year, 'ta');

  const [enHtml, taHtml] = await Promise.all([
    fetchEdition(sourceUrlEn, forceRefresh),
    fetchEdition(sourceUrlTa, forceRefresh)
  ]);

  if (!enHtml && !taHtml) {
    const fallback: GoApiResponse = {
      source: 'snapshot',
      year,
      sourceUrlEn,
      sourceUrlTa,
      sourceUrl: sourceUrlTa,
      fetchedAt: new Date().toISOString(),
      availableYears: DEFAULT_YEARS,
      counts: {
        total: year === '2026' ? SNAPSHOT_2026_ORDERS.length : 0,
        englishPortal: year === '2026' ? SNAPSHOT_2026_ORDERS.filter((o) => o.portalEdition === 'en').length : 0,
        tamilPortal: year === '2026' ? SNAPSHOT_2026_ORDERS.filter((o) => o.portalEdition === 'ta').length : 0
      },
      orders: year === '2026' ? SNAPSHOT_2026_ORDERS : [],
      error: 'Unable to reach tn.gov.in English/Tamil endpoints'
    };
    return NextResponse.json(fallback, { status: 200 });
  }

  const parsedEn = enHtml ? parseTnGoHtml(enHtml, 'en') : { orders: [], availableYears: [] };
  const parsedTa = taHtml ? parseTnGoHtml(taHtml, 'ta') : { orders: [], availableYears: [] };

  // Merge both feeds (dedupe by id) and sort newest-first
  const seen = new Set<string>();
  const merged: GovOrder[] = [];
  for (const item of [...parsedTa.orders, ...parsedEn.orders]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  merged.sort((a, b) => parseDateToMs(b.date) - parseDateToMs(a.date));

  const yearSet = new Set<string>([...parsedEn.availableYears, ...parsedTa.availableYears]);
  const availableYears =
    yearSet.size > 0
      ? Array.from(yearSet).sort((a, b) => Number(b) - Number(a))
      : DEFAULT_YEARS;

  const payload: GoApiResponse = {
    source: 'live',
    year,
    sourceUrlEn,
    sourceUrlTa,
    sourceUrl: sourceUrlTa,
    fetchedAt: new Date().toISOString(),
    availableYears,
    counts: {
      total: merged.length,
      englishPortal: parsedEn.orders.length,
      tamilPortal: parsedTa.orders.length
    },
    orders: merged.length === 0 && year === '2026' ? SNAPSHOT_2026_ORDERS : merged
  };

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': forceRefresh ? 'no-store' : 'public, s-maxage=600, stale-while-revalidate=300'
    }
  });
}
