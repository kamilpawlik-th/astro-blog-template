---
title: "Getting Started with Astro and TypeScript"
description: "Learn how to build fast, type-safe websites with Astro and TypeScript. A comprehensive guide for developers looking to create modern web applications."
pubDate: 2025-01-15
tags: ["astro", "typescript", "web-development", "tutorial"]
category: tutorial
featured: true
author: "Your Name"
draft: false
---

## Introduction

Astro is a modern web framework that helps you build faster websites with less client-side JavaScript. Combined with TypeScript, it provides an excellent developer experience with type safety and better tooling.

In this tutorial, you'll learn the fundamentals of building a blog with Astro and TypeScript.

## Why Choose Astro?

### Performance First

Astro ships zero JavaScript by default. This means your pages load incredibly fast because there's no hydration overhead. JavaScript is only added when you explicitly need interactivity.

```typescript
// This component renders to pure HTML
interface Props {
  title: string;
  description: string;
}

const { title, description } = Astro.props;
```

### Islands Architecture

Astro pioneered the "Islands Architecture" pattern, where you can mix static and dynamic content. Interactive components (islands) are isolated and can use any framework you want.

```astro
---
import Header from '@/components/Header.astro';
import Counter from '@/components/Counter.tsx'; // React component
---

<Header />
<Counter client:load />
```

### Content Collections

Content Collections provide type-safe, validated content management with Zod schemas. No need for external CMS for simple blogs!

## Setting Up Your First Project

### Prerequisites

Before we begin, make sure you have:

- Node.js 18+ installed
- Basic knowledge of TypeScript
- A code editor (VS Code recommended)

### Installation Steps

Create a new Astro project with TypeScript support:

```bash
npm create astro@latest my-blog -- --template blog --typescript strict
cd my-blog
npm install
```

This command:
1. Creates a new directory called `my-blog`
2. Uses the official blog template
3. Configures TypeScript in strict mode
4. Installs all dependencies

### Project Structure

Your new project has this structure:

```
my-blog/
├── src/
│   ├── content/        # Content Collections (blog posts)
│   ├── layouts/        # Page layouts
│   ├── components/     # Reusable components
│   ├── pages/          # File-based routing
│   └── types/          # TypeScript types
├── public/             # Static assets
└── astro.config.mjs    # Astro configuration
```

## Creating Your First Blog Post

Content Collections use markdown files with frontmatter. Create a new file in `src/content/blog/`:

```markdown
---
title: "My First Post"
description: "This is my first blog post"
pubDate: 2025-01-20
tags: ["astro", "blogging"]
category: article
---

## Hello World

This is my first blog post using Astro!
```

### Defining the Schema

Define a Zod schema for type safety:

```typescript
import { z, defineCollection } from 'astro:content';

const blogSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(10).max(160),
  pubDate: z.coerce.date(),
  tags: z.array(z.string()).min(1).max(5),
  category: z.enum(['tutorial', 'article', 'project', 'thoughts']),
});

export const collections = {
  blog: defineCollection({
    type: 'content',
    schema: blogSchema,
  }),
};
```

This schema ensures all blog posts have valid frontmatter. Invalid posts will cause build-time errors!

## Type-Safe Content Access

Access your content with full TypeScript support:

```typescript
import { getCollection } from 'astro:content';

// Get all blog posts
const allPosts = await getCollection('blog');

// Filter published posts
const publishedPosts = allPosts.filter(post => !post.data.draft);

// Sort by date
const sortedPosts = publishedPosts.sort(
  (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
);
```

TypeScript knows the exact shape of `post.data` thanks to Zod schema inference!

## Adding Interactivity

When you need client-side JavaScript, use the `client:*` directives:

```astro
---
import Counter from '@/components/Counter.tsx';
---

<!-- Load on page load -->
<Counter client:load />

<!-- Load when visible -->
<Counter client:visible />

<!-- Load when idle -->
<Counter client:idle />
```

## Next Steps

Now that you understand the basics:

1. **Explore Content Collections** - Add categories, authors, and related posts
2. **Add Tailwind CSS** - Style your blog with utility classes
3. **Implement Search** - Create a client-side search feature
4. **Deploy** - Host on Vercel, Netlify, or Cloudflare Pages

## Conclusion

Astro with TypeScript provides an excellent foundation for building modern, performant websites. The combination of zero-JS-by-default, Content Collections, and full type safety makes it ideal for blogs, portfolios, and documentation sites.

Happy coding! 🚀
