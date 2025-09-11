export interface SocialLink {
  url: string
  platform: string
}

export interface ShippingOptions {
  pickup: boolean
  shipping?: {
    shipsFrom: string
    packingMethod: string
  }
}

export interface Badge {
  id: string
  type: "Artist" | "Vendor" | "Crew" | "Attendee"
  city: string
  year: number
  showDates: {
    night1: string
    night2: string
  }
  awardedAt: string
  eventbriteEventId?: string // For attendee badges
}

export interface ArtistData {
  id: string
  name: string
  alias?: string
  affiliations?: string[]
  location: string
  artworkImages: string[]
  bio?: string
  socialLinks?: SocialLink[]
  preferredSizes?: string
  priceRange?: string
  tagline?: string
  shippingOptions: ShippingOptions
  whatPeopleFeelVibe?: string
  badges?: Badge[]
  slug: string
  createdAt: string
  updatedAt: string
}

// Convex schema types (for reference)
export interface ConvexArtistDocument {
  _id: string
  _creationTime: number
  name: string
  alias?: string
  affiliations?: string[]
  location: string
  artworkImageIds: string[] // Convex file IDs
  bio?: string
  socialLinks?: SocialLink[]
  preferredSizes?: string
  priceRange?: string
  tagline?: string
  shippingOptions: ShippingOptions
  whatPeopleFeelVibe?: string
  badges?: Badge[]
  slug: string
  userId: string // Clerk user ID
  isPublished: boolean
}
