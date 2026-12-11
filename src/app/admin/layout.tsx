import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (!user) {
    redirect('/signin?callbackUrl=/admin')
  }
  if (user.role !== 'admin') {
    redirect('/signin?callbackUrl=/admin&error=admin_required')
  }
  return <>{children}</>
}
