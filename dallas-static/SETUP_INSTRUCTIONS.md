# Setup Instructions for Dallas Static Site

## 🎯 Quick Setup Checklist

### 1. Add Donny Young Photo

The DJ photo you provided needs to be saved manually:

1. Save the Donny Young photo you provided to: `dallas-static/images/donny-young.jpg`
2. Recommended image specs:
   - Format: JPEG
   - Max width: 1200px
   - Aspect ratio: 16:10 (to match other DJ photos)
   - File size: Under 500KB for optimal loading

### 2. Update Donny Young Links (When Available)

Once you have Donny's profile and live performance links:

1. Open `config.js`
2. Find the DONNY YOUNG section under `music.artists`
3. Update these lines:
   ```javascript
   profileUrl: "https://soundcloud.com/donnyyoung", // Replace with actual URL
   liveUrl: "https://youtube.com/watch?v=..."        // Replace with actual URL
   ```

Alternatively, update directly in `index.html`:
- Search for "DONNY YOUNG"
- Replace the `href="#"` placeholders with actual URLs

### 3. Test the Site

Before deploying:

1. **View locally**:
   ```bash
   cd dallas-static
   python3 -m http.server 8000
   ```
   Open http://localhost:8000

2. **Check all links**:
   - [ ] Eventbrite ticket links work
   - [ ] All DJ profile links work
   - [ ] Email links open correctly
   - [ ] Social media links work
   - [ ] Map loads correctly

3. **Test on mobile**:
   - Open in Chrome DevTools mobile view
   - Test on actual phone if possible

### 4. Deploy

Choose your deployment method:

**Option A: Netlify (Easiest)**
1. Go to https://app.netlify.com/drop
2. Drag the entire `dallas-static` folder
3. Done! You'll get a URL like `https://random-name.netlify.app`

**Option B: Vercel**
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `cd dallas-static && vercel`
3. Follow prompts

**Option C: GitHub Pages**
1. Create a new GitHub repository
2. Push the `dallas-static` folder
3. Enable GitHub Pages in repository settings

## 🔧 Common Tasks

### Update Event Dates
Edit `config.js` → `event.dates` section

### Update Ticket URL
Edit `config.js` → `tickets.eventbriteUrl`

### Change Venue
Edit `config.js` → `event.venue` section

### Add/Remove DJs
Edit `config.js` → `music.artists` array

### Update Contact Email
Edit `config.js` → `contact.email`

## ✅ Pre-Launch Checklist

- [ ] Donny Young photo added to `images/donny-young.jpg`
- [ ] All Eventbrite links point to correct Dallas event
- [ ] Venue address is correct (Lofty Spaces, 816 Montgomery St)
- [ ] Event dates are correct (Jan 22-23, 2026)
- [ ] All DJ links work (or are placeholder `#` if not ready)
- [ ] Email links work (artist/vendor submission)
- [ ] Social media links work
- [ ] Site tested on mobile
- [ ] Site tested on desktop
- [ ] All images load correctly
- [ ] Map shows correct location

## 🚨 Important Notes

1. **Donny Young Links**: Currently set to `#` placeholder. Update when you get the actual URLs.

2. **Hero Video**: Currently using a placeholder YouTube video. Replace with actual event video if available.

3. **Gallery Images**: Using generic Chocolate & Art Show images. Replace with Dallas-specific photos if available.

4. **Google Maps**: The map embed URL is a placeholder. Update with actual Lofty Spaces coordinates if needed.

## 📞 Need Help?

If you encounter any issues:
1. Check the README.md file
2. Email: ChocolateAndArt@gmail.com
3. Review the config.js file for easy content updates

---

**Ready to launch?** Follow the deployment steps above and you're good to go!

