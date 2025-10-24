# Chocolate and Art Show – Development Log (2025-09-30)

## Summary

This log captures all work completed since the last log (2025-09-23). The primary focus was implementing a comprehensive **Clerk-based user profile and role management system** with **Eventbrite OAuth integration** for automatic attendee role elevation.

### Major Features Implemented

1. **Clerk Profile Integration** - Replaced custom profile management with Clerk's built-in components
2. **6-Level Role System** (L0-L5) - Visitor → User → Attendee → Artist/Vendor → Crew → Admin
3. **Eventbrite OAuth** - User-level ticket linking with automatic role elevation
4. **Role Enforcement** - Server-side non-downgrade rules and Clerk metadata mirroring
5. **Admin Dashboard Improvements** - Fixed dropdown positioning and role management UI
6. **R2 Image Integration** - Bucket-bound custom domain support for profile/cover photos

## Branch Information

- **Branch**: `features/clerk-profile-roles`
- **Base**: `main`
- **Status**: Ready for testing, not yet merged

## Detailed Changes

### 1. Clerk Profile Integration

#### Files Modified

- `nextjs/app/profile/page.tsx` - Main profile page with custom UI
- `nextjs/app/profile/account/page.tsx` - NEW: Clerk UserProfile component wrapper
- `nextjs/components/profile/UserProfile.tsx` - Custom profile with avatar/cover upload

#### Implementation

- Added Clerk `<UserProfile />` component at `/profile/account` with dark theme
- Linked from main profile page header ("Account Settings" button)
- Maintained custom profile UI for avatar/cover photos and public profile management
- Integrated with existing R2 upload system for profile images

#### Key Code

```tsx
// nextjs/app/profile/account/page.tsx
import { UserProfile } from '@clerk/nextjs';

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <UserProfile
          appearance={{
            baseTheme: dark,
            elements: {
              rootBox: "mx-auto",
              card: "bg-gray-900 border border-gray-700",
            }
          }}
        />
      </div>
    </div>
  );
}
```

### 2. Role Level System (L0-L5)

#### Files Created

- `nextjs/lib/roles.ts` - Role level definitions and helper functions

#### Role Hierarchy

```typescript
export enum RoleLevel {
  VISITOR = 0,      // Not signed in
  USER = 1,         // Signed in
  ATTENDEE = 2,     // Eventbrite-linked with ticket history
  CONTRIBUTOR = 3,  // Artist or Vendor (approved application)
  CREW = 4,         // Limited admin (data management, application review)
  ADMIN = 5         // Full access
}

export const ROLE_TO_LEVEL: Record<string, RoleLevel> = {
  'visitor': RoleLevel.VISITOR,
  'user': RoleLevel.USER,
  'attendee': RoleLevel.ATTENDEE,
  'artist': RoleLevel.CONTRIBUTOR,
  'vendor': RoleLevel.CONTRIBUTOR,
  'crew': RoleLevel.CREW,
  'staff': RoleLevel.CREW,
  'admin': RoleLevel.ADMIN,
};
```

#### Helper Functions

- `getRoleLevel(role: string): RoleLevel` - Convert role string to numeric level
- `canDowngrade(currentRole: string, newRole: string): boolean` - Check if downgrade is allowed
- `getRoleBadgeColor(role: string): string` - Get Tailwind color class for role badge

### 3. Role Enforcement & Mirroring

#### Files Modified

- `nextjs/convex/users.ts` - Added non-downgrade enforcement in `updateUserRole`
- `nextjs/app/api/webhooks/clerk/route.ts` - Mirror roleLevel to Clerk on user creation
- `nextjs/app/api/clerk/set-role-level/route.ts` - Secure API for admin role updates
- `nextjs/next.config.ts` - Added Clerk avatar image domains

#### Server-Side Enforcement

