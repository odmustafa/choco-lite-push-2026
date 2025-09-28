---
type: "always_apply"
description: "Rules and guidelines for the Chocolate & Art Show website development project."
---

# Chocolate & Art Show - Development Rules & Guidelines

## Core Project Rules

### 1. Visual Design Preservation

- **NEVER** change the existing visual design, color scheme, or layout
- **ALWAYS** maintain the dark theme with neon pink accents (#ff2ebd, #ff7ad6)
- **PRESERVE** the Monoton font for hero sections and neon text effects
- **KEEP** all existing animations, hover effects, and visual interactions
- **MAINTAIN** the card-based layout system with 2px borders and 0px radius

### 2. Responsive Design Requirements

- **MOBILE-FIRST**: Always design and code for mobile first, then scale up
- **GALLERY RULE**: Never use more than 3 columns in gallery grids
- **GRID-COLUMN RULES**: IF there are 4 items in a grid, display them in 2 column on big screens and single column on small screens. IF there are 3 items in a grid, they can be displayed in 3 columns on the same row on big screens but single column on small screens.
- **BREAKPOINTS**: Maintain existing responsive breakpoints and behavior
- **TOUCH-FRIENDLY**: Ensure all interactive elements work well on touch devices

### 3. Accessibility Standards

- **WCAG 2.1 AA**: Maintain compliance throughout development
- **ARIA LABELS**: Keep all existing ARIA labels and add new ones as needed
- **SEMANTIC HTML**: Use proper HTML5 semantic elements
- **KEYBOARD NAVIGATION**: Ensure all features work with keyboard only
- **SCREEN READERS**: Test with screen reader compatibility

### 4. Technology Stack Constraints

- **NEXT.JS**: Use Next.js 14+ with App Router (NOT Pages Router)
- **CONVEX**: Use Convex for all database operations and real-time features
- **CLERK**: Use Clerk for all authentication and user management
- **VERCEL**: Optimize for Vercel deployment
- **TAILWIND CSS**: Use Tailwind CSS for styling

## Development Guidelines

### Typescale, Spacing, and Layout (Global)

- Follow TYPESCALE_SYSTEM.md across the entire site. These rules override any previous conflicting guidance.
- Base font-size 16px; major third ratio (1.25). Target sizes: h6 20px, h5 25px, h4 ~31px, h3 ~39px, h2 ~49px, h1 ~61px; p 16px.
- Letter-spacing: h6 -0.5%, h3 -1.5%, h1 -2%.
- Line-height: p 150%, h4 130%, h2 110%, h1 100%.
- Spacing grid: multiples of 8px for paddings/margins and component rhythm.
- Grid system guidance: 12 cols desktop, 8 cols tablet, 4 cols mobile; keep mobile-first.
- Implemented via CSS variables and base element styles in nextjs/app/globals.css.

### Code Organization

- Files for this Next.js website will be housed in the `nextjs/` directory
- Maintain clear separation between components, pages, and utilities
- Use TypeScript (we are no longer using JavaScript (.js) for this Next.js website, .tsx all the way!)
- Follow Next.js file-based routing conventions

### Component Development

- Maintain component reusability and single responsibility principle
- Use proper prop types and default values
- Implement error boundaries for robust error handling

### Performance Requirements

- Optimize images using Next.js Image component
- Use proper <Link>
- Implement proper loading states and skeleton screens
- Use React.memo() for expensive components
- Minimize bundle size and implement code splitting
- ALWAYS use Next.js `<Image />` instead of raw `<img>` for all images (optimize LCP/bandwidth). Configure `next.config.ts` `images.remotePatterns` for any external domains. Use `unoptimized` only for blob/object URLs (e.g., local previews).

### Database Integration

- Use Convex queries and mutations for all data operations
- Implement proper error handling for database operations
- Use optimistic updates where appropriate
- Maintain data consistency and validation

### Authentication Flow

- Implement Clerk authentication with proper route protection
- Handle user sessions and token management
- Provide clear login/logout flows
- Implement role-based access control for admin features

## Feature Implementation Rules

### Artist Submission System

- Create intuitive multi-step form with file upload capability
- Implement proper validation and error messaging
- Store submissions in Convex with proper data structure
- Send confirmation emails using Clerk/Convex integration

### Ticket Purchasing

- Integrate with Eventbrite API for ticket purchase and attendee data for each show.

### Admin Dashboard

- Create protected admin routes
- Implement CRUD operations for events, artists, vendors
- Provide analytics and reporting features
- Maintain audit logs for admin actions

## Content and Messaging Rules

### Brand Voice

- Maintain immersive, artistic, and sophisticated tone
- Focus on Dallas local community and art scene
- Emphasize the unique chocolate and art combination
- Keep messaging inclusive and welcoming

### Event Information

- Always display correct event details which can be acquired via Eventbrite API
- Keep ticket pricing and availability current

## Quality Assurance

### Testing Requirements

- Test all features on mobile devices and desktop
- Verify accessibility with screen readers
- Test with different user roles (guest, artist, admin)
- Validate all forms and error states

### Browser Compatibility

- Support modern browsers (Chrome, Firefox, Safari, Edge)
- Ensure graceful degradation for older browsers
- Test on both iOS and Android devices
- Verify performance on slower connections

## Deployment and Maintenance

### Version Control

- Use descriptive commit messages
- Create feature branches for all new development
- Require code review for main branch merges
- Tag releases with semantic versioning

### Environment Management

- Maintain separate development, staging, and production environments
- Use environment variables for all configuration
- Never commit sensitive data or API keys
- Test deployments in staging before production

### Monitoring and Analytics

- Implement error tracking and monitoring
- Track user interactions and conversion funnels
- Monitor site performance and Core Web Vitals
- Set up alerts for critical issues

## Communication and Documentation

### Code Documentation

- Document all complex functions and components
- Maintain up-to-date README files
- Document API endpoints and data structures
- Keep deployment and setup instructions current

### Progress Tracking

- Update task lists and project status regularly
- Communicate blockers and dependencies clearly
- Document decisions and architectural choices
- Maintain changelog for releases

## Prohibited Actions

### Design Changes

- **NEVER** change the color scheme or brand colors
- **NEVER** modify the Monoton font usage or neon effects
- **NEVER** alter the card-based layout system
- **NEVER** change the mobile-first responsive approach
- **NEVER** use emojis.
- **NEVER EVER** use emojis.

### Technical Constraints

- **NEVER** use outdated React patterns (class components, etc.)
- **NEVER** bypass Clerk for authentication
- **NEVER** use direct database access instead of Convex
- **NEVER** implement features that break accessibility

### Content Restrictions

- **NEVER** change event dates or venue information without approval
- **NEVER** modify the 21+ age requirement
- **NEVER** alter the brand messaging or tone
- **NEVER** remove existing social media links or contact information

- User requires Eventbrite-driven show status logic (primary: Upcoming/Completed; secondary: Early Bird/On Sale/SOLD OUT with specific rules and 48h thresholds), ensure sync imports all ~65 events, redesign admin dashboard to avoid horizontal scrolling, and implement center-aligned popup modals with macOS-like controls and minimize-to-tab behavior (max 10) with blur/dim animations across the site; use real integrations (no placeholders).
