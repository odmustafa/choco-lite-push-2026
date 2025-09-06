import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function ProfilePage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <main id="main-content" className="min-h-screen">
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <section className="hero-section">
            <div className="hero-content">
              <h1 className="text-4xl font-bold text-white mb-2">Profile</h1>
              <p className="text-fg-secondary">
                Manage your account information and preferences
              </p>
            </div>
          </section>

          {/* Profile Card */}
          <div className="city-card">
            <div className="flex items-center mb-6">
              <div className="w-20 h-20 bg-pink-500 rounded-full flex items-center justify-center text-2xl font-bold text-white">
                {user.firstName ? user.firstName.charAt(0).toUpperCase() : user.emailAddresses[0].emailAddress.charAt(0).toUpperCase()}
              </div>
              <div className="ml-6">
                <h2 className="text-2xl font-bold text-white">
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user.emailAddresses[0].emailAddress
                  }
                </h2>
                <p className="text-gray-300">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Profile Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Email Address
                </label>
                <div className="bg-gray-800 border border-gray-600 rounded-lg p-3">
                  <p className="text-white">{user.emailAddresses[0].emailAddress}</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Account Status
                </label>
                <div className="bg-gray-800 border border-gray-600 rounded-lg p-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                </div>
              </div>

              {user.firstName && (
                <div>
                  <label className="block text-gray-400 text-sm font-medium mb-2">
                    First Name
                  </label>
                  <div className="bg-gray-800 border border-gray-600 rounded-lg p-3">
                    <p className="text-white">{user.firstName}</p>
                  </div>
                </div>
              )}

              {user.lastName && (
                <div>
                  <label className="block text-gray-400 text-sm font-medium mb-2">
                    Last Name
                  </label>
                  <div className="bg-gray-800 border border-gray-600 rounded-lg p-3">
                    <p className="text-white">{user.lastName}</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  User ID
                </label>
                <div className="bg-gray-800 border border-gray-600 rounded-lg p-3">
                  <p className="text-gray-300 text-sm font-mono">{user.id}</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">
                  Last Sign In
                </label>
                <div className="bg-gray-800 border border-gray-600 rounded-lg p-3">
                  <p className="text-white">
                    {user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Link
              href="/submit-art"
              className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-pink-500 transition-colors duration-300 group"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center group-hover:bg-pink-400 transition-colors">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-white font-medium">Submit Artwork</h3>
                  <p className="text-gray-400 text-sm">Apply to showcase your art</p>
                </div>
              </div>
            </Link>

            <Link
              href="/my-submissions"
              className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-pink-500 transition-colors duration-300 group"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center group-hover:bg-pink-400 transition-colors">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-white font-medium">My Submissions</h3>
                  <p className="text-gray-400 text-sm">Track application status</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <Link
              href="/dashboard"
              className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </Link>

            <button className="inline-flex items-center px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors duration-300">
              Edit Profile
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
