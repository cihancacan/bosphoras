import { handleMeasurement, measurementConfigured } from '@/lib/measurement/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  return Response.json({ enabled: measurementConfigured() }, { headers: { 'Cache-Control': 'no-store' } });
}
export const POST = handleMeasurement;
