---
title: "Understanding Astro Content Collections"
description: "Master Astro Content Collections for type-safe content management. Learn how to use Zod schemas, organize content, and build powerful queries."
pubDate: 2024-12-28
tags: ["astro", "content-collections", "zod"]
category: article
featured: false
author: "Your Name"
draft: false
---

## What are Content Collections?

Content Collections is Astro's built-in solution for managing content like blog posts, documentation, and product listings. It provides:

- **Type safety** with Zod schema validation
- **Organized content** in predictable directories
- **Build-time validation** that catches errors early
- **Type inference** for perfect TypeScript autocomplete

Think of it as a mini CMS built into your project, without the complexity of a headless CMS.

## Why Not Just Use Markdown Files?

You *could* just put markdown files in `src/pages/blog/` and let Astro render them. But you'd lose:

```typescript
// Without Content Collections - no type safety
const posts = await Astro.glob('../pages/blog/*.md');
posts[0].frontmatter.title; // string | undefined - who knows?
posts[0].frontmatter.pubDate; // string - needs manual parsing

// With Content Collections - full type safety
const posts = await getCollection('blog');
posts[0].data.title; // string - guaranteed to exist!
posts[0].data.pubDate; // Date - already parsed!
```

Content Collections give you compile-time guarantees about your content structure.

## Setting Up Content Collections

### Step 1: Create Directory Structure

Astro expects content in `src/content/`:

```
src/
└── content/
    ├── blog/           # Blog posts
    │   ├── post-1.md
    │   └── post-2.md
    └── projects/       # Portfolio projects
        └── project-1.md
```

Each subdirectory becomes a collection.

### Step 2: Define Schema

Create `src/content/config.ts`:

```typescript
import { defineCollection, z } from 'astro:content';

// Define what fields blog posts must have
const blogSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(10).max(160),
  pubDate: z.coerce.date(), // Auto-converts string to Date!
  tags: z.array(z.string()).min(1).max(5),
  category: z.enum(['tutorial', 'article', 'project', 'thoughts']),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
});

const blog = defineCollection({
  type: 'content', // Markdown/MDX files
  schema: blogSchema,
});

export const collections = { blog };
```

### Step 3: Create Content

Write a blog post in `src/content/blog/first-post.md`:

```markdown
---
title: "My First Post"
description: "This is my first blog post using Content Collections"
pubDate: 2025-01-20
tags: ["astro", "blogging"]
category: article
draft: false
featured: true
---

## Hello World

This is the content of my post!
```

If frontmatter is invalid, Astro shows an error at build time:

```
[ERROR] Invalid frontmatter in src/content/blog/first-post.md
  - title: String must contain at least 1 character(s)
  - tags: Required
```

No more runtime surprises!

## Querying Content Collections

### Get All Entries

```typescript
import { getCollection } from 'astro:content';

const allPosts = await getCollection('blog');
// Type: CollectionEntry<'blog'>[]
```

### Filter Entries

```typescript
// Get only published posts
const publishedPosts = await getCollection('blog', ({ data }) => {
  return !data.draft;
});

// Get featured posts
const featuredPosts = await getCollection('blog', ({ data }) => {
  return data.featured === true;
});

// Get posts by tag
const astroPosts = await getCollection('blog', ({ data }) => {
  return data.tags.includes('astro');
});
```

### Get Single Entry

```typescript
import { getEntry } from 'astro:content';

const post = await getEntry('blog', 'first-post');
// Type: CollectionEntry<'blog'> | undefined

if (post) {
  const { Content } = await post.render();
  // Render the markdown content
}
```

### Sort Entries

```typescript
const sortedPosts = allPosts.sort(
  (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
);
```

Notice `pubDate` is a `Date` object, not a string! Zod's `z.coerce.date()` handles the conversion.

## Type Inference

The magic of Content Collections is type inference. TypeScript knows **exactly** what fields exist:

```typescript
const posts = await getCollection('blog');

posts[0].data.title; // ✅ string
posts[0].data.pubDate; // ✅ Date
posts[0].data.category; // ✅ 'tutorial' | 'article' | 'project' | 'thoughts'
posts[0].data.invalidField; // ❌ TypeScript error!
```

Your editor provides perfect autocomplete:

```typescript
posts[0].data. // Autocomplete shows: title, description, pubDate, tags, etc.
```

## Advanced Schema Features

### Optional Fields

```typescript
const blogSchema = z.object({
  title: z.string(),
  image: z.string().optional(), // May not be present
  updatedDate: z.coerce.date().optional(),
});
```

### Default Values

