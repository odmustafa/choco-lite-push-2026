import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import UserDashboard from '@/components/dashboard/UserDashboard'

export default async function DashboardPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <main id="main-content">
      <UserDashboard />
    </main>
  )
}