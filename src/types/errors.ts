/**
 * Custom Error Types
 *
 * Define custom error classes for better error handling.
 * Custom errors make it easier to catch and handle specific error scenarios.
 *
 * Based on: docs/API_SPEC.md Section 5
 *
 * TypeScript Learning Notes:
 * - `extends Error` means this is a special type of Error
 * - Custom errors can have additional properties
 * - Using custom errors makes error handling more specific:
 *   try { ... } catch (error) {
 *     if (error instanceof ContentNotFoundError) {
 *       // Handle missing content specifically
 *     }
 *   }
 */

/**
 * Error thrown when requested content is not found
 *
 * Used when:
 * - Blog post slug doesn't exist
 * - Project not found
 * - Tag has no posts
 *
 * @example
 * ```typescript
 * const post = await getPostBySlug('nonexistent');
 * if (!post) {
 *   throw new ContentNotFoundError('nonexistent');
 * }
 * ```
 */
export class ContentNotFoundError extends Error {
  constructor(slug: string) {
    super(`Content not found: ${slug}`);
    this.name = 'ContentNotFoundError';
  }
}

/**
 * Error thrown when content validation fails
 *
 * Used when:
 * - Zod schema validation fails
 * - Frontmatter is malformed
 * - Required fields are missing
 *
 * @example
 * ```typescript
 * const result = blogSchema.safeParse(frontmatter);
 * if (!result.success) {
 *   throw new ValidationError(result.error.message);
 * }
 * ```
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
