'use client'

import { Suspense, useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { trips } from '@/data/trips'
import type { Filters } from '@/components/trips/TripFilters'
import TripFilters, { defaultFilters } from '@/components/trips/TripFilters'
import TripGrid from '@/components/trips/TripGrid'
import Container from '@/components/layout/Container'

function TripsContent() {
  const searchParams = useSearchParams()
  const initialSearch = searchParams.get('search') ?? ''
  const initialRegion = searchParams.get('region') ?? ''
  const [filters, setFilters] = useState<Filters>({
    ...defaultFilters,
    search: initialSearch,
    region: initialRegion,
  })

  useEffect(() => {
    const q = searchParams.get('search') ?? ''
    const r = searchParams.get('region') ?? ''
    if (q || r) {
      setFilters((prev) => ({
        ...prev,
        ...(q ? { search: q } : {}),
        ...(r ? { region: r } : {}),
      }))
    }
  }, [searchParams])

  const filtered = useMemo(() => {
    return trips.filter((t) => {
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (!t.title.toLowerCase().includes(q) && !t.region.toLowerCase().includes(q) && !t.location.toLowerCase().includes(q)) return false
      }
      if (filters.type && t.type !== filters.type) return false
      if (filters.difficulty && t.difficulty !== filters.difficulty) return false
      if (filters.region && t.region !== filters.region) return false
      if (t.basePrice > filters.maxPrice) return false
      return true
    })
  }, [filters])

  return (
    <>
      {/* Page header */}
      <div className="bg-forest pt-28 pb-12">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sunset mb-3">
            Safar
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-sand mb-3">
            All Trips
          </h1>
          <p className="text-sand/60 max-w-lg">
            Treks, weekend escapes, road trips, and backpacking adventures across India.
            Small batches. Big experiences.
          </p>
        </Container>
      </div>

      {/* Content */}
      <div className="bg-sand py-12">
        <Container>
          <div className="flex gap-10 items-start">
            {/* Sidebar filters */}
            <aside className="w-60 shrink-0 hidden md:block sticky top-24">
              <TripFilters filters={filters} onChange={setFilters} />
            </aside>

            {/* Results */}
            <div className="flex-1 min-w-0">
              {/* Mobile filters */}
              <div className="md:hidden mb-6">
                <TripFilters filters={filters} onChange={setFilters} />
              </div>

              <h2 className="font-display text-2xl font-bold text-forest mb-2">
                Explore Trips
              </h2>
              <p className="text-sm text-stone mb-6">
                {filtered.length} trip{filtered.length !== 1 ? 's' : ''} found
              </p>
              <TripGrid trips={filtered} searchQuery={filters.search} />
            </div>
          </div>
        </Container>
      </div>
    </>
  )
}

export default function TripsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sand pt-28 text-center text-stone">Loading trips...</div>}>
      <TripsContent />
    </Suspense>
  )
}
