'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, MapPin, Ticket } from 'lucide-react'
import Container from '@/components/layout/Container'
import SectionLabel from '@/components/shared/SectionLabel'
import type { SessionUser } from '@/lib/auth'
import type { BookingRecord } from '@/app/api/bookings/route'
import type { LogRecord } from '@/app/api/log/route'

export default function AccountPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<SessionUser | null>(null)
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [logRequests, setLogRequests] = useState<LogRecord[]>([])

  useEffect(() => {
    let active = true
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return
        if (!data.user) {
          router.replace('/login')
          return
        }
        setUser(data.user)
        setBookings(data.bookings ?? [])
        setLogRequests(data.logRequests ?? [])
        setLoading(false)
      })
      .catch(() => {
        if (active) router.replace('/login')
      })
    return () => {
      active = false
    }
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  if (loading || !user) {
    return (
      <div className="min-h-[70vh] bg-forest pt-28 pb-16 flex items-center justify-center text-sand/70 text-sm">
        Loading your account...
      </div>
    )
  }

  return (
    <>
      <div className="bg-forest pt-28 pb-14">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <SectionLabel dark>Your Account</SectionLabel>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-sand">
                {user.name}
              </h1>
              <p className="text-sand/65 text-sm mt-1">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-full border border-white/20 text-sand/85 hover:text-white hover:border-sunset text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </Container>
      </div>

      <section className="bg-sand py-14 md:py-20">
        <Container>
          <div className="grid lg:grid-cols-2 gap-10">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
                <Ticket size={20} className="text-sunset" /> Trip Bookings
              </h2>
              {bookings.length === 0 ? (
                <p className="text-sm text-stone">
                  No trip booking requests found for {user.email} yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {bookings.map((b) => (
                    <div key={b.id} className="rounded-2xl bg-sand p-4 border border-stone/10">
                      <p className="font-semibold text-forest">{b.tripTitle}</p>
                      <p className="text-xs text-stone mt-1">
                        {b.travellers} traveller{b.travellers > 1 ? 's' : ''} &middot; {b.phone}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
                <MapPin size={20} className="text-sunset" /> Destination Requests
              </h2>
              {logRequests.length === 0 ? (
                <p className="text-sm text-stone">
                  No destination requests submitted with {user.email} yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {logRequests.map((req) => (
                    <div key={req.id} className="rounded-2xl bg-sand p-4 border border-stone/10">
                      <p className="font-semibold text-forest">{req.destination}</p>
                      <p className="text-xs text-stone mt-1">{req.travelTime}</p>
                      {req.notes && <p className="text-xs text-stone/80 mt-2">{req.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