```typescript
const blogSchema = z.object({
  title: z.string(),
  draft: z.boolean().default(false), // Defaults to false if not provided
  tags: z.array(z.string()).default([]), // Defaults to empty array
});
```

### Custom Validation

```typescript
const blogSchema = z.object({
  title: z.string().min(1).max(100),
  slug: z.string().regex(/^[a-z0-9-]+$/, {
    message: 'Slug must be lowercase alphanumeric with hyphens',
  }),
  estimatedMinutes: z.number().int().positive().max(60),
});
```

### References Between Collections

```typescript
import { defineCollection, z, reference } from 'astro:content';

const authors = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    bio: z.string(),
  }),
});

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    author: reference('authors'), // Reference to authors collection!
  }),
});

export const collections = { blog, authors };
```

Now you can reference authors:

```markdown
---
title: "My Post"
author: john-doe # References src/content/authors/john-doe.json
---
```

## Rendering Content

### In Astro Pages

```astro
---
import { getCollection } from 'astro:content';

const posts = await getCollection('blog');
const sortedPosts = posts.sort(
  (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
);
---

<h1>Blog Posts</h1>
{sortedPosts.map(post => (
  <article>
    <h2><a href={`/blog/${post.slug}`}>{post.data.title}</a></h2>
    <p>{post.data.description}</p>
    <time datetime={post.data.pubDate.toISOString()}>
      {post.data.pubDate.toLocaleDateString()}
    </time>
  </article>
))}
```

### Individual Post Pages

```astro
---
// src/pages/blog/[...slug].astro
import { getCollection } from 'astro:content';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map(post => ({
    params: { slug: post.slug },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await post.render();
---

<article>
  <h1>{post.data.title}</h1>
  <p>{post.data.description}</p>
  <Content />
</article>
```

## Content Collections vs CMS

### When to Use Content Collections

✅ Perfect for:
- Personal blogs
- Documentation sites
- Portfolio projects
- Small team blogs (<5 authors)

**Why?** Content lives with code in git. Version controlled, no database needed.

### When to Use a CMS

Consider headless CMS if you need:
- Non-technical content editors
- Large teams (10+ authors)
- Scheduled publishing
- Workflow approvals
- Media library with transforms

## Performance Benefits

Content Collections are processed at **build time**:

```typescript
// This runs during BUILD, not on every request
const posts = await getCollection('blog');
const processed = posts.map(post => ({
  ...post,
  readingTime: calculateReadingTime(post.body),
}));
```

Result: Zero runtime overhead. Everything is pre-rendered HTML.

## Combining with MDX

Enable MDX for enhanced markdown:

```bash
npm install @astrojs/mdx
```

```typescript
// astro.config.mjs
import mdx from '@astrojs/mdx';

export default defineConfig({
  integrations: [mdx()],
});
```

Now use `.mdx` files with JSX:

```mdx
---
title: "Interactive Post"
---

import Counter from '@/components/Counter.tsx';

## Try This Counter

<Counter client:load />

Mix markdown and components!
```

## Migration from Other Systems

### From WordPress

1. Export posts to markdown (use WordPress to Markdown tools)
2. Create schema matching your post structure
3. Place markdown files in `src/content/blog/`
4. Astro validates and builds

### From Next.js + MDX

1. Move content from `posts/` to `src/content/blog/`
2. Add `config.ts` with Zod schema
3. Replace `fs.readFile` with `getCollection`
4. Enjoy build-time validation!

## Best Practices

### 1. Validate Everything

Don't use optional fields unless truly optional:

```typescript
// ❌ Too lenient
const schema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
});

// ✅ Be strict
const schema = z.object({
  title: z.string().min(1, 'Title required'),
  description: z.string().min(10, 'Description too short'),
});
```

### 2. Use Enums for Categories

Prevents typos:

```typescript
category: z.enum(['tutorial', 'article', 'project']), // Only these values allowed
```

### 3. Coerce Dates

Always use `z.coerce.date()` for dates:

```typescript
pubDate: z.coerce.date(), // Converts '2025-01-20' string to Date object
```

### 4. Set Sensible Defaults

```typescript
draft: z.boolean().default(false),
tags: z.array(z.string()).default([]),
```

## Conclusion

Astro Content Collections bring **type safety** and **validation** to content management without the complexity of a CMS.

Key takeaways:
- Define schemas with Zod for validation
- Get automatic TypeScript type inference
- Catch content errors at build time
- Query content with type-safe APIs

For personal blogs and documentation sites, Content Collections are the perfect balance of simplicity and power.

Ready to build your content-driven site? Start with Content Collections! 📝
