import Image from 'next/image'
import Container from '@/components/layout/Container'
import SectionLabel from '@/components/shared/SectionLabel'
import RevealOnScroll from '@/components/shared/RevealOnScroll'

const destinations = [
  {
    name: 'Himachal Pradesh',
    tagline: 'Peaks, valleys & pine',
    image: '/images/trips/himalayan-winter.jpg',
  },
  {
    name: 'Uttarakhand',
    tagline: 'The Char Dham & beyond',
    image: '/images/trips/kedarkantha-1.jpg',
  },
  {
    name: 'Rajasthan',
    tagline: 'Desert, forts & colour',
    image: '/images/past-events/dev-deepawali-hero.jpg',
  },
  {
    name: 'Goa',
    tagline: 'Beaches, history & spice',
    image: '/images/past-events/goa-beach.jpg',
  },
  {
    name: 'Karnataka',
    tagline: 'Coffee hills & coastline',
    image: '/images/trips/buda-madhyamaheshwar.jpg',
  },
  {
    name: 'Ladakh & Spiti',
    tagline: 'The cold desert call',
    image: '/images/trips/annapurna-2.jpg',
  },
]

export default function PopularDestinations() {
  return (
    <section className="bg-sand py-16 md:py-24">
      <Container>
        <div className="mb-8 md:mb-12">
          <SectionLabel>Destinations</SectionLabel>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-forest leading-tight">
            Where do you want to go?
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {destinations.map((dest, i) => (
            <RevealOnScroll key={dest.name} delay={i * 0.07} className="w-full min-w-0">
              <div className="group relative block w-full rounded-2xl overflow-hidden aspect-[4/5]">
                <Image
                  src={dest.image}
                  alt={dest.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-forest/85 via-forest/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-3.5">
                  <p className="font-display text-white text-sm sm:text-base font-bold leading-tight">
                    {dest.name}
                  </p>
                  <p className="text-white/75 text-[11px] mt-0.5 leading-snug">{dest.tagline}</p>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  )
}
