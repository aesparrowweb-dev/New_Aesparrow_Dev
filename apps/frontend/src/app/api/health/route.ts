import { NextResponse } from 'next/server';

/** Frontend container liveness probe (used by Docker healthcheck). */
export function GET() {
  return NextResponse.json({ status: 'ok', service: 'frontend' });
}
