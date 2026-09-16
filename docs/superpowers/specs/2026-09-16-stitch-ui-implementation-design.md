---
name: stitch-ui-implementation-plan
description: Implementation plan for Phase 1 foundation using Stitch-UI design system.
metadata:
  type: project
---

# Phase 1 Implementation Plan — Stitch-UI Foundation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Initialize project, adopt Stitch-UI design tokens, and build core layout (header, footer, navigation) as foundation for Phase 2 product catalog.

**Architecture:** Next.js App Router (file-based routing), React Server Components, Tailwind CSS for styling, shadcn/ui primitives as component foundation, Supabase for future database/auth integration.

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form (for future forms), supabase-js (future).

**Spec:** `docs/superpowers/specs/2026-09-16-stitch-ui-implementation-design.md`

## Global Constraints
- Design system: Manrope font, Atelier Minimal color palette (`#1D1D1F` primary on `#FFFFFF` background, gold accent `#9E7D62`)
- Max width: 1440px; 1.5rem gutters; 3rem desktop margin, 1.25rem mobile margin
- Mobile-first breakpoints: < 768px (mobile), 768-1023px (tablet), >= 1024px (desktop)
- Never expose API keys or secrets in frontend code
- Use environment variables for `WHATSAPP_BUSINESS_NUMBER`, `DATABASE_URL`, etc.
- Validate all user input server-side
- Product prices must be verified server-side before creating orders
- No "payment successful" messaging until admin confirms payment

---

## Phase 1 Task List

### Task 1: Initialize Git Repository and Commit Specification

**Files:**
- Create: `.gitignore`
- Commit: `steps.md`, `docs/` (specs only for documentation)

**Interfaces:**
- None (project initialization)

- [ ] **Step 1: Create .gitignore**

```gitignore
# Dependencies
/node_modules
/.next
/packages

# Build output
/.next
/out

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode
.idea

# OS
.DS_Store
Thumbs.db
```

- [ ] **Step 2: Initialize git repo**

```bash
git init
git add .gitignore steps.md docs/
git commit -m "feat: add project specification and design doc"
```

- [ ] **Step 3: Verify git status**

Expected output shows clean working tree with 1 commit.

---

### Task 2: Bootstrap Next.js Project (TypeScript, Tailwind, App Router)

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`
- Modify: (none)

**Interfaces:**
- Consumes: Node.js runtime, npm
- Produces: Working Next.js dev server at http://localhost:3000

- [ ] **Step 1: Run create-next-app**

```bash
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --eslint-config-next \
  --import-alias "@/*" \
  --no-prompts
```

- [ ] **Step 2: Configure Tailwind to match Atelier design tokens**

Edit `tailwind.config.ts`:

```typescript
import plugin from 'tailwindcss/plugin';

