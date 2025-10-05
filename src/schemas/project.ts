/**
 * Project Schema
 *
 * Zod schema for portfolio project frontmatter validation.
 *
 * Based on: docs/API_SPEC.md Section 1.2
 */

import { z } from 'zod';

/**
 * Zod schema for project entries
 *
 * Validates portfolio project metadata
 *
 * @example Valid frontmatter:
 * ```yaml
 * ---
 * title: "E-commerce Platform"
 * description: "Full-stack online store with payment processing"
 * date: 2024-12-01
 * image: "/projects/ecommerce.jpg"
 * imageAlt: "Screenshot of e-commerce homepage"
 * technologies: ["React", "Node.js", "PostgreSQL", "Stripe"]
 * demoUrl: "https://demo.example.com"
 * githubUrl: "https://github.com/user/project"
 * featured: true
 * ---
 * ```
 */
export const projectSchema = z.object({
  /**
   * Project name/title
   */
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),

  /**
   * Project description (what it does)
   *
   * Longer than blog description (up to 300 chars)
   */
  description: z
    .string()
    .min(10, 'Description too short')
    .max(300, 'Description too long (max 300 chars)'),

  /**
   * Project completion/publication date
   */
  date: z.coerce.date(),

  /**
   * Project thumbnail/screenshot
   *
   * Required (unlike blog heroImage which is optional)
   * Every project should have a visual
   */
  image: z.string(),

  /**
   * Alt text for project image
   *
   * Required for accessibility
   */
  imageAlt: z.string(),

  /**
   * Technologies used in the project
   *
   * Array of tech stack items
   * Example: ["React", "TypeScript", "Tailwind CSS"]
   *
   * Validation: At least 1 technology required
   */
  technologies: z.array(z.string()).min(1, 'At least one technology is required'),

  /**
   * Live demo URL (optional)
   *
   * Link to working deployment
   * Must be valid URL if provided
   */
  demoUrl: z.string().url('Must be a valid URL').optional(),

  /**
   * GitHub repository URL (optional)
   *
   * Link to source code
   * Must be valid URL if provided
   */
  githubUrl: z.string().url('Must be a valid URL').optional(),

  /**
   * Whether project is featured on homepage
   */
  featured: z.boolean().default(false),
});

/**
 * Infer TypeScript type from schema
 */
export type Project = z.infer<typeof projectSchema>;
