# Spec-Driven Development Guide

## 🎯 What Has Been Created

This project demonstrates **Specification-Driven Development** - an enterprise-level approach where you:
1. **Define specifications FIRST** (before any code)
2. **Write tests SECOND** (based on specs, will fail initially)
3. **Implement code THIRD** (to make tests pass)

## ✅ Phase 1: COMPLETE - Comprehensive Specifications

### 📋 Documentation Created (9 files)

#### Core Specifications

1. **docs/TECHNICAL_SPEC.md** (300+ lines)
   - Complete system architecture with diagrams
   - Component hierarchy visualization
   - Data flow specifications
   - Technology stack rationale (why each tool?)
   - Performance & security requirements
   - Module structure

2. **docs/API_SPEC.md** (500+ lines)
   - Every TypeScript type signature
   - All Zod schemas with examples
   - Complete function interfaces with JSDoc
   - Expected input/output examples
   - Error type definitions
   - Constants and configuration

3. **docs/COMPONENT_SPEC.md** (400+ lines)
   - 15+ component specifications
   - Props interfaces for each component
   - Behavior requirements
   - Accessibility requirements (WCAG 2.1 AA)
   - Dark mode requirements
   - Responsive design specs

4. **docs/TEST_SPEC.md** (600+ lines)
   - Complete unit test scenarios
   - Component test specifications
   - E2E user flow tests
   - Coverage targets (80%+ for utilities)
   - TDD workflow with RED-GREEN-REFACTOR examples
   - Test fixtures and mock data

5. **docs/USER_STORIES.md** (500+ lines)
   - 16 complete user stories with acceptance criteria
   - Test file references (traceability)
   - Implementation file references
   - Priority and status tracking
   - Definition of Done checklist

#### Architecture Decision Records (ADR)

6. **docs/ADR/001-why-astro.md**
   - Why Astro vs Next.js, Gatsby, Eleventy
   - Performance comparison (5KB vs 90KB JS)
   - Content Collections benefits
   - Trade-offs and limitations
   - Validation criteria

7. **docs/ADR/002-content-strategy.md**
   - Why Content Collections vs CMS
   - Type safety with Zod
   - Version control benefits
   - Portability considerations

8. **docs/ADR/003-testing-approach.md**
   - Why Vitest + Playwright
   - Testing pyramid strategy
   - TDD workflow (RED-GREEN-REFACTOR)
   - CI/CD integration

9. **docs/ADR/004-type-system.md**
   - Why TypeScript strict mode
   - Type architecture layers
   - Zod type inference pattern
   - Educational comments for learners

### 📦 Project Setup Complete

- ✅ Astro initialized with blog template
- ✅ TypeScript strict mode configured
- ✅ All dependencies installed:
  - **Testing**: Vitest, @vitest/ui, Playwright, @axe-core/playwright
  - **Styling**: Tailwind CSS, @astrojs/tailwind
  - **Content**: @astrojs/mdx, Zod, @astrojs/sitemap
  - **Quality**: ESLint, Prettier, Husky, lint-staged
- ✅ package.json scripts configured for TDD workflow

## 🎓 Key Concepts Demonstrated

### 1. Specification-Driven Development

**Traditional Approach:**
```
Code → Debug → Maybe add docs → Hope it works
```

**Spec-Driven Approach:**
```
Specs → Tests (fail) → Code (pass tests) → Refactor
```

**Benefits:**
- No ambiguity about what to build
- Clear contracts between components
- Bugs caught at compile time
- Easy to onboard new developers

### 2. Test-Driven Development (TDD)

**The RED-GREEN-REFACTOR Cycle:**

```typescript
// ❌ RED: Write failing test
test('calculateReadingTime returns 2 for 400 words', () => {
  expect(calculateReadingTime('word '.repeat(400))).toBe(2);
});
// Error: calculateReadingTime is not defined

// ✅ GREEN: Make it pass
export function calculateReadingTime(content: string): number {
  return Math.ceil(content.split(' ').length / 200);
}
// Test passes!

// 🔄 REFACTOR: Improve while keeping tests green
export function calculateReadingTime(content: string): number {
  const words = countWords(content);
  const codeBlocks = countCodeBlocks(content);
  return Math.max(1, Math.ceil((words / 200) + (codeBlocks * 0.5)));
}
// Test still passes!
```

