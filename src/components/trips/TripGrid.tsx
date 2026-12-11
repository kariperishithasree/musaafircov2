import Link from 'next/link'
import type { Trip } from '@/types/trip'
import TripCard from './TripCard'

interface TripGridProps {
  trips: Trip[]
  searchQuery?: string
}

export default function TripGrid({ trips, searchQuery }: TripGridProps) {
  if (trips.length === 0) {
    const logHref = searchQuery?.trim()
      ? `/contact?destination=${encodeURIComponent(searchQuery.trim())}`
      : '/contact'

    return (
      <div className="text-center py-16 px-4 bg-white rounded-3xl border border-stone/10 shadow-sm">
        <p className="font-display text-2xl sm:text-3xl font-bold text-forest mb-2">
          Can&rsquo;t find your trip? No worries &mdash; make a custom trip!
        </p>
        <p className="text-stone text-sm sm:text-base max-w-md mx-auto mb-6">
          Tell us where you want to go in The Log and we&rsquo;ll build a batch around your dream destination.
        </p>
        <Link
          href={logHref}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-sunset hover:bg-sunset-dark text-white font-semibold text-sm px-7 py-3.5 transition-colors"
        >
          Log a Custom Trip &rarr;
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-stretch">
      {trips.map((trip) => (
        <TripCard key={trip.slug} trip={trip} />
      ))}
    </div>
  )
}
