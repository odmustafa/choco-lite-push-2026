import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function SubmitArtPage() {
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
            <h1 className="text-4xl font-bold text-white mb-2">Artist Application</h1>
            <p className="text-gray-300">
              Submit your artwork for consideration in upcoming Chocolate & Art Shows
            </p>
          </div>

          {/* Application Form */}
          <div className="bg-gray-900 border-2 border-pink-500 rounded-lg p-8">
            <form className="space-y-6">
              {/* Personal Information */}
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="firstName" className="block text-gray-300 font-medium mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      defaultValue={user.firstName || ''}
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-gray-300 font-medium mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      defaultValue={user.lastName || ''}
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-gray-300 font-medium mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      defaultValue={user.emailAddresses[0].emailAddress}
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      required
                      readOnly
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-gray-300 font-medium mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="(555) 123-4567"
                    />
                  </div>
                </div>
              </div>

              {/* Artist Information */}
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Artist Information</h2>
                <div className="space-y-6">
                  <div>
                    <label htmlFor="artistName" className="block text-gray-300 font-medium mb-2">
                      Artist/Stage Name
                    </label>
                    <input
                      type="text"
                      id="artistName"
                      name="artistName"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="Your professional artist name"
                    />
                  </div>
                  <div>
                    <label htmlFor="artMedium" className="block text-gray-300 font-medium mb-2">
                      Primary Art Medium *
                    </label>
                    <select
                      id="artMedium"
                      name="artMedium"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      required
                    >
                      <option value="">Select your primary medium</option>
                      <option value="painting">Painting</option>
                      <option value="sculpture">Sculpture</option>
                      <option value="photography">Photography</option>
                      <option value="digital">Digital Art</option>
                      <option value="mixed-media">Mixed Media</option>
                      <option value="jewelry">Jewelry</option>
                      <option value="ceramics">Ceramics</option>
                      <option value="textiles">Textiles</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="experience" className="block text-gray-300 font-medium mb-2">
                      Years of Experience *
                    </label>
                    <select
                      id="experience"
                      name="experience"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      required
                    >
                      <option value="">Select experience level</option>
                      <option value="beginner">Less than 1 year</option>
                      <option value="intermediate">1-3 years</option>
                      <option value="experienced">3-5 years</option>
                      <option value="professional">5+ years</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bio" className="block text-gray-300 font-medium mb-2">
                      Artist Bio *
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      rows={4}
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="Tell us about yourself and your artistic journey..."
                      required
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Artwork Submission */}
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Artwork Submission</h2>
                <div className="space-y-6">
                  <div>
                    <label htmlFor="artworkTitle" className="block text-gray-300 font-medium mb-2">
                      Artwork Title *
                    </label>
                    <input
                      type="text"
                      id="artworkTitle"
                      name="artworkTitle"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="Title of the piece you'd like to showcase"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="artworkDescription" className="block text-gray-300 font-medium mb-2">
                      Artwork Description *
                    </label>
                    <textarea
                      id="artworkDescription"
                      name="artworkDescription"
                      rows={3}
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="Describe your artwork, inspiration, and techniques used..."
                      required
                    ></textarea>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="dimensions" className="block text-gray-300 font-medium mb-2">
                        Dimensions
                      </label>
                      <input
                        type="text"
                        id="dimensions"
                        name="dimensions"
                        className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                        placeholder="e.g., 24 x 36 inches"
                      />
                    </div>
                    <div>
                      <label htmlFor="price" className="block text-gray-300 font-medium mb-2">
                        Price (if for sale)
                      </label>
                      <input
                        type="text"
                        id="price"
                        name="price"
                        className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                        placeholder="$0.00"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="artworkImages" className="block text-gray-300 font-medium mb-2">
                      Artwork Images *
                    </label>
                    <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-pink-500 transition-colors duration-300">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="mt-4">
                        <label htmlFor="artworkImages" className="cursor-pointer">
                          <span className="mt-2 block text-sm font-medium text-gray-300">
                            Upload artwork images
                          </span>
                          <input id="artworkImages" name="artworkImages" type="file" className="sr-only" multiple accept="image/*" />
                        </label>
                        <p className="mt-1 text-xs text-gray-500">PNG, JPG, GIF up to 10MB each</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Additional Information</h2>
                <div className="space-y-6">
                  <div>
                    <label htmlFor="website" className="block text-gray-300 font-medium mb-2">
                      Website/Portfolio
                    </label>
                    <input
                      type="url"
                      id="website"
                      name="website"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="instagram" className="block text-gray-300 font-medium mb-2">
                      Instagram Handle
                    </label>
                    <input
                      type="text"
                      id="instagram"
                      name="instagram"
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="@yourusername"
                    />
                  </div>
                  <div>
                    <label htmlFor="additionalInfo" className="block text-gray-300 font-medium mb-2">
                      Additional Comments
                    </label>
                    <textarea
                      id="additionalInfo"
                      name="additionalInfo"
                      rows={3}
                      className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                      placeholder="Any additional information you'd like us to know..."
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Terms and Submit */}
              <div className="space-y-6">
                <div className="flex items-start">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    className="mt-1 h-4 w-4 text-pink-500 focus:ring-pink-500 border-gray-600 rounded bg-gray-800"
                    required
                  />
                  <label htmlFor="terms" className="ml-3 text-gray-300">
                    I agree to the{' '}
                    <Link href="/terms" className="text-pink-500 hover:text-pink-400">
                      Terms and Conditions
                    </Link>{' '}
                    and understand that submission does not guarantee acceptance.
                  </label>
                </div>

                <div className="flex justify-between">
                  <Link 
                    href="/dashboard" 
                    className="inline-flex items-center px-6 py-3 border border-gray-600 rounded-lg text-gray-300 hover:text-white hover:border-gray-500 transition-colors duration-300"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Dashboard
                  </Link>

                  <button
                    type="submit"
                    className="inline-flex items-center px-8 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
                  >
                    Submit Application
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
