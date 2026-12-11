import { NextResponse } from 'next/server'

function sanitizeCallbackUrl(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/'
  }
  return raw
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const callbackUrl = sanitizeCallbackUrl(url.searchParams.get('callbackUrl'))

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    const redirectUrl = new URL('/signin', url.origin)
    redirectUrl.searchParams.set('error', 'google_not_configured')
    if (callbackUrl !== '/') {
      redirectUrl.searchParams.set('callbackUrl', callbackUrl)
    }
    return NextResponse.redirect(redirectUrl)
  }

  const redirectUri = `${url.origin}/api/auth/google/callback`
  const state = Buffer.from(JSON.stringify({ callbackUrl }), 'utf8').toString('base64url')

  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  googleAuthUrl.searchParams.set('client_id', clientId)
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri)
  googleAuthUrl.searchParams.set('response_type', 'code')
  googleAuthUrl.searchParams.set('scope', 'openid email profile')
  googleAuthUrl.searchParams.set('state', state)
  googleAuthUrl.searchParams.set('prompt', 'select_account')

  return NextResponse.redirect(googleAuthUrl)
}
