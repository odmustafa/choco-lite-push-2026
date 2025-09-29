import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent, clerkClient } from '@clerk/nextjs/server'
import { api } from '@/convex/_generated/api'
import { ConvexHttpClient } from 'convex/browser'

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!)

export async function POST(req: Request) {
  // You can find this in the Clerk Dashboard -> Webhooks -> choose the webhook
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local')
  }

  // Get the headers
  const headerPayload = await headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400,
    })
  }

  // Get the body
  const payload = await req.text()
  const body = JSON.parse(payload)

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET)

  let evt: WebhookEvent

  // Verify the payload with the headers
  try {
    evt = wh.verify(payload, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error('Error verifying webhook:', err)
    return new Response('Error occured', {
      status: 400,
    })
  }

  // Handle the webhook
  const { id } = evt.data
  const eventType = evt.type

  console.log(`Webhook with an ID of ${id} and type of ${eventType}`)
  console.log('Webhook body:', body)

  try {
    if (eventType === 'user.created' || eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name, phone_numbers, image_url } = evt.data

      await convex.mutation(api.users.createOrUpdateUser, {
        clerkId: id,
        email: email_addresses[0]?.email_address || '',
        firstName: first_name || '',
        lastName: last_name || '',
        phone: phone_numbers?.[0]?.phone_number,
        profileImage: image_url,
      })

      // Fetch role from Convex and mirror a numeric level into Clerk publicMetadata
      const dbUser = await convex.query(api.users.getUserByClerkId, { clerkId: id })
      if (dbUser) {
        const level = dbUser.role === 'admin' ? 5 :
          (dbUser.role === 'crew' || dbUser.role === 'staff') ? 4 :
            (dbUser.role === 'artist' || dbUser.role === 'vendor') ? 3 :
              (dbUser.role === 'attendee') ? 2 : 1
        try {
          const client = await clerkClient()
          await client.users.updateUserMetadata(id, {
            publicMetadata: { roleLevel: level }
          })
        } catch (e) {
          console.error('Failed to set Clerk publicMetadata.roleLevel:', e)
        }
      }

      console.log(`User ${eventType} successfully synced to Convex and Clerk metadata`)
    }

    if (eventType === 'user.deleted') {
      // Handle user deletion if needed
      // You might want to soft delete or anonymize user data instead of hard delete
      console.log(`User ${id} deleted from Clerk`)
    }
  } catch (error) {
    console.error('Error syncing user to Convex:', error)
    return new Response('Error syncing user', {
      status: 500,
    })
  }

  return new Response('', { status: 200 })
}
