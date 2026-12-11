'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/trips', label: 'Safar' },
  { href: '/contact', label: 'Log' },
  { href: '/about', label: 'Kahaniya' },
  { href: '/gallery', label: 'Gallery' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userName, setUserName] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<'user' | 'admin' | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        setUserName(data.user?.name ?? null)
        setUserRole(data.user?.role ?? null)
      })
      .catch(() => {
        setUserName(null)
        setUserRole(null)
      })
  }, [pathname])

  const isHome = pathname === '/'
  const transparent = isHome && !scrolled
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-40 transition-all duration-300',
        transparent
          ? 'bg-transparent'
          : 'bg-forest/95 backdrop-blur-md shadow-md'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex flex-col leading-none min-w-0">
            <span
              className={cn(
                'font-accent text-xl sm:text-2xl tracking-[0.08em] transition-colors',
                transparent ? 'text-white' : 'text-sand'
              )}
            >
              MUSAAFIR CO
            </span>
            <span className="hidden sm:block mt-1 text-[0.58rem] uppercase tracking-[0.28em] text-white/40">
              Safar • Log • Kahaniya
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-semibold transition-colors',
                  isActive(link.href)
                    ? 'text-sunset'
                    : transparent
                      ? 'text-white/80 hover:text-white'
                      : 'text-sand/80 hover:text-sand'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {userName ? (
              userRole === 'admin' ? (
                <Link
                  href="/admin"
                  className="px-4 py-2 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Admin
                </Link>
              ) : (
                <>
                  <span className="px-3 py-1.5 rounded-full bg-white/10 text-sand text-xs font-semibold">
                    {userName.split(' ')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch('/api/auth/logout', { method: 'POST' })
                      setUserName(null)
                      setUserRole(null)
                      window.location.href = '/'
                    }}
                    className="px-3 py-1.5 rounded-full border border-white/20 text-sand/80 hover:text-white hover:border-sunset text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              )
            ) : (
              <Link
                href="/signin"
                className="px-4 py-2 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className={cn(
              'md:hidden p-2 rounded-full transition-colors cursor-pointer',
              transparent
                ? 'text-white hover:bg-white/10'
                : 'text-sand hover:bg-white/10'
            )}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden bg-forest border-t border-white/10">
          <nav className="flex flex-col px-4 py-4 gap-1 pb-safe">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-4 py-4 rounded-2xl text-base font-semibold transition-colors',
                  isActive(link.href)
                    ? 'text-sunset bg-white/5'
                    : 'text-sand/80 hover:text-sand hover:bg-white/5'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={userName ? (userRole === 'admin' ? '/admin' : '/') : '/signin'}
              className="mt-2 px-4 py-3 rounded-2xl bg-sunset text-white text-center text-sm font-semibold"
            >
              {userName ? (userRole === 'admin' ? 'Admin Dashboard' : userName.split(' ')[0]) : 'Sign in'}
            </Link>
            {userName && (
              <button
                type="button"
                onClick={async () => {
                  await fetch('/api/auth/logout', { method: 'POST' })
                  setUserName(null)
                  setUserRole(null)
                  window.location.href = '/'
                }}
                className="px-4 py-3 rounded-2xl border border-white/20 text-sand/85 text-center text-sm font-semibold cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
