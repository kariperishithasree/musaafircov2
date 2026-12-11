'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import SectionLabel from '@/components/shared/SectionLabel'

function sanitizeCallbackUrl(raw: string | null): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return null
  }
  return raw
}

interface SignInClientProps {
  googleEnabled: boolean
}

function SignInForm({ googleEnabled }: SignInClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = sanitizeCallbackUrl(searchParams.get('callbackUrl'))
  const urlError = searchParams.get('error')

  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(
    urlError === 'google_not_configured'
      ? 'Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local to connect to Google.'
      : urlError === 'google_auth_failed'
        ? 'Google Sign-In could not be completed. Please try again.'
        : urlError === 'admin_required'
          ? 'Please sign in with an admin account to access /admin.'
          : null
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (mode === 'signup') {
      if (password.length < 8) {
        setError('Password must be at least 8 characters')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
    }

    setSubmitting(true)
    try {
      const endpoint = mode === 'signin' ? '/api/auth/login' : '/api/auth/signup'
      const payload =
        mode === 'signin'
          ? { email, password }
          : { name, phone, email, password, confirmPassword }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? 'Authentication failed')
      }

      const destination =
        callbackUrl ?? (data.user?.role === 'admin' ? '/admin' : '/')
      router.push(destination)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const googleHref = callbackUrl
    ? `/api/auth/google?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : '/api/auth/google'

  const inputClass =
    'w-full rounded-2xl bg-white border border-stone/20 px-4 py-3 text-sm text-forest placeholder:text-stone/45 focus:outline-none focus:border-sunset focus:ring-2 focus:ring-sunset/25 transition-colors'

  return (
    <div className="w-full max-w-md mx-auto bg-white border border-stone/10 rounded-3xl p-5 sm:p-9 shadow-[0_20px_60px_rgba(26,36,33,0.08)]">
      <SectionLabel>Musaafir Account</SectionLabel>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest mb-2">
        {mode === 'signin' ? 'Welcome back.' : 'Create account.'}
      </h1>
      <p className="text-stone text-sm mb-6">
        {mode === 'signin'
          ? googleEnabled
            ? 'Sign in with Google or your email to continue.'
            : 'Sign in with your email and password to continue.'
          : 'Join MusaafirCo to manage your bookings and destination requests.'}
      </p>

      <a
        href={googleHref}
        onClick={(e) => {
          if (!googleEnabled) {
            e.preventDefault()
            setError(
              'Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local to connect to Google.'
            )
          }
        }}
        className="flex items-center justify-center gap-3 w-full rounded-full bg-white hover:bg-sand border border-stone/20 shadow-xs text-forest font-semibold text-sm py-3 px-4 transition-colors mb-6"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        Continue with Google
      </a>

      <div className="relative flex items-center justify-center my-6">
        <div className="border-t border-stone/15 w-full" />
        <span className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone/70 bg-white shrink-0">
          OR USE EMAIL
        </span>
        <div className="border-t border-stone/15 w-full" />
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-sand-dark mb-6">
        <button
          type="button"
          onClick={() => {
            setMode('signin')
            setError(null)
          }}
          className={`py-2.5 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            mode === 'signin'
              ? 'bg-white text-forest shadow-xs'
              : 'text-stone hover:text-forest'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup')
            setError(null)
          }}
          className={`py-2.5 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            mode === 'signup'
              ? 'bg-white text-forest shadow-xs'
              : 'text-stone hover:text-forest'
          }`}
        >
          Create account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <>
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-forest mb-1.5">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                placeholder="Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="auth-phone" className="block text-xs font-semibold text-forest mb-1.5">
                Phone / WhatsApp number
              </label>
              <input
                id="auth-phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold text-forest mb-1.5">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            placeholder="priya@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-xs font-semibold text-forest mb-1.5">
            Password {mode === 'signup' && <span className="text-stone font-normal">(min 8 chars)</span>}
          </label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'signup' ? 8 : 1}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Show password"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone/60 hover:text-forest cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {mode === 'signup' && (
          <div>
            <label htmlFor="auth-confirm-password" className="block text-xs font-semibold text-forest mb-1.5">
              Confirm password
            </label>
            <div className="relative">
              <input
                id="auth-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label="Show confirm password"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone/60 hover:text-forest cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-sunset hover:bg-sunset-dark disabled:opacity-60 text-white font-semibold text-xs sm:text-sm uppercase tracking-[0.15em] py-3.5 px-6 transition-colors cursor-pointer"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Sign in'
              : 'Create account'}
        </button>
      </form>
    </div>
  )
}

export default function SignInClient({ googleEnabled }: SignInClientProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto text-center text-stone text-sm">
          Loading sign in...
        </div>
      }
    >
      <SignInForm googleEnabled={googleEnabled} />
    </Suspense>
  )
}
