import { NextResponse } from 'next/server'
import { getSessionUser, type StoredUser } from '@/lib/auth'
import { readCollection } from '@/lib/store'
import type { BookingRecord } from '@/app/api/bookings/route'
import type { LogRecord } from '@/app/api/log/route'
import type { NewsletterRecord } from '@/app/api/newsletter/route'

export async function GET() {
  const user = await getSessionUser()
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }

  const [users, bookings, logRequests, newsletter] = await Promise.all([
    readCollection<StoredUser>('users.json'),
    readCollection<BookingRecord>('bookings.json'),
    readCollection<LogRecord>('log-requests.json'),
    readCollection<NewsletterRecord>('newsletter.json'),
  ])

  const safeUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role ?? 'user',
    createdAt: u.createdAt,
  }))

  return NextResponse.json({
    users: safeUsers,
    bookings,
    logRequests,
    newsletter,
  })
}
