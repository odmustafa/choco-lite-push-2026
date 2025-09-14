// Configure Convex to accept Clerk-issued JWTs.
// The token name requested by ConvexProviderWithClerk is "convex" by default,
// so the applicationID below must be "convex" and the Clerk JWT template with
// that name must exist in your Clerk dashboard.
//
// CLERK_JWT_ISSUER_DOMAIN should look like:
//   https://<your-subdomain>.clerk.accounts.dev
// or your production Clerk issuer domain.

const config = {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      applicationID: "convex",
    },
  ],
};

export default config;
