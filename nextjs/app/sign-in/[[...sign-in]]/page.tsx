import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
    return (
        <div className="min-h-screen bg-black flex items-center justify-center px-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
                    <p className="text-gray-300">Sign in to your Chocolate and Art Show account</p>
                </div>

                <SignIn
                    appearance={{
                        elements: {
                            // Main card styling
                            card: 'bg-gray-900 border-2 border-pink-500 shadow-2xl shadow-pink-500/20',

                            // Header styling
                            headerTitle: 'text-white text-2xl font-bold',
                            headerSubtitle: 'text-gray-300',

                            // Form styling
                            formButtonPrimary: 'bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50 border-0',

                            // Input styling
                            formFieldInput: 'bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300',
                            formFieldLabel: 'text-gray-300 font-medium',

                            // Social buttons
                            socialButtonsBlockButton: 'border-2 border-pink-500 text-white hover:bg-pink-500 hover:text-white transition-all duration-300 rounded-lg',
                            socialButtonsBlockButtonText: 'text-white font-medium',

                            // Links and footer
                            footerActionLink: 'text-pink-500 hover:text-pink-400 font-medium transition-colors duration-300',
                            footerActionText: 'text-gray-300',

                            // Divider
                            dividerLine: 'bg-gray-600',
                            dividerText: 'text-gray-400',

                            // Error styling
                            formFieldErrorText: 'text-red-400',

                            // Loading state
                            spinner: 'text-pink-500',

                            // Additional styling
                            formFieldAction: 'text-pink-500 hover:text-pink-400',
                            identityPreviewText: 'text-gray-300',
                            identityPreviewEditButton: 'text-pink-500 hover:text-pink-400',

                            // Card content
                            main: 'p-8',

                            // Form container
                            form: 'space-y-6',

                            // Button group
                            formButtonGroup: 'space-y-4',

                            // Social buttons container
                            socialButtonsBlockButtonArrow: 'text-gray-400',

                            // Footer
                            footer: 'mt-8 pt-6 border-t border-gray-700',
                        },
                        layout: {
                            socialButtonsPlacement: 'bottom',
                            socialButtonsVariant: 'blockButton',
                        },
                    }}
                    routing="path"
                    path="/sign-in"
                    signUpUrl="/sign-up"
                />
            </div>
        </div>
    )
}