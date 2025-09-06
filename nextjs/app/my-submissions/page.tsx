import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

// Mock data for demonstration - in real app this would come from database
const mockSubmissions = [
  {
    id: '1',
    artworkTitle: 'Neon Dreams',
    artMedium: 'Digital Art',
    submittedDate: '2024-01-15',
    status: 'under_review',
    eventName: 'Dallas Chocolate & Art Show 2025',
    notes: 'Your submission is currently being reviewed by our curatorial team.'
  },
  {
    id: '2',
    artworkTitle: 'Chocolate Sculptures',
    artMedium: 'Sculpture',
    submittedDate: '2024-01-10',
    status: 'accepted',
    eventName: 'Dallas Chocolate & Art Show 2025',
    notes: 'Congratulations! Your artwork has been accepted for display.'
  },
  {
    id: '3',
    artworkTitle: 'Sweet Abstractions',
    artMedium: 'Painting',
    submittedDate: '2024-01-05',
    status: 'rejected',
    eventName: 'Dallas Chocolate & Art Show 2025',
    notes: 'Thank you for your submission. While your work is impressive, it doesn\'t fit our current theme.'
  }
]

function getStatusColor(status: string) {
  switch (status) {
    case 'accepted':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

function getStatusText(status: string) {
  switch (status) {
    case 'accepted':
      return 'Accepted'
    case 'rejected':
      return 'Not Selected'
    case 'under_review':
      return 'Under Review'
    default:
      return 'Unknown'
  }
}

export default async function MySubmissionsPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">My Submissions</h1>
            <p className="text-gray-300">
              Track the status of your artist applications and submissions
            </p>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <Link 
              href="/submit-art" 
              className="inline-flex items-center px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Submit New Artwork
            </Link>
          </div>

          {/* Submissions List */}
          {mockSubmissions.length > 0 ? (
            <div className="space-y-6">
              {mockSubmissions.map((submission) => (
                <div key={submission.id} className="bg-gray-900 border-2 border-gray-700 rounded-lg p-6 hover:border-pink-500 transition-colors duration-300">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-1">
                            {submission.artworkTitle}
                          </h3>
                          <p className="text-gray-400 text-sm">
                            {submission.artMedium} • Submitted {new Date(submission.submittedDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(submission.status)}`}>
                          {getStatusText(submission.status)}
                        </span>
                      </div>
                      
                      <div className="mb-4">
                        <p className="text-gray-300 font-medium mb-1">Event:</p>
                        <p className="text-white">{submission.eventName}</p>
                      </div>

                      {submission.notes && (
                        <div className="mb-4">
                          <p className="text-gray-300 font-medium mb-1">Notes:</p>
                          <p className="text-gray-400 text-sm">{submission.notes}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-4 lg:mt-0 lg:ml-6">
                      <button className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View Details
                      </button>
                      
                      {submission.status === 'under_review' && (
                        <button className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Submissions Yet</h3>
              <p className="text-gray-400 mb-6">
                You haven't submitted any artwork applications yet. Start by submitting your first piece!
              </p>
              <Link 
                href="/submit-art" 
                className="inline-flex items-center px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Submit Your First Artwork
              </Link>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-12 flex justify-between">
            <Link 
              href="/dashboard" 
              className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </Link>

            <div className="flex gap-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
                </svg>
                Filter
              </button>
              
              <button className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