### 3. Type-First Development

**Define types before implementation:**

```typescript
// 1. Define the type (contract)
interface BlogPostWithMetadata {
  slug: string;
  data: BlogPost;
  readingTime: number;
  tableOfContents: TocItem[];
}

// 2. Write function signature
export async function getPostBySlug(
  slug: string
): Promise<BlogPostWithMetadata | undefined>;

// 3. TypeScript ensures implementation matches
// If you forget a field, compile error!
```

### 4. Architecture Decision Records (ADR)

**Track WHY decisions were made:**

```markdown
# ADR-001: Why Astro

Decision: Use Astro

Rationale:
- 5KB JS vs 90KB (Next.js)
- Content Collections = type safety
- Zero JS by default

Trade-offs:
- Smaller ecosystem
- Learning curve

Reversal Criteria:
- If need SSR
- If team struggles > 2 weeks
```

**Benefits:**
- New developers understand context
- Can revisit decisions later
- Documents thought process

## 📚 Documentation Structure

```
docs/
├── TECHNICAL_SPEC.md          # System architecture & design
├── API_SPEC.md                # All type signatures & functions
├── COMPONENT_SPEC.md          # Component contracts
├── TEST_SPEC.md               # Testing strategy & scenarios
├── USER_STORIES.md            # Features with acceptance criteria
└── ADR/
    ├── 001-why-astro.md       # Framework choice
    ├── 002-content-strategy.md # Content management
    ├── 003-testing-approach.md # Testing tools
    └── 004-type-system.md     # TypeScript configuration
```

## 🚀 Next Steps (To Complete the Project)

### Phase 2: Type Definitions (Next)

Create type definitions based on API_SPEC.md:

```bash
src/types/
├── domain.ts        # Core business types
├── props.ts         # Component prop interfaces
├── utils.ts         # Type utilities
├── errors.ts        # Error types
└── index.ts         # Re-export all

src/schemas/
├── blog.ts          # Zod schema for blog posts
└── project.ts       # Zod schema for projects
```

### Phase 3: Tests (Test-First!)

Write tests BEFORE implementation (they will fail):

```bash
src/test/
├── unit/
│   ├── reading-time.test.ts    # ❌ Will fail initially
│   ├── date.test.ts            # ❌ Will fail initially
│   ├── toc.test.ts             # ❌ Will fail initially
│   └── content.test.ts         # ❌ Will fail initially
└── e2e/
    ├── blog-navigation.spec.ts
    └── dark-mode.spec.ts
```

### Phase 4: Implementation

Make the tests pass:

```bash
src/lib/
├── reading-time.ts   # ✅ Implement to pass tests
├── date.ts           # ✅ Implement to pass tests
├── toc.ts            # ✅ Implement to pass tests
└── content.ts        # ✅ Implement to pass tests
```

### Phase 5: Components & Pages

Build UI components based on COMPONENT_SPEC.md

## 🛠️ Available Commands

### Development

```bash
npm run dev                # Start dev server (http://localhost:4321)
npm run test:watch         # TDD mode - auto-run tests on save
npm run test:ui            # Visual test UI in browser
```

### Validation

```bash
npm run type-check         # TypeScript compilation check
npm run lint               # ESLint code quality
npm run test               # Run all unit tests
npm run test:coverage      # Coverage report (target: 80%+)
npm run test:e2e           # End-to-end tests
```

### Full Validation (Before Commit)

```bash
npm run validate
# Runs: type-check + lint + test
# All must pass ✅
```

### Production

```bash
npm run build              # Build for production
npm run preview            # Preview production build
```

## 📖 How to Use This Project for Learning

### 1. Understand the Specifications

