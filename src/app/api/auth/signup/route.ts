import { NextResponse } from 'next/server'
import { z } from 'zod'
import { appendRecord, readCollection } from '@/lib/store'
import {
  hashPassword,
  SESSION_COOKIE,
  sessionCookieOptions,
  signSessionToken,
  type StoredUser,
} from '@/lib/auth'

const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z.string().trim().optional().default(''),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => data.confirmPassword === undefined || data.password === data.confirmPassword,
    { message: 'Passwords do not match', path: ['confirmPassword'] }
  )

const USERS_FILE = 'users.json'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = signupSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid signup data' },
        { status: 400 }
      )
    }

    const email = parsed.data.email.toLowerCase()
    const users = await readCollection<StoredUser>(USERS_FILE)
    if (users.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    const user: StoredUser = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email,
      ...(parsed.data.phone ? { phone: parsed.data.phone } : {}),
      role: 'user',
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    }

    await appendRecord(USERS_FILE, user)

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      ...(user.phone ? { phone: user.phone } : {}),
      role: user.role,
    }
    const token = signSessionToken(sessionUser)
    const response = NextResponse.json({ ok: true, user: sessionUser }, { status: 201 })
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)
    return response
  } catch {
    return NextResponse.json({ error: 'Unable to create account' }, { status: 500 })
  }
}
