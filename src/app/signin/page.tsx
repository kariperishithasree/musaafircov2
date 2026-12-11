import Container from '@/components/layout/Container'
import SignInClient from '@/components/auth/SignInClient'

export const dynamic = 'force-dynamic'

export default function SignInPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  )

  return (
    <section className="min-h-[85vh] bg-sand pt-28 pb-20 flex items-center">
      <Container narrow>
        <SignInClient googleEnabled={googleEnabled} />
      </Container>
    </section>
  )
}
