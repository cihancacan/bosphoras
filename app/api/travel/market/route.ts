import { NextResponse, type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export function GET(request: NextRequest) {
  // Same Vercel country header already used by BosAlgo currency selection.
  // Do not infer geography from language or currency and do not set cookies.
  const code = request.headers.get('x-vercel-ip-country')?.trim().toUpperCase();
  const country = code && /^[A-Z]{2}$/.test(code) && !['XX', 'ZZ', 'EU', 'AP'].includes(code) ? code : null;
  return NextResponse.json({ country }, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
