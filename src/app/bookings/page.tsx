import { redirect } from 'next/navigation'
import { Ticket } from 'lucide-react'
import Container from '@/components/layout/Container'
import SectionLabel from '@/components/shared/SectionLabel'
import { getSessionUser } from '@/lib/auth'
import { readCollection } from '@/lib/store'
import type { BookingRecord } from '@/app/api/bookings/route'

export default async function BookingsPage() {
  const user = await getSessionUser()
  if (!user) {
    redirect('/signin?callbackUrl=/bookings')
  }

  const allBookings = await readCollection<BookingRecord>('bookings.json')
  const bookings =
    user.role === 'admin'
      ? allBookings
      : allBookings.filter((b) => b.email.toLowerCase() === user.email.toLowerCase())

  return (
    <>
      <div className="bg-forest pt-28 pb-14">
        <Container>
          <SectionLabel dark>Bookings</SectionLabel>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-sand">
            Your Trip Bookings
          </h1>
          <p className="text-sand/65 text-sm mt-2">
            Signed in as {user.name} ({user.email})
          </p>
        </Container>
      </div>

      <section className="bg-sand py-14 md:py-20">
        <Container>
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-forest mb-5 flex items-center gap-2">
              <Ticket size={20} className="text-sunset" /> Saved Requests ({bookings.length})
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
                      {b.travellers} ticket{b.travellers > 1 ? 's' : ''}
                      {b.batchDate ? ` · ${b.batchDate}` : ''}
                      {b.totalAmount ? ` · ₹${b.totalAmount.toLocaleString('en-IN')}` : ''}
                      {b.paymentRef ? ` · Ref: ${b.paymentRef}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  )
}
