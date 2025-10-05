# Technical Specification Document

**Project**: Personal Portfolio & Tech Blog
**Version**: 1.0.0
**Last Updated**: 2025-10-05
**Status**: Draft

## 1. Executive Summary

This document specifies the technical architecture for a personal portfolio website with an integrated technical blog. The system prioritizes type safety, testability, and maintainability through specification-driven development.

## 2. Architecture Decision Records (ADRs)

See detailed ADRs in `docs/ADR/`:
- [ADR-001: Why Astro Framework](./ADR/001-why-astro.md)
- [ADR-002: Content Management Strategy](./ADR/002-content-strategy.md)
- [ADR-003: Testing Approach](./ADR/003-testing-approach.md)
- [ADR-004: Type System Design](./ADR/004-type-system.md)

## 3. System Architecture

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
├─────────────────────────────────────────────────────────────┤
│  Static HTML + Islands of Interactivity (Dark Mode, etc)   │
├─────────────────────────────────────────────────────────────┤
│                    Astro Framework                           │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Pages     │→ │   Layouts    │→ │   Components     │  │
│  │  (Routes)   │  │ (Templates)  │  │  (UI Building    │  │
│  │             │  │              │  │    Blocks)       │  │
│  └─────────────┘  └──────────────┘  └──────────────────┘  │
│         ↓                                    ↓              │
│  ┌─────────────────────────────────────────────────┐       │
│  │          Content Collections API                │       │
│  │  (Type-safe, Zod-validated Markdown/MDX)       │       │
│  └─────────────────────────────────────────────────┘       │
├─────────────────────────────────────────────────────────────┤
│                    Build Process                             │
│  TypeScript Compilation → Static Site Generation → Deploy  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Data Flow

```
User Request
    ↓
Astro Router (file-based)
    ↓
Page Component
    ↓
Layout Component
    ├─→ Content Collections API (for blog posts)
    │       ↓
    │   Zod Schema Validation
    │       ↓
    │   Type-safe Content Object
    │       ↓
    └─→ UI Components (receive typed props)
            ↓
        Rendered HTML
```

### 3.3 Component Hierarchy

```
App
├── BaseLayout (HTML shell, meta tags, dark mode script)
│   ├── Header
│   │   └── Navigation
│   │       └── ThemeToggle (client:load)
│   ├── Main Content (slot)
│   └── Footer
│
├── BlogLayout (extends BaseLayout)
│   └── BlogPost
│       ├── BlogHeader (title, date, tags, reading time)
│       ├── TableOfContents (auto-generated)
│       ├── BlogContent (MDX content)
│       └── BlogFooter (tags, share buttons)
│
├── HomeLayout (extends BaseLayout)
│   ├── Hero
│   ├── BlogPostList
│   │   └── BlogPostCard (×N)
│   ├── ProjectsShowcase
│   │   └── ProjectCard (×N)
│   └── ContactSection
│
└── Pages
    ├── index.astro (Home)
    ├── blog/
    │   ├── index.astro (Blog list with pagination)
    │   ├── [slug].astro (Individual post)
    │   └── tags/
    │       └── [tag].astro (Posts filtered by tag)
    ├── projects/
    │   └── index.astro
    └── about.astro
```

## 4. Type System Design

### 4.1 Core Type Philosophy

- **Strict TypeScript**: All code in strict mode with no implicit `any`
- **Zod for Runtime Validation**: Content Collections use Zod schemas
- **Type Inference**: Leverage TypeScript's type inference from Zod schemas
- **Discriminated Unions**: For variant types (e.g., different content types)

### 4.2 Type Layers

1. **Domain Types** (`src/types/domain.ts`)
   - Core business entities: `BlogPost`, `Project`, `Tag`, `Category`
   - Immutable, pure data structures

2. **Schema Types** (`src/schemas/`)
   - Zod schemas that validate and infer types
   - Runtime validation for external data (markdown frontmatter)

3. **Component Props** (`src/types/props.ts`)
   - Interface definitions for all component props
   - Extends domain types as needed

4. **Utility Types** (`src/types/utils.ts`)
   - Helper types for common patterns
   - Generic types for reusable logic

## 5. Module Structure

```
src/
├── types/              # Type definitions (no runtime code)
│   ├── domain.ts       # Core business types
│   ├── props.ts        # Component prop interfaces
│   └── utils.ts        # Utility types
│
├── schemas/            # Zod schemas (runtime validation)
│   ├── blog.ts         # Blog post schema
│   └── project.ts      # Project schema
│
├── lib/                # Utility functions
│   ├── content.ts      # Content fetching/filtering
│   ├── date.ts         # Date formatting
│   ├── reading-time.ts # Reading time calculation
│   ├── toc.ts          # Table of contents generation
│   └── seo.ts          # SEO meta generation
│
├── components/         # Reusable UI components
│   ├── base/           # Base components (Button, Card, etc)
│   ├── blog/           # Blog-specific components
│   ├── layout/         # Layout components
│   └── interactive/    # Client-side components
│
├── layouts/            # Page layouts
│   ├── BaseLayout.astro
│   ├── BlogLayout.astro
│   └── HomeLayout.astro
│
├── pages/              # Routes (file-based routing)
│   ├── index.astro
│   ├── blog/
│   ├── projects/
│   └── about.astro
│
├── content/            # Content Collections
│   ├── config.ts       # Collection definitions
│   ├── blog/           # Blog posts (markdown/MDX)
│   └── projects/       # Projects (markdown)
│
└── styles/             # Global styles
    └── global.css      # Tailwind directives + custom CSS
```