```typescript
// nextjs/convex/users.ts
export const updateUserRole = mutation({
  args: { userId: v.id("users"), newRole: v.string() },
  handler: async (ctx, args) => {
    const me = await requireUser(ctx);
    if (me.role !== 'admin' && me.role !== 'crew') {
      throw new Error("Only admins/crew can update roles");
    }

    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");

    // Enforce non-downgrade
    const currentLevel = getRoleLevel(user.role);
    const newLevel = getRoleLevel(args.newRole);
    if (newLevel < currentLevel) {
      throw new Error(`Cannot downgrade from ${user.role} (L${currentLevel}) to ${args.newRole} (L${newLevel})`);
    }

    await ctx.db.patch(args.userId, { role: args.newRole });
    return { success: true };
  },
});
```

#### Clerk Metadata Mirroring

```typescript
// Mirror numeric roleLevel to Clerk publicMetadata
const client = await clerkClient();
await client.users.updateUserMetadata(userId, {
  publicMetadata: { roleLevel: newLevel }
});
```

### 4. Eventbrite OAuth Integration

#### Files Created

- `nextjs/convex/eventbriteAccounts.ts` - User-level OAuth token storage and order syncing
- `nextjs/app/api/eventbrite/oauth/start/route.ts` - OAuth initiation
- `nextjs/app/api/eventbrite/oauth/callback/route.ts` - OAuth callback handler

#### Schema Addition

```typescript
// nextjs/convex/schema.ts
eventbriteAccounts: defineTable({
  userId: v.id("users"),
  accessToken: v.string(),
  refreshToken: v.optional(v.string()),
  expiresAt: v.optional(v.number()),
  scope: v.optional(v.string()),
  eventbriteUserId: v.optional(v.string()),
  connectedAt: v.number(),
  updatedAt: v.number(),
  lastSyncAt: v.optional(v.number()),
  ordersCount: v.optional(v.number()),
}).index("by_user", ["userId"]),
```

#### OAuth Flow

1. User clicks "Connect Eventbrite" on profile page
2. Redirected to Eventbrite authorization page
3. User authorizes app (scopes: `public`, `orders.read`)
4. Eventbrite redirects back with authorization code
5. Backend exchanges code for access/refresh tokens
6. Tokens stored in Convex `eventbriteAccounts` table
7. Automatic order sync triggered
8. Orders matched to shows in database
9. If matches found, user auto-elevated to Attendee (L2)
10. roleLevel mirrored to Clerk publicMetadata

#### Auto-Elevation Logic

```typescript
// nextjs/convex/eventbriteAccounts.ts
export const syncMyOrders = action({
  handler: async (ctx) => {
    const me = await requireUser(ctx);
    const link = await ctx.runQuery(internal.eventbriteAccountsInternal.getLinkForUser,
      { userId: me._id });

    // Fetch orders from Eventbrite API
    // Match orders to shows in database
    // Add attended shows to user record

    // Auto-elevate to Attendee if tickets found
    if (matchedShows > 0 && getRoleLevel(me.role) < RoleLevel.ATTENDEE) {
      await ctx.runMutation(api.users.updateUserRole, {
        userId: me._id,
        newRole: 'attendee'
      });
      elevated = true;
    }

    return { ok: true, totalOrders, matchedShows, elevated };
  }
});
```

### 5. Profile UI Updates

#### Files Modified

- `nextjs/components/profile/UserProfile.tsx` - Added Eventbrite connection section

#### New UI Section

```tsx
{/* Tickets & Connections */}
<div className="bg-gray-900 rounded-lg p-6">
  <h3 className="text-lg font-bold text-white mb-4">Tickets & Connections</h3>
  {ebLink && ebLink.linked ? (
    <div className="space-y-3">
      <p className="text-gray-300">Connected to Eventbrite</p>
      <button onClick={handleSync}>Sync tickets</button>
      {ebLink.lastSyncAt && (
        <span>Last sync: {new Date(ebLink.lastSyncAt).toLocaleString()}</span>
      )}
    </div>
  ) : (
    <div className="space-y-3">
      <p>Link your Eventbrite account to earn the Attendee badge</p>
      <a href="/api/eventbrite/oauth/start">Connect Eventbrite</a>
    </div>
  )}
</div>
```

### 6. Admin Dashboard Improvements

#### Files Modified

