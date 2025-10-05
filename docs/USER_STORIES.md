# User Stories Document

**Project**: Personal Portfolio & Tech Blog
**Version**: 1.0.0
**Last Updated**: 2025-10-05

## Overview

This document contains user stories with acceptance criteria. These stories drive all development work and are traceable to tests and implementation.

## Story Format

```
As a [user type]
I want to [action]
So that [benefit]

Acceptance Criteria:
- [ ] Criterion 1
- [ ] Criterion 2

Test Reference: [test file]
Implementation: [component/function file]
```

---

## Epic 1: Blog Reading Experience

### US-001: View Blog Post List

**As a** blog reader
**I want to** see a list of all blog posts
**So that** I can browse available content

**Acceptance Criteria:**
- [ ] Homepage shows at least 3 recent posts
- [ ] Each post shows: title, description, publication date, tags, reading time
- [ ] Posts are ordered by date (newest first)
- [ ] Clicking a post takes me to the full post
- [ ] Layout is responsive (mobile, tablet, desktop)
- [ ] Featured posts are visually distinct

**Test Reference:**
- `src/test/e2e/blog-navigation.spec.ts`
- `src/test/unit/components/BlogPostList.test.ts`

**Implementation:**
- `src/pages/index.astro`
- `src/components/blog/BlogPostList.astro`
- `src/components/blog/BlogPostCard.astro`

**Priority:** HIGH
**Status:** Pending

---

### US-002: Read Full Blog Post

**As a** blog reader
**I want to** read a complete blog post
**So that** I can learn from the content

**Acceptance Criteria:**
- [ ] Post displays full title, content, and metadata
- [ ] Publication date is shown in readable format
- [ ] Updated date shown if post was modified
- [ ] Tags are clickable and link to tag filter page
- [ ] Reading time estimate is displayed
- [ ] Code blocks have syntax highlighting
- [ ] Images are optimized and lazy-loaded
- [ ] Content is readable on mobile devices

**Test Reference:**
- `src/test/e2e/blog-navigation.spec.ts`
- `src/test/unit/components/BlogHeader.test.ts`

**Implementation:**
- `src/pages/blog/[slug].astro`
- `src/layouts/BlogLayout.astro`
- `src/components/blog/BlogHeader.astro`

**Priority:** HIGH
**Status:** Pending

---

### US-003: Navigate with Table of Contents

**As a** blog reader
**I want to** see a table of contents for long articles
**So that** I can jump to sections that interest me

**Acceptance Criteria:**
- [ ] TOC appears for posts with 2+ headings
- [ ] TOC shows h2 and h3 headings in nested structure
- [ ] Clicking TOC item scrolls to that heading
- [ ] Current section is highlighted on scroll
- [ ] TOC is sticky on desktop viewports
- [ ] TOC is collapsible on mobile

**Test Reference:**
- `src/test/unit/toc.test.ts`
- `src/test/unit/components/TableOfContents.test.ts`

**Implementation:**
- `src/lib/toc.ts`
- `src/components/blog/TableOfContents.astro`

**Priority:** MEDIUM
**Status:** Pending

---

### US-004: Paginate Blog Posts

**As a** blog reader
**I want to** navigate through multiple pages of posts
**So that** I can browse all content without overwhelming page load

**Acceptance Criteria:**
- [ ] Blog listing shows 10 posts per page
- [ ] Pagination controls show at bottom of list
- [ ] "Previous" and "Next" buttons are clearly labeled
- [ ] Current page number is displayed
- [ ] Total page count is shown
- [ ] First page has no "Previous" button
- [ ] Last page has no "Next" button
- [ ] URL reflects current page (/blog/2, /blog/3, etc)

**Test Reference:**
- `src/test/e2e/blog-navigation.spec.ts`
- `src/test/unit/content.test.ts` (paginateItems)
- `src/test/unit/components/Pagination.test.ts`

**Implementation:**
- `src/lib/content.ts` (paginateItems function)
- `src/components/blog/Pagination.astro`
- `src/pages/blog/[...page].astro`

**Priority:** HIGH
**Status:** Pending

---

## Epic 2: Content Discovery

### US-005: Filter Posts by Tag

**As a** blog reader
**I want to** filter posts by specific tags
**So that** I can find content on topics that interest me

**Acceptance Criteria:**
- [ ] Clicking a tag navigates to /blog/tags/[tag-name]
- [ ] Tag page shows all posts with that tag
- [ ] Page title includes tag name and post count
- [ ] Tag page uses same BlogPostList component
- [ ] Posts maintain date sorting
- [ ] Pagination works for tag-filtered posts
- [ ] Shows message if no posts for tag

**Test Reference:**
- `src/test/e2e/tag-filtering.spec.ts`
- `src/test/unit/content.test.ts` (getPostsByTag)

