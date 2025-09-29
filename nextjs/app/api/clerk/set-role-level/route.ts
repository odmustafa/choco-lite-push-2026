import { NextRequest, NextResponse } from 'next/server'
import { clerkClient, auth } from '@clerk/nextjs/server'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '@/convex/_generated/api'

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!)

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Only admins can set role levels
    const me = await convex.query(api.users.getUserByClerkId, { clerkId: userId })
    if (!me || me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const { clerkUserId, roleLevel } = await req.json()
    if (!clerkUserId || typeof roleLevel !== 'number') {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
    }

    const client = await clerkClient()
    await client.users.updateUserMetadata(clerkUserId, {
      publicMetadata: { roleLevel }
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('Failed to update Clerk roleLevel', e)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
