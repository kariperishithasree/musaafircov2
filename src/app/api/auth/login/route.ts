import { NextResponse } from 'next/server'
import { z } from 'zod'
import { appendRecord, readCollection } from '@/lib/store'
import {
  hashPassword,
  SESSION_COOKIE,
  sessionCookieOptions,
  signSessionToken,
  verifyPassword,
  type StoredUser,
} from '@/lib/auth'

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

const USERS_FILE = 'users.json'
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@musaafirco.in').toLowerCase()
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'MusaafirAdmin@2026'

async function ensureAdminSeeded(): Promise<StoredUser[]> {
  const users = await readCollection<StoredUser>(USERS_FILE)
  if (!users.some((u) => u.email.toLowerCase() === ADMIN_EMAIL)) {
    const adminUser: StoredUser = {
      id: crypto.randomUUID(),
      name: 'MusaafirCo Admin',
      email: ADMIN_EMAIL,
      role: 'admin',
      passwordHash: hashPassword(ADMIN_PASSWORD),
      createdAt: new Date().toISOString(),
    }
    return appendRecord(USERS_FILE, adminUser)
  }
  return users
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid login credentials' },
        { status: 400 }
      )
    }

    const email = parsed.data.email.toLowerCase()
    const users = await ensureAdminSeeded()
    const user = users.find((u) => u.email.toLowerCase() === email)

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      ...(user.phone ? { phone: user.phone } : {}),
      role: user.role === 'admin' ? ('admin' as const) : ('user' as const),
    }
    const token = signSessionToken(sessionUser)
    const response = NextResponse.json({ ok: true, user: sessionUser })
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)
    return response
  } catch {
    return NextResponse.json({ error: 'Unable to sign in' }, { status: 500 })
  }
}
