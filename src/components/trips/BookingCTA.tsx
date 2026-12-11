'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import type { Trip } from '@/types/trip'
import Button from '@/components/ui/Button'
import { formatPrice } from '@/lib/utils'
import { company } from '@/data/company'

interface BookingCTAProps {
  trip: Trip
}

export default function BookingCTA({ trip }: BookingCTAProps) {
  const router = useRouter()
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [travellers, setTravellers] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [booked, setBooked] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setIsSignedIn(true)
          setName((prev) => prev || data.user.name || '')
          setEmail((prev) => prev || data.user.email || '')
          setPhone((prev) => prev || data.user.phone || '')
        } else {
          setIsSignedIn(false)
        }
      })
      .catch(() => setIsSignedIn(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? 'Unable to submit booking')
      }
      setBooked(true)
      setShowForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Desktop sticky sidebar card */}
      <div className="hidden lg:block sticky top-24">
        <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(26,36,33,0.12)] p-6 space-y-5">
          <div>
            <p className="text-xs text-stone uppercase tracking-wider">
              Starting from
            </p>
            <p className="font-accent text-4xl text-forest mt-1">
              {formatPrice(trip.basePrice)}
              <span className="font-sans text-sm text-stone font-normal ml-1">/person</span>
            </p>
          </div>

          {booked ? (
            <div className="rounded-2xl bg-sand-dark p-4 text-sm text-forest">
              <p className="font-semibold mb-1">Booking request received!</p>
              <p className="text-stone text-xs leading-relaxed">
                We&rsquo;ve saved your spot for {trip.title}. Our team will reach out on WhatsApp or email shortly.
              </p>
            </div>
          ) : showForm ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
              />
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
              />
              <input
                type="tel"
                placeholder="WhatsApp / Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={travellers}
                onChange={(e) => setTravellers(Number(e.target.value) || 1)}
                aria-label="Number of travellers"
                className="w-full rounded-xl border border-stone/20 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:border-sunset"
              />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <Button type="submit" variant="primary" size="md" fullWidth disabled={submitting}>
                {submitting ? 'Saving...' : 'Confirm booking request'}
              </Button>
            </form>
          ) : (
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => {
                if (!isSignedIn) {
                  router.push(`/signin?callbackUrl=${encodeURIComponent(`/trips/${trip.slug}`)}`)
                  return
                }
                setShowForm(true)
              }}
            >
              Book this trip
            </Button>
          )}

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
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-stone/10 px-4 py-3 flex items-center gap-3">
        <div className="flex-1">
          <p className="text-xs text-stone">From</p>
          <p className="font-semibold text-forest">{formatPrice(trip.basePrice)}</p>
        </div>
        <a
          href={company.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-full bg-sunset text-white font-semibold text-sm"
        >
          Book on WhatsApp
        </a>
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
    </>
  )
}
