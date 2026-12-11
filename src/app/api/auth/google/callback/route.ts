import { NextResponse } from 'next/server'
import { appendRecord, readCollection } from '@/lib/store'
import {
  hashPassword,
  SESSION_COOKIE,
  sessionCookieOptions,
  signSessionToken,
  type StoredUser,
} from '@/lib/auth'

function parseCallbackUrl(state: string | null): string {
  if (!state) return '/'
  try {
    const parsed = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'))
    const raw = parsed?.callbackUrl
    if (typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//')) {
      return raw
    }
  } catch {
    // ignore malformed state
  }
  return '/'
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const callbackUrl = parseCallbackUrl(url.searchParams.get('state'))

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/signin?error=google_auth_failed', url.origin))
  }

  try {
    const redirectUri = `${url.origin}/api/auth/google/callback`
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/signin?error=google_auth_failed', url.origin))
    }

    const tokenData = await tokenRes.json()
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })

    if (!profileRes.ok) {
      return NextResponse.redirect(new URL('/signin?error=google_auth_failed', url.origin))
    }

    const profile = await profileRes.json()
    const email = String(profile.email || '').toLowerCase()
    const name = String(profile.name || email.split('@')[0] || 'Musaafir Traveller')

    if (!email) {
      return NextResponse.redirect(new URL('/signin?error=google_auth_failed', url.origin))
    }

    const users = await readCollection<StoredUser>('users.json')
    let user = users.find((u) => u.email.toLowerCase() === email)

    if (!user) {
      user = {
        id: crypto.randomUUID(),
        name,
        email,
        role: 'user',
        provider: 'google',
        passwordHash: hashPassword(crypto.randomUUID()),
        createdAt: new Date().toISOString(),
      }
      await appendRecord('users.json', user)
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role === 'admin' ? ('admin' as const) : ('user' as const),
    }

    const token = signSessionToken(sessionUser)
    const destination =
      callbackUrl !== '/'
        ? callbackUrl
        : sessionUser.role === 'admin'
          ? '/admin'
          : '/'

    const response = NextResponse.redirect(new URL(destination, url.origin))
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)
    return response
  } catch {
    return NextResponse.redirect(new URL('/signin?error=google_auth_failed', url.origin))
  }
}