**Implementation:**
- `src/pages/blog/tags/[tag].astro`
- `src/lib/content.ts` (getPostsByTag function)

**Priority:** HIGH
**Status:** Pending

---

### US-006: Browse All Tags

**As a** blog reader
**I want to** see all available tags with post counts
**So that** I can discover content categories

**Acceptance Criteria:**
- [ ] Tags page shows all unique tags
- [ ] Each tag displays post count
- [ ] Tags are sorted by count (most posts first)
- [ ] Tags are clickable links to tag filter pages
- [ ] Visual indicator for popular tags (5+ posts)

**Test Reference:**
- `src/test/unit/content.test.ts` (getAllTags)
- `src/test/unit/components/TagList.test.ts`

**Implementation:**
- `src/pages/blog/tags/index.astro`
- `src/lib/content.ts` (getAllTags function)
- `src/components/blog/TagList.astro`

**Priority:** MEDIUM
**Status:** Pending

---

### US-007: Search Blog Posts

**As a** blog reader
**I want to** search blog posts by keywords
**So that** I can quickly find specific content

**Acceptance Criteria:**
- [ ] Search box is accessible from all pages
- [ ] Search returns results matching title or content
- [ ] Search results show relevance score
- [ ] No results message is helpful
- [ ] Search works client-side (no backend required)

**Test Reference:** TBD (future enhancement)

**Implementation:** TBD (future enhancement)

**Priority:** LOW
**Status:** Future

---

## Epic 3: Visual Experience

### US-008: Toggle Dark Mode

**As a** blog reader
**I want to** switch between light and dark themes
**So that** I can read comfortably in different lighting conditions

**Acceptance Criteria:**
- [ ] Theme toggle button visible in header
- [ ] Button shows sun icon in dark mode, moon in light mode
- [ ] Clicking button toggles theme immediately
- [ ] Theme preference saved to localStorage
- [ ] Theme persists across page navigation
- [ ] Theme persists across browser sessions
- [ ] Respects system preference on first visit
- [ ] No flash of wrong theme on page load
- [ ] Theme syncs across multiple tabs

**Test Reference:**
- `src/test/e2e/dark-mode.spec.ts`

**Implementation:**
- `src/components/interactive/ThemeToggle.astro`
- `src/layouts/BaseLayout.astro` (inline script)

**Priority:** HIGH
**Status:** Pending

---

### US-009: View Responsive Layout

**As a** blog reader on mobile
**I want to** see optimized layout for my device
**So that** content is readable without zooming

**Acceptance Criteria:**
- [ ] Mobile: single column layout
- [ ] Tablet: comfortable reading width
- [ ] Desktop: sidebar for TOC, max content width
- [ ] Touch targets are 44x44px minimum
- [ ] Navigation menu is hamburger on mobile
- [ ] Images scale to container width
- [ ] No horizontal scrolling on any device

**Test Reference:**
- `src/test/e2e/responsive.spec.ts` (future)

**Implementation:**
- All components with Tailwind responsive classes

**Priority:** HIGH
**Status:** Pending

---

## Epic 4: Portfolio Features

### US-010: View Portfolio Projects

**As a** potential employer or client
**I want to** see showcased projects
**So that** I can evaluate technical skills

**Acceptance Criteria:**
- [ ] Projects page shows all projects
- [ ] Each project shows: title, description, image, tech stack
- [ ] Projects have links to live demo (if available)
- [ ] Projects have links to GitHub repo (if available)
- [ ] Featured projects appear on homepage
- [ ] Projects are filterable by technology

**Test Reference:**
- `src/test/unit/components/ProjectCard.test.ts`

**Implementation:**
- `src/pages/projects/index.astro`
- `src/components/portfolio/ProjectCard.astro`
- `src/content/projects/` (content collection)

**Priority:** MEDIUM
**Status:** Pending

---

### US-011: Read About Page

**As a** site visitor
**I want to** learn about the author
**So that** I can understand their background and expertise

**Acceptance Criteria:**
- [ ] About page has professional photo
- [ ] Bio describes experience and skills
- [ ] Links to social profiles (GitHub, LinkedIn, Twitter)
- [ ] Email contact option available
- [ ] Resume/CV download link

**Test Reference:** Manual testing

**Implementation:**
- `src/pages/about.astro`

**Priority:** MEDIUM
**Status:** Pending

---

## Epic 5: SEO & Performance

### US-012: Search Engine Optimization

**As a** content creator
**I want to** rank well in search engines
**So that** my content reaches more readers

