# Traceability Matrix

**Project**: Personal Portfolio & Tech Blog
**Purpose**: Map User Stories → Specifications → Tests → Implementation
**Last Updated**: 2025-10-05

## Overview

This matrix demonstrates complete traceability in spec-driven development. Every feature can be traced from:
```
User Need → User Story → Acceptance Criteria → Test Spec → Test File → Implementation → Component/Page
```

## Matrix Legend

- ✅ Completed
- 🚧 In Progress
- ⏳ Pending
- 📝 Specification Only

---

## Epic 1: Blog Reading Experience

### US-001: View Blog Post List

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-001 | ✅ |
| **Acceptance Criteria** | - Shows 3+ posts<br>- Sorted by date<br>- Responsive layout | ✅ |
| **Component Spec** | COMPONENT_SPEC.md: BlogPostList | ✅ |
| **API Spec** | API_SPEC.md: BlogPostListProps | ✅ |
| **Test Spec** | TEST_SPEC.md: BlogPostList tests | ✅ |
| **Test File** | src/test/unit/components/BlogPostList.test.ts | ⏳ |
| **Implementation** | src/components/blog/BlogPostList.astro | ⏳ |
| **Page Usage** | src/pages/index.astro | ⏳ |

**Dependencies:**
- Requires: BlogPostCard component
- Requires: getPublishedPosts() function
- Requires: BlogPostWithMetadata type

---

### US-002: Read Full Blog Post

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-002 | ✅ |
| **Acceptance Criteria** | - Full content display<br>- Syntax highlighting<br>- Optimized images | ✅ |
| **Component Spec** | COMPONENT_SPEC.md: BlogLayout, BlogHeader | ✅ |
| **API Spec** | API_SPEC.md: BlogPostWithMetadata | ✅ |
| **Test Spec** | TEST_SPEC.md: BlogHeader tests | ✅ |
| **Test File** | src/test/unit/components/BlogHeader.test.ts | ⏳ |
| **Implementation** | src/layouts/BlogLayout.astro<br>src/components/blog/BlogHeader.astro | ⏳ |
| **Page Usage** | src/pages/blog/[slug].astro | ⏳ |

**Dependencies:**
- Requires: getPostBySlug() function
- Requires: TableOfContents component
- Requires: Reading time calculation

---

### US-003: Navigate with Table of Contents

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-003 | ✅ |
| **Acceptance Criteria** | - Auto-generate from headings<br>- Clickable links<br>- Highlight current section | ✅ |
| **Component Spec** | COMPONENT_SPEC.md: TableOfContents | ✅ |
| **API Spec** | API_SPEC.md: generateTableOfContents(), TocItem | ✅ |
| **Test Spec** | TEST_SPEC.md: toc.test.ts | ✅ |
| **Test File** | src/test/unit/toc.test.ts | ⏳ |
| **Utility Implementation** | src/lib/toc.ts | ⏳ |
| **Component Implementation** | src/components/blog/TableOfContents.astro | ⏳ |
| **Usage** | src/layouts/BlogLayout.astro | ⏳ |

**Functions to Implement:**
```typescript
// src/lib/toc.ts
✅ Spec: API_SPEC.md: generateTableOfContents()
✅ Spec: API_SPEC.md: slugify()
✅ Test Spec: TEST_SPEC.md: toc.test.ts
⏳ Test File: src/test/unit/toc.test.ts
⏳ Implementation: src/lib/toc.ts
```

---

