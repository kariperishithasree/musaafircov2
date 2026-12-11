import type { Metadata } from 'next'
import Container from '@/components/layout/Container'
import SectionLabel from '@/components/shared/SectionLabel'
import InstagramMark from '@/components/shared/InstagramMark'
import GalleryAlbums, { type TripAlbum } from '@/components/gallery/GalleryAlbums'

export const metadata: Metadata = {
  title: 'Gallery',
  description:
    'Moments from the trail — trip albums from MusaafirCo group trips, treks, and community escapes across India.',
}

const albums: TripAlbum[] = [
  {
    id: 'kedarkantha',
    title: 'Kedarkantha Trek',
    region: 'Uttarakhand',
    tripSlug: 'kedarkantha-trek',
    instagramUrl: 'https://www.instagram.com/musaafirco._/p/Dge1nsrEceI/',
    coverImage: '/images/trips/kedarkantha-1.jpg',
    photos: [
      { src: '/images/trips/kedarkantha-1.jpg', alt: 'Kedarkantha Trek snow trail' },
      { src: '/images/trips/kedarkantha-2.jpg', alt: 'Kedarkantha campsite views' },
      { src: '/images/trips/kedarkantha-3.jpg', alt: 'Kedarkantha ridge ascent' },
      { src: '/images/trips/kedarkantha-4.jpg', alt: 'Kedarkantha summit panorama' },
    ],
  },
  {
    id: 'madhyamaheshwar-chandrashila',
    title: 'Rishikesh, Madhyamaheshwar & Chandrashila',
    region: 'Uttarakhand',
    tripSlug: 'madhyamaheshwar-chandrashila-trek',
    instagramUrl: 'https://www.instagram.com/musaafirco._/p/Dge1nsrEceI/',
    coverImage: '/images/past-events/madhyamaheshwar-summit.jpg',
    photos: [
      { src: '/images/past-events/madhyamaheshwar-summit.jpg', alt: 'Madhyamaheshwar summit group' },
      { src: '/images/past-events/madhyamaheshwar-temple.jpg', alt: 'Madhyamaheshwar temple' },
      { src: '/images/past-events/rishikesh-rafting.jpg', alt: 'Rishikesh river rafting' },
      { src: '/images/trips/chandrashila.jpg', alt: 'Chandrashila peak trail' },
      { src: '/images/trips/tungnath.jpg', alt: 'Tungnath temple trek' },
      { src: '/images/trips/buda-madhyamaheshwar.jpg', alt: 'Buda Madhyamaheshwar ridge' },
      { src: '/images/trips/ransi-madhyamaheshwar.jpg', alt: 'Ransi to Madhyamaheshwar trail' },
      { src: '/images/trips/tungnath-chandrashila.jpg', alt: 'Tungnath Chandrashila sunrise' },
    ],
  },
  {
    id: 'goa',
    title: 'Goa Coastal Escape',
    region: 'Goa',
    tripSlug: 'goa-long-weekend-2026',
    instagramUrl: 'https://www.instagram.com/musaafirco._/',
    coverImage: '/images/past-events/goa-beach.jpg',
    photos: [
      { src: '/images/past-events/goa-beach.jpg', alt: 'Goa beach sunset' },
      { src: '/images/past-events/goa-group.jpg', alt: 'Goa group evening' },
      { src: '/images/trips/goa-getaway.jpg', alt: 'Goa coastal getaway' },
      { src: '/images/trips/goa-edition.jpg', alt: 'Goa trip edition' },
    ],
  },
  {
    id: 'himalayan-winter',
    title: 'Himalayan Winter Trails',
    region: 'Himachal Pradesh',
    tripSlug: 'triund-trek',
    instagramUrl: 'https://www.instagram.com/musaafirco._/',
    coverImage: '/images/trips/himalayan-winter.jpg',
    photos: [
      { src: '/images/trips/himalayan-winter.jpg', alt: 'Himalayan winter snow ridge' },
      { src: '/images/trips/winter-snow-treks.jpg', alt: 'Winter snow trek trail' },
    ],
  },
  {
    id: 'high-altitude',
    title: 'High-Altitude Expeditions',
    region: 'Himachal Pradesh',
    tripSlug: 'spiti-valley-road-trip',
    instagramUrl: 'https://www.instagram.com/musaafirco._/',
    coverImage: '/images/trips/annapurna-2.jpg',
    photos: [
      { src: '/images/trips/annapurna-2.jpg', alt: 'High-altitude mountain pass' },
      { src: '/images/trips/annapurna-1.jpg', alt: 'Alpine valley expedition' },
      { src: '/images/trips/annapurna-3.jpg', alt: 'Mountain peaks at dawn' },
    ],
  },
]

export default function GalleryPage() {
  return (
    <>
      {/* Header */}
      <div className="bg-forest pt-28 pb-12">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sunset mb-3">
            Kahaniya in Frames
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-sand mb-3">
            Gallery
          </h1>
          <p className="text-sand/65 max-w-xl text-sm sm:text-base">
            Campfires, summit sunrises, ghat evenings, and coastal mornings — organised into trip albums straight from{' '}
            <a
              href="https://www.instagram.com/musaafirco._/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sunset hover:underline inline-flex items-center gap-1 font-semibold"
            >
              @musaafirco._ <InstagramMark size={14} />
            </a>
            .
          </p>
        </Container>
      </div>

      {/* Trip Albums */}
      <section className="bg-sand py-12 md:py-16">
        <Container>
          <div className="mb-8">
            <SectionLabel>Trip Albums</SectionLabel>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-forest leading-tight">
              Stories from the trail
            </h2>
          </div>

          <GalleryAlbums albums={albums} />
        </Container>
      </section>
    </>
  )
}
