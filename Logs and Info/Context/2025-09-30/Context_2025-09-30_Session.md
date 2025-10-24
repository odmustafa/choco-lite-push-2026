# Project Context - Chocolate and Art Show (2025-09-30)

## Project Overview

**Project Name**: Chocolate and Art Show Website
**Tech Stack**: Next.js 15.5.3 (Turbopack), Convex, Clerk, Cloudflare R2, Eventbrite API
**Repository**: <https://github.com/odmustafa/choco-instructions-sept3>
**Current Branch**: `features/clerk-profile-roles`
**Main Branch**: `main`

### Purpose

A full-stack web application for the Dallas-based Chocolate and Art Show, featuring:

- Event management and ticketing (Eventbrite integration)
- Artist/vendor applications and profiles
- User role system with automatic elevation
- Admin dashboard for content management
- Gallery and show listings
- Public profiles for artists/vendors

## Current State of Development

### Active Branch: `features/clerk-profile-roles`

**Status**: Ready for testing, not merged to main
**Key Features**:

1. Clerk-based authentication and profile management
2. 6-level role system (L0-L5)
3. Eventbrite OAuth integration for user-level ticket linking
4. Automatic role elevation to Attendee when tickets found
5. Server-side role enforcement with non-downgrade rules
6. Clerk publicMetadata mirroring for roleLevel

### What's Working

- ✅ Clerk sign-in/sign-out
- ✅ Custom profile page with avatar/cover upload to R2
- ✅ Clerk UserProfile component at `/profile/account`
- ✅ Role badge display
- ✅ Admin dashboard with improved dropdown positioning
- ✅ Eventbrite OAuth flow (start → authorize → callback)
- ✅ Token storage in Convex
- ⏳ Order sync and auto-elevation (needs user testing)

### What Needs Testing

1. Eventbrite OAuth with real user account
2. Order sync matching to shows in database
3. Auto-elevation to Attendee role
4. Role badge updates after elevation
5. Clerk metadata mirroring

## Technology Stack Details

### Frontend

