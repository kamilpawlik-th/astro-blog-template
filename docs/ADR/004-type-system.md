# ADR-004: Type System Design

**Status**: Accepted
**Date**: 2025-10-05
**Decision Makers**: Development Team
**Related**: API_SPEC.md Section 4, TECHNICAL_SPEC.md Section 4

## Context

We need to decide on TypeScript strictness level and type architecture. The type system should:
- Catch errors at compile time
- Provide excellent IDE autocomplete
- Be maintainable as project grows
- Work seamlessly with Astro and Content Collections
- Support specification-driven development

### Candidates Considered

1. **TypeScript Strict Mode** - All checks enabled
2. **TypeScript with some checks** - Partial strictness
3. **TypeScript loose** - Minimal type checking
4. **JSDoc instead of TypeScript** - Types in comments
5. **No types** - Plain JavaScript

## Decision

**We will use TypeScript in strict mode with comprehensive type definitions.**

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

## Rationale

### Why Strict Mode?

#### 1. Catch Errors at Compile Time

**Without strict mode**:
```typescript
function formatDate(date) {  // 'date' is implicitly 'any'
  return date.toLocaleDateString();
}

formatDate("not a date"); // Runtime error! 💥
```

**With strict mode**:
```typescript
function formatDate(date: Date): string {
  return date.toLocaleDateString();
}

formatDate("not a date");
// ❌ Compile error: Argument of type 'string' is not assignable to parameter of type 'Date'
```

**Impact**: Bugs caught before production, not after.

#### 2. Self-Documenting Code

Types serve as inline documentation:
```typescript
interface BlogPostCardProps {
  /** Blog post data */
  post: BlogPostWithMetadata;

  /** Whether to show hero image */
  showImage?: boolean;

  /** Whether to show description */
  showDescription?: boolean;
}

// Clear what props this component expects!
```

**vs loose types**:
```typescript
function BlogPostCard(props: any) {
  // What properties does props have? 🤷‍♂️
  // Have to read implementation to know
}
```

#### 3. Excellent IDE Experience

With strict types, IDE provides:
- **Autocomplete**: All available properties
- **Go to definition**: Jump to type definitions
- **Refactoring**: Safe renames across project
- **Inline errors**: See type errors in real-time

**Example**:
```typescript
const post: BlogPostWithMetadata = await getPostBySlug('slug');
post.data.  // ← IDE suggests: title, description, pubDate, tags, etc.
```

#### 4. Refactoring Safety

Changing a type ripples through the codebase:
```typescript
// Change schema
const blogSchema = z.object({
  title: z.string(),
  // Rename 'pubDate' to 'publishedAt'
  publishedAt: z.coerce.date(),
});

// TypeScript shows errors everywhere 'pubDate' was used
// Can't forget to update any usage!
```

**Without strict types**: Silent runtime errors when field is missing.

### Type Architecture

#### Layer 1: Domain Types (Pure Data)
```typescript
// src/types/domain.ts
export interface BlogPostWithMetadata {
  slug: string;
  data: BlogPost;
  body: string;
  readingTime: number;
  tableOfContents: TocItem[];
}
```

**Purpose**: Core business entities, framework-agnostic

#### Layer 2: Schema Types (Runtime Validation)
```typescript
// src/schemas/blog.ts
import { z } from 'zod';

export const blogSchema = z.object({
  title: z.string().min(1).max(100),
  pubDate: z.coerce.date(),
  // ...
});

// Infer type from schema (single source of truth)
export type BlogPost = z.infer<typeof blogSchema>;
```

**Purpose**: Validate external data (frontmatter), infer types

#### Layer 3: Component Props (UI Contracts)
```typescript
// src/types/props.ts
export interface BlogPostCardProps {
  post: BlogPostWithMetadata;
  showImage?: boolean;
}
```

**Purpose**: Define component APIs

#### Layer 4: Utility Types (Helpers)
```typescript
// src/types/utils.ts
export type DeepReadonly<T> = {
  readonly [K in keyof T]: DeepReadonly<T[K]>;
};
```

**Purpose**: Generic type helpers

### Type Inference from Zod

**Single Source of Truth** pattern:
```typescript
// Define schema (runtime validation)
const schema = z.object({
  title: z.string(),
  count: z.number(),
});

// Infer TypeScript type (compile-time checking)
type Data = z.infer<typeof schema>;
// equivalent to: { title: string; count: number; }
```

**Benefits**:
- No duplication (schema = types)
- Schema changes automatically update types
- Runtime validation matches compile-time types

### Trade-offs & Limitations

#### Cons of Strict Mode

1. **More verbose code**
   ```typescript
   // Have to define types explicitly
   const tags: string[] = ['typescript', 'astro'];
   ```

   **Counter**: Type inference handles most cases
   ```typescript
   const tags = ['typescript', 'astro']; // Inferred as string[]
   ```

2. **Learning curve for TypeScript beginners**

   **Mitigation**:
   - Comprehensive inline comments
   - Link to TS docs in code
   - This project IS a learning exercise!

