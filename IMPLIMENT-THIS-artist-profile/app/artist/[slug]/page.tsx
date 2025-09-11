import { ArtistProfile } from "@/components/artist-profile"

// This would typically come from your Convex database
// Example of how the data structure should look
const sampleArtistData = {
  name: "Testy McArtsy",
  alias: "Artsy Fartsy",
  affiliations: ["Artistic Gangsta Collective"],
  location: "Dallas, TX",
  artworkImages: [
    "/vibrant-street-art-mural-with-geometric-patterns.jpg",
    "/abstract-painting-with-bold-colors-and-flowing-sha.jpg",
    "/mixed-media-artwork-combining-photography-and-pain.jpg",
  ],
  bio: "Maya creates vibrant street art that bridges the gap between traditional techniques and modern urban expression. Her work explores themes of community, identity, and transformation through bold colors and dynamic compositions. She specializes in large-scale murals and mixed media pieces that invite viewers to see their surroundings in new ways.",
  socialLinks: [
    { url: "https://instagram.com/urbancanvas", platform: "instagram" },
    { url: "https://facebook.com/mayarodriguezart", platform: "facebook" },
    { url: "https://twitter.com/urbancanvas", platform: "twitter" },
  ],
  preferredSizes: 'From 16" x 20" to 48" x 60"',
  priceRange: "Prints from $75, originals from $800",
  tagline: "Art that transforms spaces and opens minds",
  shippingOptions: {
    pickup: true,
    shipping: {
      shipsFrom: "Austin, TX",
      packingMethod: "Professional art packaging service",
    },
  },
  whatPeopleFeelVibe: "Energy, connection, and the pulse of the city",
  badges: [
    {
      id: "badge-1",
      type: "Artist" as const,
      city: "Dallas",
      year: 2025,
      showDates: {
        night1: "2025-03-15",
        night2: "2025-03-16",
      },
      awardedAt: "2025-02-01",
    },
    {
      id: "badge-2",
      type: "Artist" as const,
      city: "Austin",
      year: 2024,
      showDates: {
        night1: "2024-09-20",
        night2: "2024-09-21",
      },
      awardedAt: "2024-08-15",
    },
    {
      id: "badge-3",
      type: "Attendee" as const,
      city: "Houston",
      year: 2024,
      showDates: {
        night1: "2024-06-14",
        night2: "2024-06-15",
      },
      awardedAt: "2024-06-14",
      eventbriteEventId: "evt_123456",
    },
  ],
}

interface PageProps {
  params: {
    slug: string
  }
}

export default function ArtistPage({ params }: PageProps) {
  // In a real implementation, you would:
  // 1. Use the slug to query your Convex database
  // 2. Fetch the artist data based on the slug
  // 3. Handle loading and error states

  // Example Convex query (pseudo-code):
  // const artist = useQuery(api.artists.getBySlug, { slug: params.slug })
  // if (!artist) return <div>Artist not found</div>

  return (
    <div className="dark">
      <ArtistProfile artist={sampleArtistData} />
    </div>
  )
}
