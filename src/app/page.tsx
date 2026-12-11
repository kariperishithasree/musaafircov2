import Hero from '@/components/home/Hero'
import StatBand from '@/components/shared/StatBand'
import WhyMusaafir from '@/components/home/WhyMusaafir'
import PopularDestinations from '@/components/home/PopularDestinations'
import SafetyGuides from '@/components/home/SafetyGuides'
import NewsletterCTA from '@/components/home/NewsletterCTA'

const stats = [
  { value: '18', label: 'Upcoming batches' },
  { value: '5', label: 'Trips on offer' },
]

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatBand stats={stats} />
      <WhyMusaafir />
      <PopularDestinations />
      <SafetyGuides />
      <NewsletterCTA />
    </>
  )
}
