/**
 * Content Collections Configuration
 *
 * Defines content collections for the blog.
 * Collections provide type-safe, validated content management.
 *
 * Based on: docs/ADR/002-content-strategy.md
 *
 * TypeScript Learning Notes:
 * - Content Collections use Zod schemas for validation
 * - Types are automatically inferred from schemas
 * - This gives us compile-time AND runtime type safety!
 */

import { defineCollection } from 'astro:content';
import { blogSchema } from '../schemas/blog';
import { projectSchema } from '../schemas/project';

/**
 * Blog collection
 *
 * Contains all blog posts as .md or .mdx files
 * Each post's frontmatter is validated against blogSchema
 *
 * Location: src/content/blog/*.md
 */
const blog = defineCollection({
  type: 'content', // 'content' means markdown/MDX files
  schema: blogSchema,
});

/**
 * Projects collection
 *
 * Contains portfolio projects as .md files
 * Each project's frontmatter is validated against projectSchema
 *
 * Location: src/content/projects/*.md
 */
const projects = defineCollection({
  type: 'content',
  schema: projectSchema,
});

/**
 * Export all collections
 *
 * Astro will automatically:
 * 1. Scan the src/content/ directory
 * 2. Find files in blog/ and projects/
 * 3. Validate frontmatter with schemas
 * 4. Generate TypeScript types
 * 5. Provide type-safe getCollection() API
 */
export const collections = {
  blog,
  projects,
};
