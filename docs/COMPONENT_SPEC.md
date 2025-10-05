# Component Specification Document

**Project**: Personal Portfolio & Tech Blog
**Version**: 1.0.0
**Last Updated**: 2025-10-05

## Overview

This document specifies all UI components, their props interfaces, behaviors, and accessibility requirements. Each component specification serves as a contract for implementation and testing.

## Component Categories

1. **Layout Components** - Page structure (Header, Footer, etc)
2. **Blog Components** - Blog-specific UI (BlogPostCard, TagList, etc)
3. **Base Components** - Reusable primitives (Button, Card, etc)
4. **Interactive Components** - Client-side components (ThemeToggle)

---

## 1. Layout Components

### 1.1 BaseLayout

**Location**: `src/layouts/BaseLayout.astro`

**Purpose**: Root layout for all pages, provides HTML shell and common elements

**Props Interface**:
```typescript
interface Props {
  /** Page title (appended with site name) */
  title: string;

  /** Meta description */
  description: string;

  /** Canonical URL (optional, defaults to current URL) */
  canonicalUrl?: string;

  /** OG image URL (optional, defaults to site default) */
  image?: string;

  /** Page type for OG tags */
  type?: 'website' | 'article';

  /** Additional CSS classes for <body> */
  bodyClass?: string;
}
```

**Behavior**:
- Renders complete HTML document structure
- Includes `<head>` with SEO meta tags
- Loads dark mode script inline (before body to prevent flash)
- Renders Header component
- Provides `<slot />` for page content
- Renders Footer component
- Applies Tailwind CSS and global styles

**Accessibility**:
- Semantic HTML5 structure (`<header>`, `<main>`, `<footer>`)
- `lang="en"` attribute on `<html>`
- Skip-to-content link for keyboard users
- Proper heading hierarchy

**Example Usage**:
```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
---
<BaseLayout
  title="About Me"
  description="Learn more about my work"
  type="website"
>
  <h1>About Me</h1>
  <p>Content goes here...</p>
</BaseLayout>
```

### 1.2 BlogLayout

**Location**: `src/layouts/BlogLayout.astro`

**Purpose**: Layout for individual blog posts, extends BaseLayout

**Props Interface**:
```typescript
interface Props {
  /** Blog post data */
  post: BlogPostWithMetadata;

  /** Site base URL for canonical */
  siteUrl: string;
}
```

**Behavior**:
- Extends BaseLayout with blog-specific meta tags
- Renders BlogHeader component (title, date, tags, reading time)
- Renders TableOfContents if headings exist
- Provides `<slot />` for rendered markdown content
- Renders BlogFooter component (tags, share buttons)
- Adds JSON-LD structured data for SEO

**Accessibility**:
- `<article>` semantic element for post content
- `<time>` element with datetime attribute
- Proper heading hierarchy (h1 for title, h2+ for content)

**Example Usage**:
```astro
---
import BlogLayout from '@/layouts/BlogLayout.astro';
import { getPostBySlug } from '@/lib/content';

const post = await getPostBySlug('my-post');
---
<BlogLayout post={post} siteUrl="https://example.com">
  <!-- Rendered markdown content -->
</BlogLayout>
```

### 1.3 Header

**Location**: `src/components/layout/Header.astro`

**Props**: None (uses site config)

**Behavior**:
- Displays site logo/name
- Renders Navigation component
- Renders ThemeToggle component
- Sticky header on scroll (optional)

**Accessibility**:
- `<header>` semantic element
- `role="banner"`
- Keyboard navigable

**Structure**:
```astro
<header class="...">
  <div class="container">
    <a href="/" aria-label="Home">Site Logo</a>
    <Navigation />
    <ThemeToggle client:load />
  </div>
</header>
```

### 1.4 Navigation

**Location**: `src/components/layout/Navigation.astro`

**Props**:
```typescript
interface Props {
  /** Current page path for active state */
  currentPath?: string;
}
```

**Behavior**:
- Renders nav links (Home, Blog, Projects, About)
- Highlights active page
- Mobile: Hamburger menu (requires client-side JS)

**Accessibility**:
- `<nav>` semantic element
- `aria-label="Main navigation"`
- `aria-current="page"` for active link
- Focus visible styles

**Example Usage**:
```astro
<Navigation currentPath={Astro.url.pathname} />
```

### 1.5 Footer

**Location**: `src/components/layout/Footer.astro`

**Props**: None

**Behavior**:
- Displays copyright notice
- Social media links
- RSS feed link

**Accessibility**:
- `<footer>` semantic element
- `role="contentinfo"`
- Social links with aria-labels

---

## 2. Blog Components

### 2.1 BlogPostCard

**Location**: `src/components/blog/BlogPostCard.astro`

**Purpose**: Display blog post preview in lists

