import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import MySubmissionDetails from '@/components/mySubmissions/MySubmissionDetails'

export default async function MyApplicationDetailsPage() {
  const user = await currentUser()
  if (!user) redirect('/sign-in')

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Submission Details</h1>
            <p className="text-gray-300">View your submission and its current status.</p>
          </div>

          <MySubmissionDetails />

          <div className="mt-12">
            <Link href="/my-applications" className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to My Applications
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

