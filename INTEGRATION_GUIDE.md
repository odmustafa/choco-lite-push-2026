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

### Step 2: Create PostgreSQL Database

1. Click "Create Database"
2. Database Name: `choco_art_show`
3. Set a strong password
4. Note down:
   - Database name
   - Username
   - Password
   - Host (usually your domain or server IP)
   - Port (usually 5432)

### Step 3: Configure Database Access

1. In SiteGround → PostgreSQL → Remote Access
2. Add your development IP address
3. Add your deployment platform IPs (Vercel IPs if deploying there)

**Vercel IP ranges to whitelist:**
```
76.76.19.0/24
76.223.126.0/24
```

### Step 4: Install Database Dependencies

```bash
cd nextjs
npm install postgres
npm install -D @types/pg
```

### Step 5: Configure Database Environment Variables

Add to `nextjs/.env.local`:

```env
# PostgreSQL Configuration
DATABASE_URL=postgres://username:password@host:5432/choco_art_show
PGHOST=your_siteground_host
PGPORT=5432
PGDATABASE=choco_art_show
PGUSER=your_username
PGPASSWORD=your_password

# For production, use connection pooling
DATABASE_MAX_CONNECTIONS=10
DATABASE_IDLE_TIMEOUT=30
```

### Step 6: Create Database Connection

Create `nextjs/lib/db.ts`:

```typescript
import postgres from 'postgres'

const sql = postgres(process.env.DATABASE_URL!, {
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE,
  username: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: parseInt(process.env.DATABASE_MAX_CONNECTIONS || '10'),
  idle_timeout: parseInt(process.env.DATABASE_IDLE_TIMEOUT || '30'),
  connect_timeout: 30,
})

export default sql
```

---

## Part 3: Database Schema Setup

### Step 1: Create Database Tables

Create `nextjs/scripts/setup-database.sql`:

```sql
-- Shows table for managing events in different cities
CREATE TABLE shows (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  venue VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  description TEXT,
  ticket_price DECIMAL(10,2),
  ticket_url VARCHAR(500),
  is_active BOOLEAN DEFAULT false,
  age_restriction INTEGER DEFAULT 21,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Artist submissions table
CREATE TABLE artist_submissions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL, -- Clerk user ID
  show_id INTEGER REFERENCES shows(id),
  artist_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  portfolio_url VARCHAR(500),
  instagram_handle VARCHAR(100),
  artwork_description TEXT,
  submission_status VARCHAR(50) DEFAULT 'pending',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewer_notes TEXT
);

-- Contact form submissions
CREATE TABLE contact_submissions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255),
  message TEXT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT false
);

-- Vendor applications
CREATE TABLE vendor_applications (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255), -- Clerk user ID (optional)
  show_id INTEGER REFERENCES shows(id),
  business_name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  business_type VARCHAR(100),
  description TEXT,
  website_url VARCHAR(500),
  application_status VARCHAR(50) DEFAULT 'pending',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample show data
INSERT INTO shows (title, city, venue, start_date, end_date, description, ticket_price, ticket_url, is_active) VALUES
('Chocolate & Art Show Dallas', 'Dallas', 'Lofty Spaces', '2025-09-18', '2025-09-19', 'An immersive experience combining fine art and artisanal chocolate in the heart of Dallas.', 25.00, 'https://eventbrite.com/your-event', true);
```

### Step 2: Run Database Setup

1. **Connect to your SiteGround PostgreSQL database** using a tool like:
   - pgAdmin (recommended)
   - DBeaver
   - Command line psql

2. **Execute the setup script:**
   ```bash
   # If using psql command line
   psql -h your_host -p 5432 -U your_username -d choco_art_show -f scripts/setup-database.sql
   ```

3. **Verify tables were created:**
   ```sql
   \dt  -- List all tables
   SELECT * FROM shows;  -- Check sample data
   ```

---

## Part 4: API Routes and Database Integration

### Step 1: Create Database Helper Functions

Create `nextjs/lib/database/shows.ts`:

