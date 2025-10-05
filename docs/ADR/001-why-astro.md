# ADR-001: Why Astro Framework

**Status**: Accepted
**Date**: 2025-10-05
**Decision Makers**: Development Team
**Related**: TECHNICAL_SPEC.md Section 6.1

## Context

We need to choose a framework for building a personal portfolio website with a technical blog. The site should be:
- Fast and SEO-friendly
- Easy to author content (markdown/MDX)
- Type-safe with TypeScript
- Developer-friendly with good DX
- Deployable to CDN/edge networks

### Candidates Considered

1. **Astro** - Modern static site generator
2. **Next.js** - React framework with SSG/SSR
3. **Gatsby** - React-based static site generator
4. **Eleventy** - Simple static site generator
5. **VitePress** - Vue-based documentation site generator

## Decision

**We will use Astro** as the framework for this project.

## Rationale

### Why Astro Wins

#### 1. Zero JS by Default (Performance)
```
Astro:     ~5KB JS
Next.js:   ~90KB JS (with React runtime)
Gatsby:    ~120KB JS
```

**Justification**: For a content-focused blog, we don't need heavy client-side JS. Astro ships zero JavaScript by default, only adding it for interactive components (islands architecture).

**Impact**:
- Faster page loads
- Better Core Web Vitals
- Lower bandwidth usage
- Better SEO rankings

#### 2. Content Collections API (Type Safety)
Astro's Content Collections provide:
- Built-in Zod validation for frontmatter
- TypeScript type inference from schemas
- Compile-time errors for invalid content
- Great DX with autocomplete

```typescript
// Example: Type-safe content queries
const posts = await getCollection('blog');
// posts[0].data.title  ← TypeScript knows this type!
```

**Alternatives**:
- Next.js: Manual frontmatter parsing with gray-matter
- Gatsby: GraphQL layer (overkill for this use case)
- Eleventy: No built-in type safety

#### 3. Component Islands (Flexibility)
Can mix and match UI frameworks:
- Use vanilla `.astro` components for static content
- Add React/Vue/Svelte for complex interactivity
- Only ship JS for interactive components

**Example Use Case**: Theme toggle needs client JS, but blog post cards don't.

#### 4. Developer Experience
- **Fast builds**: Vite-powered, instant HMR
- **Great docs**: Comprehensive, beginner-friendly
- **Migrations**: Easy to migrate to from other frameworks
- **Community**: Growing, active Discord community

#### 5. SEO & Performance Built-in
- Automatic sitemap generation
- RSS feed support
- Image optimization (`astro:assets`)
- SSG by default (pre-rendered HTML)
- Edge function support (if needed later)

### Trade-offs & Limitations

#### Cons of Astro
1. **Less mature ecosystem** than React/Next.js
   - **Mitigation**: Can still use React components if needed
2. **Server-side logic requires adapters**
   - **Mitigation**: This project is static-first, no SSR needed
3. **Smaller job market** compared to Next.js
   - **Mitigation**: Portfolio demonstrates learning ability

#### Why NOT Next.js?
- **Too much JS overhead** for a blog (~90KB React runtime)
- **More complex** than needed (App Router, Server Components)
- **Vendor lock-in** to Vercel features
- **Performance**: Harder to achieve perfect Lighthouse scores

#### Why NOT Gatsby?
- **Declining popularity** (fewer updates, smaller community)
- **GraphQL overhead** for simple content queries
- **Slower builds** compared to Astro
- **Large bundle sizes**

#### Why NOT Eleventy?
- **No built-in TypeScript** support (requires plugins)
- **Less opinionated** (more decisions to make)
- **No type-safe content** out of the box

## Consequences

### Positive
- ✅ Excellent performance (Lighthouse 100 achievable)
- ✅ Type-safe content management
- ✅ Fast local development (HMR)
- ✅ Future-proof (can add interactivity incrementally)
- ✅ Easy to deploy (static files to Vercel/Netlify)

### Negative
- ⚠️ Smaller community than React ecosystem
- ⚠️ Fewer third-party integrations (but growing)
- ⚠️ Team members need to learn Astro-specific patterns

### Neutral
- 🔄 Can migrate to Next.js later if dynamic features needed
- 🔄 Markdown content is portable across frameworks

## Implementation Notes

### Project Setup
```bash
npm create astro@latest
# Choose: Blog template
# Choose: TypeScript (strict)
# Choose: Install dependencies
```

### Required Integrations
- `@astrojs/tailwind` - Styling
- `@astrojs/mdx` - Enhanced markdown
- `@astrojs/sitemap` - SEO

### Configuration
```typescript
// astro.config.mjs
export default defineConfig({
  integrations: [tailwind(), mdx(), sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed' }
  },
  site: 'https://yourdomain.com' // for sitemap
});
```

## Validation

### Success Metrics
After implementation, validate decision with:
- [ ] Lighthouse Performance Score ≥ 95
- [ ] Build time < 10 seconds (for ~20 posts)
- [ ] Type errors caught at compile time for invalid frontmatter
- [ ] Developer can add new post in < 5 minutes

### Reversal Criteria
We would reconsider this decision if:
- Astro development stops (no releases for 6+ months)
- We need real-time features (comments, live search)
- Team struggles with Astro concepts after training

## Related Decisions
- [ADR-002: Content Management Strategy](./002-content-strategy.md)
- [ADR-004: Type System Design](./004-type-system.md)

## References
- [Astro Documentation](https://docs.astro.build)
- [Astro vs. Next.js Comparison](https://docs.astro.build/en/guides/migrate-to-astro/from-nextjs/)
- [Islands Architecture](https://jasonformat.com/islands-architecture/)
- [Web Performance Budgets](https://web.dev/performance-budgets-101/)

## Notes
This decision reflects the state of frameworks as of January 2025. The JavaScript ecosystem evolves rapidly, so this should be reviewed periodically.
