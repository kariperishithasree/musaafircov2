import { NextResponse } from 'next/server'
import { getAllTrips } from '@/lib/trips'

export async function GET() {
  const trips = await getAllTrips()
  return NextResponse.json({ trips })
}