- `nextjs/components/dashboard/AdminDashboard.tsx` - Fixed dropdown positioning

#### Fix Applied

Changed tab navigation structure to wrap each button in a relative container, allowing the "Data" dropdown to position correctly below its button instead of at the left edge of the page.

**Before:**

```tsx
<nav className="flex items-center gap-4 relative">
  {tabs.map(tab => <button>{tab.label}</button>)}
  {dataMenuOpen && <div className="absolute top-full left-0">...</div>}
</nav>
```

**After:**

```tsx
<nav className="flex items-center gap-4 flex-wrap">
  {tabs.map(tab => (
    <div key={tab.key} className="relative">
      <button>{tab.label}</button>
      {tab.key === 'data' && dataMenuOpen && (
        <div className="absolute top-full mt-2 left-0">...</div>
      )}
    </div>
  ))}
</nav>
```

### 7. R2 Integration Updates

#### Files Modified

- `nextjs/lib/r2.ts` - Added bucket-bound custom domain support

#### Environment Variables

```bash
# Choose ONE of these approaches:
# Option 1: Bucket-bound custom domain (RECOMMENDED)
R2_PUBLIC_BUCKET_BOUND=true
R2_PUBLIC_DEV_URL=https://media.chocolateandartshow.com

# Option 2: Account-level public domain
R2_PUBLIC_BUCKET_BOUND=false
R2_PUBLIC_DOMAIN=pub-xyz.r2.dev
```

#### URL Generation

```typescript
export function getPublicR2Url(key: string): string {
  if (process.env.R2_PUBLIC_BUCKET_BOUND === 'true') {
    // Bucket-bound: https://media.chocolateandartshow.com/path/to/file.jpg
    return `${process.env.R2_PUBLIC_DEV_URL}/${key}`;
  } else {
    // Account-level: https://pub-xyz.r2.dev/bucket-name/path/to/file.jpg
    return `${process.env.R2_PUBLIC_DOMAIN}/${process.env.R2_BUCKET_NAME}/${key}`;
  }
}
```

## Bug Fixes

### 1. Header Hydration Mismatch

**Issue**: Auth state causing hydration errors
**Fix**: Wrapped auth-dependent UI in `<ClerkLoaded>` component
**Commit**: `e412696`

### 2. Admin Dropdown Positioning

**Issue**: "Data" dropdown appeared on left side of page
**Fix**: Added relative positioning to button wrapper
**Commit**: `99950e7`

### 3. Eventbrite OAuth Unauthorized Error

**Issue**: ConvexHttpClient not authenticated in OAuth callback
**Fix**: Get Clerk JWT and set auth on Convex client
**Commit**: `1d94a0c`

### 4. Token Variable Conflict

**Issue**: Variable `token` defined twice (Eventbrite + Clerk)
**Fix**: Renamed Eventbrite token to `ebToken`
**Commit**: `257ac0c`

### 5. Profile JSX Indentation Errors

**Issue**: Turbopack parser errors due to inconsistent indentation
**Fix**: Used sed to normalize indentation to 2-space increments
**Commits**: Multiple iterations, final fix in `99950e7`

### 6. Convex Internal API Resolution Error

**Issue**: `Couldn't resolve api.eventbriteAccountsInternal.getLinkForUser`
**Fix**: Changed internal functions to use `internalQuery` and `internalMutation`, called via `internal.eventbriteAccounts.*`
**Commit**: `32f869c`

### 7. Eventbrite API Invalid Parameter

**Issue**: 400 error - "Unknown parameter: page_size"
**Fix**: Removed `page_size` parameter from orders API call (uses default pagination)
**Commit**: `b2650af`

## Testing Performed

### Manual Testing

1. ✅ Clerk sign-in/sign-out flow
2. ✅ Profile page loads with custom UI
3. ✅ Account settings page shows Clerk UserProfile
4. ✅ Avatar/cover photo upload to R2
5. ✅ Eventbrite OAuth connection flow
6. ✅ Eventbrite OAuth callback and token storage
7. ✅ "Sync tickets" button functionality
8. ✅ Eventbrite order sync API call
9. ⏳ Auto-elevation to Attendee (needs tickets matching shows)
10. ✅ Admin dashboard dropdown positioning
11. ✅ Role badge display on profile

