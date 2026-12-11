'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Trip } from '@/types/trip'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'

const typeLabel: Record<Trip['type'], string> = {
  trek: 'Trek',
  weekend: 'Weekend',
  backpacking: 'Backpacking',
  roadtrip: 'Road Trip',
}

interface TripCardProps {
  trip: Trip
}

export default function TripCard({ trip }: TripCardProps) {
  const nextDate = trip.dates[0]
  const dateText = nextDate
    ? new Date(nextDate.startDate)
        .toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })
        .replace(',', '')
    : trip.dateLabel

  const eyebrowText = dateText
    ? `${dateText} · ${trip.durationDays}D · ${trip.difficulty}`
    : `${trip.durationDays} DAYS · ${trip.difficulty}`

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.25 }} className="h-full min-w-0">
      <Link href={`/trips/${trip.slug}`} className="group block h-full min-w-0">
        <div className="bg-[#121614] border border-white/10 rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_60px_rgba(26,36,33,0.28)] transition-shadow duration-300 flex flex-col h-full min-w-0">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden shrink-0 bg-[#0d110f]">
            <Image
              src={trip.heroImage}
              alt={trip.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            <div className="absolute top-2.5 left-2.5 flex gap-1.5">
              <Badge variant="forest">{typeLabel[trip.type]}</Badge>
            </div>
          </div>

          {/* Ticket details under the image */}
          <div className="border-t border-dashed border-white/25 p-3.5 sm:p-4 flex flex-col flex-1 min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/55 mb-1">
              {eyebrowText}
            </p>

            <h3 className="font-sans font-bold text-white text-base leading-snug tracking-tight mb-1.5 line-clamp-2">
              {trip.title}
            </h3>

            <p className="text-xs text-white/55 truncate mb-1">
              {trip.location}
            </p>

            <p className="text-xs font-semibold text-white mb-3">
              Base price {formatPrice(trip.basePrice)}
            </p>

            <div className="border-t border-white/10 pt-2.5 mt-auto flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-white group-hover:text-sunset transition-colors">
                Book trip
                <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
