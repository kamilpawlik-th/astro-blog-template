/**
 * SEO Utilities
 *
 * Utilities for generating SEO metadata and structured data (JSON-LD).
 *
 * Based on: docs/API_SPEC.md Section 3.5
 * Tests: src/test/unit/seo.test.ts
 *
 * TypeScript Learning Notes:
 * - This module generates SEO-friendly metadata for pages
 * - Includes Open Graph tags for social media
 * - Includes JSON-LD structured data for search engines
 * - All metadata is type-safe with TypeScript interfaces
 */

import type { BlogPostWithMetadata } from '@/types/domain';
import { SITE_CONFIG } from './constants';

/**
 * SEO Meta Tag Configuration
 *
 * Contains all metadata needed for a page's <head> section
 */
export interface SEOMeta {
  // Basic meta tags
  title: string;
  description: string;
  canonical: string;
  author: string;
  keywords?: string;

  // Open Graph tags (for social media sharing)
  ogType: 'website' | 'article';
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogImage?: string;
  ogSiteName: string;

  // Article-specific Open Graph tags
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  articleAuthor?: string;
  articleSection?: string;
  articleTag?: string[];

  // Twitter Card tags
  twitterCard: 'summary' | 'summary_large_image';
  twitterTitle: string;
  twitterDescription: string;
  twitterImage?: string;
  twitterCreator?: string;
}

/**
 * Generate SEO metadata for a page
 *
 * Creates comprehensive SEO metadata including Open Graph and Twitter Card tags.
 *
 * @param options - Page metadata options
 * @returns Complete SEO metadata object
 *
 * @example
 * ```typescript
 * const meta = generateSEOMeta({
 *   title: 'Getting Started with Astro',
 *   description: 'Learn how to build fast websites with Astro',
 *   url: 'https://example.com/blog/getting-started',
 *   type: 'article',
 *   image: '/images/blog/astro.jpg',
 *   publishedTime: new Date('2025-01-15'),
 * });
 * ```
 *
 * TypeScript Learning Notes:
 * - Uses optional parameters with default values
 * - Returns a typed object with all required SEO fields
 * - Type parameter ensures type safety for dates and URLs
 */
export function generateSEOMeta(options: {
  title: string;
  description: string;
  url: string;
  type?: 'website' | 'article';
  image?: string;
  author?: string;
  publishedTime?: Date;
  modifiedTime?: Date;
  tags?: string[];
  section?: string;
}): SEOMeta {
  const {
    title,
    description,
    url,
    type = 'website',
    image,
    author = SITE_CONFIG.author,
    publishedTime,
    modifiedTime,
    tags,
    section,
  } = options;

  // Determine Twitter card type based on image presence
  const twitterCard = image ? 'summary_large_image' : 'summary';

  // Convert tags array to comma-separated keywords
  const keywords = tags ? tags.join(', ') : undefined;

  // Build SEO meta object
  const meta: SEOMeta = {
    // Basic meta tags
    title,
    description,
    canonical: url,
    author,
    keywords,

    // Open Graph tags
    ogType: type,
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogImage: image,
    ogSiteName: SITE_CONFIG.title,

    // Twitter Card tags
    twitterCard,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
  };

  // Add article-specific metadata if type is 'article'
  if (type === 'article') {
    meta.articlePublishedTime = publishedTime?.toISOString();
    meta.articleModifiedTime = modifiedTime?.toISOString();
    meta.articleAuthor = author;
    meta.articleSection = section;
    meta.articleTag = tags;
  }

  return meta;
}

/**
 * BlogPosting JSON-LD Schema
 *
 * Structured data for blog posts following Schema.org specification.
 * This helps search engines understand the content better.
 *
 * Spec: https://schema.org/BlogPosting
 */
export interface BlogPostingSchema {
  '@context': 'https://schema.org';
  '@type': 'BlogPosting';
  headline: string;
  description: string;
  author: {
    '@type': 'Person';
    name: string;
  };
  publisher: {
    '@type': 'Person';
    name: string;
  };
  datePublished: string;
  dateModified: string;
  mainEntityOfPage: {
    '@type': 'WebPage';
    '@id': string;
  };
  url: string;
  image?: string;
  keywords?: string;
  timeRequired?: string;
  articleSection?: string;
}

/**
 * Generate BlogPosting JSON-LD structured data
 *
 * Creates JSON-LD structured data for blog posts.
 * This improves SEO and helps search engines display rich snippets.
 *
 * @param post - Blog post with metadata
 * @param siteUrl - Base site URL (e.g., 'https://example.com')
 * @returns BlogPosting schema object
 *
 * @example
 * ```typescript
 * const schema = generateBlogPostingSchema(post, 'https://example.com');
 * // Use in HTML:
 * // <script type="application/ld+json">{JSON.stringify(schema)}</script>
 * ```
 *
 * TypeScript Learning Notes:
 * - Returns structured data that search engines can parse
 * - JSON-LD = JSON for Linking Data (a format for structured data)
 * - '@context' and '@type' are special JSON-LD fields
 * - Follows Schema.org BlogPosting specification
 */
export function generateBlogPostingSchema(
  post: BlogPostWithMetadata,
  siteUrl: string
): BlogPostingSchema {
  const { data, slug, readingTime } = post;

  // Construct full post URL
  const postUrl = `${siteUrl}/blog/${slug}`;

  // Construct full image URL if heroImage exists
  const imageUrl = data.heroImage
    ? data.heroImage.startsWith('http')
      ? data.heroImage
      : `${siteUrl}${data.heroImage}`
    : undefined;

  // Convert category to proper case for articleSection
  const articleSection = data.category
    ? data.category.charAt(0).toUpperCase() + data.category.slice(1)
    : 'Article';

  // Convert tags to comma-separated keywords
  const keywords = data.tags ? data.tags.join(', ') : '';

  // Format reading time as ISO 8601 duration (e.g., "PT5M" = 5 minutes)
  const timeRequired = `PT${readingTime}M`;

  // Use updatedDate if available, otherwise use pubDate
  const dateModified = ('updatedDate' in data && data.updatedDate)
    ? (data.updatedDate as Date).toISOString()
    : data.pubDate.toISOString();

  const schema: BlogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: data.title,
    description: data.description,
    author: {
      '@type': 'Person',
      name: data.author || SITE_CONFIG.author,
    },
    publisher: {
      '@type': 'Person',
      name: SITE_CONFIG.author,
    },
    datePublished: data.pubDate.toISOString(),
    dateModified,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    url: postUrl,
    image: imageUrl,
    keywords,
    timeRequired,
    articleSection,
  };

  return schema;
}

/**
 * Generate breadcrumb JSON-LD structured data
 *
 * Creates breadcrumb navigation structured data for better SEO.
 *
 * @param items - Array of breadcrumb items
 * @returns BreadcrumbList schema object
 *
 * @example
 * ```typescript
 * const breadcrumbs = generateBreadcrumbSchema([
 *   { name: 'Home', url: 'https://example.com' },
 *   { name: 'Blog', url: 'https://example.com/blog' },
 *   { name: 'Post Title', url: 'https://example.com/blog/post' },
 * ]);
 * ```
 */
export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
