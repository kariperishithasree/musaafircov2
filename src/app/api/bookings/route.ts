import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getSessionUser, type StoredUser } from '@/lib/auth'
import { appendRecord, readCollection, updateRecords } from '@/lib/store'

const bookingSchema = z.object({
  tripSlug: z.string().trim().min(1, 'Trip slug is required'),
  tripTitle: z.string().trim().min(1, 'Trip title is required'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().min(7, 'Enter a valid phone or WhatsApp number'),
  travellers: z.coerce.number().int().min(1).max(20).optional().default(1),
  batchDate: z.string().trim().optional().default(''),
  totalAmount: z.coerce.number().nonnegative().optional(),
  paymentRef: z.string().trim().optional().default(''),
})

export interface BookingRecord {
  id: string
  tripSlug: string
  tripTitle: string
  name: string
  email: string
  phone: string
  travellers: number
  batchDate?: string
  totalAmount?: number
  paymentRef?: string
  createdAt: string
}

const FILE = 'bookings.json'

export async function GET() {
  const bookings = await readCollection<BookingRecord>(FILE)
  return NextResponse.json({ bookings })
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in to submit a booking request.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const parsed = bookingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid booking details' },
        { status: 400 }
      )
    }

    const record: BookingRecord = {
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    }

    await appendRecord(FILE, record)
    await updateRecords<StoredUser>('users.json', (users) =>
      users.map((u) =>
        u.email.toLowerCase() === user.email.toLowerCase() && !u.phone
          ? { ...u, phone: record.phone }
          : u
      )
    )
    return NextResponse.json({ ok: true, booking: record }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Unable to submit booking request' }, { status: 500 })
  }
}
