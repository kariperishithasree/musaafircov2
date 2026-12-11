'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, MapPin, Search, ShieldCheck, Users } from 'lucide-react'

const destinationOptions = [
  'Kedarkantha',
  'Spiti Valley',
  'Goa',
  'Triund',
  'Kasol',
  'Coorg',
  'Varanasi',
  'Madhyamaheshwar',
  'Lonavla',
  'Valley of Flowers',
  'Himachal Pradesh',
  'Uttarakhand',
  'Rajasthan',
  'Karnataka',
  'Ladakh',
]

export default function Hero() {
  const reduce = useReducedMotion()
  const router = useRouter()
  const [destination, setDestination] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const containerRef = useRef<HTMLFormElement>(null)

  const initial = reduce ? { opacity: 0 } : { opacity: 0, y: 30 }
  const animate = { opacity: 1, y: 0 }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = destination.trim()
    ? destinationOptions.filter((item) =>
        item.toLowerCase().includes(destination.trim().toLowerCase())
      )
    : destinationOptions

  const handleSearch = (e?: React.FormEvent, value?: string) => {
    e?.preventDefault()
    const query = (value ?? destination).trim()
    setDropdownOpen(false)
    const params = new URLSearchParams()
    if (query) params.set('search', query)
    router.push(`/trips${params.toString() ? '?' + params.toString() : ''}`)
  }

  return (
    <section className="hero-section relative min-h-[75vh] flex items-center justify-center overflow-visible">
      {/* Background */}
      <div className="absolute inset-0 bg-forest overflow-hidden">
        <Image
          src="/images/past-events/madhyamaheshwar-summit.jpg"
          alt="MusaafirCo Himalayan trek summit"
          fill
          priority
          className="object-cover object-center opacity-45 animate-hero-zoom"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-linear-to-b from-forest/20 via-forest/50 to-forest/85" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 text-center pt-24 pb-12 sm:pt-28 sm:pb-16">
        {/* Eyebrow */}
        <motion.div
          initial={initial}
          animate={animate}
          transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 mb-3 sm:mb-4 px-1"
        >
          <span className="hidden min-[400px]:block w-6 sm:w-10 h-px bg-sunset/60" />
          <span className="text-[0.62rem] sm:text-[0.65rem] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.35em] text-sunset">
            Small Batches. Big Stories.
          </span>
          <span className="hidden min-[400px]:block w-6 sm:w-10 h-px bg-sunset/60" />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={initial}
          animate={animate}
          transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
          className="font-display font-bold italic text-white leading-none tracking-tight mb-3 sm:mb-4 sm:whitespace-nowrap"
          style={{ fontSize: 'clamp(2rem, 5.2vw, 4.5rem)' }}
        >
          Safar. Log. Kahaniya.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={initial}
          animate={animate}
          transition={{ duration: 0.7, delay: 0.4, ease: 'easeOut' }}
          className="font-light text-white/85 tracking-wide leading-relaxed mb-7 sm:mb-8"
          style={{ fontSize: 'clamp(0.9rem, 1.8vw, 1.1rem)' }}
        >
          Experience the world with 8 strangers{' '}
          <br className="hidden sm:block" />
          who won&rsquo;t stay strangers for long.
        </motion.p>

        {/* Primary CTAs */}
        <motion.div
          initial={initial}
          animate={animate}
          transition={{ duration: 0.7, delay: 0.48, ease: 'easeOut' }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-8"
        >
          <Link
            href="/trips"
            className="rounded-full bg-sunset hover:bg-sunset-dark text-white font-semibold text-sm px-7 py-3.5 transition-colors shadow-lg"
          >
            Explore upcoming trips
          </Link>
          <Link
            href="/about"
            className="rounded-full bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-md text-white font-semibold text-sm px-7 py-3.5 transition-colors"
          >
            Our story
          </Link>
        </motion.div>

        {/* Search card with integrated Destination dropdown */}
        <motion.form
          ref={containerRef}
          onSubmit={handleSearch}
          initial={initial}
          animate={animate}
          transition={{ duration: 0.7, delay: 0.55, ease: 'easeOut' }}
          className="relative z-30 max-w-2xl mx-auto bg-white/85 backdrop-blur-xl rounded-3xl p-4 sm:p-5 text-left shadow-[0_20px_60px_rgba(0,0,0,0.35)] mb-6"
        >
          <label
            htmlFor="hero-destination"
            className="block text-xs font-semibold text-forest mb-2 ml-1"
          >
            Destination
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <input
                id="hero-destination"
                type="text"
                placeholder="Spiti, Goa, Kedarkantha..."
                value={destination}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setDestination(e.target.value)
                  setDropdownOpen(true)
                }}
                autoComplete="off"
                className="w-full rounded-full bg-white border border-stone/15 pl-5 pr-10 py-3 text-sm text-forest placeholder:text-stone/60 focus:outline-none focus:ring-2 focus:ring-sunset/40"
              />
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-label="Toggle destination list"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone hover:text-forest cursor-pointer"
              >
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {dropdownOpen && filteredOptions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-stone/15 shadow-xl max-h-60 overflow-y-auto z-40 py-1.5">
                  {filteredOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setDestination(option)
                        setDropdownOpen(false)
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-forest hover:bg-sand transition-colors cursor-pointer"
                    >
                      <MapPin size={14} className="text-sunset shrink-0" />
                      <span>{option}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-sunset hover:bg-sunset-dark text-white font-semibold text-sm px-6 py-3 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Search size={16} />
              Find my batch
            </button>
          </div>
        </motion.form>

        {/* Trust badges */}
        <motion.div
          initial={initial}
          animate={animate}
          transition={{ duration: 0.7, delay: 0.65, ease: 'easeOut' }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-forest/75 border border-white/15 backdrop-blur-md px-4 py-2 text-xs font-medium text-white/90">
            <ShieldCheck size={15} className="text-sunset" />
            WMRT-certified guides
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-forest/75 border border-white/15 backdrop-blur-md px-4 py-2 text-xs font-medium text-white/90">
            <Users size={15} className="text-sunset" />
            Small groups
          </span>
        </motion.div>
      </div>
    </section>
  )
}
