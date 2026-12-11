import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getSessionUser, type StoredUser } from '@/lib/auth'
import { appendRecord, readCollection, updateRecords } from '@/lib/store'

const logRequestSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phone: z.string().trim().min(7, 'Enter a valid phone or WhatsApp number'),
  email: z.string().trim().email('Enter a valid email address'),
  destination: z.string().trim().min(2, 'Destination is required'),
  travelTime: z.string().trim().min(2, 'Preferred travel time is required'),
  notes: z.string().trim().optional().default(''),
})

export interface LogRecord {
  id: string
  name: string
  phone: string
  email: string
  destination: string
  travelTime: string
  notes: string
  createdAt: string
}

const FILE = 'log-requests.json'

export async function GET() {
  const records = await readCollection<LogRecord>(FILE)
  return NextResponse.json({ requests: records })
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in to submit a destination request.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const parsed = logRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request data' },
        { status: 400 }
      )
    }

    const record: LogRecord = {
      id: crypto.randomUUID(),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    }

    await appendRecord(FILE, record)
    await updateRecords<StoredUser>('users.json', (users) =>
      users.map((u) =>
        u.email.toLowerCase() === user.email.toLowerCase() && !u.phone
          ? { ...u, phone: record.phone }
          : u
      )
    )

    const digitsPhone = record.phone.replace(/\D/g, '')
    const whatsappDigits = digitsPhone.length === 10 ? `91${digitsPhone}` : digitsPhone
    const summaryText = `New Safar Request: ${record.destination} (${record.travelTime}) from ${record.name} | Phone: ${record.phone} | Email: ${record.email}${record.notes ? ` | Notes: ${record.notes}` : ''} | Reply: https://wa.me/${whatsappDigits}`

    const callMeBotKey = process.env.CALLMEBOT_API_KEY
    const callMeBotPhone = process.env.CALLMEBOT_PHONE || '919550086457'
    if (callMeBotKey) {
      fetch(
        `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(callMeBotPhone)}&text=${encodeURIComponent(summaryText)}&apikey=${encodeURIComponent(callMeBotKey)}`
      ).catch(() => {})
    }

    const webhookUrl = process.env.MOBILE_NOTIFY_WEBHOOK_URL
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'destination_request',
          text: summaryText,
          record,
        }),
      }).catch(() => {})
    }

    return NextResponse.json({ ok: true, request: record }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Unable to save destination request' }, { status: 500 })
  }
}
