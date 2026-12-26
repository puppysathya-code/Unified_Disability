import { NextRequest, NextResponse } from 'next/server';
import { BASE_UDID_PAYLOAD, UdidPayload } from '@/data/udid';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get('refresh') === '1';
  let portalReachable = false;
  let portalLastModified: string | null = null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(BASE_UDID_PAYLOAD.sourceUrls.dashboardChart, {
      method: 'HEAD',
      signal: controller.signal,
      ...(forceRefresh ? { cache: 'no-store' as const } : { next: { revalidate: 600 } })
    });
    clearTimeout(timer);
    portalReachable = res.ok;
    portalLastModified = res.headers.get('last-modified');
  } catch {
    portalReachable = false;
  }

  const payload: UdidPayload = {
    ...BASE_UDID_PAYLOAD,
    sourceStatus: portalReachable ? 'live-verified' : 'snapshot',
    portalReachable,
    portalLastModified,
    checkedAt: new Date().toISOString()
  };

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': forceRefresh ? 'no-store' : 'public, s-maxage=600, stale-while-revalidate=300'
    }
  });
}
