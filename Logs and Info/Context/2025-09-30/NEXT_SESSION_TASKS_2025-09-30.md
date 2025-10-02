# Next Session Tasks - Eventbrite Enhancements

**Created**: 2025-09-30  
**Priority**: High  
**Branch**: `features/clerk-profile-roles` (or new feature branch)

---

## 🎯 Primary Tasks

### 1. Eventbrite Disconnect Button

**Requirement**: Add ability for users to disconnect their Eventbrite account from their profile.

#### Implementation Details:

**UI Changes** (`nextjs/components/profile/UserProfile.tsx`):
- Add "Disconnect" button next to "Sync tickets" when connected
- Show confirmation modal before disconnecting
- Update UI to show "Connect Eventbrite" button after disconnect

**Backend Changes** (`nextjs/convex/eventbriteAccounts.ts`):
- Create new mutation: `disconnectMyEventbrite`
- Delete the user's record from `eventbriteAccounts` table
- Optionally: Keep a log of disconnections for audit purposes

**Example Code**:
```typescript
// Mutation to disconnect
export const disconnectMyEventbrite = mutation({
  args: {},
  handler: async (ctx) => {
    const me = await requireUser(ctx);
    const link = await ctx.db
      .query("eventbriteAccounts")
      .withIndex("by_user", (q) => q.eq("userId", me._id))
      .unique();
    
    if (link) {
      await ctx.db.delete(link._id);
    }
    
    return { ok: true };
  }
});
```

**UI Example**:
```tsx
{ebLink && ebLink.linked && (
  <div className="flex items-center gap-3">
    <button onClick={handleSync}>Sync tickets</button>
    <button 
      onClick={handleDisconnect}
      className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white"
    >
      Disconnect
    </button>
  </div>
)}
```

**Confirmation Modal**:
```tsx
const [showDisconnectModal, setShowDisconnectModal] = useState(false);

const handleDisconnect = async () => {
  if (confirm("Are you sure you want to disconnect your Eventbrite account?")) {
    await disconnectEventbrite({});
    setToastMsg("Eventbrite account disconnected");
    setTimeout(() => setToastMsg(null), 2000);
  }
};
```

---

### 2. Display Eventbrite Account Info & Relevant Tickets

**Requirement**: When connected, show:
1. Eventbrite account name/email
2. Number of tickets synced that are relevant to Chocolate & Art Show
3. NOT all tickets in user's history - only C&A Show tickets

#### Implementation Details:

**Data to Display**:
- Eventbrite account email (from `/v3/users/me/` API)
- Count of orders that matched shows in database
- List of matched shows (optional - could be expandable)

**Backend Changes** (`nextjs/convex/eventbriteAccounts.ts`):

1. **Store account info during OAuth**:
```typescript
// In saveMyEventbriteTokens mutation
export const saveMyEventbriteTokens = mutation({
  args: {
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    scope: v.optional(v.string()),
    eventbriteUserId: v.optional(v.string()),
    eventbriteEmail: v.optional(v.string()), // ADD THIS
    eventbriteName: v.optional(v.string()),  // ADD THIS
  },
  handler: async (ctx, args) => {
    // ... existing code
    await ctx.db.insert("eventbriteAccounts", {
      userId: me._id,
      accessToken: args.accessToken,
      refreshToken: args.refreshToken,
      expiresAt: args.expiresAt,
      scope: args.scope,
      eventbriteUserId: args.eventbriteUserId,
      eventbriteEmail: args.eventbriteEmail,    // ADD THIS
      eventbriteName: args.eventbriteName,      // ADD THIS
      connectedAt: now,
      updatedAt: now,
    });
  }
});
```

2. **Update schema** (`nextjs/convex/schema.ts`):
```typescript
eventbriteAccounts: defineTable({
  userId: v.id("users"),
  accessToken: v.string(),
  refreshToken: v.optional(v.string()),
  expiresAt: v.optional(v.number()),
  scope: v.optional(v.string()),
  eventbriteUserId: v.optional(v.string()),
  eventbriteEmail: v.optional(v.string()),    // ADD THIS
  eventbriteName: v.optional(v.string()),     // ADD THIS
  connectedAt: v.number(),
  updatedAt: v.number(),
  lastSyncAt: v.optional(v.number()),
  ordersCount: v.optional(v.number()),
  matchedShowsCount: v.optional(v.number()),  // ADD THIS - C&A shows only
}).index("by_user", ["userId"]),
```

3. **Update getMyEventbriteLink query**:
```typescript
export const getMyEventbriteLink = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { linked: false } as const;
    const clerkId = identity.subject as string;
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) return { linked: false } as const;
    const row = await ctx.db
      .query("eventbriteAccounts")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    if (!row) return { linked: false } as const;
    
    return {
      linked: true as const,
      eventbriteEmail: row.eventbriteEmail ?? null,
      eventbriteName: row.eventbriteName ?? null,
      lastSyncAt: row.lastSyncAt ?? null,
      ordersCount: row.ordersCount ?? null,
      matchedShowsCount: row.matchedShowsCount ?? null, // C&A shows only
    } as const;
  }
});
```

