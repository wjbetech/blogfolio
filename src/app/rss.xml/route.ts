import { allPosts } from "contentlayer/generated";
import { SITE_URL } from "@/lib/metadata";
import { sortBlogPosts } from "@/lib/blogPagination";
import { getPublishedPosts } from "@/lib/content";

export const dynamic = "force-static";

const xmlHeader = `<?xml version="1.0" encoding="UTF-8"?>`;

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatRssDate(value?: string) {
  return value ? new Date(value).toUTCString() : new Date().toUTCString();
}

function createItemXml(post: (typeof allPosts)[number]) {
  const link = `${SITE_URL}/writing/${post.slug}`;
  // Keep feed IDs stable so subscribers don't see old articles as new.
  const guid = `${SITE_URL}/blog/${post.slug}`;
  const description = post.excerpt?.trim() || "";

  return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid>${guid}</guid>
      <description>${escapeXml(description)}</description>
      <pubDate>${formatRssDate(post.publishedAt)}</pubDate>
    </item>`;
}

export async function GET() {
  const publishedPosts = sortBlogPosts(getPublishedPosts(allPosts));

  const lastBuildDateSource = publishedPosts[0]?.updatedAt ?? publishedPosts[0]?.publishedAt;
  const itemsXml = publishedPosts.map(createItemXml).join("\n");

  const body = `${xmlHeader}
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>William East — Writing</title>
    <link>${SITE_URL}/writing</link>
    <description>Writing on software engineering, language, and life in Korea by William East.</description>
    <language>en-us</language>
    <lastBuildDate>${formatRssDate(lastBuildDateSource)}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8"
    }
  });
}