- **Next.js 15.5.3** with Turbopack (App Router, NOT Pages Router)
- **React 18+** with Server Components
- **TypeScript** (strict mode)
- **Tailwind CSS** for styling
- **Dark theme** with neon pink accents (#ff2ebd, #ff7ad6)
- **Monoton font** for hero sections

### Backend & Database

- **Convex** - Real-time database with queries, mutations, actions
- **Clerk** - Authentication and user management
- **Cloudflare R2** - Object storage for images (profile, cover, artwork)
- **Eventbrite API** - Event data and user ticket history

### Deployment

- **Vercel** - Hosting and deployment
- **GitHub Actions** - CI/CD automation

## Architecture Patterns

### Authentication Flow

1. User signs in via Clerk (email, OAuth providers)
2. Clerk webhook creates user in Convex on first sign-in
3. User record includes: clerkId, email, name, role, roleLevel
4. roleLevel mirrored to Clerk publicMetadata for client-side access
5. Convex uses `requireUser()` helper to enforce authentication

### Role System

```
L0: Visitor (not signed in)
L1: User (signed in, no special privileges)
L2: Attendee (Eventbrite-linked with ticket history)
L3: Contributor (Artist or Vendor - approved application)
L4: Crew (Limited admin - data management, application review)
L5: Admin (Full access)
```

**Key Rules**:

- Roles cannot be downgraded (enforced server-side)
- Artist and Vendor both map to L3 (Contributor)
- Crew and Staff both map to L4
- Auto-elevation only happens upward (User → Attendee)

### Eventbrite Integration

#### Organization-Level (Admin)

- **Purpose**: Sync all events from organization to database
- **Endpoint**: `/api/eventbrite/sync` (admin only)
- **Token**: Organization-level private token (env var)
- **Frequency**: Manual trigger from admin dashboard

#### User-Level (OAuth)

- **Purpose**: Link user's Eventbrite account for ticket history
- **Flow**: OAuth 2.0 authorization code flow
- **Scopes**: `public`, `orders.read`
- **Storage**: Tokens in `eventbriteAccounts` table
- **Auto-Elevation**: If orders match shows → upgrade to Attendee

### Data Models (Convex Schema)

#### users

```typescript
{
  clerkId: string,
  email: string,
  firstName?: string,
  lastName?: string,
  role: string,  // 'user', 'attendee', 'artist', 'vendor', 'crew', 'admin'
  roleLevel: number,  // 0-5
  avatarUrl?: string,
  coverUrl?: string,
  bio?: string,
  location?: string,
  phone?: string,
  attendedShows?: Id<"shows">[],
  createdAt: number,
  updatedAt: number,
}
```

#### eventbriteAccounts

```typescript
{
  userId: Id<"users">,
  accessToken: string,
  refreshToken?: string,
  expiresAt?: number,
  scope?: string,
  eventbriteUserId?: string,
  connectedAt: number,
  updatedAt: number,
  lastSyncAt?: number,
  ordersCount?: number,
}
```

#### shows

```typescript
{
  eventbriteId: string,
  title: string,
  venue: string,
  city: string,
  date: string,
  startTime: string,
  endTime: string,
  status: string,  // 'upcoming', 'completed', 'cancelled'
  ticketStatus: string,  // 'early-bird', 'on-sale', 'sold-out'
  eventImageUrl?: string,
  description?: string,
  capacity?: number,
  ticketsSold?: number,
  createdAt: number,
  updatedAt: number,
}
```

## File Structure (Key Files)

### Authentication & Profiles

```
nextjs/
├── app/
│   ├── profile/
│   │   ├── page.tsx                    # Custom profile page
│   │   └── account/
│   │       └── page.tsx                # Clerk UserProfile wrapper
│   └── api/
│       ├── webhooks/
│       │   └── clerk/
│       │       └── route.ts            # Clerk webhook handler
│       ├── clerk/
│       │   └── set-role-level/
│       │       └── route.ts            # Admin role update API
│       └── eventbrite/
│           └── oauth/
│               ├── start/
│               │   └── route.ts        # OAuth initiation
│               └── callback/
│                   └── route.ts        # OAuth callback
├── components/
│   └── profile/
│       └── UserProfile.tsx             # Custom profile UI
├── lib/
│   └── roles.ts                        # Role level helpers
└── hooks/
    └── useRoleAccess.ts                # Auth hook
```

### Convex Functions

```
nextjs/convex/
├── users.ts                            # User CRUD + role management
├── eventbriteAccounts.ts               # OAuth token storage + order sync
├── shows.ts                            # Show queries
├── venues.ts                           # Venue management
├── profiles.ts                         # Public profiles
└── schema.ts                           # Database schema
```

### Admin Dashboard

```
nextjs/
├── app/
│   └── admin/
│       └── page.tsx                    # Admin dashboard wrapper
└── components/
    ├── dashboard/
    │   └── AdminDashboard.tsx          # Main admin UI
    └── admin/
        ├── DataManagerShows.tsx        # Show management
        ├── DataManagerVenues.tsx       # Venue management
        ├── DataManagerArtists.tsx      # Artist management
        └── DataManagerVendors.tsx      # Vendor management
```

## Environment Variables

### Required (.env.local)

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Convex
NEXT_PUBLIC_CONVEX_URL=https://...convex.cloud
CONVEX_DEPLOYMENT=prod:...

# Cloudflare R2
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=chocolate-art-show-media
R2_PUBLIC_BUCKET_BOUND=true
R2_PUBLIC_DEV_URL=https://media.chocolateandartshow.com

# Eventbrite (Organization-level)
EVENTBRITE_ORG_TOKEN=...
EVENTBRITE_ORG_ID=...

# Eventbrite (User OAuth)
EVENTBRITE_CLIENT_ID=3BABJHZPIXD37QJ5KM
EVENTBRITE_CLIENT_SECRET=R5ZBBZ2CTK2QS645ZYAXDFROV4DT5NOC4NZJFRSX4UJUWJ53QP
EVENTBRITE_REDIRECT_URI=http://localhost:3000/api/eventbrite/oauth/callback
```

## Design System

### Colors

- **Background**: Black (#000000)
- **Primary**: Neon Pink (#ff2ebd)
- **Secondary**: Light Pink (#ff7ad6)
- **Text**: White (#ffffff)
- **Muted**: Gray-400 (#9ca3af)
- **Cards**: Gray-900 (#111827)

### Typography

- **Hero Font**: Monoton (Google Fonts)
- **Body Font**: System font stack
- **Base Size**: 16px
- **Scale**: Major Third (1.25)
  - h6: 20px
  - h5: 25px
  - h4: 31px
  - h3: 39px
  - h2: 49px
  - h1: 61px

### Spacing

- **Grid**: 8px base unit
- **Padding**: Multiples of 8px (8, 16, 24, 32, 48, 64)
- **Gaps**: 12px, 16px, 24px

### Responsive Breakpoints

- **Mobile**: < 640px (sm)
- **Tablet**: 640px - 1024px (md, lg)
- **Desktop**: > 1024px (xl, 2xl)

### Layout Rules

- **Mobile-first**: Always design for mobile, then scale up
- **Gallery**: Max 3 columns
- **Grid**: 4 items → 2 cols desktop, 1 col mobile
- **Grid**: 3 items → 3 cols desktop, 1 col mobile

## Development Workflow

### Branch Strategy

1. Create feature branch from `main`
2. Work on feature, commit frequently
3. Push after each major task
4. Test thoroughly before merging
5. Create PR for review
6. Merge to `main` after approval

### Commit Message Format

```
<type>(<scope>): <subject>

<body>
```

**Types**: feat, fix, chore, docs, refactor, test
**Example**: `feat(eventbrite): add user OAuth for Attendee elevation`

### Testing Checklist

- [ ] Build succeeds (`npm run build`)
- [ ] Dev server runs without errors
- [ ] TypeScript compiles
- [ ] No ESLint blocking errors
- [ ] Manual testing of new features
- [ ] Responsive design verified
- [ ] Accessibility checked (WCAG 2.1 AA)

## Common Issues & Solutions

### Issue: Turbopack Parser Errors

**Symptom**: "Parsing ecmascript source code failed"
**Cause**: Inconsistent indentation, unclosed JSX tags, mismatched braces
**Solution**:

1. Check brace/parenthesis balance
2. Verify JSX tag closure
3. Use consistent 2-space indentation
4. Clear `.next` directory and restart dev server

### Issue: Convex "Unauthorized" Error

**Symptom**: Error when calling Convex from API routes
**Cause**: ConvexHttpClient not authenticated
**Solution**:

```typescript
const { getToken } = await auth();
const token = await getToken({ template: "convex" });
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
convex.setAuth(token!);
```

### Issue: Clerk Hydration Mismatch

**Symptom**: "Hydration failed" errors with auth state
**Cause**: Server/client auth state mismatch
**Solution**: Wrap auth-dependent UI in `<ClerkLoaded>`

### Issue: Image 400 Errors

**Symptom**: Next.js Image component fails to load
**Cause**: Domain not in `next.config.ts` remotePatterns
**Solution**: Add domain to config:

```typescript
images: {
  remotePatterns: [
    { hostname: 'img.evbuc.com' },  // Eventbrite
    { hostname: '*.convex.cloud' },  // Convex
    { hostname: 'img.clerk.com' },   // Clerk
  ],
}
```

## Next Session Priorities

### Immediate Tasks

1. **Test Eventbrite OAuth** with real user account
2. **Verify order sync** and auto-elevation logic
3. **Merge to main** after successful testing
4. **Deploy to production** via Vercel

### Future Features

1. **Stripe Integration**
   - Artist/vendor product management
   - Stripe Connect marketplace
   - Commission tracking
   - Order fulfillment

2. **Enhanced Permissions**
   - Granular permissions per role
   - Custom permission sets
   - Permission-based UI rendering

3. **Eventbrite Webhooks**
   - Real-time ticket purchase notifications
   - Automatic role elevation on purchase
   - Order status updates

4. **Analytics Dashboard**
   - Role distribution charts
   - Eventbrite connection stats
   - Order sync metrics
   - User engagement tracking

## Important Notes

### DO NOT

- ❌ Change visual design, colors, or layout
- ❌ Use emojis in UI or code
- ❌ Bypass Clerk for authentication
- ❌ Use direct database access instead of Convex
- ❌ Manually edit package.json (use package managers)
- ❌ Use class components (use functional + hooks)
- ❌ Use `<img>` tags (use Next.js `<Image>`)

### ALWAYS

- ✅ Use mobile-first responsive design
- ✅ Maintain WCAG 2.1 AA accessibility
- ✅ Follow KISS, DRY, YAGNI principles
- ✅ Use TypeScript for all new code
- ✅ Test on mobile and desktop
- ✅ Commit and push after major tasks
- ✅ Use Convex for all database operations
- ✅ Use Clerk for all authentication
- ✅ Use Next.js `<Image>` for all images

## Key Contacts & Resources

### Documentation

- Next.js: <https://nextjs.org/docs>
- Convex: <https://docs.convex.dev>
- Clerk: <https://clerk.com/docs>
- Eventbrite API: <https://www.eventbrite.com/platform/api>
- Cloudflare R2: <https://developers.cloudflare.com/r2>

### Project Files

- Rules: `.augment/rules/imported/RULES_AND_GUIDELINES.md`
- Typescale: `TYPESCALE_SYSTEM.md`
- Dev Logs: `Logs and Info/DEVELOPMENT_LOGS/`
- Context: `Logs and Info/Context/`

## Quick Reference Commands

### Development

```bash
# Start dev server
cd nextjs && npm run dev

# Start Convex dev
cd nextjs && npx convex dev

# Build for production
cd nextjs && npm run build

# Type check
cd nextjs && npx tsc --noEmit

# Lint
cd nextjs && npm run lint
```

### Git Workflow

```bash
# Check current branch
git branch

# Create feature branch
git checkout -b features/feature-name

# Commit changes
git add -A
git commit -m "type(scope): message"

# Push to remote
git push

# Switch branches
git checkout main
git checkout features/clerk-profile-roles
```

### Convex

```bash
# Deploy functions
npx convex deploy

# Run dev mode (auto-deploy on save)
npx convex dev

# View logs
npx convex logs

# Run query
npx convex run users:list
```

### Debugging

```bash
# Clear Next.js cache
rm -rf .next

# Clear node_modules
rm -rf node_modules && npm install

# Check for TypeScript errors
npx tsc --noEmit

# View build output
npm run build 2>&1 | tee build.log
```

## Recent Bug Fixes (Session End)

### Convex Internal API Error

**Issue**: `Couldn't resolve api.eventbriteAccountsInternal.getLinkForUser`
**Root Cause**: Internal functions were exported as regular queries/mutations instead of internalQuery/internalMutation
**Solution**:

- Changed `getLinkForUser` to `internalQuery`
- Changed `updateLinkStats` to `internalMutation`
- Updated calls to use `internal.eventbriteAccounts.*` instead of `api.eventbriteAccountsInternal.*`
- Removed unnecessary re-export object

**Commit**: `32f869c`

### Eventbrite API Parameter Error

**Issue**: 400 error - "Unknown parameter: page_size"
**Root Cause**: Eventbrite orders API doesn't accept `page_size` parameter
**Solution**: Removed `page_size=50` from API URL, uses default pagination
**Commit**: `b2650af`

### Current Status

- ✅ Eventbrite OAuth flow working
- ✅ Token storage working
- ✅ Order sync API call working
- ⏳ Auto-elevation needs testing (requires user with tickets matching shows in database)

---

**Last Updated**: 2025-09-30
**Session Duration**: ~5 hours
**Status**: Eventbrite OAuth fully functional, ready for next enhancements
