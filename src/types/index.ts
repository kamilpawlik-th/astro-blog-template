/**
 * Type Exports - Central Type Import Location
 *
 * This file re-exports all types from one place for convenient importing.
 * Instead of importing from multiple files, you can import everything from here.
 *
 * Based on: docs/API_SPEC.md Section 7
 *
 * TypeScript Learning Notes:
 * - `export type * from` re-exports only types (no runtime code)
 * - This creates a single import source for the entire codebase
 * - Makes imports cleaner: `import type { BlogPost, TagWithCount } from '@/types'`
 * - Instead of: `import type { BlogPost } from '@/types/domain'`
 *               `import type { TagWithCount } from '@/types/props'`
 */

// Re-export all domain types
export type * from './domain';

// Re-export all component props types
export type * from './props';

// Re-export all utility types
export type * from './utils';

// Re-export all error types
export type * from './errors';

// Re-export schema-inferred types
// Note: These come from Zod schemas but we export them here for convenience
export type { BlogPost } from '../schemas/blog';
export type { Project } from '../schemas/project';