**Props Interface**:
```typescript
interface Props {
  /** Blog post data */
  post: BlogPostWithMetadata;

  /** Whether to show hero image */
  showImage?: boolean;

  /** Whether to show description */
  showDescription?: boolean;

  /** Custom CSS class */
  class?: string;
}
```

**Behavior**:
- Displays post title (linked to post)
- Shows publication date
- Shows tags (linked to tag pages)
- Shows reading time
- Optionally shows hero image
- Optionally shows description

**Accessibility**:
- `<article>` semantic element
- Heading level appropriate for context (h2 or h3)
- `<time>` with datetime attribute
- Image alt text required if image shown

**Example Usage**:
```astro
<BlogPostCard
  post={post}
  showImage={true}
  showDescription={true}
/>
```

### 2.2 BlogPostList

**Location**: `src/components/blog/BlogPostList.astro`

**Purpose**: Display list of blog posts with pagination

**Props Interface**:
```typescript
interface Props {
  /** Array of blog posts */
  posts: BlogPostWithMetadata[];

  /** Pagination metadata */
  pagination?: PaginationMeta;

  /** List title */
  title?: string;

  /** Whether to show images on cards */
  showImages?: boolean;
}
```

**Behavior**:
- Displays optional title
- Renders BlogPostCard for each post
- Renders Pagination component if metadata provided
- Shows empty state if no posts

**Accessibility**:
- Semantic heading for title
- List structure (`<ul>`, `<li>`)

**Example Usage**:
```astro
<BlogPostList
  posts={paginatedPosts.items}
  pagination={paginatedPosts.meta}
  title="Recent Posts"
/>
```

### 2.3 BlogHeader

**Location**: `src/components/blog/BlogHeader.astro`

**Purpose**: Display blog post metadata at top of post

**Props Interface**:
```typescript
interface Props {
  /** Blog post data */
  post: BlogPostWithMetadata;
}
```

**Behavior**:
- Displays post title (h1)
- Shows publication date
- Shows updated date if different from pubDate
- Shows author
- Shows reading time
- Displays tags

**Accessibility**:
- `<header>` semantic element
- `<time>` elements with datetime attributes
- Proper heading hierarchy

### 2.4 TableOfContents

**Location**: `src/components/blog/TableOfContents.astro`

**Purpose**: Display navigable table of contents

**Props Interface**:
```typescript
interface Props {
  /** TOC items */
  items: TocItem[];

  /** Maximum depth to show */
  maxDepth?: number;
}
```

**Behavior**:
- Renders nested list of headings
- Each item links to heading anchor
- Highlights current section on scroll (requires JS)
- Respects maxDepth (default: 3)
- Hidden if no items

**Accessibility**:
- `<nav>` with `aria-label="Table of Contents"`
- Nested `<ol>` lists
- Skip link to content

**Example Usage**:
```astro
{post.tableOfContents.length > 0 && (
  <TableOfContents items={post.tableOfContents} maxDepth={3} />
)}
```

### 2.5 TagList

**Location**: `src/components/blog/TagList.astro`

**Purpose**: Display list of tags with counts

**Props Interface**:
```typescript
interface Props {
  /** Tags with counts */
  tags: TagWithCount[];

  /** Currently selected tag */
  selectedTag?: string;

  /** Display style */
  variant?: 'default' | 'compact';
}
```

**Behavior**:
- Displays tags as links to tag pages
- Shows post count for each tag
- Highlights selected tag
- Sorts by count (descending) or alphabetically

**Accessibility**:
- Semantic list structure
- `aria-current` for selected tag
- Clear link text with counts

**Example Usage**:
```astro
<TagList
  tags={allTags}
  selectedTag="typescript"
  variant="default"
/>
```

### 2.6 Pagination

**Location**: `src/components/blog/Pagination.astro`

**Purpose**: Navigation between pages

**Props Interface**:
```typescript
interface Props {
  /** Pagination metadata */
  meta: PaginationMeta;
}
```

**Behavior**:
- Shows "Previous" and "Next" links
- Shows current page / total pages
- Disables links at boundaries
- Displays page numbers (if total pages ≤ 10)

**Accessibility**:
- `<nav>` with `aria-label="Pagination"`
- `aria-disabled` for disabled links
- Clear link text ("Previous page", "Next page")

**Example Usage**:
```astro
<Pagination meta={pagination} />
```

---

## 3. Base Components

### 3.1 Button

**Location**: `src/components/base/Button.astro`

**Purpose**: Reusable button component

**Props Interface**:
```typescript
interface Props {
  /** Button variant */
  variant?: 'primary' | 'secondary' | 'ghost';

  /** Button size */
  size?: 'sm' | 'md' | 'lg';

  /** HTML href (renders as link if provided) */
  href?: string;

  /** Disabled state */
  disabled?: boolean;

  /** Custom CSS class */
  class?: string;

  /** Other HTML attributes */
  [key: string]: any;
}
```

