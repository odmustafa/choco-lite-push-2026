// Chocolate and Art Show - Dallas Configuration
// Edit this file to update event details across the site

const CONFIG = {
  // Event Information
  event: {
    city: "Dallas",
    state: "TX",
    venue: {
      name: "Lofty Spaces",
      address: "816 Montgomery St",
      city: "Dallas",
      state: "TX",
      zip: "75215",
      fullAddress: "816 Montgomery St, Dallas, TX 75215"
    },
    dates: {
      start: "2026-01-22",
      end: "2026-01-23",
      displayShort: "Jan 22–23, 2026",
      displayLong: "Thursday, Jan 22 and Friday, Jan 23, 2026",
      dayOfWeek: "Jan 22 (Thu) & Jan 23 (Fri)"
    },
    times: {
      doors: "7:00 PM",
      close: "1:00 AM",
      display: "7PM–1AM"
    },
    ageRequirement: "21+",
    parking: "Free parking"
  },

  // Ticketing
  tickets: {
    eventbriteUrl: "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-2026-tickets-1976673255919?aff=WEBSITE",
    eventbriteId: "1976673255919"
  },

  // Music Lineup
  music: {
    presenter: "@house.minimal.techno (Motif Dallas)",
    artists: [
      {
        name: "WASHINGTON",
        genre: "House • Minimal",
        image: "https://i1.sndcdn.com/avatars-000214839989-n8z7ta-t500x500.jpg",
        profileUrl: "https://soundcloud.com/washington",
        liveUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      },
      {
        name: "OMAR MUSTAFA",
        genre: "Techno • Minimal",
        image: "https://i1.sndcdn.com/avatars-000614890796-yvkg0h-t500x500.jpg",
        profileUrl: "https://soundcloud.com/omarmustafa",
        liveUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      },
      {
        name: "KLEPTIK",
        genre: "Techno",
        image: "https://i1.sndcdn.com/avatars-000337634409-qwerty-t500x500.jpg",
        profileUrl: "https://ra.co/dj/kleptik",
        liveUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      },
      {
        name: "DONNY YOUNG",
        genre: "House • Techno",
        image: "images/donny-young.jpg",
        profileUrl: "#", // TODO: Update with actual profile URL
        liveUrl: "#"    // TODO: Update with actual live URL
      }
    ]
  },

  // Contact & Submissions
  contact: {
    email: "ChocolateAndArt@gmail.com",
    artistSubmission: {
      subject: "DALLAS ART - 2026",
      body: "Attach Pictures of Your Art Work"
    },
    vendorSubmission: {
      subject: "DALLAS VENDOR - 2026",
      body: "Attach Pictures of Your Products"
    }
  },

  // Social Media
  social: {
    instagram: "https://www.instagram.com/chocolateandartshow",
    facebook: "https://www.facebook.com/groups/chocolateandartshow",
    twitter: "https://twitter.com/chocoartshow",
    youtube: "https://www.youtube.com/@chocolateandartshow",
    vimeo: "https://vimeo.com/chocolateandartshow",
    tiktok: "https://tiktok.com/@chocolateandartshow"
  },

  // SEO & Tags
  seo: {
    title: "Chocolate and Art Show — Dallas (Jan 22–23, 2026)",
    description: "Art • Live Music • Body Painting • Vendors • Free Chocolate. Lofty Spaces. Jan 22 & 23, 2026. Doors 7PM–1AM. 21+ with ID.",
    tags: "#EventsTexas #TXDallas #PartiesDallas #art #nightout #dallasmusic #dallasevents #girlsnightout #dallasparties #dallasnightlife #blackartist #dallas_events #dallasartshow"
  },

  // Gallery Images
  gallery: {
    images: [
      "https://media.chocolateandartshow.com/media33/gallery-1.jpg",
      "https://media.chocolateandartshow.com/media33/gallery-2.jpg",
      "https://media.chocolateandartshow.com/media33/gallery-3.jpg",
      "https://media.chocolateandartshow.com/media33/gallery-4.jpg",
      "https://media.chocolateandartshow.com/media33/gallery-5.jpg",
      "https://media.chocolateandartshow.com/media33/gallery-6.jpg"
    ]
  }
};

// Export for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}

