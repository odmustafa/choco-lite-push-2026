// Chocolate and Art Show - Dallas Configuration
// Edit this file to update event details across the site

const CONFIG = {
  "event": {
    "city": "Dallas",
    "state": "TX",
    "venue": {
      "name": "Lofty Spaces",
      "address": "816 Montgomery St",
      "city": "Dallas",
      "state": "TX",
      "zip": "75215",
      "fullAddress": "816 Montgomery St, Dallas, TX 75215"
    },
    "dates": {
      "start": "2026-01-22",
      "end": "2026-01-23",
      "displayShort": "Jan 22–23, 2026",
      "displayLong": "Thursday, Jan 22 and Friday, Jan 23, 2026",
      "dayOfWeek": "Jan 22 (Thu) & Jan 23 (Fri)"
    },
    "times": {
      "doors": "7:00 PM",
      "close": "1:00 AM",
      "display": "7PM–1AM"
    },
    "ageRequirement": "21+",
    "parking": "Free parking"
  },
  "tickets": {
    "eventbriteUrl": "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-2026-tickets-1976673255919?aff=WEBSITE",
    "eventbriteId": "1976673255919"
  },
  "music": {
    "presenter": "Motif Dallas",
    "artists": [
      {
        "name": "WASHINGTON",
        "genre": "House, Techno",
        "image": "https://media.chocolateandartshow.com/washington.jpg",
        "profileUrl": "https://soundcloud.com/djmegalomaniac",
        "liveUrl": "https://soundcloud.com/protonltd/washington-charcopa-live-pa-1"
      },
      {
        "name": "OMAR MUSTAFA",
        "genre": "House, Techno, Breaks",
        "image": "https://media.chocolateandartshow.com/omar-mustafa.jpg",
        "profileUrl": "https://soundcloud.com/omarmustafa",
        "liveUrl": "https://www.mixcloud.com/omarmustafa/motif-halloween-2016-omar-mustafa-closing-set-beauty-bar-dallas/"
      },
      {
        "name": "KLEPTIK",
        "genre": "House, Hip-Hop",
        "image": "https://media.chocolateandartshow.com/kleptik.jpg",
        "profileUrl": "https://soundcloud.com/dj-kleptik",
        "liveUrl": "https://soundcloud.com/dj-kleptik/mid-seized-bombs?in=motifdallas/sets/podcast"
      },
      {
        "name": "DONNY YOUNG",
        "genre": "House, Techno",
        "image": "https://media.chocolateandartshow.com/donny-young.jpg",
        "profileUrl": "https://www.mixcloud.com/donny-young/",
        "liveUrl": "https://www.mixcloud.com/donny-young/motif-night-at-itll-do-dallas/"
      }
    ]
  },
  "contact": {
    "email": "ChocolateAndArt@gmail.com",
    "artistSubmission": {
      "subject": "DALLAS ART - 2026",
      "body": "Include your name and attach a few example pictures of your art work. Also indicate if you have participated in past Chocolate and Art Shows, including the year and city."
    },
    "vendorSubmission": {
      "subject": "DALLAS VENDOR - 2026",
      "body": "Include your name and attach pictures of your products. Also indicate if you have participated in past Chocolate and Art Shows, including the year and city."
    }
  },
  "social": {
    "instagram": "https://www.instagram.com/chocolateandartshow",
    "facebook": "https://www.facebook.com/chocolateandartshowdallas",
    "twitter": "https://twitter.com/chocoartshow",
    "youtube": "https://www.youtube.com/@chocolateandartshow",
    "vimeo": "https://vimeo.com/chocolateandartshow",
    "tiktok": "https://tiktok.com/@chocolateandartshow"
  },
  "seo": {
    "title": "Chocolate and Art Show — Dallas (Jan 22–23, 2026)",
    "description": "Art • Live Music • Body Painting • Vendors • Free Chocolate. Lofty Spaces. Jan 22 & 23, 2026. Doors 7PM–1AM. 21+ with ID.",
    "tags": "#EventsTexas #TXDallas #PartiesDallas #art #nightout #dallasmusic #dallasevents #girlsnightout #dallasparties #dallasnightlife #blackartist #dallas_events #dallasartshow"
  },
  "gallery": {
    "baseUrl": "https://media.chocolateandartshow.com/gallery/dallas/dallas-gallery-",
    "imageCount": 48,
    "imageExtension": ".jpg"
  },
  "tracking": {
    "metaPixel": "<!-- Meta Pixel Code -->\n<script>\n!function(f,b,e,v,n,t,s)\n{if(f.fbq)return;n=f.fbq=function(){n.callMethod?\nn.callMethod.apply(n,arguments):n.queue.push(arguments)};\nif(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';\nn.queue=[];t=b.createElement(e);t.async=!0;\nt.src=v;s=b.getElementsByTagName(e)[0];\ns.parentNode.insertBefore(t,s)}(window, document,'script',\n'https://connect.facebook.net/en_US/fbevents.js');\nfbq('init', '4292842661041534');\nfbq('track', 'PageView');\n</script>\n<noscript><img height=\"1\" width=\"1\" style=\"display:none\"\nsrc=\"https://www.facebook.com/tr?id=4292842661041534&ev=PageView&noscript=1\"\n/></noscript>\n<!-- End Meta Pixel Code -->\n\n<!-- Google tag (gtag.js) -->\n<script async src=\"https://www.googletagmanager.com/gtag/js?id=G-CJW3FZ6Y21\"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());\n\n  gtag('config', 'G-CJW3FZ6Y21');\n</script>"
  }
};

// Export for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