**Behavior**:
- Renders `<button>` or `<a>` based on href
- Applies variant styles
- Applies size styles
- Handles disabled state

**Accessibility**:
- Proper focus states
- `aria-disabled` when disabled
- Keyboard accessible

### 3.2 Card

**Location**: `src/components/base/Card.astro`

**Purpose**: Container component with consistent styling

**Props Interface**:
```typescript
interface Props {
  /** Custom CSS class */
  class?: string;

  /** Whether card is clickable/hoverable */
  interactive?: boolean;
}
```

**Behavior**:
- Provides consistent padding, border, shadow
- Optional hover effect if interactive

**Example Usage**:
```astro
<Card interactive={true}>
  <h3>Card Title</h3>
  <p>Card content...</p>
</Card>
```

---

## 4. Interactive Components

### 4.1 ThemeToggle

**Location**: `src/components/interactive/ThemeToggle.astro`

**Purpose**: Toggle between light/dark themes

**Props Interface**:
```typescript
interface Props {
  /** Initial theme (from localStorage or system) */
  initialTheme?: 'light' | 'dark';
}
```

**Behavior**:
- Displays sun/moon icon
- Toggles dark class on `<html>`
- Saves preference to localStorage
- Syncs across tabs
- **Must use `client:load`** directive

**Client-Side Logic** (`ThemeToggle.client.ts`):
```typescript
function initThemeToggle() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const html = document.documentElement;

  toggle?.addEventListener('click', () => {
    const currentTheme = html.classList.contains('dark') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    html.classList.toggle('dark');
    localStorage.setItem('theme', newTheme);

    // Update icon
    updateIcon(newTheme);
  });
}
```

**Accessibility**:
- `<button>` element
- `aria-label="Toggle dark mode"`
- `aria-pressed` state
- Keyboard accessible
- Focus visible

**Example Usage**:
```astro
<ThemeToggle client:load initialTheme="dark" />
```

---

## 5. Component Testing Requirements

Each component must have tests verifying:

### 5.1 Rendering Tests
- Component renders without errors
- Props are correctly applied
- Slots work as expected
- Conditional rendering works

### 5.2 Accessibility Tests
- Semantic HTML is used
- ARIA attributes are correct
- Keyboard navigation works
- Focus management is correct
- Color contrast meets WCAG AA

### 5.3 Behavior Tests
- Event handlers work correctly (interactive components)
- State changes work (interactive components)
- Edge cases are handled (empty states, missing props)

---

## 6. Component Checklist

Before marking a component as complete, verify:

- [ ] Props interface matches specification
- [ ] TypeScript types are correct and exported
- [ ] Accessibility requirements met
- [ ] Responsive design (mobile-first)
- [ ] Dark mode support
- [ ] Unit tests written and passing
- [ ] Storybook story created (optional)
- [ ] JSDoc comments added

---

## 7. Naming Conventions

**File Names**:
- PascalCase for components: `BlogPostCard.astro`
- kebab-case for utilities: `theme-toggle.ts`

**Component Names**:
- Match file name: `BlogPostCard` component in `BlogPostCard.astro`

**Props**:
- camelCase: `showImage`, `currentPath`
- Boolean props: positive naming (`showImage` not `hideImage`)

**CSS Classes**:
- Use Tailwind utility classes
- Custom classes: kebab-case with BEM-like naming

---

## 8. Dark Mode Requirements

All components must support dark mode:

**Implementation**:
- Use Tailwind's `dark:` prefix for dark mode styles
- Check system preference on first visit
- Respect user's saved preference
- No flash of unstyled content (FOUC)

**Example**:
```astro
<div class="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
  Content adapts to theme
</div>
```

---

## 9. Responsive Design Requirements

All components must be mobile-first responsive:

**Breakpoints** (Tailwind defaults):
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

**Example**:
```astro
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  <!-- Responsive grid -->
</div>
```

---

## 10. Performance Requirements

- **Images**: Use `<Image>` from `astro:assets` for optimization
- **Icons**: Inline SVG (no icon fonts)
- **CSS**: Tailwind purges unused styles
- **JS**: Minimal, only for interactive components
- **Lazy Loading**: Images below fold should lazy load

---

## Appendix: Component Dependency Graph

```
BaseLayout
  ├─ Header
  │   ├─ Navigation
  │   └─ ThemeToggle (client:load)
  └─ Footer

BlogLayout (extends BaseLayout)
  ├─ BlogHeader
  │   └─ TagList
  ├─ TableOfContents
  └─ BlogFooter
      └─ TagList

BlogPostList
  ├─ BlogPostCard
  └─ Pagination

Pages use these layouts and compose components as needed
```