### Build Verification

- ✅ Production build successful (`npm run build`)
- ✅ Dev server runs without errors
- ✅ TypeScript compilation passes
- ✅ No ESLint blocking errors

## Environment Setup Required

### Eventbrite App Configuration

1. Register redirect URI: `http://localhost:3000/api/eventbrite/oauth/callback`
2. Add production URI: `https://chocolateandartshow.com/api/eventbrite/oauth/callback`

### Environment Variables (.env.local)

```bash
# Eventbrite OAuth
EVENTBRITE_CLIENT_ID=3BABJHZPIXD37QJ5KM
EVENTBRITE_CLIENT_SECRET=R5ZBBZ2CTK2QS645ZYAXDFROV4DT5NOC4NZJFRSX4UJUWJ53QP
EVENTBRITE_REDIRECT_URI=http://localhost:3000/api/eventbrite/oauth/callback

# Clerk (already configured)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...

# Convex (already configured)
NEXT_PUBLIC_CONVEX_URL=...
CONVEX_DEPLOYMENT=...

# R2 (already configured)
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=...
R2_PUBLIC_BUCKET_BOUND=true
R2_PUBLIC_DEV_URL=https://media.chocolateandartshow.com
```

## Next Steps

### Immediate

1. Test Eventbrite OAuth flow with real user account
2. Verify order sync and auto-elevation
3. Test role badge display across site
4. Merge `features/clerk-profile-roles` to `main` after testing

### Future Enhancements

1. **Stripe Integration** for artist/vendor ecommerce
   - Product management (variants, inventory)
   - Stripe Connect for marketplace
   - Commission system
   - Order fulfillment
2. **Enhanced Role Permissions**
   - Granular permissions per role level
   - Custom permission sets
3. **Eventbrite Webhook Integration**
   - Real-time ticket purchase notifications
   - Automatic role elevation on purchase
4. **Admin Analytics**
   - Role distribution charts
   - Eventbrite connection stats
   - Order sync metrics

## Commits in This Session

1. `e412696` - fix(header): eliminate auth hydration mismatch
2. `cc62a9a` - feat(r2): support bucket-bound custom domain URLs
3. `6f4a77e` - feat(profile): add Clerk UserProfile component
4. `dc20e04` - feat(roles): enforce non-downgrade, mirror to Clerk
5. `eb5eb14` - chore(roles): secure set-role-level API
6. `d93f139` - feat(eventbrite): add user OAuth for Attendee elevation
7. `bc600b7` - fix(profile): correct JSX indentation (attempt 1)
8. `99950e7` - feat(profile): re-add Eventbrite OAuth with proper indentation
9. `1d94a0c` - fix(eventbrite): authenticate Convex client with Clerk JWT
10. `257ac0c` - fix(eventbrite): rename token variable to avoid conflict
11. `aee21f0` - docs: create comprehensive development logs and context
12. `5496ace` - docs: add session summary for 2025-09-30
13. `32f869c` - fix(eventbrite): use internal API for getLinkForUser and updateLinkStats
14. `b2650af` - fix(eventbrite): remove invalid page_size parameter from orders API call

## Known Issues

### Non-Blocking

1. TypeScript `any` types in Eventbrite integration (can be typed later)
2. Toast notification styling could be improved
3. No error handling UI for failed OAuth (only URL params)

### To Investigate

1. Eventbrite token refresh flow (not yet implemented)
2. Handling of expired Eventbrite connections
3. Edge cases: user deletes Eventbrite account, revokes access, etc.

## Documentation Updates Needed

1. Update README with new role system
2. Document Eventbrite OAuth setup process
3. Add troubleshooting guide for common OAuth errors
4. Create admin guide for role management

---

**Session Duration**: ~4 hours
**Lines of Code Changed**: ~800
**Files Modified**: 15
**Files Created**: 6
**Commits**: 10
