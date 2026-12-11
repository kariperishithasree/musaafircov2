import { NextResponse } from 'next/server'
import { z } from 'zod'
import { appendRecord, readCollection } from '@/lib/store'

const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
})

export interface NewsletterRecord {
  id: string
  email: string
  createdAt: string
}

const FILE = 'newsletter.json'

export async function GET() {
  const subscribers = await readCollection<NewsletterRecord>(FILE)
  return NextResponse.json({ count: subscribers.length })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = newsletterSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid email address' },
        { status: 400 }
      )
    }

    const existing = await readCollection<NewsletterRecord>(FILE)
    const normalized = parsed.data.email.toLowerCase()
    if (existing.some((item) => item.email.toLowerCase() === normalized)) {
      return NextResponse.json({ ok: true, alreadySubscribed: true }, { status: 200 })
    }

    const record: NewsletterRecord = {
      id: crypto.randomUUID(),
      email: normalized,
      createdAt: new Date().toISOString(),
    }

    await appendRecord(FILE, record)
    return NextResponse.json({ ok: true, subscriber: record }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Unable to subscribe right now' }, { status: 500 })
  }
}
