# ADR-002: Content Management Strategy

**Status**: Accepted
**Date**: 2025-10-05
**Decision Makers**: Development Team
**Related**: TECHNICAL_SPEC.md Section 13

## Context

We need a content management approach for blog posts and portfolio projects. The solution should:
- Support markdown for easy authoring
- Provide type safety for metadata
- Enable version control (Git)
- Allow previewing before publishing
- Scale to 100+ posts

### Candidates Considered

1. **Astro Content Collections** - Built-in type-safe content
2. **External CMS** (Contentful, Sanity) - Headless CMS
3. **Manual File Parsing** - Custom solution with gray-matter
4. **MDX + File System** - MDX without validation
5. **Database** (SQLite, Postgres) - Relational storage

## Decision

**We will use Astro Content Collections** with Zod schema validation.

## Rationale

### Why Content Collections Win

#### 1. Type Safety with Zod

```typescript
// Define schema once
const blogSchema = z.object({
  title: z.string().min(1).max(100),
  pubDate: z.coerce.date(),
  tags: z.array(z.string()).min(1).max(5),
});

// Infer TypeScript type
export type BlogPost = z.infer<typeof blogSchema>;

// Content Collections uses this for validation
export const collections = {
  blog: defineCollection({ schema: blogSchema })
};
```

**Benefits**:
- Compile-time errors for invalid frontmatter
- Autocomplete for all fields in IDE
- Runtime validation prevents bad data
- Self-documenting schema

#### 2. Developer Experience

**Adding a new post**:
1. Create `src/content/blog/my-post.md`
2. Add frontmatter (with autocomplete!)
3. Write markdown
4. Done - Astro validates and builds

**Error messages** are helpful:
```
Error: Invalid frontmatter in src/content/blog/bad-post.md
- tags: Expected array, received string
- pubDate: Invalid date format
```

#### 3. Version Control

All content lives in Git:
- Full history of changes
- Branching for drafts
- Pull request reviews for posts
- Easy rollback if needed

**vs CMS**: No external service, no API calls at build time

#### 4. Performance

**Build-time processing**:
- All markdown parsed at build time
- No runtime parsing overhead
- Static JSON for content queries
- No database connections

**Query API is simple**:
```typescript
const posts = await getCollection('blog');
const filteredPosts = posts.filter(p => p.data.tags.includes('astro'));
```

#### 5. Portability

Markdown files are **framework-agnostic**:
- Can migrate to Next.js, Remix, etc.
- Content isn't locked to Astro
- Human-readable format

### Trade-offs & Limitations

#### Cons of Content Collections

1. **No GUI for non-technical users**
   - **Mitigation**: This is a personal blog, only I write content
   - **Future**: Could add Decap CMS (formerly Netlify CMS) later

2. **Requires git commit to publish**
   - **Mitigation**: Acceptable for personal blog workflow
   - **Alternative**: Deploy preview URLs for draft review

3. **No real-time collaboration**
   - **Mitigation**: Not needed for solo author

#### Why NOT External CMS?

**Headless CMS (Contentful, Sanity)**:
- ❌ Additional cost ($0-$99/month)
- ❌ API dependency (build fails if API down)
- ❌ More complex auth setup
- ❌ Vendor lock-in
- ❌ Overkill for personal blog

**When to use CMS**: Multi-author teams, non-technical editors

#### Why NOT Manual Parsing?

```typescript
// Manual approach (more code, no validation)
const files = await fs.readdir('posts');
const posts = await Promise.all(
  files.map(async (file) => {
    const content = await fs.readFile(file);
    const { data, content } = matter(content); // gray-matter
    return { ...data, body: content }; // No type safety!
  })
);
```

**Problems**:
- No compile-time type checking
- Manual validation logic
- More boilerplate code
- Easier to introduce bugs

#### Why NOT Database?

**Database (SQLite, Postgres)**:
- ❌ Requires migration management
- ❌ Need seeding scripts
- ❌ Less portable content
- ❌ Can't review content changes in Git diffs

**When to use**: Dynamic content, user-generated content

## Consequences

### Positive
- ✅ Type-safe content queries
- ✅ Excellent DX (autocomplete, validation)
- ✅ Version-controlled content
- ✅ Fast builds (no API calls)
- ✅ Portable markdown

### Negative
- ⚠️ No GUI for content editing
- ⚠️ Must rebuild to publish changes
- ⚠️ Learning curve for frontmatter syntax

### Neutral
- 🔄 Can add CMS later via adapters (Decap CMS, Tina CMS)
- 🔄 Can migrate to database if scaling needs change

## Implementation

### Directory Structure
```
src/content/
├── config.ts          # Collection definitions
├── blog/              # Blog posts
│   ├── post-1.md
│   ├── post-2.mdx
│   └── images/        # Co-located images
│       └── hero.jpg
└── projects/          # Portfolio projects
    ├── project-1.md
    └── project-2.md
```

### Content Configuration
```typescript
// src/content/config.ts
import { defineCollection, z } from 'astro:content';
import { blogSchema } from '@/schemas/blog';
import { projectSchema } from '@/schemas/project';

export const collections = {
  blog: defineCollection({ schema: blogSchema }),
  projects: defineCollection({ schema: projectSchema }),
};
```

### Example Blog Post
```markdown
---
title: "Getting Started with Astro"
description: "Learn how to build fast websites with Astro"
pubDate: 2025-01-15
tags: ["astro", "typescript"]
category: tutorial
featured: true
---

## Introduction

Content goes here...
```

### Querying Content
```typescript
import { getCollection, getEntry } from 'astro:content';

// Get all published posts
const posts = await getCollection('blog', ({ data }) => {
  return data.draft !== true;
});

// Get single post
const post = await getEntry('blog', 'my-post-slug');
```

## Validation

### Success Metrics
- [ ] Adding new post takes < 5 minutes
- [ ] Invalid frontmatter caught at build time
- [ ] IDE autocomplete works for all fields
- [ ] No runtime errors from malformed content

### Reversal Criteria
We would reconsider if:
- Multiple non-technical authors need to contribute
- Real-time collaboration becomes necessary
- Content volume exceeds 1000+ posts (build time concerns)

## Related Decisions
- [ADR-001: Why Astro Framework](./001-why-astro.md)
- [ADR-004: Type System Design](./004-type-system.md)

## References
- [Astro Content Collections Docs](https://docs.astro.build/en/guides/content-collections/)
- [Zod Documentation](https://zod.dev/)
- [Headless CMS Comparison](https://jamstack.org/headless-cms/)

## Future Enhancements

Possible additions without changing core strategy:
- **Decap CMS**: Git-based CMS UI for non-technical editing
- **Obsidian**: Use Obsidian as markdown editor
- **MDX Components**: Embed interactive components in posts
- **Content Search**: Add Pagefind or Algolia
