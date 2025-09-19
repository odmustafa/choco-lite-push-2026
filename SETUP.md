# Chocolate and Art Show - Development Setup Guide

## 🚀 Quick Start

### Prerequisites

- **Node.js**: 18.18.0+ (recommended: 20.x)
- **npm**: 9.0.0+ (comes with Node.js)
- **Git**: Latest version
- **Code Editor**: VS Code recommended

### Clone & Setup

```bash
# Clone repository
git clone https://github.com/odmustafa/choco-instructions-sept3.git
cd choco-instructions-sept3

# Switch to development branch
git checkout features/nextjs-conversion

# Navigate to Next.js app
cd nextjs

# Install dependencies
npm install

# Copy environment template
cp .env.local.example .env.local
```

---

## 🔐 Environment Variables

### Required Environment Variables

Create `nextjs/.env.local` with the following variables:

```env
# Clerk Authentication (Required)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/

# Clerk Domain (Auto-generated)
CLERK_JWT_ISSUER_DOMAIN=https://your-clerk-domain.clerk.accounts.dev

# Convex Database (Required)
CONVEX_DEPLOYMENT=dev:your-deployment-name
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# Convex Auth Secret (Auto-generated)
AUTH_SECRET=your_generated_auth_secret_here
```

### Getting Environment Variables

#### **Clerk Setup**

1. Visit [Clerk Dashboard](https://dashboard.clerk.com)
2. Create new application or use existing
3. Go to **API Keys** section
4. Copy **Publishable Key** and **Secret Key**
5. Configure redirect URLs in **Paths** section

#### **Convex Setup**

1. Visit [Convex Dashboard](https://dashboard.convex.dev)
2. Create new project: "chocolate-art-show"
3. Run `npx convex dev --once` in project directory
4. Environment variables will be auto-added to `.env.local`

---

## 🛠 Development Commands

### Core Development

```bash
# Start development server (with Turbopack)
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

### Database Operations

```bash
# Start Convex development server
npx convex dev

# Deploy Convex functions
npx convex deploy

# Reset database (development only)
npx convex run clearAll

# View database dashboard
npx convex dashboard
```

### Deployment Commands

```bash
# Deploy to Vercel production
vercel --prod

# Deploy to Vercel preview
vercel

# Check deployment status
vercel ls

# View deployment logs
vercel logs [deployment-url]
```

---

## 📁 Project Structure

```md
nextjs/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication routes
│   ├── api/               # API routes
│   ├── dashboard/         # Protected dashboard pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── forms/            # Form components
│   ├── modals/           # Modal components
│   ├── profile/          # User profile components
│   ├── sections/         # Page sections
│   └── upload/           # File upload components
├── convex/               # Convex database functions
│   ├── _generated/       # Auto-generated types
│   ├── schema.ts         # Database schema
│   └── *.ts             # Database functions
├── lib/                  # Utility libraries
├── public/              # Static assets
├── .env.local           # Environment variables
├── middleware.ts        # Next.js middleware
└── package.json         # Dependencies
```

---

## 🔧 Development Workflow

### 1. Starting Development

```bash
# Pull latest changes
git pull origin features/nextjs-conversion

# Install any new dependencies
npm install

# Start development servers
npm run dev          # Terminal 1: Next.js
npx convex dev      # Terminal 2: Convex
```

### 2. Making Changes

```bash
# Create feature branch (optional)
git checkout -b feature/your-feature-name

# Make your changes
# Test locally: http://localhost:3000

# Verify build passes
npm run build
```

### 3. Testing & Quality Checks

```bash
# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Build verification
npm run build

# Test authentication flow
# Test database operations
# Test responsive design
```

### 4. Committing Changes

```bash
# Stage changes
git add .

# Commit with descriptive message
git commit -m "feat: add new feature with detailed description

- Specific change 1
- Specific change 2
- Any breaking changes or notes"

# Push to remote
git push origin features/nextjs-conversion
```

---

## 🚀 Deployment Process

### Development Deployment

```bash
# Deploy to Vercel preview
vercel

# This creates a preview URL for testing
```

### Production Deployment

```bash
# Ensure all tests pass
npm run build

# Deploy Convex to production
npx convex deploy --prod

# Update production environment variables in Vercel
# Deploy to Vercel production
vercel --prod
```

### Environment Variable Management

```bash
# List Vercel environment variables
vercel env ls

# Add new environment variable
vercel env add VARIABLE_NAME

# Remove environment variable
vercel env rm VARIABLE_NAME
```

---

## 🔍 Troubleshooting

### Common Issues

#### **Build Failures**

```bash
# Clear Next.js cache
rm -rf .next

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### **TypeScript Errors**

```bash
# Regenerate Convex types
npx convex codegen

# Check TypeScript configuration
npx tsc --noEmit

# Restart TypeScript server in VS Code
# Cmd+Shift+P → "TypeScript: Restart TS Server"
```

#### **Authentication Issues**

```bash
# Verify Clerk environment variables
echo $NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

# Check Clerk dashboard for configuration
# Verify webhook endpoints are configured
```

#### **Database Connection Issues**

```bash
# Verify Convex deployment
npx convex status

# Check environment variables
echo $NEXT_PUBLIC_CONVEX_URL

# Restart Convex development server
npx convex dev
```

### Getting Help

1. **Check existing documentation**:
   - `SESSION_NOTES.md` - Recent changes and fixes
   - `PROJECT_MEMORY.md` - Complete project context
   - `DEVELOPMENT_LOG.md` - Development history

2. **Verify environment setup**:
   - All environment variables present
   - Services (Clerk, Convex) properly configured
   - Dependencies up to date

3. **Common debugging steps**:
   - Clear caches and restart servers
   - Check browser console for errors
   - Verify network requests in dev tools
   - Check Vercel deployment logs

---

## 📋 Development Checklist

### Before Starting Work

- [ ] Pull latest changes from `features/nextjs-conversion`
- [ ] Verify environment variables are set
- [ ] Start development servers (`npm run dev` + `npx convex dev`)
- [ ] Confirm local build passes (`npm run build`)

### Before Committing

- [ ] Code follows TypeScript strict mode
- [ ] No ESLint errors (warnings acceptable)
- [ ] Local build passes without errors
- [ ] Authentication flow tested
- [ ] Database operations verified
- [ ] Responsive design checked

### Before Deploying

- [ ] All tests pass locally
- [ ] Environment variables configured in Vercel
- [ ] Convex functions deployed to production
- [ ] Preview deployment tested
- [ ] Performance metrics acceptable

---

## 🔗 Important Links

- **Live Site**: <https://choco-art-next-h5cbpyk5h-omnet.vercel.app>
- **Vercel Dashboard**: <https://vercel.com/omnet/choco-art-next>
- **Clerk Dashboard**: <https://dashboard.clerk.com>
- **Convex Dashboard**: <https://dashboard.convex.dev>
- **Repository**: <https://github.com/odmustafa/choco-instructions-sept3>

---

> Last Updated: September 11, 2025
>
> For questions or issues, refer to DEVELOPMENT_LOG.md
> or create a new session note.
