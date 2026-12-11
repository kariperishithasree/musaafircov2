'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Calendar, CheckCircle2, MessageCircle, Ticket, X } from 'lucide-react'
import type { Trip } from '@/types/trip'
import Button from '@/components/ui/Button'
import { formatPrice } from '@/lib/utils'
import { company } from '@/data/company'

interface BookingCTAProps {
  trip: Trip
}

function formatBatchRange(startIso: string, endIso: string): string {
  const start = new Date(startIso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
  const end = new Date(endIso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return `${start} – ${end}`
}

export default function BookingCTA({ trip }: BookingCTAProps) {
  const router = useRouter()
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [modalStep, setModalStep] = useState<'closed' | 'dates' | 'book'>('closed')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [travellers, setTravellers] = useState(1)
  const [batchDate, setBatchDate] = useState(
    trip.dates[0]
      ? formatBatchRange(trip.dates[0].startDate, trip.dates[0].endDate)
      : trip.dateLabel || 'Next available batch'
  )
  const [paymentRef, setPaymentRef] = useState('')
  const [qrExpanded, setQrExpanded] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setIsSignedIn(true)
          setName((prev) => prev || data.user.name || '')
          setEmail((prev) => prev || data.user.email || '')
          setPhone(
            (prev) =>
              prev ||
              data.user.phone ||
              data.bookings?.[0]?.phone ||
              data.logRequests?.[0]?.phone ||
              ''
          )
        } else {
          setIsSignedIn(false)
        }
      })
      .catch(() => setIsSignedIn(false))
  }, [])

  const totalAmount = trip.basePrice * travellers

  const openChooseDates = () => {
    setTicketId(null)
    setError(null)
    setModalStep('dates')
  }

  const openBooking = (selectedDate?: string) => {
    if (selectedDate) setBatchDate(selectedDate)
    if (!isSignedIn) {
      router.push(`/signin?callbackUrl=${encodeURIComponent(`/trips/${trip.slug}`)}`)
      return
    }
    setTicketId(null)
    setError(null)
    setModalStep('book')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isSignedIn) {
      router.push(`/signin?callbackUrl=${encodeURIComponent(`/trips/${trip.slug}`)}`)
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripSlug: trip.slug,
          tripTitle: trip.title,
          name,
          email,
          phone,
          travellers,
          batchDate,
          totalAmount,
          paymentRef,
        }),
      })
      if (res.status === 401) {
        router.push(`/signin?callbackUrl=${encodeURIComponent(`/trips/${trip.slug}`)}`)
        return
      }
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? 'Unable to book ticket')
      }
      setTicketId(data.booking?.id?.slice(0, 8).toUpperCase() || 'CONFIRMED')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const ticketWhatsAppUrl = `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(
    `Hi MusaafirCo! Ticket Booking:\nTicket ID: ${ticketId ?? 'NEW'}\nTrip: ${trip.title}\nBatch: ${batchDate}\nTickets: ${travellers}\nTotal: ${formatPrice(totalAmount)}\nName: ${name}\nPhone: ${phone}\nEmail: ${email}${paymentRef ? `\nUPI Ref: ${paymentRef}` : ''}`
  )}`

  return (
    <>
      {/* Desktop sticky sidebar card */}
      <div className="hidden lg:block sticky top-24">
        <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(26,36,33,0.12)] p-6 space-y-4">
          <div>
            <p className="text-xs text-stone uppercase tracking-wider">
              Starting from
            </p>
            <p className="font-accent text-4xl text-forest mt-1">
              {formatPrice(trip.basePrice)}
              <span className="font-sans text-sm text-stone font-normal ml-1">/person</span>
            </p>
          </div>

          <Button variant="primary" size="md" fullWidth onClick={openChooseDates}>
            <span className="inline-flex items-center justify-center gap-2">
              <Calendar size={16} />
              Choose dates
            </span>
          </Button>

          <button
            type="button"
            onClick={() => openBooking()}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-full border-2 border-forest/15 text-forest font-semibold text-sm hover:border-sunset hover:text-sunset transition-colors cursor-pointer"
          >
            <Ticket size={16} />
            Book Ticket
          </button>

          <a
            href={company.whatsappCommunityUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-full border-2 border-green-500 text-green-600 font-semibold text-sm hover:bg-green-50 transition-colors"
          >
            <MessageCircle size={16} />
            Ask on WhatsApp
          </a>
        </div>
      </div>

      {/* Mobile sticky bottom bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone/10 px-4 py-3 flex items-center gap-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
        <div className="flex-1">
          <p className="text-xs text-stone">From</p>
          <p className="font-bold text-forest text-lg leading-tight">
            {formatPrice(trip.basePrice)}
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openChooseDates}>
          Choose dates
        </Button>
        <a
          href={company.whatsappCommunityUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 rounded-full border-2 border-green-500 text-green-600"
          aria-label="WhatsApp"
        >
          <MessageCircle size={18} />
        </a>
      </div>

      {/* Choose Dates / Book Ticket Modal */}
      {modalStep !== 'closed' && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setModalStep('closed')}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalStep('closed')}
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full text-stone hover:text-forest hover:bg-sand transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {modalStep === 'dates' ? (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-sunset">
                    Choose your dates
                  </p>
                  <h3 className="font-display text-2xl font-bold text-forest mt-1">
                    {trip.title}
                  </h3>
                </div>

                {trip.dates.length > 0 ? (
                  <div className="space-y-3">
                    {trip.dates.map((d) => {
                      const label = formatBatchRange(d.startDate, d.endDate)
                      return (
                        <div
                          key={d.id}
                          className="flex items-center justify-between gap-3 rounded-2xl bg-sand p-4 border border-stone/10"
                        >
                          <div>
                            <p className="font-semibold text-forest text-sm">{label}</p>
                            <p className="text-xs text-stone mt-0.5">
                              {d.slotsLeft} of {d.slotsTotal} slots left &middot; {formatPrice(trip.basePrice)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openBooking(label)}
                            className="rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-semibold px-4 py-2 transition-colors shrink-0 cursor-pointer"
                          >
                            Book Ticket
                          </button>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-sand p-5 border border-stone/10 text-center space-y-3">
                    <p className="font-semibold text-forest text-sm">
                      {trip.dateLabel ? `Batch: ${trip.dateLabel}` : 'Dates coming soon'}
                    </p>
                    <p className="text-xs text-stone">
                      Reserve a ticket now and our team will confirm your batch dates on WhatsApp.
                    </p>
                    <Button variant="primary" size="md" onClick={() => openBooking()}>
                      Book Ticket
                    </Button>
                  </div>
                )}
              </div>
            ) : ticketId ? (
              <div className="text-center py-4 space-y-4">
                <CheckCircle2 size={44} className="text-green-600 mx-auto" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-sunset">
                    Ticket Reserved &middot; #{ticketId}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-forest mt-1">
                    {trip.title}
                  </h3>
                </div>

                <div className="rounded-2xl bg-sand p-4 text-left text-sm space-y-1.5 border border-stone/10">
                  <p className="text-stone">
                    Batch: <span className="font-semibold text-forest">{batchDate}</span>
                  </p>
                  <p className="text-stone">
                    Tickets: <span className="font-semibold text-forest">{travellers}</span>
                  </p>
                  <p className="text-stone">
                    Total: <span className="font-semibold text-forest">{formatPrice(totalAmount)}</span>
                  </p>
                  <p className="text-stone">
                    Traveller: <span className="font-semibold text-forest">{name} ({phone})</span>
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={ticketWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold text-sm py-3 px-5 transition-colors"
                  >
                    <MessageCircle size={16} />
                    Confirm on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketId(null)
                      setModalStep('closed')
                    }}
                    className="rounded-full border border-stone/20 px-5 py-3 text-sm font-semibold text-forest hover:bg-sand cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-sunset">
                    Book Ticket
                  </p>
                  <h3 className="font-display text-2xl font-bold text-forest mt-1">
                    {trip.title}
                  </h3>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1">
                      Batch Date
                    </label>
                    {trip.dates.length > 0 ? (
                      <select
                        value={batchDate}
                        onChange={(e) => setBatchDate(e.target.value)}
                        className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest bg-white focus:outline-none focus:border-sunset"
                      >
                        {trip.dates.map((d) => {
                          const label = formatBatchRange(d.startDate, d.endDate)
                          return (
                            <option key={d.id} value={label}>
                              {label}
                            </option>
                          )
                        })}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={batchDate}
                        onChange={(e) => setBatchDate(e.target.value)}
                        className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1">
                      Number of Tickets
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={travellers}
                      onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      placeholder="Priya Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="priya@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
                  />
                </div>

                {/* UPI / GPay QR */}
                <div className="rounded-2xl bg-sand p-4 border border-stone/10 flex flex-col sm:flex-row items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setQrExpanded(true)}
                    aria-label="Enlarge UPI QR code"
                    className="group relative w-24 h-24 rounded-xl overflow-hidden bg-white shrink-0 border border-stone/10 hover:border-sunset transition-colors cursor-zoom-in"
                  >
                    <Image
                      src="/gpay-qr.jpeg"
                      alt="MusaafirCo UPI Payment QR"
                      fill
                      className="object-contain"
                      sizes="96px"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[9px] font-semibold py-0.5 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                      Tap to zoom
                    </span>
                  </button>
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-stone">Total Payable</span>
                      <span className="font-bold text-forest text-base">
                        {formatPrice(totalAmount)}
                      </span>
                    </div>
                    <input
                      type="text"
                      placeholder="UPI / UTR Ref ID (optional)"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      className="w-full rounded-xl bg-white border border-stone/20 px-3 py-2 text-xs text-forest focus:outline-none focus:border-sunset"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-red-600" role="alert">
                    {error}
                  </p>
                )}

                <Button type="submit" variant="primary" size="md" fullWidth disabled={submitting}>
                  {submitting ? 'Reserving Ticket...' : `Confirm Ticket (${formatPrice(totalAmount)})`}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Enlarged UPI QR Modal */}
      {qrExpanded && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQrExpanded(false)}
        >
          <div
            className="relative w-full max-w-sm bg-white rounded-3xl p-5 sm:p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrExpanded(false)}
              aria-label="Close QR"
              className="absolute top-3.5 right-3.5 p-2 rounded-full text-stone hover:text-forest hover:bg-sand transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
            <p className="text-xs font-semibold uppercase tracking-widest text-sunset mb-1">
              Scan &amp; Pay
            </p>
            <p className="font-display text-xl font-bold text-forest mb-4">
              Total: {formatPrice(totalAmount)}
            </p>
            <div className="relative w-full aspect-[3/4] max-h-[60vh] rounded-2xl overflow-hidden bg-sand border border-stone/10">
              <Image
                src="/gpay-qr.jpeg"
                alt="MusaafirCo UPI Payment QR"
                fill
                className="object-contain"
                sizes="380px"
              />
            </div>
            <p className="text-xs text-stone mt-3">
              Tap outside or close after payment, then enter your UPI Ref ID.
            </p>
          </div>
        </div>
      )}
    </>
  )
}
