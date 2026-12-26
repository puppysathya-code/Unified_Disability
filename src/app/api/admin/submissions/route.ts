import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface AdminSubmission {
  id: string;
  submissionType: 'dpo_ngo' | 'scheme_update' | 'legal_update';
  title: string;
  orgType?: string;
  district: string;
  sourceDocument: string;
  description: string;
  contactEmail?: string;
  officialUrl?: string;
  status: 'pending_review' | 'approved' | 'rejected' | 'needs_revision';
  reviewerNote?: string;
  submittedAt: string;
  reviewedAt?: string;
}

const DEFAULT_SAMPLE_QUEUE: AdminSubmission[] = [
  {
    id: 'sub_seed_go25',
    submissionType: 'scheme_update',
    title: 'Reader’s Allowance 2× Update — Verify College Tier FAQ',
    district: 'Statewide',
    sourceDocument: 'G.O. (Ms) No.25 (27-11-2026)',
    description: 'Cross-check district office implementation circulars for undergraduate & postgraduate visually impaired students.',
    officialUrl: 'https://cms.tn.gov.in/cms_migrated/document/GO/wda_t_25_2026.pdf',
    status: 'pending_review',
    submittedAt: '2026-12-26T10:00:00Z'
  },
  {
    id: 'sub_seed_judg2024',
    submissionType: 'legal_update',
    title: 'Rule 15 Mandatory Accessibility Audit Circular (Post Rajive Raturi)',
    district: 'Statewide',
    sourceDocument: 'W.P. (C) No. 243 of 2005',
    description: 'Attach latest state accessibility audit timeline once published by the Commissionerate.',
    officialUrl: 'https://www.sci.gov.in/',
    status: 'pending_review',
    submittedAt: '2026-12-26T11:30:00Z'
  }
];

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      authProtected: false,
      note: 'Demo governance endpoint (stateless serverless). Pair with authenticated database (e.g. Supabase/Postgres) before enabling public production writes.',
      seedQueue: DEFAULT_SAMPLE_QUEUE
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const title = String(body.title || '').trim();
  const district = String(body.district || '').trim();
  const sourceDocument = String(body.sourceDocument || '').trim();

  if (title.length < 3 || !district || !sourceDocument) {
    return NextResponse.json(
      { ok: false, error: 'title, district, and sourceDocument are required' },
      { status: 400 }
    );
  }

  const rawType = String(body.submissionType || 'dpo_ngo');
  const submissionType: AdminSubmission['submissionType'] =
    rawType === 'scheme_update' || rawType === 'legal_update' ? rawType : 'dpo_ngo';

  const record: AdminSubmission = {
    id: `sub_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
    submissionType,
    title: title.slice(0, 180),
    orgType: body.orgType ? String(body.orgType).slice(0, 40) : undefined,
    district: district.slice(0, 80),
    sourceDocument: sourceDocument.slice(0, 120),
    description: String(body.description || '').trim().slice(0, 1000),
    contactEmail: body.contactEmail ? String(body.contactEmail).trim().slice(0, 120) : undefined,
    officialUrl: body.officialUrl ? String(body.officialUrl).trim().slice(0, 240) : undefined,
    status: 'pending_review',
    submittedAt: new Date().toISOString()
  };

  return NextResponse.json({
    ok: true,
    persistedToDatabase: false,
    record
  });
}
