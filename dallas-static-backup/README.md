# Chocolate and Art Show - Dallas Static Site

A static HTML website for the Dallas 2026 Chocolate and Art Show event.

## 📁 File Structure

```
dallas-static/
├── index.html          # Main website file
├── config.js           # Configuration file for easy content updates
├── images/             # Image assets
│   └── donny-young.jpg # DJ Donny Young photo (add manually)
└── README.md           # This file
```

## 🚀 Quick Start

### Viewing the Site Locally

1. **Option 1: Simple HTTP Server (Python)**
   ```bash
   cd dallas-static
   python3 -m http.server 8000
   ```
   Then open http://localhost:8000 in your browser

2. **Option 2: Live Server (VS Code)**
   - Install the "Live Server" extension in VS Code
   - Right-click on `index.html` and select "Open with Live Server"

3. **Option 3: Direct File**
   - Simply double-click `index.html` to open in your default browser
   - Note: Some features may not work without a server

### Deploying the Site

This is a static HTML site and can be deployed to:
- **Netlify**: Drag and drop the `dallas-static` folder
- **Vercel**: Connect your Git repository
- **GitHub Pages**: Push to a GitHub repo and enable Pages
- **Cloudflare Pages**: Connect your Git repository
- **Any static hosting service**

## ✏️ Updating Content

### Easy Updates (Recommended)

Edit the `config.js` file to update:
- Event dates and times
- Venue information
- Ticket URLs
- DJ lineup
- Contact information
- Social media links

### Manual Updates

If you need to make changes directly to the HTML:

1. Open `index.html` in a text editor
2. Search for the content you want to change
3. Update the text/links
4. Save the file

### Common Updates

#### Update Event Dates
Edit `config.js`:
```javascript
dates: {
  start: "2026-01-22",
  end: "2026-01-23",
  displayShort: "Jan 22–23, 2026",
  displayLong: "Thursday, Jan 22 and Friday, Jan 23, 2026",
  dayOfWeek: "Jan 22 (Thu) & Jan 23 (Fri)"
}
```

#### Update Ticket URL
Edit `config.js`:
```javascript
tickets: {
  eventbriteUrl: "YOUR_NEW_EVENTBRITE_URL",
  eventbriteId: "YOUR_EVENT_ID"
}
```

#### Update DJ Links
Edit `config.js` under `music.artists`:
```javascript
{
  name: "DONNY YOUNG",
  genre: "House • Techno",
  image: "images/donny-young.jpg",
  profileUrl: "https://soundcloud.com/donnyyoung", // Update this
  liveUrl: "https://youtube.com/watch?v=..."        // Update this
}
```

#### Add DJ Photo
1. Save the DJ photo as `images/donny-young.jpg`
2. Make sure the image is optimized (recommended: max 1200px width, JPEG format)

## 🎨 Design Notes

- **Color Scheme**: Dark theme with neon pink accents (#ff2d93)
- **Responsive**: Mobile-first design, works on all devices
- **Accessibility**: WCAG 2.1 AA compliant
- **Performance**: Optimized for fast loading

## 📝 Content Sections

1. **Hero**: Main banner with event title and CTA
2. **Event Details**: Date, time, location, what to expect
3. **Music Lineup**: DJ profiles with links
4. **Artist Submission**: Application form for artists
5. **Vendor Submission**: Application form for vendors
6. **Gallery**: Photos from past events
7. **FAQ**: Common questions and answers
8. **Venue**: Map and social links
9. **Contact**: Email and social media

## 🔗 Important Links

- **Eventbrite**: https://www.eventbrite.com/e/chocolate-and-art-show-dallas-2026-tickets-1976673255919?aff=WEBSITE
- **Instagram**: https://www.instagram.com/chocolateandartshow
- **Email**: ChocolateAndArt@gmail.com

## ⚠️ TODO

- [ ] Add Donny Young photo to `images/donny-young.jpg`
- [ ] Update Donny Young profile and live URLs in `config.js` when available
- [ ] Replace placeholder YouTube video in hero section with actual event video
- [ ] Update gallery images with Dallas-specific photos (if available)
- [ ] Test all links before deployment
- [ ] Verify Google Maps embed shows correct location

## 🛠️ Technical Details

- **No dependencies**: Pure HTML, CSS, and JavaScript
- **No build process**: Ready to deploy as-is
- **SEO optimized**: Includes structured data (JSON-LD)
- **Social media ready**: Open Graph and Twitter Card meta tags

## 📞 Support

For questions or issues, contact:
- Email: ChocolateAndArt@gmail.com
- Instagram: @chocolateandartshow

---

**Last Updated**: January 2026
**Event Date**: January 22-23, 2026
**Location**: Lofty Spaces, Dallas, TX