## 6. Technology Stack Rationale

### 6.1 Why Astro?
- **Zero JS by default**: Perfect for content-heavy blog
- **Component agnostic**: Can use React/Vue/Svelte if needed
- **Content Collections**: Type-safe, built-in content management
- **SEO-friendly**: Static generation with excellent performance
- See [ADR-001](./ADR/001-why-astro.md) for full rationale

### 6.2 Why TypeScript Strict Mode?
- Catch errors at compile time, not runtime
- Self-documenting code through types
- Better IDE support and refactoring
- See [ADR-004](./ADR/004-type-system.md)

### 6.3 Why Tailwind CSS?
- Utility-first prevents CSS bloat
- Excellent dark mode support
- Responsive design utilities
- Consistent design system

### 6.4 Why Vitest?
- Native ESM support (works with Astro)
- Fast execution with watch mode
- Compatible with Vite (Astro uses Vite)
- Great TypeScript support

### 6.5 Why Playwright?
- Modern E2E testing framework
- Cross-browser support
- Visual regression testing capability
- Excellent developer experience

## 7. Build & Deployment Pipeline

```
Developer Commits
    ↓
Pre-commit Hooks (Husky + lint-staged)
    ├─→ ESLint (code quality)
    ├─→ Prettier (formatting)
    ├─→ TypeScript (type checking)
    └─→ Unit Tests (fast feedback)
    ↓
CI Pipeline (on push)
    ├─→ Full Test Suite (unit + E2E)
    ├─→ Build (Astro build)
    └─→ Type Check
    ↓
Deploy to Vercel
    ├─→ Static files to CDN
    └─→ Preview URLs for PRs
```

## 8. Performance Requirements

- **Lighthouse Score**: 95+ across all metrics
- **First Contentful Paint**: < 1.0s
- **Time to Interactive**: < 2.0s
- **Bundle Size**: < 50KB initial JS (mostly for dark mode toggle)
- **Image Optimization**: Lazy loading, responsive images

## 9. Accessibility Requirements

- **WCAG 2.1 AA Compliance**: Minimum standard
- **Keyboard Navigation**: All interactive elements accessible
- **Screen Reader Support**: Semantic HTML, ARIA labels where needed
- **Color Contrast**: Minimum 4.5:1 for normal text
- **Focus Indicators**: Visible focus states

## 10. SEO Requirements

- **Meta Tags**: Proper title, description, OG tags
- **Sitemap**: Auto-generated sitemap.xml
- **Robots.txt**: Proper crawling directives
- **Structured Data**: JSON-LD for blog posts
- **Canonical URLs**: Prevent duplicate content

## 11. Security Considerations

- **Content Security Policy**: Strict CSP headers
- **No Inline Scripts**: Except critical dark mode script
- **Sanitize User Content**: If adding comments later
- **HTTPS Only**: Force secure connections
- **Dependency Scanning**: Regular updates, vulnerability checks

## 12. Testing Strategy

See [ADR-003](./ADR/003-testing-approach.md) and [TEST_SPEC.md](./TEST_SPEC.md) for details.

- **Unit Tests**: 80%+ coverage for utilities
- **Component Tests**: All public components
- **E2E Tests**: Critical user journeys
- **Visual Regression**: Key pages (optional)

## 13. Content Strategy

See [ADR-002](./ADR/002-content-strategy.md) for details.

- **Markdown/MDX**: Writing format
- **Frontmatter**: YAML metadata
- **Content Collections**: Type-safe content management
- **Assets**: Co-located with content when possible

## 14. State Management

- **No Global State**: Static site doesn't need complex state
- **Client State**: localStorage for dark mode preference
- **URL State**: Pagination, filtering via URL params
- **Form State**: Minimal, for contact form if implemented

## 15. Error Handling

- **404 Page**: Custom, helpful 404 page
- **Build-time Errors**: Fail fast with clear messages
- **Runtime Errors**: Graceful degradation for client-side features
- **Validation Errors**: Zod provides detailed validation errors

## 16. Monitoring & Analytics (Optional)

- **Privacy-focused Analytics**: Plausible or similar
- **Performance Monitoring**: Web Vitals tracking
- **Error Tracking**: Sentry for production errors (if needed)

## 17. Future Extensibility

Designed for future enhancements:
- **Search**: Can add Pagefind or Algolia
- **Comments**: Can integrate Giscus or similar
- **Newsletter**: Can add email subscription
- **RSS Feed**: Can generate RSS feed
- **i18n**: Can add multi-language support
