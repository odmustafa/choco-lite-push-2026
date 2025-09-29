import { NextRequest, NextResponse } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'

export async function POST(req: NextRequest) {
  try {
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
