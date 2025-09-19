import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import VendorApplicationForm from '@/components/forms/VendorApplicationForm'

export default async function VendorApplicationPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Vendor Application</h1>
            <p className="text-gray-300">
              Apply to sell your products at upcoming Chocolate and Art Shows
            </p>
          </div>

          {/* Navigation */}
          <div className="mb-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center text-pink-500 hover:text-pink-400 transition-colors duration-300"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </Link>
          </div>

          {/* Application Form */}
          <VendorApplicationForm />
        </div>
      </div>
    </div>
  )
}
