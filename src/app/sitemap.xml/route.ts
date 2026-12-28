import { allPosts, allProjects } from "contentlayer/generated";
import { SITE_URL } from "@/lib/metadata";
import { getPublishedPosts, getPublishedProjects } from "@/lib/content";
import { getBlogTotalPages, writingPagePath } from "@/lib/blogPagination";

const xmlHeader = `<?xml version="1.0" encoding="UTF-8"?>`;
const urlsetOpen = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
const urlsetClose = `</urlset>`;

const formatDate = (value: string) => new Date(value).toISOString();

const createUrlEntry = (path: string, lastmod?: string, priority = "0.7") => `
  <url>
    <loc>${SITE_URL}${path}</loc>
    ${lastmod ? `<lastmod>${formatDate(lastmod)}</lastmod>` : ""}
    <priority>${priority}</priority>
  </url>`;

export async function GET() {
  const posts = getPublishedPosts(allPosts);
  // The first article is featured separately on page one.
  const archiveEntries = Array.from({ length: getBlogTotalPages(posts.length - 1) }, (_, i) =>
    createUrlEntry(writingPagePath(i + 1), undefined, "0.8")
  );
  const postEntries = posts.map((post) =>
    createUrlEntry(`/writing/${post.slug}`, post.updatedAt ?? post.publishedAt)
  );
  const projectEntries = getPublishedProjects(allProjects).map((project) =>
    createUrlEntry(`/projects/${project.slug}`, project.updatedAt ?? project.publishedAt, "0.6")
  );

  const urls = [
    createUrlEntry("/", undefined, "1.0"),
    ...archiveEntries,
    createUrlEntry("/projects", undefined, "0.8"),
    createUrlEntry("/language-services"),
    createUrlEntry("/work"),
    createUrlEntry("/contact"),
    createUrlEntry("/projects/astutr"),
    ...postEntries,
    ...projectEntries
  ].join("\n");

  const body = `${xmlHeader}\n${urlsetOpen}\n${urls}\n${urlsetClose}`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml"
    }
  });
}