**Acceptance Criteria:**
- [ ] All pages have unique, descriptive titles
- [ ] All pages have meta descriptions (150-160 chars)
- [ ] Blog posts have Open Graph tags
- [ ] Blog posts have Twitter Card tags
- [ ] Sitemap.xml is auto-generated
- [ ] Robots.txt exists and is configured
- [ ] Canonical URLs prevent duplicate content
- [ ] JSON-LD structured data for blog posts

**Test Reference:**
- `src/test/unit/seo.test.ts`

**Implementation:**
- `src/lib/seo.ts`
- `src/layouts/BaseLayout.astro`
- `src/pages/sitemap.xml.ts`
- `src/pages/robots.txt.ts`

**Priority:** HIGH
**Status:** Pending

---

### US-013: Fast Page Load

**As a** blog reader
**I want to** pages to load quickly
**So that** I don't wait or waste mobile data

**Acceptance Criteria:**
- [ ] Lighthouse Performance score 95+
- [ ] First Contentful Paint < 1.0s
- [ ] Time to Interactive < 2.0s
- [ ] Cumulative Layout Shift < 0.1
- [ ] Images are optimized and compressed
- [ ] Images lazy-load below fold
- [ ] CSS is minified and inlined (critical)
- [ ] JS is minimal (<50KB)

**Test Reference:**
- Lighthouse CI in GitHub Actions

**Implementation:**
- Astro's built-in optimizations
- `astro:assets` for images

**Priority:** HIGH
**Status:** Pending

---

## Epic 6: Accessibility

### US-014: Keyboard Navigation

**As a** keyboard user
**I want to** navigate the site without a mouse
**So that** I can access all functionality

**Acceptance Criteria:**
- [ ] All interactive elements are keyboard accessible
- [ ] Tab order is logical
- [ ] Focus indicators are visible
- [ ] Skip-to-content link at top of page
- [ ] Dropdowns/menus work with keyboard
- [ ] Theme toggle works with Space/Enter

**Test Reference:**
- `src/test/e2e/accessibility.spec.ts`

**Implementation:**
- All components with proper semantics

**Priority:** HIGH
**Status:** Pending

---

### US-015: Screen Reader Support

**As a** screen reader user
**I want to** understand page structure and content
**So that** I can navigate effectively

**Acceptance Criteria:**
- [ ] Semantic HTML throughout (<header>, <nav>, <main>, <article>)
- [ ] Headings follow logical hierarchy (no skipped levels)
- [ ] Images have descriptive alt text
- [ ] ARIA labels on icon-only buttons
- [ ] ARIA landmarks for page regions
- [ ] No accessibility violations (axe-core)

**Test Reference:**
- `src/test/e2e/accessibility.spec.ts` (axe-core)

**Implementation:**
- All components with semantic HTML and ARIA

**Priority:** HIGH
**Status:** Pending

---

## Epic 7: Developer Experience

### US-016: Add New Blog Post Easily

**As a** content author
**I want to** create blog posts with simple markdown
**So that** I can focus on writing, not formatting

**Acceptance Criteria:**
- [ ] Create new post by adding .md file to content/blog/
- [ ] Frontmatter is validated by Zod schema
- [ ] Helpful error messages if frontmatter invalid
- [ ] Markdown supports: headings, lists, code blocks, images
- [ ] MDX allows embedding components
- [ ] Draft posts don't appear in production

**Test Reference:**
- Integration tests for Content Collections

**Implementation:**
- `src/content/config.ts`
- `src/schemas/blog.ts`

**Priority:** HIGH
**Status:** Pending

---

## Story Status Summary

| Status | Count |
|--------|-------|
| Pending | 15 |
| In Progress | 0 |
| Complete | 0 |
| Future | 1 |

---

## Traceability Matrix Preview

Full matrix in separate document. Sample:

| User Story | Test File | Implementation |
|------------|-----------|----------------|
| US-001 | blog-navigation.spec.ts, BlogPostList.test.ts | BlogPostList.astro, BlogPostCard.astro |
| US-004 | content.test.ts, Pagination.test.ts | content.ts (paginateItems), Pagination.astro |
| US-008 | dark-mode.spec.ts | ThemeToggle.astro, BaseLayout.astro |

See [TRACEABILITY_MATRIX.md](./TRACEABILITY_MATRIX.md) for complete mapping.

---

## Notes for Developers

### Story Workflow
1. **Pick a story** from "Pending" status
2. **Read acceptance criteria** carefully
3. **Write tests first** (referenced in Test Reference)
4. **Implement** code in files listed in Implementation
5. **Verify all criteria** are met
6. **Update status** to "Complete"

### Definition of Done
A story is "Done" when:
- [ ] All acceptance criteria met
- [ ] Tests written and passing
- [ ] Code reviewed (if team)
- [ ] Accessible (no axe violations)
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Dark mode supported
- [ ] Documented (JSDoc for functions)
