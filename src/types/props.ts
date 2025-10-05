/**
 * Component Props Types
 *
 * This file defines TypeScript interfaces for component props.
 * Every Astro component should have its props defined here for type safety.
 *
 * Based on: docs/COMPONENT_SPEC.md and docs/API_SPEC.md Section 2.2
 *
 * TypeScript Learning Notes:
 * - Component props are the "inputs" to a component
 * - Defining props with TypeScript prevents passing wrong data types
 * - `?` means optional property (component can work without it)
 * - `import type` is used for type-only imports (no runtime code)
 */

import type { BlogPostWithMetadata, TagWithCount, PaginationMeta, TocItem } from './domain';

/**
 * Props for BlogPostCard component
 *
 * Displays a preview card for a blog post in lists
 *
 * @see src/components/blog/BlogPostCard.astro
 * @see docs/COMPONENT_SPEC.md Section 2.1
 */
export interface BlogPostCardProps {
  /** Blog post data to display */
  post: BlogPostWithMetadata;

  /** Whether to show the hero image (default: true) */
  showImage?: boolean;

  /** Whether to show the post description/excerpt (default: true) */
  showDescription?: boolean;

  /** Custom CSS classes to add to the card */
  class?: string;
}

/**
 * Props for BlogPostList component
 *
 * Displays a list of blog post cards with optional pagination
 *
 * @see src/components/blog/BlogPostList.astro
 * @see docs/COMPONENT_SPEC.md Section 2.2
 */
export interface BlogPostListProps {
  /** Array of blog posts to display */
  posts: BlogPostWithMetadata[];

  /** Pagination metadata (if paginating) */
  pagination?: PaginationMeta;

  /** Optional title for the list (e.g., "Recent Posts") */
  title?: string;

  /** Whether to show images on post cards (default: true) */
  showImages?: boolean;
}

/**
 * Props for BlogHeader component
 *
 * Displays post metadata at the top of a blog post
 * (title, date, author, reading time, tags)
 *
 * @see src/components/blog/BlogHeader.astro
 * @see docs/COMPONENT_SPEC.md Section 2.3
 */
export interface BlogHeaderProps {
  /** Blog post data */
  post: BlogPostWithMetadata;
}

/**
 * Props for TagList component
 *
 * Displays a list of tags with post counts
 *
 * @see src/components/blog/TagList.astro
 * @see docs/COMPONENT_SPEC.md Section 2.5
 */
export interface TagListProps {
  /** Array of tags with post counts */
  tags: TagWithCount[];

  /** Currently selected/active tag (if any) */
  selectedTag?: string;

  /** Display variant */
  variant?: 'default' | 'compact';
}

/**
 * Props for TableOfContents component
 *
 * Displays navigable table of contents for a blog post
 *
 * @see src/components/blog/TableOfContents.astro
 * @see docs/COMPONENT_SPEC.md Section 2.4
 */
export interface TableOfContentsProps {
  /** Table of contents items (nested structure) */
  items: TocItem[];

  /** Maximum heading depth to display (default: 3) */
  maxDepth?: number;
}

/**
 * Props for Pagination component
 *
 * Displays pagination controls (Previous/Next, page numbers)
 *
 * @see src/components/blog/Pagination.astro
 * @see docs/COMPONENT_SPEC.md Section 2.6
 */
export interface PaginationProps {
  /** Pagination metadata from paginated query */
  meta: PaginationMeta;
}

/**
 * Props for ThemeToggle component
 *
 * Interactive button to toggle between light/dark themes
 * NOTE: This is a client-side component (uses client:load directive)
 *
 * @see src/components/interactive/ThemeToggle.astro
 * @see docs/COMPONENT_SPEC.md Section 4.1
 */
export interface ThemeToggleProps {
  /** Initial theme preference (from localStorage or system) */
  initialTheme?: 'light' | 'dark';
}

/**
 * Props for SEO component (or BaseLayout for SEO meta tags)
 *
 * Defines all metadata needed for proper SEO
 *
 * TypeScript Learning Notes:
 * - Union types like `'website' | 'article'` mean "must be one of these exact strings"
 * - This prevents typos! Can't accidentally pass 'articel' (TypeScript error)
 */
export interface SEOProps {
  /** Page title (appears in browser tab and search results) */
  title: string;

  /** Page description for meta tags (150-160 chars recommended) */
  description: string;

  /** Canonical URL (prevents duplicate content issues) */
  canonicalUrl?: string;

  /** Open Graph image URL (for social media previews) */
  image?: string;

  /** Page type for Open Graph tags */
  type?: 'website' | 'article';

  /** Publication date (for article type) */
  pubDate?: Date;

  /** Article tags (for article type) */
  tags?: string[];
}

/**
 * Props for Navigation component
 *
 * Main site navigation menu
 *
 * @see src/components/layout/Navigation.astro
 * @see docs/COMPONENT_SPEC.md Section 1.4
 */
export interface NavigationProps {
  /** Current page path for highlighting active link */
  currentPath?: string;
}

/**
 * Props for Card component
 *
 * Generic container component with consistent styling
 *
 * @see src/components/base/Card.astro
 * @see docs/COMPONENT_SPEC.md Section 3.2
 */
export interface CardProps {
  /** Custom CSS classes */
  class?: string;

  /** Whether card should have hover effects (for clickable cards) */
  interactive?: boolean;
}

/**
 * Props for Button component
 *
 * Reusable button component
 *
 * @see src/components/base/Button.astro
 * @see docs/COMPONENT_SPEC.md Section 3.1
 */
export interface ButtonProps {
  /** Visual style variant */
  variant?: 'primary' | 'secondary' | 'ghost';

  /** Button size */
  size?: 'sm' | 'md' | 'lg';

  /** If provided, renders as link (<a>) instead of button */
  href?: string;

  /** Disabled state */
  disabled?: boolean;

  /** Custom CSS classes */
  class?: string;
}
