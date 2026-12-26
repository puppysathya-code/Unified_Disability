import { NextRequest, NextResponse } from 'next/server';
import { answerFromVerifiedKb } from '@/lib/assistantEngine';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: { question?: string; lang?: 'en' | 'ta' };
  try {
    body = (await req.json()) as { question?: string; lang?: 'en' | 'ta' };
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const question = String(body.question || '').trim().slice(0, 600);
  if (!question) {
    return NextResponse.json({ ok: false, error: 'question is required' }, { status: 400 });
  }

  const lang = body.lang === 'ta' ? 'ta' : body.lang === 'en' ? 'en' : undefined;
  const result = answerFromVerifiedKb(question, lang);

  return NextResponse.json(
    {
      ok: true,
      ...result
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
