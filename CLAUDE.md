# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Specification-Driven Development** portfolio and blog project using Astro, TypeScript, and TDD. The project demonstrates enterprise-level development practices with complete specs before code.

**Current Status**: Phase 1 (Specifications) complete, ready for Phase 2 (Type Definitions & Tests)

## 🎯 Critical: Spec-Driven Development Workflow

**ALWAYS follow this order:**
1. **Specs First** - Check docs/ for specifications before coding
2. **Types Second** - Define types from API_SPEC.md
3. **Tests Third** - Write tests from TEST_SPEC.md (they should FAIL initially)
4. **Code Last** - Implement to make tests pass (RED → GREEN → REFACTOR)

## Common Commands

### Development (TDD Mode)
- `npm run dev` - Start dev server (http://localhost:4321)
- `npm run test:watch` - Run tests in watch mode (TDD workflow)
- `npm run test:ui` - Visual test interface

### Validation (Before Committing)
- `npm run type-check` - TypeScript compilation check
- `npm run lint` - ESLint code quality
- `npm run test` - Run all unit tests
- `npm run test:coverage` - Coverage report (target: 80%+)
- `npm run test:e2e` - End-to-end tests
- `npm run validate` - Full validation (types + lint + tests)

### Production
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📚 Documentation Structure (READ FIRST!)

**Before writing any code, read these in order:**

1. **docs/USER_STORIES.md** - What we're building (16 user stories)
2. **docs/TECHNICAL_SPEC.md** - System architecture & design
3. **docs/API_SPEC.md** - All type signatures & function interfaces
4. **docs/COMPONENT_SPEC.md** - Component specifications with props
5. **docs/TEST_SPEC.md** - Test scenarios & TDD workflow
6. **docs/TRACEABILITY_MATRIX.md** - User story → Test → Code mapping
7. **docs/ADR/** - Architecture Decision Records (WHY we chose each technology)

## Architecture Decisions (from ADRs)

### Why Astro? (ADR-001)
- Zero JS by default (5KB vs Next.js 90KB)
- Content Collections for type-safe content
- Excellent performance (Lighthouse 100 achievable)

### Why Content Collections? (ADR-002)
- Type safety with Zod schemas
- Compile-time validation of frontmatter
- No external CMS needed
- Git-based workflow

### Why Vitest + Playwright? (ADR-003)
- Vitest: Fast, native ESM, same config as Vite
- Playwright: Modern, reliable E2E tests
- Test-Driven Development workflow

### Why TypeScript Strict Mode? (ADR-004)
- Catch errors at compile time
- Self-documenting code
- Safe refactoring
- No `any` types allowed

## Project Structure

```
src/
├── types/              # TypeScript type definitions (define FIRST)
│   ├── domain.ts       # Core business types
│   ├── props.ts        # Component prop interfaces
│   ├── utils.ts        # Utility types
│   └── index.ts        # Re-export all types
│
├── schemas/            # Zod schemas (runtime validation + type inference)
│   ├── blog.ts         # Blog post schema
│   └── project.ts      # Project schema
│
├── lib/                # Utility functions (implement AFTER tests)
│   ├── reading-time.ts # Reading time calculation
│   ├── date.ts         # Date formatting
│   ├── toc.ts          # Table of contents generation
│   ├── content.ts      # Content queries & pagination
│   ├── seo.ts          # SEO meta generation
│   └── constants.ts    # Site configuration
│
├── test/               # Tests (write BEFORE implementation!)
│   ├── unit/           # Unit tests for utilities
│   ├── e2e/            # E2E tests with Playwright
│   └── fixtures/       # Test data
│
├── components/         # Astro components
│   ├── blog/           # Blog-specific components
│   ├── layout/         # Layout components
│   └── interactive/    # Client-side components (client:load)
│
├── layouts/            # Page layouts
│   ├── BaseLayout.astro
│   └── BlogLayout.astro
│
├── pages/              # File-based routing
│   ├── index.astro
│   ├── blog/
│   │   ├── [slug].astro
│   │   ├── [...page].astro
│   │   └── tags/[tag].astro
│   └── about.astro
│
└── content/            # Content Collections (markdown + frontmatter)
    ├── config.ts       # Collection definitions
    └── blog/           # Blog posts (.md or .mdx)
```

## TDD Workflow (IMPORTANT!)

### Red-Green-Refactor Cycle

```bash
# 1. RED: Write failing test
npm run test:watch
# Edit src/test/unit/reading-time.test.ts
# Test fails ❌

# 2. GREEN: Make it pass
# Edit src/lib/reading-time.ts
# Test passes ✅

# 3. REFACTOR: Improve code
# Refactor while keeping tests green ✅
```

### Example: Adding Reading Time Feature

```bash
# 1. Check spec
cat docs/API_SPEC.md | grep -A 20 calculateReadingTime

# 2. Check test spec
cat docs/TEST_SPEC.md | grep -A 30 "Reading Time"

# 3. Write failing test FIRST
# src/test/unit/reading-time.test.ts

# 4. Run tests (will fail)
npm run test:watch

# 5. Implement minimal code to pass
# src/lib/reading-time.ts

# 6. Verify test passes
# 7. Refactor while keeping tests green
```

## Type System Guidelines

### Types-First Approach

1. **Define types** (from API_SPEC.md):
```typescript
// src/types/domain.ts
export interface BlogPostWithMetadata {
  slug: string;
  data: BlogPost;
  readingTime: number;
  tableOfContents: TocItem[];
}
```

2. **Create Zod schema** (runtime validation):
```typescript
// src/schemas/blog.ts
export const blogSchema = z.object({
  title: z.string().min(1).max(100),
  pubDate: z.coerce.date(),
  tags: z.array(z.string()).min(1).max(5),
});

export type BlogPost = z.infer<typeof blogSchema>;
```

3. **Write function signature**:
```typescript
export async function getPostBySlug(
  slug: string
): Promise<BlogPostWithMetadata | undefined>;
```

4. **TypeScript enforces contract** in implementation

### Strict Mode Rules

- ❌ No `any` types
- ❌ No implicit `any`
- ✅ Explicit return types on functions
- ✅ Null checks everywhere
- ✅ Use Zod for runtime validation

## Content Collections

### Adding a Blog Post

1. Create file: `src/content/blog/my-post.md`
2. Add frontmatter (validated by Zod):
```yaml
---
title: "Post Title"
description: "Short description"
pubDate: 2025-01-15
tags: ["typescript", "astro"]
category: tutorial
featured: true
---
```
3. Zod validates at build time
4. TypeScript provides autocomplete

### Querying Content

```typescript
import { getCollection } from 'astro:content';

// Type-safe query
const posts = await getCollection('blog', ({ data }) => {
  return data.draft !== true;
});

// posts[0].data.title ← TypeScript knows the type!
```

## Testing Guidelines

### Coverage Targets
- Utilities: **80%+** statement coverage
- Components: **70%+** coverage
- Critical paths: **100%** coverage

### Test File Naming
- Unit: `*.test.ts`
- E2E: `*.spec.ts`

### Running Tests
```bash
npm run test           # Run once
npm run test:watch     # TDD mode
npm run test:coverage  # With coverage report
npm run test:e2e       # Playwright E2E
npm run test:e2e:ui    # E2E with UI
```

## Component Guidelines

### Astro Components (.astro)
- Static by default (no JS shipped)
- Use TypeScript for props
- Follow COMPONENT_SPEC.md

### Interactive Components
- Use `client:load` directive
- Minimal JS (only when necessary)
- Example: ThemeToggle for dark mode

### Dark Mode
- All components support dark mode
- Use Tailwind `dark:` prefix
- No FOUC (inline script in BaseLayout)

### Accessibility (WCAG 2.1 AA)
- Semantic HTML
- ARIA labels where needed
- Keyboard navigation
- Color contrast 4.5:1+
- Test with axe-core

## Path Aliases

Use `@/` for imports:
```typescript
import type { BlogPost } from '@/types';
import { calculateReadingTime } from '@/lib/reading-time';
```

Configured in `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

## Key Dependencies

- **Framework**: Astro 5.x
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Content**: @astrojs/mdx, Zod
- **Testing**: Vitest (unit), Playwright (E2E)
- **Quality**: ESLint, Prettier, Husky

## Traceability

Every feature follows this chain:
```
USER_STORIES.md (US-XXX)
    ↓
API_SPEC.md (function signature)
    ↓
TEST_SPEC.md (test scenarios)
    ↓
src/test/ (actual tests - write FIRST)
    ↓
src/lib/ or src/components/ (implementation)
    ↓
src/pages/ (page usage)
```

See **docs/TRACEABILITY_MATRIX.md** for full mapping.

## Next Steps (Current Phase)

**Phase 2: Type Definitions & Tests**

1. Create type definitions from API_SPEC.md:
   - src/types/domain.ts
   - src/types/props.ts
   - src/schemas/blog.ts

2. Write tests from TEST_SPEC.md (they will FAIL):
   - src/test/unit/reading-time.test.ts
   - src/test/unit/date.test.ts
   - src/test/unit/toc.test.ts

3. Implement to make tests pass:
   - src/lib/reading-time.ts
   - src/lib/date.ts
   - src/lib/toc.ts

## Educational Comments

Code includes comments for developers learning TypeScript:
```typescript
/**
 * TypeScript Learning Notes:
 * - `content: string` means parameter MUST be a string
 * - `: number` is the return type
 * - TypeScript errors if you return wrong type
 */
export function calculateReadingTime(content: string): number {
  // ...
}
```

## References

- **PROGRESS.md** - Current status & completed work
- **SPEC_DRIVEN_DEV_GUIDE.md** - Complete guide to this workflow
- **docs/** - All specifications and ADRs

## Critical Reminders

1. ⚠️ **NEVER write code before specifications**
2. ⚠️ **NEVER write code before tests**
3. ⚠️ **Tests should FAIL initially** (RED phase)
4. ⚠️ **Implement minimal code to pass** (GREEN phase)
5. ⚠️ **Refactor while tests stay green** (REFACTOR phase)
6. ⚠️ **Check TRACEABILITY_MATRIX.md** for dependencies