Start by reading in order:
1. `docs/USER_STORIES.md` - What we're building (user perspective)
2. `docs/TECHNICAL_SPEC.md` - How it's architected
3. `docs/API_SPEC.md` - Detailed function signatures
4. `docs/ADR/` - Why we made specific choices

### 2. Practice TDD Workflow

```bash
# 1. Read a test spec from TEST_SPEC.md
cat docs/TEST_SPEC.md | grep -A 20 "calculateReadingTime"

# 2. Write the failing test
# Edit src/test/unit/reading-time.test.ts

# 3. Run tests in watch mode
npm run test:watch

# 4. See it fail ❌ (RED phase)

# 5. Implement minimal code to pass
# Edit src/lib/reading-time.ts

# 6. Test passes ✅ (GREEN phase)

# 7. Refactor to improve (REFACTOR phase)
# Test still passes ✅
```

### 3. Follow Type-First Approach

```typescript
// 1. Define types (from API_SPEC.md)
export interface BlogPostWithMetadata { ... }

// 2. Write function signature
export async function getPostBySlug(
  slug: string
): Promise<BlogPostWithMetadata | undefined>;

// 3. Write tests
test('getPostBySlug returns post', async () => { ... });

// 4. Implement
export async function getPostBySlug(slug: string) {
  // TypeScript ensures we return correct type
  return { slug, data: ..., readingTime: ... };
}
```

## 🎯 Success Criteria

When project is complete, it will demonstrate:

- ✅ **Specification-Driven**: Every feature has a spec
- ✅ **Test-Driven**: 80%+ coverage, tests before code
- ✅ **Type-Safe**: TypeScript strict mode, zero `any`
- ✅ **Documented**: ADRs explain all major decisions
- ✅ **Traceable**: User story → Test → Implementation
- ✅ **Production-Ready**: Lighthouse 95+, WCAG AA
- ✅ **Maintainable**: Clear architecture, good DX

## 🌟 What Makes This Project Special

### 1. Enterprise-Level Process

This isn't a "code and hope" project. It follows:
- Formal specification process
- Architecture decision documentation
- Traceability matrix
- Test-first development

### 2. Educational Value

Perfect for learning:
- How large teams work
- Why specifications matter
- TDD best practices
- TypeScript advanced patterns
- Documentation culture

### 3. Real-World Workflow

The same process used by:
- Google (Design Docs + Tests)
- Microsoft (Spec-First Development)
- Amazon (PR/FAQ + Design Docs)
- Enterprise SaaS companies

## 📊 Current Status

```
✅ Phase 1: Specifications          - COMPLETE (100%)
⏳ Phase 2: Type Definitions        - PENDING (0%)
⏳ Phase 3: Tests                   - PENDING (0%)
⏳ Phase 4: Implementation          - PENDING (0%)
⏳ Phase 5: Documentation & Polish  - PENDING (0%)
```

## 🤝 Traceability Example

See how everything connects:

```
USER STORY (US-004: Paginate Blog Posts)
    ↓
TEST SPEC (TEST_SPEC.md: paginateItems tests)
    ↓
TEST FILE (src/test/unit/content.test.ts)
    ↓
IMPLEMENTATION (src/lib/content.ts: paginateItems function)
    ↓
COMPONENT (src/components/blog/Pagination.astro)
    ↓
PAGE (src/pages/blog/[...page].astro)
```

Every piece is connected and traceable!

## 💡 Key Takeaways

1. **Specs prevent wasted effort** - Know what to build before building
2. **Tests enable refactoring** - Change code confidently
3. **Types catch bugs early** - Compile-time vs runtime errors
4. **ADRs preserve knowledge** - Future you will thank present you
5. **TDD improves design** - Tests force good architecture

## 📝 Further Reading

- [Test-Driven Development by Kent Beck](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530)
- [Effective TypeScript](https://effectivetypescript.com/)
- [Architecture Decision Records](https://adr.github.io/)
- [Specification by Example](https://www.manning.com/books/specification-by-example)

---

**Ready to continue?** Check `PROGRESS.md` for next steps!
