# Cloudflare R2 Setup Guide (S3-compatible) for Media Assets

This guide outlines how to use Cloudflare R2 to store media across the site: user-uploaded images, gallery/album photos, and user profile pictures. It keeps our current tech stack intact: Next.js, Convex, Clerk, Vercel. R2 holds the bytes; Convex stores metadata (and optionally presigned URL helpers).

## 1) Create an R2 Bucket
1. Go to Cloudflare Dashboard → R2 → Create bucket
2. Name: e.g. `choco-media` (lowercase, hyphens)
3. Note the S3 API endpoint (e.g. `https://<accountid>.r2.cloudflarestorage.com`) and bucket name.

## 2) Create API Tokens and Bindings
1. R2 → Settings → Create API token with permissions:
   - R2: Objects Read/Write for your bucket
2. Capture the following secrets:
   - R2_ACCESS_KEY_ID
   - R2_SECRET_ACCESS_KEY
   - R2_ACCOUNT_ID (visible in your Cloudflare account)
   - R2_BUCKET (bucket name)
   - R2_ENDPOINT (S3 endpoint, e.g. `https://<accountid>.r2.cloudflarestorage.com`)
   - R2_PUBLIC_DOMAIN (optional; a custom domain via Cloudflare for serving public assets)

Store them as Vercel project environment variables (Production, Preview, Development):
- R2_ACCESS_KEY_ID
- R2_SECRET_ACCESS_KEY
- R2_ACCOUNT_ID
- R2_BUCKET
- R2_ENDPOINT
- R2_PUBLIC_DOMAIN (if using a public bucket or CDN domain)

## 3) Access Model: Public vs Private
We generally store public images (gallery, covers) as public objects served via Cloudflare CDN. For user uploads that should remain private until approved, use presigned GET URLs.

Options:
- Public ACL (simplest): Serve via `R2_PUBLIC_DOMAIN` or direct R2 public URL.
- Private bucket: All reads/writes require presigned URLs.

Recommendation:
- Public for published gallery/cover images
- Private/presigned for in-progress uploads

## 4) Upload Strategy
Use a server-side function to mint presigned PUT URLs. Two good homes:
- Convex action/mutation (preferred to keep data logic in Convex)
- Next.js Route Handler (if needed for special cases)

Convex example sketch:
- Inputs: `contentType`, `fileName`, `folder`
- Output: `{ uploadUrl, objectKey, publicUrl? }`
- Save a media metadata doc in Convex with `objectKey`, `ownerId` (Clerk user), `width/height`, `contentType`, and a reference (e.g., `showId`, `venueId`, `albumId`).

## 5) Using AWS SDK v3 (S3) against R2
Install (locally):
- npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner

Do NOT commit credentials. Use env vars. Example S3 client (server-side only):
- endpoint: `R2_ENDPOINT`
- region: `auto`
- forcePathStyle: true
- credentials: `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`

## 6) Presigned URL Flow
1. Client asks Convex action for an upload URL -> returns `{ uploadUrl, objectKey }`
2. Client uploads bytes directly to R2 using the PUT URL (fetch or XHR)
3. Client notifies server/Convex to finalize (store dimensions, mark as published, attach to album or profile)

For reads:
- Public images: build `https://R2_PUBLIC_DOMAIN/<bucket>/<objectKey>` (or R2 public URL)
- Private images: request a presigned GET URL from Convex

## 7) Next.js Image Component Configuration
Update `next.config.ts` images.remotePatterns for your R2 domain(s):
- If using a custom domain: add `{ protocol: 'https', hostname: 'media.yourdomain.com' }`
- If using raw R2: `{ protocol: 'https', hostname: '*.r2.cloudflarestorage.com' }`

Also include any other origins already used (Eventbrite, Convex storage).

## 8) Convex Data Model (metadata only)
Add or reuse a `mediaGallery` table with fields like:
- objectKey (string)
- fileType: 'image' | 'video'
- contentType
- width, height (optional)
- ownerId (Clerk userId)
- tags: string[] (e.g., `['venue:<id>', 'show:<id>']`)
- venueId, showId, albumId (nullable foreign-keys, where applicable)
- isFeatured (boolean)
- displayOrder (number)
- createdAt, updatedAt

Note: Bytes are in R2; references/labels live in Convex.

## 9) Example Presign (Convex Action) – Pseudocode
- Create S3 client with R2 endpoint
- Generate objectKey: `folder/yyyy/mm/uuid_filename.ext`
- Create PutObjectCommand({ Bucket, Key, ContentType })
- getSignedUrl(client, command, { expiresIn: 900 })
- Save new media doc in Convex with status = 'pending'
- Return { uploadUrl, objectKey, publicUrl }

## 10) Security & Validation
- Validate `contentType` and size limits
- Require Clerk auth in Convex before issuing URLs
- Rate limit uploads per user
- Sanitize filenames and only allow image types for images

## 11) Caching and CDN
- For public assets, set Cache-Control headers (e.g., `public, max-age=31536000, immutable`)
- Use filename hashing or unique keys to avoid cache collisions on replacement

## 12) Migration (Optional) from Existing Storage
If you have assets in Convex or another store:
1. List existing media entries
2. Stream-download each and re-upload to R2 with a new `objectKey`
3. Update each media doc with the new `objectKey` and `publicUrl`
4. Verify with a small sample, then full run

## 13) Local and CI
- Never expose secrets to the browser; server-only usage
- In Vercel, add env vars for Preview/Production
- In development, use `.env.local` for local testing

## 14) Usage Patterns in App
- User profile picture: single `mediaGallery` item with tag `user:<id>`, `isFeatured: true`
- Gallery albums: a parent `album` entity and child media tagged `album:<id>`
- Show/venue covers: tag with `show:<id>` or `venue:<id>`, `isFeatured: true`

## 15) Troubleshooting
- 403 on upload: check presigned URL expiration, headers (Content-Type must match)
- 404 on GET: wrong objectKey or bucket/domain mapping
- Next/Image error: add your domain to `next.config.ts` images.remotePatterns and restart dev server

---

This guide keeps our stack unchanged and prepares media storage for future growth (albums, per-venue/show tagging, and public vs private access).

