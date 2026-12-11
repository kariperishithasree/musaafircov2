'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Container from '@/components/layout/Container'
import SectionLabel from '@/components/shared/SectionLabel'
import RevealOnScroll from '@/components/shared/RevealOnScroll'
import { company } from '@/data/company'

const inputClass =
  'w-full rounded-xl bg-white/[0.06] border border-white/15 px-4 py-3 text-sm text-sand placeholder:text-sand/40 focus:outline-none focus:border-sunset focus:ring-1 focus:ring-sunset transition-colors'

const labelClass = 'block text-xs font-medium text-sand/90 mb-1.5'

interface CommunityBandProps {
  isPageHeader?: boolean
}

export default function CommunityBand({ isPageHeader = false }: CommunityBandProps) {
  const router = useRouter()
  const [authChecked, setAuthChecked] = useState(false)
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [pastRequests, setPastRequests] = useState<
    { id: string; destination: string; travelTime: string; phone?: string; notes?: string }[]
  >([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [destination, setDestination] = useState('')
  const [travelTime, setTravelTime] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const dest = params.get('destination')
    if (dest) setDestination(dest)

    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        setAuthChecked(true)
        if (data.user) {
          setIsSignedIn(true)
          setName((prev) => prev || data.user.name || '')
          setEmail((prev) => prev || data.user.email || '')
          setPhone(
            (prev) =>
              prev ||
              data.user.phone ||
              data.logRequests?.[0]?.phone ||
              data.bookings?.[0]?.phone ||
              ''
          )
          setPastRequests(data.logRequests ?? [])
        } else {
          setIsSignedIn(false)
          setPastRequests([])
        }
      })
      .catch(() => {
        setAuthChecked(true)
        setIsSignedIn(false)
      })
  }, [])
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const whatsappMessage = `Hi MusaafirCo! Custom Safar Request:\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nDestination: ${destination}\nTravel Time: ${travelTime}${notes ? `\nNotes: ${notes}` : ''}`
  const whatsappSendUrl = `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isSignedIn) {
      router.push('/signin?callbackUrl=/contact')
      return
    }
    if (!name.trim() || !phone.trim() || !email.trim() || !destination.trim() || !travelTime.trim()) {
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, destination, travelTime, notes }),
      })
      if (res.status === 401) {
        router.push('/signin?callbackUrl=/contact')
        return
      }
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? 'Unable to submit request')
      }
      if (data.request) {
        setPastRequests((prev) => [data.request, ...prev])
      }
      setSubmitted(true)
      window.open(whatsappSendUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className={`bg-forest ${isPageHeader ? 'pt-28 pb-16 md:pt-32 md:pb-24' : 'py-16 md:py-24'}`}>
      <Container>
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-end">
          <RevealOnScroll>
            <div>
              <SectionLabel dark>The Log</SectionLabel>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.08] mb-5">
                <span className="italic text-sand block">Can&rsquo;t find your</span>
                <span className="text-sunset block">perfect safar?</span>
              </h2>
              <p className="text-sand/70 text-sm sm:text-base leading-relaxed mb-8 max-w-md">
                We build trips based on collective energy. Tell us where you want
                to go &mdash; if 8 others agree, we&rsquo;ll build the entire batch
                around your dream destination.
              </p>

              {submitted ? (
                <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-6 text-sand">
                  <p className="font-display text-xl font-bold text-sunset mb-2">
                    Destination request logged
                  </p>
                  <p className="text-sm text-sand/80 leading-relaxed mb-5">
                    Thanks, {name}. We&rsquo;ve noted{' '}
                    <span className="font-semibold text-sand">{destination}</span>{' '}
                    ({travelTime}). If 8 others ask for it, we&rsquo;ll build the
                    batch and reach out on phone/WhatsApp ({phone}) &amp; email ({email}).
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={whatsappSendUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-semibold uppercase tracking-wider px-5 py-2.5 transition-colors"
                    >
                      Send on WhatsApp &rarr;
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false)
                        setDestination('')
                        setTravelTime('')
                        setNotes('')
                      }}
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-sunset hover:underline cursor-pointer"
                    >
                      Submit another request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="log-name" className={labelClass}>
                        Your name
                      </label>
                      <input
                        id="log-name"
                        type="text"
                        placeholder="Your Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="log-phone" className={labelClass}>
                        Phone / WhatsApp number
                      </label>
                      <input
                        id="log-phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="log-email" className={labelClass}>
                      Email address
                    </label>
                    <input
                      id="log-email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="log-destination" className={labelClass}>
                      Destination
                    </label>
                    <input
                      id="log-destination"
                      type="text"
                      placeholder="Where do you want to go?"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="log-time" className={labelClass}>
                      Preferred travel time
                    </label>
                    <input
                      id="log-time"
                      type="text"
                      placeholder="Best time to travel (e.g. March 2027)"
                      value={travelTime}
                      onChange={(e) => setTravelTime(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="log-notes" className={labelClass}>
                      Anything else (optional)
                    </label>
                    <textarea
                      id="log-notes"
                      rows={3}
                      placeholder="Anything specific you're dreaming of? (optional)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-400" role="alert">
                      {error}
                    </p>
                  )}

                  {authChecked && !isSignedIn ? (
                    <Link
                      href="/signin?callbackUrl=/contact"
                      className="block w-full text-center rounded-full bg-sunset hover:bg-sunset-dark text-white font-semibold text-xs sm:text-sm uppercase tracking-[0.15em] py-4 px-6 transition-colors"
                    >
                      Sign in to send request &rarr;
                    </Link>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-sunset hover:bg-sunset-dark disabled:opacity-60 text-white font-semibold text-xs sm:text-sm uppercase tracking-[0.15em] py-4 px-6 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Request a destination \u2192'}
                    </button>
                  )}
                </form>
              )}

              {isSignedIn && pastRequests.length > 0 && (
                <div className="mt-8 pt-6 border-t border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sunset mb-3">
                    Your Past Requests ({pastRequests.length})
                  </p>
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {pastRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 text-xs text-sand/85"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sand">{req.destination}</span>
                          <span className="text-sand/55">{req.travelTime}</span>
                        </div>
                        {req.notes && (
                          <p className="text-sand/60 mt-1 line-clamp-2">{req.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={0.2}>
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 items-stretch">
              {/* Left tall photo */}
              <div className="relative rounded-2xl overflow-hidden bg-forest-light border border-white/10 aspect-[4/5] sm:aspect-auto sm:min-h-[480px]">
                <Image
                  src="/images/past-events/madhyamaheshwar-summit.jpg"
                  alt="MusaafirCo trekkers at Madhyamaheshwar summit"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 45vw, 280px"
                />
              </div>

              {/* Right stacked column */}
              <div className="flex flex-col gap-4">
                <div className="rounded-2xl bg-sunset p-6 sm:p-7 flex items-center">
                  <p className="font-display italic text-white text-lg sm:text-xl leading-snug">
                    &ldquo;Strangers became family in just one trip.&rdquo;
                  </p>
                </div>

                <div className="relative rounded-2xl overflow-hidden bg-forest-light border border-white/10 aspect-[4/5] sm:aspect-auto sm:flex-1 sm:min-h-[280px]">
                  <Image
                    src="/images/past-events/goa-group.jpg"
                    alt="MusaafirCo group sunset in Goa"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 45vw, 280px"
                  />
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </Container>
    </section>
  )
}
