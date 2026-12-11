'use client'

import { ArrowUpRight, Mail, MessageCircle } from 'lucide-react'
import Container from '@/components/layout/Container'
import CommunityBand from '@/components/home/CommunityBand'
import InstagramMark from '@/components/shared/InstagramMark'
import RevealOnScroll from '@/components/shared/RevealOnScroll'
import { company } from '@/data/company'

const contactChannels = [
  {
    id: 'whatsapp',
    title: 'WhatsApp',
    subtitle: 'Usually under 2 hrs',
    href: company.whatsappUrl,
    external: true,
    iconBg: 'bg-green-100',
    icon: <MessageCircle size={20} className="text-green-600" />,
  },
  {
    id: 'email',
    title: 'Email',
    subtitle: company.email,
    href: `mailto:${company.email}?subject=${encodeURIComponent('MusaafirCo Trip Enquiry')}`,
    external: false,
    iconBg: 'bg-sunset/10',
    icon: <Mail size={20} className="text-sunset" />,
  },
  {
    id: 'instagram',
    title: 'Instagram',
    subtitle: company.instagramHandle,
    href: company.instagramUrl,
    external: true,
    iconBg: 'bg-purple-100',
    icon: <InstagramMark size={20} className="text-purple-600" />,
  },
]

export default function ContactPage() {
  return (
    <>
      <CommunityBand isPageHeader />

      <section className="bg-sand py-16 md:py-20">
        <Container>
          <RevealOnScroll>
            <div className="mb-8">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-forest">
                Other ways to reach us
              </h2>
              <p className="text-stone text-sm sm:text-base mt-2 max-w-xl">
                Have a question about a trip or want to say hello? Reach out directly on any of these channels.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {contactChannels.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={channel.external ? '_blank' : undefined}
                  rel={channel.external ? 'noopener noreferrer' : undefined}
                  className="group flex items-center justify-between gap-3 p-5 bg-white rounded-2xl border border-stone/10 hover:border-sunset/40 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl ${channel.iconBg} flex items-center justify-center shrink-0`}
                    >
                      {channel.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-forest text-sm">{channel.title}</p>
                      <p className="text-stone text-xs truncate">{channel.subtitle}</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-stone/40 group-hover:text-sunset group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  />
                </a>
              ))}

              <a
                href={company.whatsappCommunityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-forest-light hover:bg-forest rounded-2xl p-5 flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-sunset text-[11px] font-semibold uppercase tracking-wider mb-1">
                    Response time
                  </p>
                  <p className="text-sand font-semibold text-sm">
                    We reply within 24 hours.
                  </p>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-sand/50 group-hover:text-sunset group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                />
              </a>
            </div>
          </RevealOnScroll>
        </Container>
      </section>
    </>
  )
}
