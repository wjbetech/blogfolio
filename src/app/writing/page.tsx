import { IconRss } from "@tabler/icons-react";
import { allPosts } from "contentlayer/generated";
import Link from "next/link";
import { redirect } from "next/navigation";
import Keycap from "@/components/Keycap/Keycap";
import ProjectArrow from "../projects/ProjectArrow";
import StoryArt from "./StoryArt";
import { createBlogListMetadata } from "@/lib/metadata";
import { getPublishedPosts } from "@/lib/content";
import { formatShortDate } from "@/lib/date";
import { getPostSnippet } from "@/lib/post";
import {
  sortBlogPosts,
  splitFeaturedPost,
  getBlogTotalPages,
  getPaginatedBlogPosts,
  clampBlogPage,
  parseBlogPageParam,
  writingPagePath as pageHref
} from "@/lib/blogPagination";
import styles from "./WritingList.module.css";

type WritingPageProps = {
  searchParams?: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({ searchParams }: WritingPageProps) {
  const page = parseBlogPageParam((await searchParams)?.page);
  const total = getBlogTotalPages(getPublishedPosts(allPosts).length - 1);
  return createBlogListMetadata(clampBlogPage(page, total));
}

export default async function WritingPage({ searchParams }: WritingPageProps) {
  const requestedPage = parseBlogPageParam((await searchParams)?.page);
  const sortedPosts = sortBlogPosts(getPublishedPosts(allPosts));
  const { featuredPost, remainingPosts } = splitFeaturedPost(sortedPosts);
  const totalPages = getBlogTotalPages(remainingPosts.length);
  const currentPage = clampBlogPage(requestedPage, totalPages);

  if (requestedPage !== currentPage) {
    redirect(pageHref(currentPage));
  }

  // Keep raw and compiled MDX on the server. Native disclosures handle the archive.
  const archive = Map.groupBy(sortedPosts, (post) => new Date(post.publishedAt).getUTCFullYear());
  const visiblePosts = getPaginatedBlogPosts(remainingPosts, currentPage);
  if (currentPage === 1 && featuredPost) visiblePosts.unshift(featuredPost);

  return (
    <div className={styles.writing}>
      <header className={styles.header}>
        <h1 aria-label="Writing">
          {"Writing".split("").map((letter, i) => (
            <span key={i} style={{ animationDelay: `${i * 42}ms` }}>{letter}</span>
          ))}
        </h1>
        <a href="/rss.xml" className={styles.feed} aria-label="Subscribe via RSS" title="Subscribe via RSS">
          RSS <Keycap><IconRss size="100%" /></Keycap>
        </a>
      </header>
      {archive.size > 0 && (
        <aside className={styles.archive} aria-label="Writing archive">
          <h2>Archive</h2>
          <nav aria-label="Articles by year">
            {Array.from(archive, ([year, posts]) => (
              <details key={year}>
                <summary>{year}<span className={styles.toggle} aria-hidden /></summary>
                <ul>
                  {posts.map(post => (
                    <li key={post.id}>
                      <Link href={`/writing/${post.slug}`}>{post.title}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </nav>
        </aside>
      )}
      {!visiblePosts.length && <p>No posts yet — check back soon.</p>}
      <section aria-label="Articles" className={styles.posts}>
        {visiblePosts.map(post => {
          const lead = post === featuredPost;
          return (
            <article key={post.id} className={styles.post} data-lead={lead}>
              <div className={styles.art}><StoryArt slug={post.slug} /></div>
              <div className={styles.meta}>
                <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time>
                {post.readingTime > 0 && <span>{post.readingTime} min read</span>}
              </div>
              <h2>
                <Link href={`/writing/${post.slug}`}>
                  {post.title} <ProjectArrow />
                </Link>
              </h2>
              <p>{getPostSnippet(post, 200)}</p>
              {post.tags?.length > 0 && <div className={styles.tags}>{post.tags.slice(0, 2).join("  ·  ")}</div>}
            </article>
          );
        })}
      </section>
      {totalPages > 1 && (
        <nav aria-label="Pagination" className={styles.pagination}>
          {currentPage > 1 && (
            <Link aria-label="Previous page" href={pageHref(currentPage - 1)}><ProjectArrow direction="left" /></Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <Link key={page} href={pageHref(page)} aria-current={page === currentPage ? "page" : undefined}>{page}</Link>
          ))}
          {currentPage < totalPages && (
            <Link aria-label="Next page" href={pageHref(currentPage + 1)}><ProjectArrow /></Link>
          )}
        </nav>
      )}
    </div>
  );
}