### US-004: Paginate Blog Posts

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-004 | ✅ |
| **Acceptance Criteria** | - 10 posts per page<br>- Prev/Next buttons<br>- Page number in URL | ✅ |
| **Component Spec** | COMPONENT_SPEC.md: Pagination | ✅ |
| **API Spec** | API_SPEC.md: paginateItems(), PaginationMeta | ✅ |
| **Test Spec** | TEST_SPEC.md: paginateItems tests, Pagination tests | ✅ |
| **Test Files** | src/test/unit/content.test.ts<br>src/test/unit/components/Pagination.test.ts<br>src/test/e2e/blog-navigation.spec.ts | ⏳ |
| **Utility Implementation** | src/lib/content.ts: paginateItems() | ⏳ |
| **Component Implementation** | src/components/blog/Pagination.astro | ⏳ |
| **Page Usage** | src/pages/blog/[...page].astro | ⏳ |

**Implementation Chain:**
```
1. Define types (API_SPEC.md)
   └─ PaginationMeta, PaginatedResult

2. Write tests (TEST_SPEC.md)
   └─ src/test/unit/content.test.ts: paginateItems tests

3. Implement function (src/lib/content.ts)
   └─ paginateItems() to pass tests

4. Component tests
   └─ src/test/unit/components/Pagination.test.ts

5. Component implementation
   └─ src/components/blog/Pagination.astro

6. E2E tests
   └─ src/test/e2e/blog-navigation.spec.ts

7. Page integration
   └─ src/pages/blog/[...page].astro
```

---

## Epic 2: Content Discovery

### US-005: Filter Posts by Tag

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-005 | ✅ |
| **Acceptance Criteria** | - Click tag → filter page<br>- Show post count<br>- Maintain sorting | ✅ |
| **API Spec** | API_SPEC.md: getPostsByTag() | ✅ |
| **Test Spec** | TEST_SPEC.md: getPostsByTag tests | ✅ |
| **Test Files** | src/test/unit/content.test.ts<br>src/test/e2e/tag-filtering.spec.ts | ⏳ |
| **Implementation** | src/lib/content.ts: getPostsByTag() | ⏳ |
| **Page** | src/pages/blog/tags/[tag].astro | ⏳ |

---

### US-006: Browse All Tags

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-006 | ✅ |
| **Acceptance Criteria** | - Show all tags<br>- Display post counts<br>- Sort by popularity | ✅ |
| **Component Spec** | COMPONENT_SPEC.md: TagList | ✅ |
| **API Spec** | API_SPEC.md: getAllTags(), TagWithCount | ✅ |
| **Test Spec** | TEST_SPEC.md: getAllTags tests, TagList tests | ✅ |
| **Test Files** | src/test/unit/content.test.ts<br>src/test/unit/components/TagList.test.ts | ⏳ |
| **Utility** | src/lib/content.ts: getAllTags() | ⏳ |
| **Component** | src/components/blog/TagList.astro | ⏳ |
| **Page** | src/pages/blog/tags/index.astro | ⏳ |

---

## Epic 3: Visual Experience

### US-008: Toggle Dark Mode

| Layer | Artifact | Status |
|-------|----------|--------|
| **User Story** | USER_STORIES.md: US-008 | ✅ |
| **Acceptance Criteria** | - Toggle button<br>- Persist preference<br>- No flash on load<br>- Sync across tabs | ✅ |
| **Component Spec** | COMPONENT_SPEC.md: ThemeToggle | ✅ |
| **API Spec** | API_SPEC.md: ThemeToggleProps | ✅ |
| **Test Spec** | TEST_SPEC.md: dark-mode.spec.ts | ✅ |
| **Test File** | src/test/e2e/dark-mode.spec.ts | ⏳ |
| **Component** | src/components/interactive/ThemeToggle.astro | ⏳ |
| **Layout Integration** | src/layouts/BaseLayout.astro (inline script) | ⏳ |

**Critical Implementation Notes:**
- Must load dark mode script BEFORE body to prevent flash
- Use localStorage for persistence
- Respect system preference on first visit

---

## Utility Functions Traceability

### Reading Time Calculation

