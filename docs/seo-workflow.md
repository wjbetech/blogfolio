# SEO workflow

Use this workflow to attract web development and Korean-English language-service enquiries in Seoul. Treat the attached audit as a starting point. Its scores describe a snapshot and may predate the latest metadata changes.

## 1. Verify production first

- [ ] Check HTTP and HTTPS for both `wjbeast.com` and `www.wjbeast.com`. Each alternate should permanently redirect to `https://wjbeast.com` with the path and query preserved. Check a deep URL such as `/language-services` too. Configure redirects at the Cloudflare edge if needed and avoid loops.
- [ ] Check that the canonical homepage, `/projects`, `/language-services` and `/work` return 200. Verify that `/dev` and `/portfolio` redirect to `/projects`. Inspect the rendered canonical tags, titles and descriptions. Confirm `/robots.txt` allows production crawling and `/sitemap.xml` lists canonical published URLs only.
- [ ] Verify the domain in Google Search Console using the supplied DNS TXT record, then submit `https://wjbeast.com/sitemap.xml`. Check its status and inspect the homepage and service page URLs. Keep staging blocked from indexing.

## 2. Improve pages as they are edited

- [ ] Give each page a distinct, descriptive title and summary. Use a clear H1 and natural language describing the page. Target web development in Seoul on the homepage and Korean-English translation on the service page.
- [ ] Add useful evidence where appropriate, such as project outcomes, technologies, service scope and relevant experience. Keep headings and body copy consistent. Add descriptive links to related projects, services and contact.
- [ ] Review meaningful images for concise alternative text. Keep decorative images empty-alt. Check the mobile layout and add an Apple touch icon if missing.
- [ ] Check social previews using Open Graph and Twitter metadata. Sharing buttons are optional.

## 3. Measure and improve performance

- [ ] Run PageSpeed Insights on the homepage and service page. Review mobile and desktop results, including real-user Core Web Vitals when available.
- [ ] Investigate slow responses with repeated measurements. Review caching, server rendering, image sizes and JavaScript before changing infrastructure. Recheck after each change.
- [ ] Review Search Console monthly for indexing issues, clicks, impressions and queries. Compare periods and use relevant queries to choose the next content improvement.
- [ ] Earn relevant links through professional profiles, project repositories and useful work. Track referrals and relevant referring domains.

## 4. Release checks

- [ ] Run `pnpm run validate:content`, `pnpm test`, `pnpm run build`, `pnpm exec tsc --noEmit` and `pnpm run lint`.
- [ ] After deployment, repeat the production checks and record the date, changes and results.

## Interpreting the audit

Google has no minimum word count for ranking. Avoid padding pages to 800 words. Repeated anchor text can be appropriate when it accurately describes the destination. A 0.4-second response target and backlink counts by IP are audit heuristics. Prioritize working redirects, useful content and measured user experience. Search visibility can take time to change.

References: [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects), [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).
