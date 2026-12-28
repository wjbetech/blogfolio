import Link from "next/link";
import { formatDate } from "@/lib/date";
import CoverImage from "@/components/Blog/CoverImage";
import PostContent from "@/components/Blog/PostContent";
import BlogToc from "@/components/Blog/BlogToc";
import ArrowLeftIcon from "@/components/Icons/ArrowLeftIcon";
import CalendarIcon from "@/components/Icons/CalendarIcon";
import { IconClock } from "@tabler/icons-react";
import { type Post } from "contentlayer/generated";

type Props = {
  post: Post;
  allPosts: Post[];
};

function RelatedPosts({ posts, currentSlug }: { posts: Post[]; currentSlug: string }) {
  const related = posts.filter((p) => p.slug !== currentSlug).slice(0, 3);
  if (related.length === 0) return null;

  return (
    <div className="mt-16 border-t border-accent-100/15 pt-10">
      <h2 className="mb-6 text-xs font-semibold uppercase tracking-widest text-paragraph">
        Continue reading
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((p) => (
          <Link
            key={p.slug}
            href={`/writing/${p.slug}`}
            className="group rounded-xl border border-accent-100/10 bg-bg-200/30 p-4 transition-colors hover:bg-bg-200/60"
          >
            <h3 className="mb-1.5 text-sm font-semibold leading-snug text-headline group-hover:text-accent-200 transition-colors">
              {p.title}
            </h3>
            <p className="text-xs leading-relaxed text-paragraph line-clamp-2">
              {p.excerpt || "Read this article →"}
            </p>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-paragraph">
              <CalendarIcon className="w-3 h-3" />
              <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function BlogPostView({ post, allPosts }: Props) {
  const heroImage = post.coverImage?.trim() || post.images?.[0]?.trim() || "";

  return (
    <article className="mx-auto w-full max-w-7xl">
      {/* Title section — dramatic serif title + horizontal meta bar, aligned to navbar */}
      <header className="mx-auto w-full max-w-[56rem] space-y-4 sm:space-y-5 mt-6 sm:mt-10 mb-8 sm:mb-14">
        <h1 className="font-serif text-[2rem] sm:text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-balance text-headline">
          {post.title}
        </h1>

        {post.excerpt && <p className="max-w-[64ch] text-base leading-7 text-paragraph sm:text-lg sm:leading-8">{post.excerpt}</p>}

        <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 border-y border-accent-100/15 py-2.5 sm:py-3 text-[13px] sm:text-sm text-paragraph">
          <span>By {post.author}</span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5" />
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          </span>
          {post.readingTime > 0 && (
            <>
              <span className="text-paragraph/20">|</span>
              <span className="inline-flex items-center gap-1">
                <IconClock className="w-3 h-3" />
                {post.readingTime} min read
              </span>
            </>
          )}
        </div>
      </header>

      {/* Cover */}
      <section className="mx-auto w-full max-w-[56rem] mb-6 sm:mb-10 overflow-hidden rounded-xl">
        <CoverImage src={heroImage} className="rounded-xl" />
      </section>

      {/* One table of contents, above the article or beside it on wide screens. */}
      <div className="mx-auto grid w-full max-w-[56rem] grid-cols-1 gap-6 sm:gap-8 min-[1360px]:grid-cols-[minmax(0,42rem)_12rem]">
        <aside className="mx-auto w-full max-w-[42rem] min-[1360px]:order-last">
          <div className="min-[1360px]:sticky min-[1360px]:top-40">
            <BlogToc key={post.slug} />
          </div>
        </aside>
        <div className="w-full min-w-0">
          <PostContent code={post.body.code} />
        </div>
      </div>

      {/* Related posts */}
      <div className="mx-auto max-w-3xl mt-10 sm:mt-16 px-0">
        <RelatedPosts posts={allPosts} currentSlug={post.slug} />
      </div>

      <footer className="mt-8 sm:mt-10 flex items-center pb-2 sm:pb-0">
        <Link href="/writing" className="inline-flex min-h-8 items-center gap-2 text-sm font-medium text-link transition-colors hover:text-headline">
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Writing
        </Link>
      </footer>
    </article>
  );
}
