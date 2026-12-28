# SEO and public discovery

For the prioritized implementation and review checklist, see [SEO workflow](./seo-workflow.md). Follow [Google's pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) and [guidance for generative search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Review [OpenAI's crawler controls](https://developers.openai.com/api/docs/bots/) when changing search access.

Blogfolio's SEO surfaces are generated from the application and Contentlayer content. The canonical public domain is:

```text
https://wjbeast.com
```

The `NEXT_PUBLIC_SITE_URL` environment variable controls absolute URL generation. The code fallback default is the canonical domain `https://wjbeast.com`, matching the Docker build arg and Compose environment.

## Current mechanisms

### Metadata

`src/lib/metadata.ts` provides shared metadata builders for:

- the site
- the blog index
- the `/projects` project index
- blog posts
- project detail pages

Metadata includes titles, descriptions, canonical URLs, Open Graph data, Twitter card data, and RSS autodiscovery.

Project detail metadata must use:

```text
/projects/[slug]
```

`/portfolio/[slug]` and `/dev/[slug]` are legacy redirects. Exclude them from canonical URLs and sitemap entries.

### Robots

`src/app/robots.ts` allows crawling and points crawlers to:

```text
https://wjbeast.com/sitemap.xml
```

### Sitemap

The sitemap includes the home page, every page of the writing archive, projects, language services, work, contact, the ASTUTR work page, and published content URLs. Page one uses `/writing`. Later pages use their own canonical URLs, starting with `/writing?page=2`.

The intended publication contract is that drafts are excluded. Draft URLs must not be added to the sitemap.

The project URL form is:

```text
https://wjbeast.com/projects/[slug]
```

### RSS

`/rss.xml` emits published blog posts sorted newest first. Draft posts must not appear in the feed.

### Structured data

`src/lib/metadataHelper.ts` creates:

- `BlogPosting` data with the displayed author and publication dates
- `Person` data for the site owner, also used by the `ProfilePage` at `/work`
- `WebSite` data for the homepage
- `Service` and `OfferCatalog` data from the same bilingual service records used by the language-services page
- `CollectionPage`/`ItemList` data for the `/projects` project collection

William East is identified by `/#person` across the site. Keep the byline, project creator and service provider consistent with what visitors see. Keep the wildcard crawl rule on production and block staging. A robots rule alone cannot confirm access through the Cloudflare edge.

Project structured-data URLs must use `/projects/[slug]`, and draft projects must be excluded from collections.

JSON-LD is serialized with `<` escaped before insertion into the page.

### Images

The homepage, Work, Projects, Writing, Language Services, Contact and ASTUTR each use a 1200 × 630 JPEG from `public/images/social/` for Open Graph and Twitter. The archive uses the Writing card on every page. A post uses its non-empty `coverImage` first, then its first `images` entry, then the Writing card. Project details use the first screenshot or the Projects card.

To refresh the cards, start the app locally and run `pnpm run social:cards` (port 3000) or `pnpm run social:cards 3100`. The script uses the homepage renderer, fonts and theme palettes. Inspect and commit the generated JPEGs whenever the artwork or captions change. Playwright uses its installed Chromium by default. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Chrome instead.

## Publication boundary

Public discovery must be derived from published content only. A draft must not be exposed through:

- list pages
- homepage sections
- archive or tag navigation
- previous/next navigation
- RSS
- sitemap
- JSON-LD collections
- generated public detail routes

The publication boundary is enforced centrally through `src/lib/content.ts` and covered by tests (`tests/lib/content.test.ts`, `tests/routes/sitemap.test.ts`, `tests/routes/rss.test.ts`).

## Local release check

After `pnpm run build`, copy `public` and `.next/static` into the matching paths under `.next/standalone` as in the Dockerfile. Run `node .next/standalone/server.js` with `HOSTNAME=127.0.0.1` and `PORT=3100`. Run these checks from another terminal.

- `node scripts/check-discovery.mjs 3100` requests every sitemap path on loopback, checks the canonical link, main heading, description, social tags and script policy, parses JSON-LD and verifies the seven served card files. It leaves the contact form untouched.
- `node scripts/check-homepage.mjs 3100` uses Playwright at 390px and 1366px. It measures layout shifts during startup, reports the largest paint and fetch count, and exercises animation controls and keyboard navigation. Compare repeated runs on the same machine. These local samples do not measure real visitor performance.

## Known limitations and future work

The homepage targets web development in Seoul, and the language-services page describes Korean-English translation and editing. Submit the sitemap in Google Search Console and review queries and impressions to measure visibility.

- The production domain and homelab are operational, but runtime search-engine indexing cannot be verified from the repository.
- Project content and links need a content-quality review before treating every project as polished portfolio evidence.
- Keep `/portfolio` and `/dev` as permanent redirects to `/projects`. Individual projects remain at `/projects/[slug]`.