```typescript
import sql from '../db'

export interface Show {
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

export async function getActiveShow(): Promise<Show | null> {
  const [show] = await sql`
    SELECT * FROM shows
    WHERE is_active = true
    ORDER BY start_date ASC
    LIMIT 1
  `
  return show || null
}

export async function getAllShows(): Promise<Show[]> {
  return await sql`
    SELECT * FROM shows
    ORDER BY start_date DESC
  `
}

export async function getShowById(id: number): Promise<Show | null> {
  const [show] = await sql`
    SELECT * FROM shows
    WHERE id = ${id}
  `
  return show || null
}

export async function createShow(showData: Omit<Show, 'id'>): Promise<Show> {
  const [show] = await sql`
    INSERT INTO shows ${sql(showData)}
    RETURNING *
  `
  return show
}

export async function updateShow(id: number, showData: Partial<Show>): Promise<Show | null> {
  const [show] = await sql`
    UPDATE shows
    SET ${sql(showData)}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ${id}
    RETURNING *
  `
  return show || null
}
```

### Step 2: Create Artist Submission API

Create `nextjs/app/api/artist-submissions/route.ts`:

```typescript
import { auth } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import sql from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      show_id,
      artist_name,
      email,
      phone,
      portfolio_url,
      instagram_handle,
      artwork_description
    } = body

    // Validate required fields
    if (!artist_name || !email || !artwork_description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Insert submission
    const [submission] = await sql`
      INSERT INTO artist_submissions (
        user_id, show_id, artist_name, email, phone,
        portfolio_url, instagram_handle, artwork_description
      ) VALUES (
        ${userId}, ${show_id}, ${artist_name}, ${email}, ${phone},
        ${portfolio_url}, ${instagram_handle}, ${artwork_description}
      )
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      submission_id: submission.id
    })

  } catch (error) {
    console.error('Artist submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const submissions = await sql`
      SELECT
        s.*,
        sh.title as show_title,
        sh.city as show_city
      FROM artist_submissions s
      LEFT JOIN shows sh ON s.show_id = sh.id
      WHERE s.user_id = ${userId}
      ORDER BY s.submitted_at DESC
    `

    return NextResponse.json({ submissions })

  } catch (error) {
    console.error('Get submissions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Step 3: Create Contact Form API

Create `nextjs/app/api/contact/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import sql from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, subject, message } = body

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Insert contact submission
    const [submission] = await sql`
      INSERT INTO contact_submissions (name, email, subject, message)
      VALUES (${name}, ${email}, ${subject}, ${message})
      RETURNING id
    `

    return NextResponse.json({
      success: true,
      submission_id: submission.id
    })

  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

---

## Part 5: Frontend Integration

### Step 1: Update Header Component with Auth

Update `nextjs/components/layout/Header.tsx` to include authentication:

```typescript
import { UserButton, SignInButton, useUser } from '@clerk/nextjs'

// Add this inside your Header component
const { isSignedIn, user } = useUser()

// In your navigation section, add:
<div className="auth-section">
  {isSignedIn ? (
    <div className="flex items-center gap-4">
      <span className="text-white">Welcome, {user.firstName}!</span>
      <UserButton
        appearance={{
          elements: {
            avatarBox: 'w-8 h-8 border-2 border-pink-500'
          }
        }}
      />
    </div>
  ) : (
    <SignInButton mode="modal">
      <button className="btn btn-primary">
        Sign In
      </button>
    </SignInButton>
  )}
</div>
```

### Step 2: Create Artist Submission Form

Create `nextjs/components/forms/ArtistSubmissionForm.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function ArtistSubmissionForm({ showId }: { showId: number }) {
  const { isSignedIn, user } = useUser()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    artist_name: user?.fullName || '',
    email: user?.primaryEmailAddress?.emailAddress || '',
    phone: '',
    portfolio_url: '',
    instagram_handle: '',
    artwork_description: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isSignedIn) {
      router.push('/sign-in')
      return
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

This integration provides a solid foundation for managing your Chocolate & Art Show website with user authentication, dynamic content management, and form processing capabilities.
```
