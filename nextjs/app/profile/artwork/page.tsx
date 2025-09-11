import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import ArtworkManager from '@/components/profile/ArtworkManager'

export default async function ArtworkPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <main id="main-content" className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <section className="hero-section mb-8">
            <div className="hero-content">
              <h1 className="hero-title">Artwork Management</h1>
              <p className="hero-subtitle">
                Manage your artwork portfolio and submissions
              </p>
            </div>
          </section>

          <ArtworkManager />
        </div>
      </div>
    </main>
  )
}
