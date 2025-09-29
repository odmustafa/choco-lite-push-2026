import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import UserProfile from '@/components/profile/UserProfile'

export default async function ProfilePage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <main id="main-content">
      <div className="container mx-auto px-4 py-8">
        <section className="hero-section mb-6">
          <div className="hero-content">
            <h1 className="hero-title">My Profile</h1>
            <p className="hero-subtitle">Manage your public profile and account</p>
          </div>
        </section>
        <div className="mb-6 flex flex-wrap gap-3">
          <a href="/profile/account" className="btn btn-secondary">Account Settings</a>
        </div>
        <UserProfile />
      </div>
    </main>
  )
}