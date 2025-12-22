# Admin Dashboard Guide

## 🎨 Config Dashboard

The admin dashboard provides an easy-to-use interface for managing the Dallas Chocolate & Art Show website configuration.

### Access the Dashboard

Open `admin-config.html` in your browser:
- **Local**: `http://localhost:8000/admin-config.html`
- **Production**: `https://your-domain.com/admin-config.html`

### Features

#### 1. **Edit Configuration**
The dashboard displays all current configuration values in an easy-to-edit form:
- Event information (dates, venue, times)
- Ticketing (Eventbrite URL)
- Music lineup (DJs, genres, links, images)
- Contact & submission emails
- Social media links
- SEO settings
- Gallery configuration

#### 2. **Save Draft** 💾
- Click "Save Draft" to save your changes to browser localStorage
- Drafts persist even if you close the browser
- Perfect for working on updates over multiple sessions
- **Note**: Drafts are stored locally in your browser only

#### 3. **Load Draft** 📂
- Click "Load Draft" to restore your previously saved draft
- Loads the draft into the form for continued editing
- Shows a message if no draft exists

#### 4. **Generate Config** 📝
- Click "Generate Config" to preview the updated `config.js` file
- Shows the complete JavaScript code below the form
- Review changes before publishing
- Copy the code manually if needed

#### 5. **Download config.js** ⬇️
- Click "Download config.js" to download the updated configuration file
- Saves as `config.js` to your Downloads folder
- **To publish**: Replace the existing `dallas-static/config.js` with the downloaded file

### Workflow

#### Making Updates

1. **Open the dashboard**: Navigate to `admin-config.html`
2. **Edit values**: Update any fields you want to change
3. **Save draft** (optional): Click "Save Draft" to save your progress
4. **Generate config**: Click "Generate Config" to preview changes
5. **Download**: Click "Download config.js" to get the updated file
6. **Replace file**: Replace `dallas-static/config.js` with the downloaded file
7. **Test**: Refresh `index.html` to see your changes
8. **Deploy**: Push changes to production

#### Example: Updating Event Dates

1. Open `admin-config.html`
2. Find "Event Dates (Display)" field
3. Change from "Jan 22 (Thu) & Jan 23 (Fri)" to new dates
4. Update "Event Times" if needed
5. Click "Generate Config"
6. Click "Download config.js"
7. Replace the old `config.js` file
8. Refresh the main site to see changes

#### Example: Adding a New DJ

Currently, the dashboard supports editing existing DJs. To add a new DJ:
1. Manually edit `config.js` to add the new DJ to the `music.artists` array
2. Reload the admin dashboard
3. The new DJ will appear in the form
4. Edit details as needed

### How It Works

The admin dashboard uses:
- **localStorage**: For saving drafts (client-side only)
- **JavaScript**: To read current config and generate new config
- **Blob API**: To create downloadable `config.js` file

**Important**: The dashboard cannot directly modify the `config.js` file on the server. You must:
1. Download the generated `config.js`
2. Manually replace the existing file
3. Deploy the changes

### Security Notes

- The admin dashboard is a static HTML page with no authentication
- Anyone with the URL can access it
- Consider:
  - Renaming `admin-config.html` to something less obvious
  - Using `.htaccess` or server config to password-protect it
  - Removing it from production and only using it locally

### Troubleshooting

**"CONFIG not loaded" error**
- Make sure `config.js` is in the same directory as `admin-config.html`
- Check browser console for errors

**Changes not appearing on main site**
- Make sure you replaced the `config.js` file
- Hard refresh the browser (Cmd+Shift+R or Ctrl+Shift+R)
- Clear browser cache

**Draft not saving**
- Check if browser allows localStorage
- Try a different browser
- Check browser privacy settings

### Tips

- **Always save a draft** before making major changes
- **Test locally** before deploying to production
- **Keep backups** of your `config.js` file
- **Review generated code** before downloading
- **Use version control** (Git) to track changes

### Future Enhancements

Potential improvements:
- Add/remove DJs dynamically
- Image upload functionality
- Direct file save (requires server-side component)
- Authentication/password protection
- Preview changes before downloading
- Undo/redo functionality
- Import/export config as JSON

