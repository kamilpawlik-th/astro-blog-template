/**
 * SEO Utilities Tests
 *
 * Tests for src/lib/seo.ts
 *
 * Based on: docs/TEST_SPEC.md Section 1.5
 *
 * ⚠️ TDD - THESE TESTS WILL FAIL INITIALLY! ⚠️
 */

import { describe, it, expect } from 'vitest';
// 
import { generateSEOMeta, generateBlogPostingSchema } from '@/lib/seo';
import type { BlogPostWithMetadata } from '@/types/domain';
import { SITE_CONFIG } from '@/lib/constants';

describe('generateSEOMeta', () => {
  /**
   * Test: Generate basic meta tags for homepage
   */
  it('should generate basic SEO meta tags for homepage', () => {
    const meta = generateSEOMeta({
      title: 'Home',
      description: 'My personal blog',
      url: 'https://example.com',
    });

    expect(meta.title).toBe('Home');
    expect(meta.description).toBe('My personal blog');
    expect(meta.canonical).toBe('https://example.com');
    expect(meta.ogType).toBe('website');
    expect(meta.ogTitle).toBe('Home');
    expect(meta.ogDescription).toBe('My personal blog');
    expect(meta.ogUrl).toBe('https://example.com');
  });

  /**
   * Test: Generate meta tags for blog post
   */
  it('should generate SEO meta tags for blog post', () => {
    const meta = generateSEOMeta({
      title: 'My Blog Post',
      description: 'This is a great post about TypeScript',
      url: 'https://example.com/blog/my-post',
      type: 'article',
      image: 'https://example.com/images/post.jpg',
      publishedTime: new Date('2025-01-15'),
    });

    expect(meta.title).toBe('My Blog Post');
    expect(meta.description).toBe('This is a great post about TypeScript');
    expect(meta.canonical).toBe('https://example.com/blog/my-post');
    expect(meta.ogType).toBe('article');
    expect(meta.ogImage).toBe('https://example.com/images/post.jpg');
    expect(meta.articlePublishedTime).toBe('2025-01-15T00:00:00.000Z');
  });

  /**
   * Test: Include site name from config
   */
  it('should include site name in og:site_name', () => {
    const meta = generateSEOMeta({
      title: 'Test',
      description: 'Test description',
      url: 'https://example.com',
    });

    expect(meta.ogSiteName).toBe(SITE_CONFIG.title);
  });

  /**
   * Test: Include Twitter card metadata
   */
  it('should generate Twitter card metadata', () => {
    const meta = generateSEOMeta({
      title: 'Test Post',
      description: 'Test description',
      url: 'https://example.com/test',
      image: 'https://example.com/image.jpg',
    });

    expect(meta.twitterCard).toBe('summary_large_image');
    expect(meta.twitterTitle).toBe('Test Post');
    expect(meta.twitterDescription).toBe('Test description');
    expect(meta.twitterImage).toBe('https://example.com/image.jpg');
  });

  /**
   * Test: Use summary card when no image
   */
  it('should use summary card when no image provided', () => {
    const meta = generateSEOMeta({
      title: 'Test',
      description: 'Test description',
      url: 'https://example.com',
    });

    expect(meta.twitterCard).toBe('summary');
  });

  /**
   * Test: Include author if provided
   */
  it('should include author metadata if provided', () => {
    const meta = generateSEOMeta({
      title: 'Test',
      description: 'Test description',
      url: 'https://example.com',
      author: 'John Doe',
    });

    expect(meta.author).toBe('John Doe');
  });

  /**
   * Test: Use site default author if not provided
   */
  it('should use site default author if not provided', () => {
    const meta = generateSEOMeta({
      title: 'Test',
      description: 'Test description',
      url: 'https://example.com',
    });

    expect(meta.author).toBe(SITE_CONFIG.author);
  });

  /**
   * Test: Handle tags/keywords
   */
  it('should convert tags to keywords meta tag', () => {
    const meta = generateSEOMeta({
      title: 'Test',
      description: 'Test description',
      url: 'https://example.com',
      tags: ['typescript', 'astro', 'web-dev'],
    });

    expect(meta.keywords).toBe('typescript, astro, web-dev');
  });
});

describe('generateBlogPostingSchema', () => {
  const mockPost: BlogPostWithMetadata = {
    slug: 'test-post',
    data: {
      title: 'Test Blog Post',
      description: 'This is a test blog post about TypeScript',
      pubDate: new Date('2025-01-15T12:00:00Z'),
      tags: ['typescript', 'testing'],
      category: 'tutorial' as const,
      draft: false,
      featured: false,
      author: 'John Doe',
    },
    body: 'Content here...',
    readingTime: 5,
    tableOfContents: [],
  };

  /**
   * Test: Generate valid JSON-LD schema
   */
  it('should generate valid BlogPosting JSON-LD schema', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('BlogPosting');
    expect(schema.headline).toBe('Test Blog Post');
    expect(schema.description).toBe('This is a test blog post about TypeScript');
    expect(schema.author).toEqual({
      '@type': 'Person',
      name: 'John Doe',
    });
    expect(schema.datePublished).toBe('2025-01-15T12:00:00.000Z');
    expect(schema.url).toBe('https://example.com/blog/test-post');
  });

  /**
   * Test: Include keywords from tags
   */
  it('should include keywords from tags', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema.keywords).toBe('typescript, testing');
  });

  /**
   * Test: Include reading time estimate
   */
  it('should include time required for reading', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema.timeRequired).toBe('PT5M'); // ISO 8601 duration: 5 minutes
  });

  /**
   * Test: Include publisher information
   */
  it('should include publisher information', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema.publisher).toEqual({
      '@type': 'Person',
      name: SITE_CONFIG.author,
    });
  });

  /**
   * Test: Include main entity of page
   */
  it('should include mainEntityOfPage', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema.mainEntityOfPage).toEqual({
      '@type': 'WebPage',
      '@id': 'https://example.com/blog/test-post',
    });
  });

  /**
   * Test: Include image if provided
   */
  it('should include image if post has featured image', () => {
    const postWithImage = {
      ...mockPost,
      data: {
        ...mockPost.data,
        heroImage: '/images/blog/test.jpg',
      },
    };

    const schema = generateBlogPostingSchema(postWithImage, 'https://example.com');

    expect(schema.image).toBe('https://example.com/images/blog/test.jpg');
  });

  /**
   * Test: Handle updated date if provided
   */
  it('should include dateModified if post has updatedDate', () => {
    const updatedPost = {
      ...mockPost,
      data: {
        ...mockPost.data,
        updatedDate: new Date('2025-01-20T12:00:00Z'),
      },
    };

    const schema = generateBlogPostingSchema(updatedPost, 'https://example.com');

    expect(schema.dateModified).toBe('2025-01-20T12:00:00.000Z');
  });

  /**
   * Test: Use pubDate as dateModified if updatedDate not provided
   */
  it('should use pubDate as dateModified when no updatedDate', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema.dateModified).toBe('2025-01-15T12:00:00.000Z');
  });

  /**
   * Test: Include article section based on category
   */
  it('should include articleSection based on category', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');

    expect(schema.articleSection).toBe('Tutorial');
  });

  /**
   * Test: Return valid JSON string
   */
  it('should return valid JSON string that can be parsed', () => {
    const schema = generateBlogPostingSchema(mockPost, 'https://example.com');
    const jsonString = JSON.stringify(schema);

    expect(() => JSON.parse(jsonString)).not.toThrow();
  });
});