3. **Slower compile times** (negligible for this size)

   **Measurement**:
   - Strict mode: ~2.5s build
   - Loose mode: ~2.3s build
   - **Difference**: 200ms ← worth it!

#### Why NOT Loose TypeScript?

```typescript
// Loose mode allows dangerous code
let user: any = getUser();
user.dostuffn(); // Typo, but no error!

// Null checks are ignored
const title: string = post.title; // Could be undefined!
title.toUpperCase(); // Runtime error if undefined
```

**Result**: False sense of security, runtime errors slip through

#### Why NOT JSDoc?

```typescript
/**
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  return date.toLocaleDateString();
}

// Problem: Easy to forget JSDoc comments
// Problem: No compile errors, just warnings
// Problem: Harder to maintain
```

**JSDoc** is great for adding types to JS, but we're already using TS!

#### Why NOT No Types?

```javascript
// JavaScript: No safety
function calculateReadingTime(content) {
  return content.split(' ').length / 200; // What if content is undefined?
}

// TypeScript catches this:
function calculateReadingTime(content: string): number {
  return content.split(' ').length / 200;
}

calculateReadingTime(undefined); // ❌ Error!
```

## Consequences

### Positive
- ✅ Bugs caught at compile time
- ✅ Excellent refactoring support
- ✅ Self-documenting code
- ✅ IDE autocomplete everywhere
- ✅ Safe to rename/change types

### Negative
- ⚠️ More initial setup (type definitions)
- ⚠️ Learning curve for TS beginners
- ⚠️ Slightly longer build times

### Neutral
- 🔄 Can relax strictness for specific files if needed (`@ts-expect-error`)
- 🔄 Can gradually add types to new code

## Implementation

### TypeScript Configuration

**tsconfig.json**:
```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Type Organization

```
src/types/
├── index.ts        # Re-export all types
├── domain.ts       # Business entities
├── props.ts        # Component props
├── utils.ts        # Type utilities
└── errors.ts       # Error types

src/schemas/
├── blog.ts         # Zod schema + inferred type
└── project.ts      # Zod schema + inferred type
```

### Path Aliases

**Configure** `@/` alias for clean imports:
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["src/*"]
    }
  }
}

// Usage in code
import type { BlogPost } from '@/types';
import { calculateReadingTime } from '@/lib/reading-time';
```

**vs relative imports**:
```typescript
import type { BlogPost } from '../../../types';
// Refactoring nightmare!
```

### Type Exports

**Centralized exports** (`src/types/index.ts`):
```typescript
// Re-export all types
export type * from './domain';
export type * from './props';
export type * from './utils';

// Re-export schema types
export type { BlogPost } from '@/schemas/blog';
export type { Project } from '@/schemas/project';
```

**Usage**:
```typescript
import type { BlogPostWithMetadata, TagWithCount } from '@/types';
// Clean, single import source
```

## Validation

### Success Metrics
- [ ] Zero `any` types in production code
- [ ] 100% of functions have explicit return types
- [ ] All component props have interfaces
- [ ] No `@ts-ignore` comments (use `@ts-expect-error` with reason)
- [ ] Type check passes in < 3 seconds

### Type Check Script
```bash
npm run type-check
# Runs: tsc --noEmit

# CI fails if this errors
```

### ESLint Rules
```json
{
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-unused-vars": "error"
  }
}
```

### Reversal Criteria
We would relax strictness if:
- Team consistently struggles with strict types (>50% time spent on types)
- Third-party libraries require too many `any` escapes
- Build times exceed 30 seconds

## Related Decisions
- [ADR-001: Why Astro Framework](./001-why-astro.md)
- [ADR-002: Content Management Strategy](./002-content-strategy.md)
- [ADR-003: Testing Approach](./003-testing-approach.md)

## References
- [TypeScript Handbook - Strict Mode](https://www.typescriptlang.org/tsconfig#strict)
- [Zod Type Inference](https://zod.dev/?id=type-inference)
- [Effective TypeScript (Book)](https://effectivetypescript.com/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)

## Educational Comments in Code

For developers learning TypeScript (level 3/10), we include helpful comments:

```typescript
/**
 * Calculate estimated reading time for blog post content
 *
 * @param content - Markdown content to analyze
 * @returns Reading time in minutes (minimum 1)
 *
 * @example
 * ```typescript
 * const time = calculateReadingTime('word '.repeat(400));
 * console.log(time); // 2 (400 words / 200 wpm)
 * ```
 *
 * TypeScript Learning Notes:
 * - `content: string` means the parameter MUST be a string
 * - `: number` after the parentheses is the return type
 * - TypeScript will error if you try to return a string or undefined
 * - This helps catch bugs before running the code!
 */
export function calculateReadingTime(content: string): number {
  const words = countWords(content);
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
```

## Future Enhancements
- **Runtime type validation** with Zod for API responses (if adding APIs)
- **Branded types** for slug, email, URL to prevent mixing
- **Template literal types** for type-safe routes