4. **Update syncMyOrders to track matched shows**:
```typescript
// In syncMyOrders action, update the stats mutation call
await ctx.runMutation(internal.eventbriteAccounts.updateLinkStats, {
  userId: me._id,
  lastSyncAt: Date.now(),
  ordersCount: total,
  matchedShowsCount: matchedShows, // ADD THIS
});

// Update the updateLinkStats mutation signature
export const updateLinkStats = internalMutation({
  args: { 
    userId: v.id("users"), 
    lastSyncAt: v.number(), 
    ordersCount: v.number(),
    matchedShowsCount: v.number(), // ADD THIS
  },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("eventbriteAccounts")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
    if (!row) return;
    await ctx.db.patch(row._id, { 
      lastSyncAt: args.lastSyncAt, 
      ordersCount: args.ordersCount,
      matchedShowsCount: args.matchedShowsCount, // ADD THIS
      updatedAt: Date.now() 
    });
  }
});
```

**Frontend Changes** (`nextjs/components/profile/UserProfile.tsx`):

```tsx
{ebLink && ebLink.linked ? (
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-300">Connected to Eventbrite</p>
        {ebLink.eventbriteEmail && (
          <p className="text-sm text-gray-400">{ebLink.eventbriteEmail}</p>
        )}
      </div>
      <button onClick={handleDisconnect} className="text-red-500 text-sm">
        Disconnect
      </button>
    </div>
    
    <div className="bg-gray-800 rounded p-3">
      <p className="text-sm text-gray-400">
        Chocolate & Art Show Tickets: 
        <span className="text-white font-bold ml-2">
          {ebLink.matchedShowsCount ?? 0}
        </span>
      </p>
      {ebLink.lastSyncAt && (
        <p className="text-xs text-gray-500 mt-1">
          Last synced: {new Date(ebLink.lastSyncAt).toLocaleString()}
        </p>
      )}
    </div>
    
    <button onClick={handleSync} className="...">
      Sync tickets
    </button>
  </div>
) : (
  // ... connect button
)}
```

**OAuth Callback Update** (`nextjs/app/api/eventbrite/oauth/callback/route.ts`):

```typescript
// After getting the access token, fetch user info
const meRes = await fetch("https://www.eventbriteapi.com/v3/users/me/", { 
  headers: { Authorization: `Bearer ${accessToken}` } 
});
if (meRes.ok) {
  const meJson = await meRes.json();
  eventbriteUserId = meJson.id as string | undefined;
  eventbriteEmail = meJson.email as string | undefined;    // ADD THIS
  eventbriteName = meJson.name as string | undefined;      // ADD THIS
}

// Pass to saveMyEventbriteTokens
await convex.mutation(api.eventbriteAccounts.saveMyEventbriteTokens, {
  accessToken,
  refreshToken,
  expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : undefined,
  scope,
  eventbriteUserId,
  eventbriteEmail,  // ADD THIS
  eventbriteName,   // ADD THIS
});
```

---

## 📋 Implementation Checklist

### Phase 1: Disconnect Button
- [ ] Create `disconnectMyEventbrite` mutation in Convex
- [ ] Add disconnect button to profile UI
- [ ] Add confirmation dialog
- [ ] Test disconnect flow
- [ ] Verify UI updates after disconnect

### Phase 2: Account Info Display
- [ ] Update Convex schema with new fields
- [ ] Update `saveMyEventbriteTokens` mutation
- [ ] Update OAuth callback to fetch user info
- [ ] Update `getMyEventbriteLink` query to return new fields
- [ ] Update `syncMyOrders` to track matched shows count
- [ ] Update `updateLinkStats` mutation signature
- [ ] Update profile UI to display account info
- [ ] Test with real Eventbrite account

### Phase 3: Testing
- [ ] Test disconnect and reconnect flow
- [ ] Verify matched shows count is accurate
- [ ] Test with user who has no C&A tickets
- [ ] Test with user who has multiple C&A tickets
- [ ] Verify UI displays correctly on mobile
- [ ] Check accessibility (screen reader, keyboard nav)

---

## 🔍 Key Considerations

### Data Privacy
- Only show C&A Show tickets, not all user tickets
- Don't expose sensitive Eventbrite data
- Clear all data on disconnect

### User Experience
- Clear messaging about what data is synced
- Confirmation before disconnect
- Show loading states during sync
- Handle errors gracefully

### Edge Cases
- User disconnects then reconnects
- User has tickets but none match C&A shows
- Eventbrite API is down
- Token expires during sync

---

## 📚 Reference Files

- **Profile Component**: `nextjs/components/profile/UserProfile.tsx`
- **Convex Functions**: `nextjs/convex/eventbriteAccounts.ts`
- **Schema**: `nextjs/convex/schema.ts`
- **OAuth Callback**: `nextjs/app/api/eventbrite/oauth/callback/route.ts`
- **Development Log**: `Logs and Info/DEVELOPMENT_LOGS/DEVELOPMENT_LOG_20250930.md`

---

**Status**: Ready for implementation  
**Estimated Time**: 2-3 hours  
**Priority**: High

