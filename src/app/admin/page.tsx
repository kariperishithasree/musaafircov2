'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Mail, MapPin, ShieldCheck, Ticket, Users } from 'lucide-react'
import Container from '@/components/layout/Container'
import SectionLabel from '@/components/shared/SectionLabel'
import type { BookingRecord } from '@/app/api/bookings/route'
import type { LogRecord } from '@/app/api/log/route'
import type { NewsletterRecord } from '@/app/api/newsletter/route'

interface SafeUser {
  id: string
  name: string
  email: string
  role: 'user' | 'admin'
  createdAt: string
}

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<SafeUser[]>([])
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [logRequests, setLogRequests] = useState<LogRecord[]>([])
  const [newsletter, setNewsletter] = useState<NewsletterRecord[]>([])

  useEffect(() => {
    let active = true
    fetch('/api/admin/overview')
      .then(async (res) => {
        if (res.status === 403 || res.status === 401) {
          router.replace('/login')
          return null
        }
        return res.json()
      })
      .then((data) => {
        if (!active || !data) return
        setUsers(data.users ?? [])
        setBookings(data.bookings ?? [])
        setLogRequests(data.logRequests ?? [])
        setNewsletter(data.newsletter ?? [])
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

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-forest pt-28 pb-16 flex items-center justify-center text-sand/70 text-sm">
        Loading admin dashboard...
      </div>
    )
  }

  return (
    <>
      <div className="bg-forest pt-28 pb-14">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <SectionLabel dark>Admin Dashboard</SectionLabel>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-sand flex items-center gap-3">
                <ShieldCheck className="text-sunset" size={34} /> MusaafirCo Control
              </h1>
              <p className="text-sand/65 text-sm mt-2">
                All bookings, destination requests, registered users, and newsletter subscribers.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-full border border-white/20 text-sand/85 hover:text-white hover:border-sunset text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
              <p className="text-2xl font-bold text-sunset">{bookings.length}</p>
              <p className="text-xs uppercase tracking-wider text-sand/70 mt-1">Trip Bookings</p>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
              <p className="text-2xl font-bold text-sunset">{logRequests.length}</p>
              <p className="text-xs uppercase tracking-wider text-sand/70 mt-1">Log Requests</p>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
              <p className="text-2xl font-bold text-sunset">{users.length}</p>
              <p className="text-xs uppercase tracking-wider text-sand/70 mt-1">Users</p>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
              <p className="text-2xl font-bold text-sunset">{newsletter.length}</p>
              <p className="text-xs uppercase tracking-wider text-sand/70 mt-1">Newsletter</p>
            </div>
          </div>
        </Container>
      </div>

      <section className="bg-sand py-14 md:py-20">
        <Container>
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Bookings */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
                <Ticket size={20} className="text-sunset" /> Trip Bookings ({bookings.length})
              </h2>
              {bookings.length === 0 ? (
                <p className="text-sm text-stone">No trip bookings yet.</p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div key={b.id} className="rounded-2xl bg-sand p-4 border border-stone/10">
                      <p className="font-semibold text-forest">{b.tripTitle}</p>
                      <p className="text-xs text-stone mt-1">
                        {b.name} &middot; {b.email} &middot; {b.phone} &middot; {b.travellers} ticket{b.travellers > 1 ? 's' : ''}
                        {b.batchDate ? ` · ${b.batchDate}` : ''}
                        {b.totalAmount ? ` · ₹${b.totalAmount.toLocaleString('en-IN')}` : ''}
                        {b.paymentRef ? ` · Ref: ${b.paymentRef}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Log requests */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
                <MapPin size={20} className="text-sunset" /> The Log Requests ({logRequests.length})
              </h2>
              {logRequests.length === 0 ? (
                <p className="text-sm text-stone">No destination requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {logRequests.map((l) => (
                    <div key={l.id} className="rounded-2xl bg-sand p-4 border border-stone/10">
                      <p className="font-semibold text-forest">{l.destination}</p>
                      <p className="text-xs text-stone mt-1">
                        {l.name} &middot; {l.phone || 'No phone'} &middot; {l.email} &middot; {l.travelTime}
                      </p>
                      {l.notes && <p className="text-xs text-stone/80 mt-1.5">{l.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Users */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
                <Users size={20} className="text-sunset" /> Registered Accounts ({users.length})
              </h2>
              <div className="space-y-3">
                  {users.map((u) => (
                  <div key={u.id} className="rounded-2xl bg-sand p-4 border border-stone/10 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-forest text-sm truncate">{u.name}</p>
                      <p className="text-xs text-stone truncate">{u.email}</p>
                    </div>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${u.role === 'admin' ? 'bg-sunset text-white' : 'bg-forest/10 text-forest'}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
                <Mail size={20} className="text-sunset" /> Newsletter Subscribers ({newsletter.length})
              </h2>
              {newsletter.length === 0 ? (
                <p className="text-sm text-stone">No newsletter subscribers yet.</p>
              ) : (
                <div className="space-y-2">
                  {newsletter.map((n) => (
                    <div key={n.id} className="rounded-xl bg-sand px-4 py-2.5 border border-stone/10 text-sm text-forest">
                      {n.email}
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