```
API_SPEC.md: calculateReadingTime() specification
    ↓
TEST_SPEC.md: reading-time.test.ts scenarios
    ↓
src/test/unit/reading-time.test.ts (WRITE FIRST - will fail)
    ↓
src/lib/reading-time.ts (IMPLEMENT to pass tests)
    ↓
Used in: getPublishedPosts() to add readingTime to posts
    ↓
Displayed in: BlogPostCard.astro, BlogHeader.astro
```

**Test Coverage Required:**
- ✅ Spec: Empty string → 1 min (minimum)
- ✅ Spec: 400 words → 2 min
- ✅ Spec: Code blocks add extra time
- ⏳ Tests written
- ⏳ Implementation

---

### Date Formatting

```
API_SPEC.md: formatDate(), formatDateISO(), getRelativeTime()
    ↓
TEST_SPEC.md: date.test.ts scenarios
    ↓
src/test/unit/date.test.ts
    ↓
src/lib/date.ts
    ↓
Used in: BlogHeader.astro, BlogPostCard.astro
```

---

### SEO Meta Generation

```
API_SPEC.md: generateSEOMeta(), generateBlogPostingSchema()
    ↓
TEST_SPEC.md: seo.test.ts scenarios
    ↓
src/test/unit/seo.test.ts
    ↓
src/lib/seo.ts
    ↓
Used in: BaseLayout.astro, BlogLayout.astro
```

---

## Type System Traceability

### Domain Types Flow

```
API_SPEC.md: BlogPostWithMetadata definition
    ↓
src/types/domain.ts: interface BlogPostWithMetadata
    ↓
src/schemas/blog.ts: Zod schema (runtime validation)
    ↓
Content Collections: src/content/config.ts
    ↓
Functions use type: getPublishedPosts(), getPostBySlug()
    ↓
Components receive typed props: BlogPostCard, BlogPostList
    ↓
Pages use typed data: index.astro, [slug].astro
```

**Type Safety Chain:**
1. Zod schema validates frontmatter at build time
2. TypeScript infers types from Zod
3. Functions return typed data
4. Components get type-checked props
5. Compiler errors if types mismatch

---

## Test Coverage Matrix

| Component/Utility | Unit Tests | Component Tests | E2E Tests | Spec Location |
|-------------------|------------|-----------------|-----------|---------------|
| **Reading Time** | ✅ Spec | N/A | N/A | TEST_SPEC.md: 1.1 |
| **Date Utils** | ✅ Spec | N/A | N/A | TEST_SPEC.md: 1.2 |
| **TOC Generation** | ✅ Spec | N/A | N/A | TEST_SPEC.md: 1.3 |
| **Pagination Logic** | ✅ Spec | N/A | N/A | TEST_SPEC.md: 1.4 |
| **SEO Utils** | ✅ Spec | N/A | N/A | TEST_SPEC.md: 1.5 |
| **BlogPostCard** | N/A | ✅ Spec | N/A | TEST_SPEC.md: 2.1 |
| **Pagination Component** | N/A | ✅ Spec | N/A | TEST_SPEC.md: 2.2 |
| **Blog Navigation** | N/A | N/A | ✅ Spec | TEST_SPEC.md: 3.1 |
| **Tag Filtering** | N/A | N/A | ✅ Spec | TEST_SPEC.md: 3.2 |
| **Dark Mode** | N/A | N/A | ✅ Spec | TEST_SPEC.md: 3.3 |
| **Accessibility** | N/A | N/A | ✅ Spec | TEST_SPEC.md: 3.4 |

---

## Architecture Decision Traceability

| Decision | ADR | Impacts | Implementation Files |
|----------|-----|---------|---------------------|
| **Use Astro** | ADR-001 | All components, pages | *.astro files |
| **Content Collections** | ADR-002 | Content management | src/content/config.ts, src/schemas/ |
| **Vitest + Playwright** | ADR-003 | Testing strategy | src/test/, vitest.config.ts, playwright.config.ts |
| **TypeScript Strict** | ADR-004 | All type definitions | tsconfig.json, src/types/, src/schemas/ |

