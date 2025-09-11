import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import AdminDashboard from '@/components/dashboard/AdminDashboard'

export default async function AdminPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  // Role-based access control is now handled in the AdminDashboard component
  // using the useRoleAccess hook for better integration with Convex data

  return (
    <main id="main-content">
      <AdminDashboard />
    </main>
  )
}