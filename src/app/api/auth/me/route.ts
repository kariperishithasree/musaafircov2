import { NextResponse } from 'next/server'
import { getSessionUser, type StoredUser } from '@/lib/auth'
import { readCollection } from '@/lib/store'
import type { BookingRecord } from '@/app/api/bookings/route'
import type { LogRecord } from '@/app/api/log/route'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ user: null, bookings: [], logRequests: [] })
  }

  const [allUsers, allBookings, allLogs] = await Promise.all([
    readCollection<StoredUser>('users.json'),
    readCollection<BookingRecord>('bookings.json'),
    readCollection<LogRecord>('log-requests.json'),
  ])

  const email = user.email.toLowerCase()
  const storedUser = allUsers.find((u) => u.email.toLowerCase() === email)
  const bookings = allBookings.filter((b) => b.email.toLowerCase() === email)
  const logRequests = allLogs.filter((l) => l.email.toLowerCase() === email)
  const rememberedPhone =
    user.phone || storedUser?.phone || logRequests[0]?.phone || bookings[0]?.phone || ''

  return NextResponse.json({
    user: {
      ...user,
      ...(rememberedPhone ? { phone: rememberedPhone } : {}),
    },
    bookings,
    logRequests,
  })
}