---

## Implementation Order (Following Specs)

### Phase 1: Foundation ✅ COMPLETE
1. ✅ Write all specifications
2. ✅ Create ADRs
3. ✅ Initialize project
4. ✅ Configure tooling

### Phase 2: Type System ⏳ NEXT
1. ⏳ Create src/types/ (domain.ts, props.ts, etc.)
2. ⏳ Create src/schemas/ (blog.ts, project.ts)
3. ⏳ Create src/lib/constants.ts

### Phase 3: Tests (Write FIRST) ⏳
1. ⏳ Write src/test/unit/reading-time.test.ts (will FAIL)
2. ⏳ Write src/test/unit/date.test.ts (will FAIL)
3. ⏳ Write src/test/unit/toc.test.ts (will FAIL)
4. ⏳ Write src/test/unit/content.test.ts (will FAIL)
5. ⏳ Write component tests (will FAIL)

### Phase 4: Implementation (Make Tests PASS) ⏳
1. ⏳ Implement src/lib/reading-time.ts (tests go GREEN)
2. ⏳ Implement src/lib/date.ts (tests go GREEN)
3. ⏳ Implement src/lib/toc.ts (tests go GREEN)
4. ⏳ Implement src/lib/content.ts (tests go GREEN)
5. ⏳ Implement components (tests go GREEN)
6. ⏳ Implement pages (E2E tests go GREEN)

---

## Validation Checklist

Before marking any item as "complete", verify:

- [ ] **Specification exists** in docs/
- [ ] **Types defined** in src/types/ or src/schemas/
- [ ] **Tests written** in src/test/
- [ ] **Tests fail initially** (RED phase)
- [ ] **Implementation created** to pass tests
- [ ] **Tests pass** (GREEN phase)
- [ ] **Code refactored** while keeping tests green
- [ ] **Coverage meets target** (80%+ for utilities)
- [ ] **Accessibility tested** (axe-core for components)
- [ ] **Documentation updated** if needed

---

## Metrics Dashboard

### Specification Coverage
- User Stories: 16 / 16 (100%) ✅
- Acceptance Criteria: 100% defined ✅
- Component Specs: 15+ components ✅
- API Specs: 20+ functions ✅
- Test Scenarios: 50+ scenarios ✅

### Implementation Coverage
- Type Definitions: 0% ⏳
- Unit Tests: 0% ⏳
- Component Tests: 0% ⏳
- E2E Tests: 0% ⏳
- Implementation: 0% ⏳

### Quality Metrics (Targets)
- Test Coverage: Target 80%+
- TypeScript: Strict mode, zero `any`
- Accessibility: WCAG 2.1 AA
- Performance: Lighthouse 95+
- Documentation: 100% of functions

---

## How to Use This Matrix

### For Developers
1. Pick a user story (e.g., US-004)
2. Follow the chain: Spec → Test → Implementation
3. Check off each layer as you complete it
4. Verify traceability remains intact

### For Code Review
1. Check that every feature has:
   - User story
   - Specification
   - Tests
   - Implementation
2. Verify tests were written BEFORE implementation
3. Confirm acceptance criteria are met

### For Project Management
1. Track completion by counting ✅ vs ⏳
2. Identify blockers (missing specs, failed tests)
3. Measure progress against targets

---

## Legend for Status Updates

When updating this matrix, use:
- ✅ **Completed**: All acceptance criteria met, tests pass
- 🚧 **In Progress**: Work started, not yet complete
- ⏳ **Pending**: Not started, waiting for dependencies
- ❌ **Blocked**: Cannot proceed due to blocker
- 📝 **Spec Only**: Specification exists, no implementation yet

---

**Last Updated**: 2025-10-05
**Total User Stories**: 16
**Completed**: 0 implementations (specs complete)
**Next Priority**: US-004 (Pagination) - Most critical for blog functionality
