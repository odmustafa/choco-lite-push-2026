# Clerk Authentication & PostgreSQL Integration Guide

## Overview
This guide provides step-by-step instructions for integrating Clerk authentication and PostgreSQL database with your Next.js Chocolate & Art Show website. This setup will enable user management, form submissions, and dynamic show data management.

## Prerequisites
- Next.js 14+ application (already set up)
- SiteGround hosting account with PostgreSQL support
- Node.js 18+ installed locally
- Git repository access

---

## Part 1: Setting Up Clerk Authentication

### Step 1: Create Clerk Account and Application

1. **Sign up for Clerk**
   - Visit [clerk.com](https://clerk.com)
   - Create a free account
   - Click "Add Application"
   - Choose "Next.js" as your framework
   - Name your application: "Chocolate Art Show"

2. **Configure Application Settings**
   - In Clerk Dashboard → Settings → General
   - Set Application Name: "Chocolate & Art Show"
   - Upload your logo (choco-logo.png)
   - Set Primary Color: `#ff2ebd` (your neon pink)

### Step 2: Install Clerk SDK

```bash
cd nextjs
npm install @clerk/nextjs
```

### Step 3: Configure Environment Variables

Create or update `nextjs/.env.local`:

```env
# Clerk Configuration
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here

# Clerk URLs (customize as needed)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
```

**Get your keys from:**
- Clerk Dashboard → API Keys
- Copy "Publishable key" and "Secret key"

### Step 4: Set Up Clerk Middleware

Create `nextjs/middleware.ts`:

```typescript
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/admin(.*)',
  '/profile(.*)',
  '/submit-art(.*)'
])

export default clerkMiddleware((auth, req) => {
  if (isProtectedRoute(req)) auth().protect()
})

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
}
```

### Step 5: Wrap App with ClerkProvider

Update `nextjs/app/layout.tsx`:

```typescript
import { ClerkProvider } from '@clerk/nextjs'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
```

### Step 6: Create Authentication Pages

**Create `nextjs/app/sign-in/[[...sign-in]]/page.tsx`:**

```typescript
import { SignIn } from '@clerk/nextjs'

export default function Page() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <SignIn
        appearance={{
          elements: {
            formButtonPrimary: 'bg-pink-500 hover:bg-pink-600',
            card: 'bg-gray-900 border border-pink-500',
            headerTitle: 'text-white',
            headerSubtitle: 'text-gray-300',
            socialButtonsBlockButton: 'border-pink-500 text-white hover:bg-pink-500',
            formFieldInput: 'bg-gray-800 border-gray-600 text-white',
            formFieldLabel: 'text-gray-300',
            footerActionLink: 'text-pink-500 hover:text-pink-400'
          }
        }}
      />
    </div>
  )
}
```

**Create `nextjs/app/sign-up/[[...sign-up]]/page.tsx`:**

```typescript
import { SignUp } from '@clerk/nextjs'

export default function Page() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <SignUp
        appearance={{
          elements: {
            formButtonPrimary: 'bg-pink-500 hover:bg-pink-600',
            card: 'bg-gray-900 border border-pink-500',
            headerTitle: 'text-white',
            headerSubtitle: 'text-gray-300',
            socialButtonsBlockButton: 'border-pink-500 text-white hover:bg-pink-500',
            formFieldInput: 'bg-gray-800 border-gray-600 text-white',
            formFieldLabel: 'text-gray-300',
            footerActionLink: 'text-pink-500 hover:text-pink-400'
          }
        }}
      />
    </div>
  )
}
```

---

## Part 2: Setting Up PostgreSQL Database on SiteGround

### Step 1: Access SiteGround Control Panel

1. Log into your SiteGround account
2. Go to "Site Tools" for your domain
3. Navigate to "Databases" → "PostgreSQL"

### Step 2: Create Convex Project

1. Go to [Convex Dashboard](https://dashboard.convex.dev)
2. Click "Create a project"
3. Project Name: `chocolate-art-show`
4. Choose your preferred region (US East recommended)
5. Note down your deployment URL (will be used later)

### Step 3: Install Convex Dependencies

```bash
cd nextjs
npm install convex
npm install -D @types/node
```

### Step 4: Initialize Convex

```bash
# Initialize Convex in your project
npx convex dev --once

# This will:
# 1. Create a convex/ directory
# 2. Generate convex/_generated/ files
# 3. Create convex.config.ts
# 4. Add environment variables to .env.local
```

### Step 5: Configure Convex Environment Variables

The `npx convex dev --once` command will automatically add these to `nextjs/.env.local`:

```env
# Convex Configuration (auto-generated)
CONVEX_DEPLOYMENT=your-deployment-url
NEXT_PUBLIC_CONVEX_URL=https://your-deployment-url.convex.cloud

# Optional: Convex Auth (if using Convex Auth instead of Clerk)
CONVEX_AUTH_ADAPTER=clerk
```

### Step 6: Create Convex Configuration

The initialization creates `convex.config.ts`:

```typescript
import { defineConfig } from "convex/server";

export default defineConfig({
  projectSlug: "chocolate-art-show",
});
```

---

## Part 3: Convex Schema Setup

### Step 1: Create Convex Schema

Create `convex/schema.ts`:

```typescript
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Artist Applications Table
  artist_applications: defineTable({
    full_name: v.string(),
    artist_alias: v.optional(v.string()),
    email: v.string(),
    portfolio_url: v.optional(v.string()),
    uploaded_images: v.optional(v.array(v.string())), // URLs to uploaded files
    art_information: v.optional(v.string()),
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_status", ["status"])
    .index("by_created_at", ["created_at"]),

  // Vendor Applications Table
  vendor_applications: defineTable({
    full_name: v.string(),
    business_name: v.string(),
    email: v.string(),
    products: v.string(),
    additional_comments: v.optional(v.string()),
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_status", ["status"])
    .index("by_created_at", ["created_at"]),

  // Contact Form Submissions Table
  contact_form_submissions: defineTable({
    full_name: v.string(),
    email: v.string(),
    message: v.string(),
    status: v.union(v.literal("new"), v.literal("read"), v.literal("responded")),
    created_on: v.number(),
    responded_on: v.optional(v.number()),
    correspondence: v.array(v.object({
      message: v.string(),
      sender: v.string(),
      timestamp: v.number(),
    })),
  })
    .index("by_status", ["status"])
    .index("by_created_on", ["created_on"]),

  // Shows Table
  shows: defineTable({
    city: v.string(),
    year: v.number(),
    dates: v.object({
      night_1: v.string(), // "MM-DD"
      night_2: v.string(), // "MM-DD"
    }),
    time: v.object({
      start: v.string(), // "HH:MM"
      end: v.string(),   // "HH:MM"
    }),
    venue_id: v.id("venues"),
    ticket: v.optional(v.object({
      price: v.object({
        early_bird: v.number(),
        regular: v.number(),
        vip: v.number(),
      }),
      dateStartEB: v.string(),
      dateEndEB: v.string(),
      dateStartRegular: v.string(),
      dateEndRegular: v.string(),
      status: v.string(),
      description: v.optional(v.string()),
      url: v.optional(v.string()),
    })),
    created_at: v.number(),
  })
    .index("by_city_year", ["city", "year"])
    .index("by_created_at", ["created_at"]),

  // Cities Table
  cities: defineTable({
    city: v.string(),
    state: v.string(),
    venues: v.array(v.id("venues")),
    past_shows: v.array(v.id("shows")),
    created_at: v.number(),
  })
    .index("by_city_state", ["city", "state"]),

  // Venues Table
  venues: defineTable({
    venue_name: v.string(),
    address: v.string(),
    city: v.string(),
    state: v.string(),
    zip: v.string(),
    parking: v.array(v.union(
      v.literal("free"),
      v.literal("paid"),
      v.literal("lot"),
      v.literal("street"),
      v.literal("valet"),
      v.literal("rideshare area")
    )),
    created_at: v.number(),
  })
    .index("by_city_state", ["city", "state"]),

  // Users Table (extends Clerk user data)
  users: defineTable({
    clerk_id: v.string(), // Clerk user ID
    email: v.string(),
    full_name: v.optional(v.string()),
    role: v.union(
      v.literal("user"),
      v.literal("attendee"),
      v.literal("artist"),
      v.literal("vendor"),
      v.literal("admin"),
      v.literal("staff")
    ),
    attended_shows: v.array(v.id("shows")),
    created_at: v.number(),
    updated_at: v.number(),
  })
    .index("by_clerk_id", ["clerk_id"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),
});
```

### Step 2: Deploy Schema to Convex

```bash
# Deploy your schema and functions to Convex
npx convex dev

# This will:
# 1. Deploy your schema
# 2. Create the database tables
# 3. Set up indexes
# 4. Start the development server
```

### Step 3: Verify Schema Deployment

1. **Check the Convex Dashboard:**
   - Go to [dashboard.convex.dev](https://dashboard.convex.dev)
   - Select your project
   - Navigate to "Data" tab to see your tables

2. **Test with sample data (optional):**
   ```bash
   # You can add sample data through the dashboard or via mutations
   ```

---

## Part 4: Convex Functions and Database Integration

### Step 1: Create Convex Query Functions

Create `convex/shows.ts`:

```typescript
import { query } from "./_generated/server";
import { v } from "convex/values";

// Get all shows
export const getAllShows = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("shows")
      .order("desc")
      .collect();
  },
});

// Get shows by city
export const getShowsByCity = query({
  args: { city: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("shows")
      .withIndex("by_city_year", (q) => q.eq("city", args.city))
      .collect();
  },
});

// Get show by ID
export const getShowById = query({
  args: { id: v.id("shows") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get current active show (Dallas 2025)
export const getCurrentShow = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("shows")
      .withIndex("by_city_year", (q) => q.eq("city", "Dallas").eq("year", 2025))
      .first();
  },
});

```

### Step 2: Create Convex Mutation Functions

Create `convex/artistApplications.ts`:

```typescript
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Submit artist application
export const submitApplication = mutation({
  args: {
    full_name: v.string(),
    artist_alias: v.optional(v.string()),
    email: v.string(),
    portfolio_url: v.optional(v.string()),
    uploaded_images: v.optional(v.array(v.string())),
    art_information: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    return await ctx.db.insert("artist_applications", {
      ...args,
      status: "pending",
      created_at: now,
      updated_at: now,
    });
  },
});

// Get all artist applications (admin only)
export const getAllApplications = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("artist_applications")
      .withIndex("by_created_at")
      .order("desc")
      .collect();
  },
});

// Get applications by status
export const getApplicationsByStatus = query({
  args: { status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("artist_applications")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  },
});

// Update application status (admin only)
export const updateApplicationStatus = mutation({
  args: {
    id: v.id("artist_applications"),
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, {
      status: args.status,
      updated_at: Date.now(),
    });
  },
});

```

### Step 3: Create Contact Form Functions

Create `convex/contactForms.ts`:

```typescript
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Submit contact form
export const submitContactForm = mutation({
  args: {
    full_name: v.string(),
    email: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    return await ctx.db.insert("contact_form_submissions", {
      ...args,
      status: "new",
      created_on: now,
      correspondence: [],
    });
  },
});

// Get all contact submissions (admin only)
export const getAllContactSubmissions = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("contact_form_submissions")
      .withIndex("by_created_on")
      .order("desc")
      .collect();
  },
});

// Update contact submission status
export const updateContactStatus = mutation({
  args: {
    id: v.id("contact_form_submissions"),
    status: v.union(v.literal("new"), v.literal("read"), v.literal("responded")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.patch(args.id, {
      status: args.status,
      responded_on: args.status === "responded" ? Date.now() : undefined,
    });
  },
});

// Add correspondence to contact submission
export const addCorrespondence = mutation({
  args: {
    id: v.id("contact_form_submissions"),
    message: v.string(),
    sender: v.string(),
  },
  handler: async (ctx, args) => {
    const submission = await ctx.db.get(args.id);
    if (!submission) throw new Error("Contact submission not found");

    const newCorrespondence = {
      message: args.message,
      sender: args.sender,
      timestamp: Date.now(),
    };

    return await ctx.db.patch(args.id, {
      correspondence: [...submission.correspondence, newCorrespondence],
    });
  },
});
```

### Step 4: Setup Convex Provider in Next.js

Create `nextjs/app/ConvexClientProvider.tsx`:

```typescript
"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default function ConvexClientProvider({
  children,
}: {
  children: ReactNode;
}) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
```

### Step 5: Update Root Layout

Update `nextjs/app/layout.tsx`:

```typescript
import { ClerkProvider } from '@clerk/nextjs'
import ConvexClientProvider from './ConvexClientProvider'
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <ConvexClientProvider>
            {children}
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
```

---

## Part 5: Frontend Integration with Convex

### Step 1: Create Artist Submission Form with Convex

Create `nextjs/components/forms/ArtistSubmissionForm.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'

export default function ArtistSubmissionForm() {
  const submitApplication = useMutation(api.artistApplications.submitApplication)

  const [formData, setFormData] = useState({
    full_name: '',
    artist_alias: '',
    email: '',
    portfolio_url: '',
    art_information: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await submitApplication({
        full_name: formData.full_name,
        artist_alias: formData.artist_alias || undefined,
        email: formData.email,
        portfolio_url: formData.portfolio_url || undefined,
        art_information: formData.art_information || undefined,
      })

      setSubmitStatus('success')
      setFormData({
        full_name: '',
        artist_alias: '',
        email: '',
        portfolio_url: '',
        art_information: '',
      })
    } catch (error) {
      console.error('Submission error:', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="artist-submission-form">
      <div className="form-group">
        <label htmlFor="full_name">Full Name *</label>
        <input
          type="text"
          id="full_name"
          value={formData.full_name}
          onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="artist_alias">Artist Alias</label>
        <input
          type="text"
          id="artist_alias"
          value={formData.artist_alias}
          onChange={(e) => setFormData(prev => ({ ...prev, artist_alias: e.target.value }))}
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          type="email"
          id="email"
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="portfolio_url">Portfolio URL</label>
        <input
          type="url"
          id="portfolio_url"
          value={formData.portfolio_url}
          onChange={(e) => setFormData(prev => ({ ...prev, portfolio_url: e.target.value }))}
        />
      </div>

      <div className="form-group">
        <label htmlFor="art_information">Art Information</label>
        <textarea
          id="art_information"
          value={formData.art_information}
          onChange={(e) => setFormData(prev => ({ ...prev, art_information: e.target.value }))}
          rows={4}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn btn-primary"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Application'}
      </button>

      {submitStatus === 'success' && (
        <div className="success-message">
          Application submitted successfully!
        </div>
      )}

      {submitStatus === 'error' && (
        <div className="error-message">
          Error submitting application. Please try again.
        </div>
      )}
    </form>
  )
}
```

### Step 2: Display Data with Convex Queries

Create `nextjs/components/admin/ApplicationsList.tsx`:

```typescript
'use client'

import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'

export default function ApplicationsList() {
  const applications = useQuery(api.artistApplications.getAllApplications)

  if (applications === undefined) {
    return <div>Loading applications...</div>
  }

  return (
    <div className="applications-list">
      <h2>Artist Applications</h2>

      {applications.length === 0 ? (
        <p>No applications yet.</p>
      ) : (
        <div className="applications-grid">
          {applications.map((app) => (
            <div key={app._id} className="application-card">
              <h3>{app.full_name}</h3>
              {app.artist_alias && <p>Alias: {app.artist_alias}</p>}
              <p>Email: {app.email}</p>
              <p>Status: <span className={`status-${app.status}`}>{app.status}</span></p>
              {app.portfolio_url && (
                <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer">
                  View Portfolio
                </a>
              )}
              {app.art_information && (
                <div className="art-info">
                  <h4>Art Information:</h4>
                  <p>{app.art_information}</p>
                </div>
              )}
              <p className="submitted-date">
                Submitted: {new Date(app.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/artist-submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          show_id: showId
        }),
      })

      if (response.ok) {
        alert('Submission successful! We\'ll review your application and get back to you.')
        setFormData({
          artist_name: user?.fullName || '',
          email: user?.primaryEmailAddress?.emailAddress || '',
          phone: '',
          portfolio_url: '',
          instagram_handle: '',
          artwork_description: ''
        })
      } else {
        throw new Error('Submission failed')
      }
    } catch (error) {
      alert('Error submitting application. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="artist_name" className="block text-sm font-medium text-white mb-2">
            Artist Name *
          </label>
          <input
            type="text"
            id="artist_name"
            name="artist_name"
            value={formData.artist_name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
            Email *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-white mb-2">
            Phone
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="portfolio_url" className="block text-sm font-medium text-white mb-2">
            Portfolio URL
          </label>
          <input
            type="url"
            id="portfolio_url"
            name="portfolio_url"
            value={formData.portfolio_url}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="instagram_handle" className="block text-sm font-medium text-white mb-2">
            Instagram Handle
          </label>
          <input
            type="text"
            id="instagram_handle"
            name="instagram_handle"
            value={formData.instagram_handle}
            onChange={handleChange}
            placeholder="@yourusername"
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="artwork_description" className="block text-sm font-medium text-white mb-2">
          Artwork Description *
        </label>
        <textarea
          id="artwork_description"
          name="artwork_description"
          value={formData.artwork_description}
          onChange={handleChange}
          required
          rows={6}
          placeholder="Describe your artwork, style, and what you'd like to showcase at the event..."
          className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-pink-500 hover:bg-pink-600 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Application'}
      </button>
    </form>
  )
}
```

---

## Part 6: Dynamic Show Data Integration

### Step 1: Create Show Data Hook

Create `nextjs/hooks/useShowData.ts`:

```typescript
'use client'

import { useState, useEffect } from 'react'

interface Show {
  id: number
  title: string
  city: string
  venue: string
  start_date: string
  end_date: string
  description?: string
  ticket_price?: number
  ticket_url?: string
  is_active: boolean
  age_restriction: number
}

export function useShowData() {
  const [activeShow, setActiveShow] = useState<Show | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchActiveShow() {
      try {
        const response = await fetch('/api/shows/active')
        if (response.ok) {
          const data = await response.json()
          setActiveShow(data.show)
        } else {
          setError('Failed to fetch show data')
        }
      } catch (err) {
        setError('Error loading show data')
      } finally {
        setLoading(false)
      }
    }

    fetchActiveShow()
  }, [])

  return { activeShow, loading, error }
}
```

### Step 2: Create Show API Route

Create `nextjs/app/api/shows/active/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { getActiveShow } from '@/lib/database/shows'

export async function GET() {
  try {
    const show = await getActiveShow()

    return NextResponse.json({ show })
  } catch (error) {
    console.error('Error fetching active show:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Step 3: Update Components to Use Dynamic Data

Update your event components to use the dynamic show data:

```typescript
// In your EventDetails component
import { useShowData } from '@/hooks/useShowData'

export default function EventDetails() {
  const { activeShow, loading, error } = useShowData()

  if (loading) return <div>Loading event details...</div>
  if (error) return <div>Error loading event: {error}</div>
  if (!activeShow) return <div>No active events found</div>

  return (
    <div className="event-details">
      <h1>{activeShow.title}</h1>
      <p>{activeShow.city} • {activeShow.venue}</p>
      <p>{new Date(activeShow.start_date).toLocaleDateString()} - {new Date(activeShow.end_date).toLocaleDateString()}</p>
      <p>{activeShow.description}</p>
      {activeShow.ticket_price && (
        <p>Tickets: ${activeShow.ticket_price}</p>
      )}
      {activeShow.ticket_url && (
        <a href={activeShow.ticket_url} className="btn btn-primary">
          Get Tickets
        </a>
      )}
    </div>
  )
}
```

---

## Part 7: Testing and Deployment

### Step 1: Local Testing

1. **Test database connection:**
   ```bash
   cd nextjs
   npm run dev
   ```

2. **Test authentication flow:**
   - Visit `/sign-up` and create a test account
   - Verify sign-in works
   - Check user data appears in Clerk dashboard

3. **Test database operations:**
   - Submit an artist application
   - Check data appears in PostgreSQL database
   - Test contact form submission

### Step 2: Environment Variables for Production

Create `nextjs/.env.production`:

```env
# Production Clerk Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_your_live_key
CLERK_SECRET_KEY=sk_live_your_live_key

# Production Database
DATABASE_URL=postgres://username:password@production_host:5432/choco_art_show
PGHOST=your_production_host
PGPORT=5432
PGDATABASE=choco_art_show
PGUSER=your_production_username
PGPASSWORD=your_production_password

# Production settings
NODE_ENV=production
```

### Step 3: Deploy to Vercel

1. **Connect repository to Vercel:**
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Set root directory to `nextjs`

2. **Configure environment variables in Vercel:**
   - Go to Project Settings → Environment Variables
   - Add all production environment variables
   - Ensure database connection works from Vercel IPs

3. **Deploy:**
   ```bash
   git add .
   git commit -m "Add Clerk auth and PostgreSQL integration"
   git push origin main
   ```

---

## Part 8: Admin Dashboard (Optional)

### Step 1: Create Admin Role in Clerk

1. In Clerk Dashboard → Users
2. Select your admin user
3. Add metadata: `{ "role": "admin" }`

### Step 2: Create Admin Middleware

Create `nextjs/lib/auth/admin.ts`:

```typescript
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export async function requireAdmin() {
  const { userId, sessionClaims } = auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const userRole = sessionClaims?.metadata?.role

  if (userRole !== 'admin') {
    redirect('/')
  }

  return userId
}
```

### Step 3: Create Admin Dashboard

Create `nextjs/app/admin/page.tsx`:

```typescript
import { requireAdmin } from '@/lib/auth/admin'
import sql from '@/lib/db'

export default async function AdminDashboard() {
  await requireAdmin()

  // Fetch admin data
  const submissions = await sql`
    SELECT
      s.*,
      sh.title as show_title
    FROM artist_submissions s
    LEFT JOIN shows sh ON s.show_id = sh.id
    ORDER BY s.submitted_at DESC
    LIMIT 10
  `

  const contacts = await sql`
    SELECT * FROM contact_submissions
    WHERE is_read = false
    ORDER BY submitted_at DESC
    LIMIT 10
  `

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      <section>
        <h2>Recent Artist Submissions</h2>
        {submissions.map(submission => (
          <div key={submission.id} className="submission-card">
            <h3>{submission.artist_name}</h3>
            <p>{submission.email}</p>
            <p>Status: {submission.submission_status}</p>
            <p>Show: {submission.show_title}</p>
          </div>
        ))}
      </section>

      <section>
        <h2>Unread Contact Messages</h2>
        {contacts.map(contact => (
          <div key={contact.id} className="contact-card">
            <h3>{contact.name}</h3>
            <p>{contact.email}</p>
            <p>{contact.subject}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
```

---

## Troubleshooting

### Common Issues

1. **Database Connection Errors:**
   - Verify SiteGround PostgreSQL is enabled
   - Check IP whitelist includes your deployment platform
   - Confirm connection string format

2. **Clerk Authentication Issues:**
   - Ensure environment variables are correctly set
   - Check Clerk dashboard for application configuration
   - Verify middleware is properly configured

3. **CORS Issues:**
   - Add your domain to Clerk's allowed origins
   - Configure SiteGround to allow cross-origin requests

### Support Resources

- **Clerk Documentation:** [docs.clerk.com](https://docs.clerk.com)
- **PostgreSQL Documentation:** [postgresql.org/docs](https://postgresql.org/docs)
- **SiteGround Support:** Contact through your hosting panel
- **Next.js Documentation:** [nextjs.org/docs](https://nextjs.org/docs)

---

## Next Steps

1. **Implement email notifications** for form submissions
2. **Add file upload** for artist portfolios
3. **Create vendor application system**
4. **Set up automated backups** for your database
5. **Implement analytics** tracking for user interactions
6. **Add payment processing** for ticket sales
7. **Create mobile app** using React Native with same backend

---

## Part 6: Deployment

### Step 1: Deploy to Convex Production

```bash
# Deploy to production
npx convex deploy --prod

# This will:
# 1. Create a production deployment
# 2. Deploy your schema and functions
# 3. Provide production environment variables
```

### Step 2: Update Environment Variables

Add the production Convex URL to your deployment platform (Vercel):

```env
# Production Environment Variables
CONVEX_DEPLOYMENT=your-prod-deployment-url
NEXT_PUBLIC_CONVEX_URL=https://your-prod-deployment-url.convex.cloud

# Clerk Production Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
```

### Step 3: Deploy to Vercel

```bash
# Deploy to Vercel
vercel --prod

# Or push to your main branch if auto-deployment is configured
git push origin main
```

---

## Part 7: Testing and Verification

### Step 1: Test Database Operations

1. **Test Artist Applications:**
   - Submit a test application
   - Verify it appears in Convex dashboard
   - Test status updates

2. **Test Contact Forms:**
   - Submit a test contact form
   - Verify data is stored correctly

3. **Test Real-time Updates:**
   - Open multiple browser windows
   - Submit data in one window
   - Verify real-time updates in other windows

### Step 2: Performance Testing

1. **Check Query Performance:**
   - Monitor query times in Convex dashboard
   - Optimize indexes if needed

2. **Test with Multiple Users:**
   - Create test accounts
   - Submit multiple applications simultaneously

---

## Conclusion

You now have a fully functional Chocolate & Art Show website with:

✅ **Convex Database Integration** - Real-time, serverless database
✅ **Clerk Authentication** - Secure user management
✅ **Artist Application System** - Complete submission and review workflow
✅ **Contact Form System** - Customer inquiry management
✅ **Admin Dashboard** - Application and content management
✅ **Real-time Updates** - Live data synchronization
✅ **Production Ready** - Deployed and scalable

The Convex integration provides significant advantages over traditional PostgreSQL:
- **Real-time updates** without additional setup
- **Serverless scaling** with no database management
- **Type-safe queries** with full TypeScript support
- **Built-in optimistic updates** for better UX
- **Integrated file storage** for image uploads
- **Automatic backups** and point-in-time recovery

Your website is now ready for the Dallas show and can easily scale to multiple cities!
