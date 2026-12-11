import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Trip } from '@/types/trip'
import Container from '@/components/layout/Container'
import TripCard from '@/components/trips/TripCard'
import SectionLabel from '@/components/shared/SectionLabel'
import RevealOnScroll from '@/components/shared/RevealOnScroll'
import InstagramMark from '@/components/shared/InstagramMark'

interface PastEventsProps {
  trips: Trip[]
}

export default function PastEvents({ trips }: PastEventsProps) {
  if (trips.length === 0) return null

  return (
    <section className="bg-forest-light py-16 md:py-24">
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 md:mb-10">
          <div>
            <SectionLabel dark>More Safars</SectionLabel>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-sand leading-tight">
              More trips to explore
            </h2>
            <p className="text-sand/65 mt-3 max-w-xl text-sm sm:text-base">
              Real batches, real trails, and moments captured straight from our adventures on{' '}
              <a
                href="https://www.instagram.com/musaafirco._/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sunset hover:underline inline-flex items-center gap-1"
              >
                @musaafirco._ <InstagramMark size={14} />
              </a>
              .
            </p>
          </div>
          <Link
            href="/trips"
            className="hidden md:flex items-center gap-2 text-sm font-semibold text-sunset hover:gap-3 transition-all shrink-0"
          >
            View all trips <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 items-stretch">
          {trips.map((trip, i) => (
            <RevealOnScroll key={trip.slug} delay={i * 0.08} className="h-full min-w-0">
              <TripCard trip={trip} />
            </RevealOnScroll>
          ))}
        </div>

        <div className="mt-8 text-center md:hidden">
          <Link
            href="/trips"
            className="inline-flex items-center gap-2 text-sm font-semibold text-sunset"
          >
            View all trips <ArrowRight size={16} />
          </Link>
        </div>
      </Container>
    </section>
  )
}