export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,md}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Atelier Minimal palette
        primary: '#030304',
        on-primary: '#ffffff',
        primary-container: '#1d1d1f',
        on-primary-container: '#868587',
        secondary: '#765840',
        on-secondary: '#ffffff',
        secondary-container: '#fdd5b6',
        on-secondary-container: '#785b42',
        tertiary: '#070300',
        on-tertiary: '#ffffff',
        tertiary-container: '#2b1a00',
        on-tertiary-container: '#9d8159',
        surface: '#faf8fe',
        on-surface: '#1a1b1f',
        'surface-container-low': '#f4f3f8',
        'surface-container': '#eeedf3',
        'surface-container-high': '#e9e7ed',
        'surface-container-lowest': '#ffffff',
        'surface-container-highest': '#e3e2e7',
        outline: '#77767b',
        'outline-variant': '#c7c6ca',
        surface-variant: '#e3e2e7',
        error: '#ba1a1a',
        on-error: '#ffffff',
        error-container: '#ffdad6',
        'on-error-container': '#93000a',
      },
      fontFamily: {
        body: ['Manrope', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
        headline: ['Manrope', 'sans-serif'],
        specs: ['Manrope', 'sans-serif'],
      },
      spacing: {
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2.5rem',
        gutter: '1.5rem',
        'gutter-mobile': '1rem',
        margin: '3rem',
        'margin-mobile': '1.25rem',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        sm: '0.25rem',
        md: '0.5rem',
       lg: '0.75rem',
        xl: '1rem',
        full: '9999px',
      },
      fontSize: {
        'specs-code': ['12px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.06em', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.04em', fontWeight: '600' }],
        'body-sm': ['13px', { lineHeight: '18px', letterSpacing: '0', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '22px', letterSpacing: '-0.005em', fontWeight: '400' }],
        'body-lg': ['17px', { lineHeight: '26px', letterSpacing: '-0.01em', fontWeight: '400' }],
        'headline-sm': ['20px', { lineHeight: '28px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-md': ['28px', { lineHeight: '36px', letterSpacing: '-0.015em', fontWeight: '600' }],
        'headline-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'display': ['56px', { lineHeight: '64px', letterSpacing: '-0.03em', fontWeight: '600' }],
        'display-mobile': ['38px', { lineHeight: '44px', letterSpacing: '-0.025em', fontWeight: '600' }],
      },
    },
  },
  plugins: [
    plugin(function({ addBase }) {
      addBase({
        '@font-face': {
          fontFamily: 'Manrope',
          src: 'url(https://fonts.googleapis.com/css2?family=Manrope:wght@100..900&display=swap) format("woff2")',
          fontDisplay: 'swap',
        }
      })
    })
  ],
}
```

- [ ] **Step 3: Add Manrope font via Google Fonts**

Add to `src/app/layout.tsx`:

```typescript
export const metadata = {
  title: 'Create Next App',
  description: 'Generated by create next app',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body-md antialiased">
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 4: Create environment example file**

Create `.env.example`:

```bash
NEXT_PUBLIC_COMPANY_NAME=ATELIER
NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER=+21312345678
NEXT_PUBLIC_MESSENGER_URL=https://m.me/example
DATABASE_URL=postgresql://...
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
```

- [ ] **Step 5: Start dev server and verify**

```bash
npm run dev
# Visit http://localhost:3000 - should show starter page
```

- [ ] **Step 6: Commit Phase 2 setup**

```bash
git add .
git commit -m "chore: init Next.js 14 with TypeScript, Tailwind, and Atelier design tokens"
```

---

### Task 3: Build Header Component (Mobile-First, Glassmorphism)

**Files:**
- Create: `src/components/header.tsx`
- Create: `src/components/navigation.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: None (global component)
- Produces: Header with logo (ATELIER), navigation links, search, wishlist, cart, user avatar

- [ ] **Step 1: Create header.tsx**

```tsx
// src/components/header.tsx
import Link from 'next/link';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function Header() {
  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface-container-lowest/80 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-[1440px] mx-auto px-margin flex items-center justify-between gap-space-lg">
        {/* Logo and Nav */}
        <div className="flex items-center gap-space-md">
          <Link href="/" className="flex items-center gap-space-xs">
            <span className="font-headline-sm text-headline-sm tracking-tight text-primary uppercase">ATELIER</span>
          </Link>
          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-space-lg">
            <Link href="/" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Living Room</Link>
            <Link href="/" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Bedroom</Link>
            <Link href="/" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Workspace</Link>
            <Link href="/" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Lighting</Link>
            <Link href="/" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Architectural Objects</Link>
            <Link href="/" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Stories</Link>
          </nav>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-space-md">
          {/* Search */}
          <div className="hidden md:flex items-center bg-surface-container-low px-space-md py-space-xs rounded-full shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
            <span className="material-symbols-outlined text-[18px]">search</span>
            <Input
              type="search"
              placeholder="Search catalog..."
              className="w-28 lg:w-36 border-none bg-transparent_placeholder:text-outline focus:ring-0"
            />
          </div>

          {/* Wishlist */}
          <Button variant="ghost" size="icon" aria-label="Wishlist">
            <span className="material-symbols-outlined text-[22px]">favorite</span>
          </Button>

          {/* Cart with counter */}
          <Button variant="ghost" size="icon" aria-label="Cart" className="relative">
            <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
            <Badge className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-on-primary text-[10px] font-specs-code flex items-center justify-center p-0">0</Badge>
          </Button>

          {/* User Avatar */}
          <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full bg-primary text-on-primary">
            <span className="material-symbols-outlined text-[18px]">person</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Create navigation.tsx for mobile menu**

```tsx
// src/components/navigation.tsx
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Navigation() {
  return (
    <nav className="hidden xl:flex items-center gap-space-lg">
      <Link href="/" data-path="living-room" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Living Room</Link>
      <Link href="/" data-path="bedroom" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Bedroom</Link>
      <Link href="/" data-path="workspace" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Workspace</Link>
      <Link href="/" data-path="lighting" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Lighting</Link>
      <Link href="/" data-path="architectural-objects" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Architectural Objects</Link>
      <Link href="/" data-path="stories" className="font-label-md text-label-md uppercase text-on-surface-variant hover:text-on-surface transition-colors">Stories</Link>
    </nav>
  );
}
```

- [ ] **Step 3: Update layout.tsx to include header**

```tsx
// src/app/layout.tsx
import './globals.css';
import { Header } from '@/components/header';
import { Toaster } from '@/components/ui/toaster';

export const metadata = {
  title: 'ATELIER - Premium Furniture',
  description: 'High-end industrial craftsmanship, architectural restraint.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body-md antialiased">
        <Header />
        <main className="w-full pt-20 bg-surface">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Verify header renders in browser**

```bash
npm run dev
# Check http://localhost:3000
# Header should appear at top with ATELIER logo
```

- [ ] **Step 5: Commit header**

```bash
git add src/components/header.tsx src/components/navigation.tsx src/app/layout.tsx
git commit -m "feat: add header with logo, navigation, search, cart, user menu"
```

---

### Task 4: Build Footer Component

**Files:**
- Create: `src/components/footer.tsx`

**Interfaces:**
- Consumes: None
- Produces: Footer with company info, collection links, services, newsletter form

- [ ] **Step 1: Create footer.tsx**

```tsx
// src/components/footer.tsx
export function Footer() {
  return (
    <footer className="w-full bg-surface-container-low shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="max-w-[1440px] mx-auto px-margin py-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-lg mb-space-xl">
          {/* Company Info */}
          <div className="lg:col-span-2 pr-space-lg">
            <div className="flex items-center gap-space-xs mb-space-md">
              <span className="font-headline-sm text-headline-sm tracking-tight text-primary uppercase">ATELIER</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm mb-space-lg">
              High-end industrial craftsmanship, architectural restraint, and precise functional minimalism.
            </p>
            <div className="flex flex-col gap-space-xs">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Private Client Inquiries</span>
              <a href="mailto:concierge@atelier-cph.com" className="font-body-sm text-body-sm text-on-surface hover:text-secondary transition-colors">
                concierge@atelier-cph.com
              </a>
            </div>
          </div>

          {/* Curated Collections */}
          <div>
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-on-surface mb-space-md">Curated Collections</h4>
            <ul className="flex flex-col gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
              <li><Link href="/" className="hover:text-on-surface transition-colors">Nordic White Oak Living</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Brushed Brass Series</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Optical Glass Illumination</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Monolithic Stone Forms</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Archive Collection 2025</Link></li>
            </ul>
          </div>

          {/* Client Services */}
          <div>
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-on-surface mb-space-md">Client Services</h4>
            <ul className="flex flex-col gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
              <li><Link href="/" className="hover:text-on-surface transition-colors">White Glove Delivery</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Trade & Architecture Program</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">AR Spatial Consulting</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Material Warranty</Link></li>
              <li><Link href="/" className="hover:text-on-surface transition-colors">Restoration & Care</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-on-surface mb-space-md">Gazette & Releases</h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">
              Receive seasonal monographs, limited drops, and private architectural salon invites.
            </p>
            <form className="flex items-center bg-surface-container-lowest p-space-xs rounded-full shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-transparent px-space-sm text-body-sm font-body-sm text-on-surface placeholder:text-outline focus:outline-none"
              />
              <Button type="button" className="bg-primary text-on-primary font-label-sm text-label-sm px-space-md py-space-xs rounded-full hover:bg-surface-container-highest hover:text-on-surface transition-colors">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md">
          <span className="font-specs-code text-specs-code text-on-surface-variant">
            © 2025 ATELIER Copenhagen. All rights reserved.
          </span>
          <div className="flex items-center gap-space-lg font-specs-code text-specs-code text-on-surface-variant">
            <Link href="/" className="hover:text-on-surface transition-colors">Privacy Policy</Link>
            <Link href="/" className="hover:text-on-surface transition-colors">Terms of Specification</Link>
            <Link href="/" className="hover:text-on-surface transition-colors">Sustainability Index</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 2: Include Footer in layout.tsx**

Add to `src/app/layout.tsx` after `<main>`:

```tsx
import { Footer } from '@/components/footer';

// ... inside body:
<Footer />
```

- [ ] **Step 3: Verify footer renders**

Refresh http://localhost:3000 and scroll to bottom.

- [ ] **Step 4: Commit footer**

```bash
git add src/components/footer.tsx
git commit -m "feat: add footer with collections, services, newsletter signup"
```

---

### Task 5: Build Homepage Hero Section

**Files:**
- Create: `src/app/page.tsx`
- Create: `src/components/hero-section.tsx`

**Interfaces:**
- Consumes: Product data (static for now)
- Produces: Hero with announcement bar, product showcase, CTA

- [ ] **Step 1: Create hero-section.tsx**

```tsx
// src/components/hero-section.tsx
import Image from 'next/image';

export function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden pb-space-xl pt-space-lg">
      <div className="max-w-[1440px] mx-auto px-margin">
        {/* Typographic Header Lead */}
        <div className="grid grid-cols-12 gap-gutter mb-space-lg items-end">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-center gap-space-xs mb-space-sm">
              <span className="font-specs-code text-specs-code uppercase tracking-wider text-secondary font-semibold">Series 04 — Autumn Exhibition</span>
              <span className="text-outline-variant font-specs-code">/</span>
              <span className="font-specs-code text-specs-code text-on-surface-variant">Edition of 250</span>
            </div>
            <h1 className="font-display text-display text-primary tracking-tight">
              Engineered serenity.<br/>
              <span className="text-secondary font-normal italic">Crafted in Copenhagen.</span>
            </h1>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:pb-space-xs">
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              Tactile Scandinavian architecture distilled into sculpted living furniture. Timeless proportions, organic bouclé, and pure structural calm.
            </p>
          </div>
        </div>

        {/* Main Stage Bento / Split Canvas */}
        <div className="grid grid-cols-12 gap-gutter items-stretch">
          <div className="col-span-12 lg:col-span-8 relative bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg shadow-sm flex flex-col justify-between min-h-[580px]">
            {/* ... product image and hotspots from Stitch ... */}
            <div className="flex-1 w-full flex items-center justify-center my-space-xs group">
              <Image
                src="/placeholder-hero.jpg"
                alt="Klint Recline Lounge and Ottoman in hand-tufted natural bouclé and sculpted Danish white oak frame"
                width={800}
                height={600}
                className="max-h-[520px] w-auto object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            </div>
            {/* Bottom specs tag */}
            <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-sm bg-surface-container-low/50 px-space-md py-space-xs rounded-lg">
              <div className="flex items-center gap-space-md text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">straighten</span>
                <span className="font-specs-code text-specs-code">86H × 84W × 92D cm</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-specs-code text-specs-code text-secondary font-semibold">3D Spatial LiDAR Ready</span>
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              </div>
            </div>
          </div>

          {/* Right Quick Configuration Card */}
          <div className="col-span-12 lg:col-span-4 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between">
            {/* ... config card content ... */}
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update page.tsx to include hero**

```tsx
import { HeroSection } from '@/components/hero-section';
import { Footer } from '@/components/footer';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      {/* Add featured products, trust info, CTA sections later */}
      <Footer />
    </>
  );
}
```

- [ ] **Step 3: Add placeholder image**

Create `public/placeholder-hero.jpg` (or skip for now).

- [ ] **Step 4: Verify**

```bash
npm run dev
# Check full page renders with header, hero, footer
```

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx src/components/hero-section.tsx public/placeholder-hero.jpg
git commit -m "feat: add homepage hero section with announcement bar and product showcase"
```

---

## Verification Summary

After each task, verify:
1. `npm run dev` runs without errors
2. TypeScript compiles (`npx tsc --noEmit` or `npm run build` check)
3. Layout matches Stitch screenshots at breakpoints: 375px, 768px, 1440px
4. No console errors



## Classification
Architectural. New multi-page project with design-system adoption.

## Approaches Considered
- **A — Exact replication:** Use Atelier branding, colors, typography directly from stitch-ui (chosen — user approved)
- **B — Adapted branding:** Replace logo/text; rejected per approval

## Source of Truths
- **Visual / UX:** `stitch-ui/` (DESIGN.md + 4 page HTML files + screenshots)
- **Functional / Business:** `steps.md` (sections 0–31)
- **Development rules:** sections 1, 27–30

## Project State at Start
- Only `steps.md` exists. No git repo, no package.json, no source code.
- Design assets: hosted via `lh3.googleusercontent.com`; code is self-contained Tailwind HTML.

## Design Tokens Extracted (Atelier Minimal)
- Font: Manrope (100–900)
- Colors: Primary `#1D1D1F`; Surface `#FAF8FE`; Secondary accent `#765840`; Gold `#C8A97E`
- Radius: `rounded-lg` (16px cards), `rounded-xl` (24px hero), full pill (9999px tags)
- Grid: 12-col desktop / 8-col tablet / 4-col mobile; max 1440px; 1.5rem gutters
- Spacing: 8px base rhythm
- Glassmorphism: `rgba(255,255,255,0.8)` + `backdrop-filter: blur(20px)`

## Pages / Flows Required (STEPS.md 4–5, 7–12, 14)
1. Homepage (hero + categories + featured + trust + footer)
2. Product listing (`/products` with filters/search/sort/pagination)
3. Category pages (`/category/[slug]`)
4. Product detail (`/products/[slug]` with variants, gallery, specs)
5. Cart (slide-out drawer, persistent)
6. Order / Checkout (customer info, WhatsApp/Messenger CTA, confirmation)
7. Admin dashboard (auth, orders, products, inventory, settings)

## Conflicts / Resolutions
- Stitch is static HTML; needs Next.js App Router + DB.
- Images are externally hosted; project needs local/public image handling.
- WhatsApp/Messenger flows not in Stitch; built per STEPS.md sections 10–11.
- Admin auth required per section 15; not in Stitch design.

## Team Agreement (from approval message)
- Use Superpowers workflow.
- Brainstorm then plan; approve before coding.
- Implement incrementally; verify each feature.
- Use Ponytail principles (reuse, avoid unnecessary abstraction/dependencies).
- Use Stitch UI as visual source of truth.

## Phase 1 Implementation Plan (Approved)
1. Init git + `steps.md` commit.
2. Scaffold Next.js 14 (App Router, TypeScript, Tailwind) + shadcn/ui.
3. Configure Tailwind theme to match Atelier design tokens (`tailwind.config.ts`).
4. Build header + footer + navigation (reuse Stitch patterns from homepage html).
5. Build homepage hero + categories using Stitch layout.
6. Configure `lib/config.ts` for business settings (WHATSAPP_BUSINESS_NUMBER, etc.).
7. Verify `npm run dev`; commit.

## Verification Gates Per Feature
- Type-check passes (`npm run build` or `tsc --noEmit`)
- Visual matches Stitch reference (manual check on responsive widths)
- Functionality verified (cart add/remove, navigation links, config loads)
- No secrets in frontend; no hardcoded prices
